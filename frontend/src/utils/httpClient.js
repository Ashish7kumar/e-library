import axios from 'axios';
import { API_BASE_URL } from '../config/apiConfig';
import ApiError from '../errors/ApiError';

/**
 * Pre-configured axios instance used for every API call in the app.
 * Centralizing this here means base URL, headers, and error handling
 * are defined once instead of being repeated in every service call.
 */
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

/**
 * Response interceptor: unwraps `response.data` on success, and converts
 * any axios error (network failure, timeout, or a non-2xx response from
 * the backend) into our own ApiError so the rest of the app doesn't need
 * to know anything about axios.
 */
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // Backend responded with a non-2xx status (e.g. 400, 404, 500).
      const message =
        error.response.data?.message || `Request failed with status ${error.response.status}`;
      throw new ApiError(message, error.response.status);
    }

    if (error.code === 'ECONNABORTED') {
      throw new ApiError('The request timed out. Please try again.', 0);
    }

    // No response received - network error, server unreachable, CORS, etc.
    throw new ApiError('Unable to reach the server. Please check your connection.', 0);
  }
);

const httpClient = {
  get: (path) => axiosInstance.get(path),
  post: (path, data) => axiosInstance.post(path, data),
  put: (path, data) => axiosInstance.put(path, data),
  patch: (path, data) => axiosInstance.patch(path, data),
  delete: (path) => axiosInstance.delete(path),
};

export default httpClient;
