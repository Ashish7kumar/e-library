/**
 * Custom application error class.
 * Lets controllers/repositories throw errors with a specific
 * HTTP status code that the centralized error handler understands.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
