import httpClient from '../utils/httpClient';

/**
 * Service layer for all Book-related API interactions.
 * Components should call these functions instead of using
 * axios/httpClient directly - keeps API details in one place.
 */

// Fetch books, optionally filtered by status ("read" | "unread")
// and/or searched by title/author (bonus feature).
function getBooks({ status, title, author } = {}) {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (title) params.append('title', title);
  if (author) params.append('author', author);

  const query = params.toString();
  return httpClient.get(`/books${query ? `?${query}` : ''}`);
}

function getBookById(id) {
  return httpClient.get(`/books/${id}`);
}

function createBook(bookData) {
  return httpClient.post('/books', bookData);
}

function updateBook(id, bookData) {
  return httpClient.put(`/books/${id}`, bookData);
}

function updateBookStatus(id, status) {
  return httpClient.patch(`/books/${id}/status`, { status });
}

function deleteBook(id) {
  return httpClient.delete(`/books/${id}`);
}

const bookService = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  updateBookStatus,
  deleteBook,
};

export default bookService;
