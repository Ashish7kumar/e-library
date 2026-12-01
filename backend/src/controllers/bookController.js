import * as bookRepository from '../repository/bookRepository.js';
import AppError from '../errors/AppError.js';
import {
  validateBookPayload,
  validateUpdateStatus,
  validateStatusQuery,
} from '../utils/validators.js';

/**
 * GET /api/books
 * GET /api/books?status=read|unread
 * GET /api/books?title=xyz&author=abc   (search - bonus feature)
 *
 * Supports optional filtering by status and searching by title/author.
 */
export async function getAllBooks(req, res, next) {
  try {
    const { status, title, author } = req.query;

    validateStatusQuery(status);

    let books;
    if (title || author) {
      books = await bookRepository.search({ title, author });
      if (status) {
        books = books.filter((b) => b.status.toLowerCase() === status.toLowerCase());
      }
    } else {
      books = await bookRepository.findAll({ status });
    }

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/books/:id
 */
export async function getBookById(req, res, next) {
  try {
    const { id } = req.params;
    const book = await bookRepository.findById(id);

    if (!book) {
      throw new AppError(`Book with id "${id}" not found`, 404);
    }

    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/books
 */
export async function createBook(req, res, next) {
  try {
    validateBookPayload(req.body);
    const newBook = await bookRepository.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: newBook,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/books/:id
 * Full edit of a book's title, author, description and/or status.
 */
export async function updateBook(req, res, next) {
  try {
    const { id } = req.params;
    validateBookPayload(req.body);

    const updated = await bookRepository.update(id, req.body);

    if (!updated) {
      throw new AppError(`Book with id "${id}" not found`, 404);
    }

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/books/:id/status
 * Body: { "status": "read" | "unread" }
 */
export async function updateBookStatus(req, res, next) {
  try {
    const { id } = req.params;
    validateUpdateStatus(req.body);

    const updated = await bookRepository.updateStatus(id, req.body.status);

    if (!updated) {
      throw new AppError(`Book with id "${id}" not found`, 404);
    }

    res.status(200).json({
      success: true,
      message: 'Book status updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/books/:id
 */
export async function deleteBook(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await bookRepository.remove(id);

    if (!deleted) {
      throw new AppError(`Book with id "${id}" not found`, 404);
    }

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}
