import express from 'express';
import cors from 'cors';
import bookRoutes from './routes/bookRoutes.js';
import { notFoundHandler, errorHandler } from './errors/errorHandler.js';
import config from './config/config.js';

const app = express();

// ---------- Global Middleware ----------
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------- Health check ----------
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Book Library API is running' });
});

// ---------- Routes ----------
app.use('/api/books', bookRoutes);

// ---------- Error Handling ----------
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
