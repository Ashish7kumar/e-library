import AppError from '../errors/AppError.js';

export const VALID_STATUSES = ['read', 'unread'];

/**
 * Validates the payload used to create or fully update a book.
 * Throws an AppError (400) when validation fails.
 */
export function validateBookPayload(payload) {
  const { title, author, description, status } = payload || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    throw new AppError('Book "title" is required and must be a non-empty string', 400);
  }

  if (!author || typeof author !== 'string' || !author.trim()) {
    throw new AppError('Book "author" is required and must be a non-empty string', 400);
  }

  if (description !== undefined && typeof description !== 'string') {
    throw new AppError('Book "description" must be a string', 400);
  }

  if (status !== undefined && !VALID_STATUSES.includes(String(status).toLowerCase())) {
    throw new AppError('Book "status" must be either "read" or "unread"', 400);
  }
}

/**
 * Validates the payload used to update a book's status.
 */
export function validateUpdateStatus(payload) {
  const { status } = payload || {};

  if (!status || !VALID_STATUSES.includes(String(status).toLowerCase())) {
    throw new AppError('Field "status" is required and must be either "read" or "unread"', 400);
  }
}

/**
 * Validates that a filter/search "status" query param is one of the allowed values.
 */
export function validateStatusQuery(status) {
  if (status !== undefined && !VALID_STATUSES.includes(String(status).toLowerCase())) {
    throw new AppError('Query param "status" must be either "read" or "unread"', 400);
  }
}
