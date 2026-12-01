// Central place for API configuration.
// The Vite dev server proxies "/api/*" requests to the Express backend
// (see vite.config.js), so relative URLs work out of the box in
// development. In production, set VITE_API_BASE_URL as an environment
// variable at build time if the API is hosted on a different origin.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
