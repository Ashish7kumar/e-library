# 📚 Book Library

A full-stack book library application where you can add books, mark them as
**read** or **unread**, filter your collection by status, search by title or
author, view details, and delete books.

Built with **Node.js + Express** on the backend and **React + Vite (plain
CSS, no Bootstrap/Material)** on the frontend. Data is stored in a JSON file
— no database required.

---

## Folder structure

```
book-library/
├── backend/
│   ├── src/
│   │   ├── config/          # App configuration (port, file paths)
│   │   ├── controllers/     # Request handlers (HTTP layer)
│   │   ├── routes/          # Express route definitions
│   │   ├── repository/      # Data-access layer (reads/writes books.json)
│   │   ├── utils/           # Helpers: validators (uuid is used directly for IDs)
│   │   ├── errors/          # Custom AppError + centralized error handler
│   │   ├── data/
│   │   │   └── books.json   # JSON data store
│   │   ├── app.js           # Express app setup (middleware, routes)
│   │   └── server.js        # Entry point
│   └── package.json
│
└── frontend/
    ├── index.html            # Vite entry HTML (loads src/main.jsx)
    ├── vite.config.js         # Vite config + /api dev-server proxy
    ├── src/
    │   ├── components/      # Header, Filters, BookForm, BottomSheet, BookList,
    │   │                     # BookCard, BookDetailsModal, ErrorBanner, Loader
    │   ├── services/        # bookService.js — all API calls
    │   ├── utils/            # httpClient (axios instance + interceptors),
    │   │                      # formatDate, validators (client-side form validation)
    │   ├── config/           # apiConfig.js — API base URL
    │   ├── errors/            # ApiError.js
    │   ├── App.jsx / App.css
    │   └── main.jsx / index.css
    └── package.json
```

---

## Features

- **Add a book** via a slide-up bottom sheet (title, author, description,
  status) — date is recorded automatically.
- **Edit a book** the same way: tap the ✏️ pencil on any book card (or the
  "Edit" button in the details view) to open the same sheet, pre-filled.
- **View all books** in a responsive card grid.
- **View a single book's** full details in a modal.
- **Update read/unread status** with a single click, from the card or the
  details modal.
- **Delete a book** (with confirmation).
- **Filter** books by status (`All` / `Read` / `Unread`).
- **Search** (bonus) — filter the list by title and/or author, combinable
  with the status filter.
- **Error handling** — the backend returns proper HTTP status codes and JSON
  error messages for invalid input (400) and missing resources (404); the
  frontend surfaces these in a dismissible banner, plus inline field errors
  on the Add/Edit form.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v16 or later (includes npm)

---

## Environment variables

Both apps ship with a working `.env` (plus a committed `.env.example`
template documenting each variable). You generally don't need to change
anything to run locally — defaults just work.

**`backend/.env`**

| Variable      | Default       | Description                                   |
|---------------|---------------|------------------------------------------------|
| `PORT`        | `5000`        | Port the Express server listens on             |
| `NODE_ENV`    | `development` | Environment name                               |
| `CORS_ORIGIN` | `*`           | Allowed CORS origin (set to your frontend's URL in production) |

**`frontend/.env`**

| Variable             | Default | Description                                    |
|----------------------|---------|--------------------------------------------------|
| `VITE_API_BASE_URL`  | `/api`  | Base URL for API calls. Leave as `/api` locally — the Vite dev server proxies it to the backend. Set to the backend's full URL (e.g. `https://api.example.com/api`) when deployed separately. |

If you ever need to reset either file, copy the example again:
`cp backend/.env.example backend/.env` / `cp frontend/.env.example frontend/.env`.

---

## Running locally

You need **two terminals** — one for the backend, one for the frontend.

### 1. Backend (API server)

```bash
cd backend
npm install
npm start
```

The API starts on **http://localhost:5000** (or whatever `PORT` is set to
in `backend/.env`).
Health check: `GET http://localhost:5000/api/health`

For auto-restart on file changes during development, use `npm run dev`
(requires `nodemon`, already listed in `devDependencies`).

### 2. Frontend (React + Vite app)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The app opens on **http://localhost:3000**. In development, requests to
`/api/...` are automatically proxied to `http://localhost:5000` (configured
in `frontend/vite.config.js`), so no extra setup is needed.

### 3. Try it out

Open **http://localhost:3000** in your browser, add a book, mark it as read,
filter, and search.

---

## API Reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint              | Description                                   |
|--------|------------------------|------------------------------------------------|
| GET    | `/books`               | Get all books. Supports query params: `status` (`read`/`unread`), `title`, `author` |
| GET    | `/books/:id`           | Get a single book by id                        |
| POST   | `/books`                | Create a new book                              |
| PUT    | `/books/:id`            | Full edit of a book (title, author, description, status) |
| PATCH  | `/books/:id/status`    | Update just a book's status. Body: `{ "status": "read" | "unread" }` |
| DELETE | `/books/:id`           | Delete a book                                  |
| GET    | `/health`               | Health check                                   |

### Example: create a book

```bash
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Hobbit",
    "author": "J.R.R. Tolkien",
    "description": "A hobbit sets off on an unexpected journey.",
    "status": "unread"
  }'
```

### Example responses

Success:
```json
{ "success": true, "count": 2, "data": [ /* ...books */ ] }
```

Error (e.g. missing title, or book not found):
```json
{ "success": false, "status": 400, "message": "Book \"title\" is required and must be a non-empty string" }
```

---

## Book data shape

```json
{
  "id": "mu55350c-hhbc7zf",
  "title": "Atomic Habits",
  "author": "James Clear",
  "status": "read",
  "description": "An easy and proven way to build good habits and break bad ones.",
  "date": "2026-01-15T10:00:00.000Z"
}
```

---

## Notes on design decisions

- **Layered backend architecture** — routes → controllers → repository, with
  validation and error types in `utils`/`errors`. The repository is the
  *only* place that reads/writes `books.json`, so storage could later be
  swapped for a real database without touching controllers or routes.
- **Explicit try/catch in every controller** — each controller function
  wraps its logic in `try { ... } catch (err) { next(err); }` and forwards
  errors to the centralized `errorHandler` middleware in `errors/`, rather
  than using a generic async-wrapping helper.
- **`uuid` for book IDs** — `bookRepository.create()` generates each new
  book's `id` with `uuidv4()` from the `uuid` package.
- **Routes declared one method at a time** — `bookRoutes.js` lists each
  `router.get(...)`, `router.post(...)`, `router.put(...)`,
  `router.patch(...)`, `router.delete(...)` as its own line rather than
  chaining them off `router.route(...)`, so each endpoint is easy to scan.
- **ES modules throughout** — the backend uses `import`/`export`
  (`"type": "module"` in `backend/package.json`), matching the frontend,
  instead of CommonJS `require`/`module.exports`.
- **Axios for HTTP** — `src/utils/httpClient.js` creates a single configured
  axios instance with a response interceptor that unwraps `response.data`
  and converts any axios error (network failure, timeout, or non-2xx
  response) into the app's own `ApiError`, so services and components never
  touch axios directly.
- **No Bootstrap/Material** — all styling is hand-written CSS
  (`src/App.css` / `src/index.css`) using CSS variables for easy theming.
- **No Bootstrap/Material JS or React UI kits** — all interactivity (modal,
  filters, form) is plain React state/hooks.
- **JSON file as the data store**, as permitted by the assignment, accessed
  through `fs/promises` in the repository layer.

---

## Building for production

```bash
cd frontend
npm run build
```

This creates an optimized static build in `frontend/dist/`, which can be
served by any static file server (or previewed locally with
`npm run preview`), or by the Express backend if you choose to wire that up.
