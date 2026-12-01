/**
 * Represents an error returned by the backend API.
 * Lets components / services distinguish "expected" API errors
 * (e.g. validation failures, 404s) from unexpected network failures.
 */
class ApiError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

export default ApiError;
