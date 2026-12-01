# Book Library — Design Document

**Version:** 1.0
**Stack:** React (Vite) · Node.js · Express · JSON file store

---

## 1. Overview

Book Library is a full-stack web application that lets a user maintain a
personal reading list. A user can add a book, edit it, mark it read or
unread, delete it, filter by status, and search by title or author. The
system has two independently runnable parts — a REST API (backend) and a
single-page UI (frontend) — that communicate over HTTP.

### 1.1 Goals

- Simple, dependency-light stack that runs anywhere Node.js runs.
- Clear separation of concerns so any single layer (storage, validation,
  HTTP handling, UI) can be replaced without touching the others.
- No UI framework (Bootstrap/Material) — all styling is hand-written CSS.

### 1.2 Non-goals

- Multi-user accounts or authentication.
- A production-grade database (a JSON file is used intentionally, per the
  assignment's constraints).

---

## 2. System Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[React App - Vite]
    end

    subgraph Server["Node.js + Express"]
        Routes[Routes]
        Controllers[Controllers]
        Repository[Repository]
    end

    Data[(books.json)]

    UI -- "HTTP / JSON (axios)" --> Routes
    Routes --> Controllers
    Controllers --> Repository
    Repository -- "fs/promises" --> Data
```

The frontend never talks to the data file directly — every read or write
goes through the API. Inside the API, each layer only knows about the one
below it:

- **Routes** map an HTTP verb + path to a controller function. No business
  logic lives here.
- **Controllers** parse the request, validate input, call the repository,
  and shape the HTTP response. No file I/O happens here.
- **Repository** is the only module that touches `books.json`. It exposes
  plain async functions (`findAll`, `create`, `update`, …) that controllers
  call.

This layering means the JSON file could be swapped for a real database by
rewriting only `repository/bookRepository.js` — routes and controllers
would not change.

---

## 3. Backend Design

### 3.1 Folder structure

```
backend/
└── src/
    ├── config/         # Environment-driven configuration (port, CORS, file paths)
    ├── controllers/     # HTTP request/response handling
    ├── routes/          # Express route → controller wiring
    ├── repository/       # Data-access layer (reads/writes books.json)
    ├── utils/            # validators.js — input validation rules
    ├── errors/            # AppError + centralized error-handling middleware
    ├── data/
    │   └── books.json    # JSON data store
    ├── app.js            # Express app: middleware, routes, error handling
    └── server.js         # Entry point — starts the HTTP server
```

### 3.2 Data model

A book is a flat JSON object:

| Field         | Type   | Notes                                      |
|---------------|--------|---------------------------------------------|
| `id`          | string | UUID v4, generated server-side (`uuid`)     |
| `title`       | string | required                                    |
| `author`      | string | required                                    |
| `status`      | string | `"read"` \| `"unread"`, defaults to `unread` |
| `description` | string | optional, defaults to `""`                  |
| `date`        | string | ISO 8601 timestamp, set on creation, immutable |

```json
{
  "id": "3e381eac-6be2-49ca-96f9-4bef510c7fdb",
  "title": "Atomic Habits",
  "author": "James Clear",
  "status": "read",
  "description": "An easy and proven way to build good habits and break bad ones.",
  "date": "2026-01-15T10:00:00.000Z"
}
```

All books live in a single JSON array in `books.json`. The repository reads
the whole file, mutates the in-memory array, and writes it back — acceptable
for the expected data size (a personal library), and simple to reason about.

### 3.3 API design

Base URL: `/api`

| Method | Path                 | Purpose                                             | Success | Errors        |
|--------|----------------------|------------------------------------------------------|---------|----------------|
| GET    | `/books`             | List books. Query params: `status`, `title`, `author` | 200     | 400 (bad status) |
| GET    | `/books/:id`         | Get one book                                          | 200     | 404            |
| POST   | `/books`             | Create a book                                         | 201     | 400            |
| PUT    | `/books/:id`         | Full edit (title, author, description, status)        | 200     | 400, 404       |
| PATCH  | `/books/:id/status`  | Update only the status                                | 200     | 400, 404       |
| DELETE | `/books/:id`         | Delete a book                                         | 200     | 404            |
| GET    | `/health`            | Liveness check                                        | 200     | —              |

Every response is a consistent envelope:

```json
// success
{ "success": true, "data": { ... } }

// error
{ "success": false, "status": 400, "message": "Book \"title\" is required..." }
```

**Filtering vs. searching.** `?status=` narrows by read/unread.
`?title=`/`?author=` do a case-insensitive substring search (the bonus
requirement). Both can be combined in one request; the controller applies
search first, then filters the result by status.

### 3.4 Validation

`utils/validators.js` centralizes all input rules:

- `validateBookPayload` — used by both **create** and **full edit**, since
  both require the same shape (`title`, `author` required; `description`,
  `status` optional but type/enum-checked if present).
- `validateUpdateStatus` — used by the status-only PATCH endpoint.
- `validateStatusQuery` — used by the list endpoint's `?status=` filter.

Validation failures throw an `AppError(message, 400)` — see §3.5.

### 3.5 Error handling

`errors/AppError.js` is a small `Error` subclass carrying a `statusCode`
and an `isOperational` flag (distinguishing "expected" errors like bad
input from unexpected bugs).

Every controller function follows the same shape:

```js
export async function getBookById(req, res, next) {
  try {
    // ... logic, may throw AppError
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
}
```

`errors/errorHandler.js` registers two pieces of middleware, last in the
chain:

- `notFoundHandler` — catches any request that matched no route, turns it
  into a 404 `AppError`.
- `errorHandler` — the single place that writes the JSON error response.
  Operational errors (`AppError`) surface their own message and status
  code; anything else is logged server-side and reported to the client as
  a generic 500, so internals are never leaked.

### 3.6 Configuration

`config/config.js` loads environment variables via `dotenv` and exposes a
single typed object:

| Variable      | Default       | Used for                          |
|---------------|---------------|-------------------------------------|
| `PORT`        | `5000`        | HTTP listen port                    |
| `NODE_ENV`    | `development` | Environment name                    |
| `CORS_ORIGIN` | `*`           | Allowed origin for the `cors` middleware |

---

## 4. Frontend Design

### 4.1 Folder structure

```
frontend/
├── index.html          # Vite entry HTML
├── vite.config.js        # Dev server + /api proxy to the backend
└── src/
    ├── components/       # Presentational + container components
    ├── services/          # bookService.js — the only module that calls the API
    ├── utils/              # httpClient (axios), validators, formatDate
    ├── config/              # apiConfig.js — API base URL
    ├── errors/               # ApiError.js
    ├── App.jsx / App.css      # Root component + all styling
    └── main.jsx / index.css   # Entry point + global styles
```

### 4.2 Data flow

```mermaid
flowchart TD
    App[App.jsx state] -->|props| BookList
    App -->|props| Filters
    App -->|open/close| BottomSheet
    BottomSheet --> BookForm
    BookList --> BookCard
    App -->|book data| BookDetailsModal

    BookForm -- "onSubmit(data)" --> App
    BookCard -- "onEdit / onDelete / onToggleStatus" --> App
    App -- "calls" --> bookService[services/bookService.js]
    bookService -- "axios" --> API[Backend /api]
```

`App.jsx` is the single source of truth for application state:

| State           | Meaning                                                        |
|------------------|-------------------------------------------------------------------|
| `books`           | Current list of books, as returned by the last API call.         |
| `statusFilter`     | `"all"` \| `"read"` \| `"unread"`                                 |
| `searchTitle` / `searchAuthor` | Bonus search inputs                              |
| `editingBook`       | `null` (sheet closed) / `{}` (adding) / a book object (editing)  |
| `selectedBook`       | The book shown in the details modal, or `null`                  |
| `error`               | Message shown in the dismissible error banner                    |

Components are largely presentational — they receive data and callbacks as
props and don't call `bookService` directly, keeping all API orchestration
in one place.

### 4.3 Key components

| Component            | Responsibility                                                        |
|------------------------|--------------------------------------------------------------------------|
| `Header`                | Static branding/title.                                                  |
| `Filters`                | Status pills + title/author search inputs.                              |
| `BottomSheet`             | Generic slide-up panel (backdrop + animated sheet). Hosts `BookForm`.   |
| `BookForm`                 | Add/Edit form. Pre-fills from `initialData` when editing; otherwise blank. Does its own client-side validation before calling `onSubmit`. |
| `BookList` / `BookCard`      | Renders the grid of books; each card exposes Mark as Read/Unread, ✏️ Edit, and Delete. |
| `BookDetailsModal`             | Full-detail view of a single book, reachable by clicking a card; mirrors the card's actions. |
| `ErrorBanner` / `Loader`         | Shared feedback UI.                                                     |

### 4.4 API layer

- `utils/httpClient.js` — a single configured `axios` instance. A response
  interceptor unwraps `response.data` on success and converts any failure
  (non-2xx, timeout, network error) into the app's own `ApiError`, so
  nothing above this layer needs to know axios exists.
- `services/bookService.js` — one function per backend endpoint
  (`getBooks`, `getBookById`, `createBook`, `updateBook`,
  `updateBookStatus`, `deleteBook`). This is the *only* module that builds
  API paths/query strings.

### 4.5 Client-side validation

`utils/validators.js` (frontend) mirrors the backend's required-field
rules for instant feedback: `BookForm` shows an inline message under
`title`/`author` if either is left blank, without waiting on a round trip.
The backend remains the source of truth — the same rules are still
enforced server-side.

---

## 5. Cross-cutting concerns

### 5.1 CORS

The backend's `cors()` middleware is configured from `CORS_ORIGIN`
(default `*` for local development). In a real deployment this would be
narrowed to the frontend's origin.

### 5.2 Environment configuration

Both apps ship a `.env.example` (documented template) and a working `.env`.
The frontend's `VITE_API_BASE_URL` defaults to `/api`, relying on the Vite
dev-server proxy to forward requests to the backend during local
development; it can be pointed at an absolute URL for a split deployment.

### 5.3 Consistency between create and edit

The backend intentionally reuses one validator (`validateBookPayload`) and
the frontend reuses one component (`BookForm`) for both creating and
editing a book, since the two operations require the same shape of data.
This avoids duplicated validation/UI logic drifting out of sync over time.

---

## 6. Possible future enhancements

- Swap `books.json` for a real database (SQLite/Postgres) — only
  `bookRepository.js` would need to change.
- Pagination for large libraries.
- Optimistic UI updates for status toggles (currently a full await, though
  the toggle already updates local state directly rather than refetching
  the whole list).
- Basic auth/multi-user support if the app needed to be shared.
