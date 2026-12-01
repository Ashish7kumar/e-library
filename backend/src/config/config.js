import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Central application configuration.
 * Reads from environment variables (loaded from a .env file via dotenv,
 * see .env.example for the full list), falling back to sensible defaults
 * so the app still runs with zero configuration.
 */
const config = {
  port: process.env.PORT || 5000,
  dataFilePath: path.join(__dirname, '..', 'data', 'books.json'),
  env: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

export default config;
