import express from 'express';
import {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  updateBookStatus,
  deleteBook,
} from '../controllers/bookController.js';

const router = express.Router();

// GET    /api/books            -> list all books (supports ?status= and ?title=/?author= search)
router.get('/', getAllBooks);

// POST   /api/books            -> create a new book
router.post('/', createBook);

// GET    /api/books/:id        -> get single book
router.get('/:id', getBookById);

// PUT    /api/books/:id        -> full edit (title/author/description/status)
router.put('/:id', updateBook);

// PATCH  /api/books/:id/status -> update read/unread status only
router.patch('/:id/status', updateBookStatus);

// DELETE /api/books/:id        -> delete a book
router.delete('/:id', deleteBook);

export default router;
