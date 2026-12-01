import AppError from './AppError.js';

/**
 * 404 handler - runs when no route matched the request.
 */
export function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized error handling middleware.
 * Must be registered LAST, after all routes.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational
    ? err.message
    : 'Something went wrong on the server';

  if (!err.isOperational) {
    // Log unexpected/programmer errors for debugging.
    console.error('UNEXPECTED ERROR 💥', err);
  }

  res.status(statusCode).json({
    success: false,
    status: statusCode,
    message,
  });
}
