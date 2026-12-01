import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/config.js';
import AppError from '../errors/AppError.js';

/**
 * Repository layer for Books.
 * This is the ONLY module that touches the JSON file on disk.
 * Controllers should never read/write the file directly - they
 * always go through this repository, which keeps data-access
 * concerns isolated from business/HTTP concerns.
 */

async function readAll() {
  try {
    const raw = await fs.readFile(config.dataFilePath, 'utf-8');
    return raw.trim() ? JSON.parse(raw) : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      // Data file doesn't exist yet - start with an empty library.
      await fs.writeFile(config.dataFilePath, '[]', 'utf-8');
      return [];
    }
    throw new AppError('Failed to read books data store', 500);
  }
}

async function writeAll(books) {
  try {
    await fs.writeFile(config.dataFilePath, JSON.stringify(books, null, 2), 'utf-8');
  } catch (err) {
    throw new AppError('Failed to persist books data store', 500);
  }
}

export async function findAll({ status } = {}) {
  const books = await readAll();
  if (status) {
    return books.filter((b) => b.status.toLowerCase() === status.toLowerCase());
  }
  return books;
}

export async function findById(id) {
  const books = await readAll();
  return books.find((b) => b.id === id) || null;
}

export async function search({ title, author }) {
  const books = await readAll();
  return books.filter((b) => {
    const matchesTitle = title
      ? b.title.toLowerCase().includes(title.toLowerCase())
      : true;
    const matchesAuthor = author
      ? b.author.toLowerCase().includes(author.toLowerCase())
      : true;
    return matchesTitle && matchesAuthor;
  });
}

export async function create(bookData) {
  const books = await readAll();
  const newBook = {
    id: uuidv4(),
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    status: (bookData.status || 'unread').toLowerCase(),
    description: bookData.description ? bookData.description.trim() : '',
    date: new Date().toISOString(),
  };
  books.push(newBook);
  await writeAll(books);
  return newBook;
}

export async function update(id, bookData) {
  const books = await readAll();
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return null;

  const existing = books[index];
  books[index] = {
    ...existing,
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    description: bookData.description ? bookData.description.trim() : '',
    status: (bookData.status || existing.status).toLowerCase(),
  };

  await writeAll(books);
  return books[index];
}

export async function updateStatus(id, status) {
  const books = await readAll();
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return null;

  books[index].status = status.toLowerCase();
  await writeAll(books);
  return books[index];
}

export async function remove(id) {
  const books = await readAll();
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return false;

  books.splice(index, 1);
  await writeAll(books);
  return true;
}
