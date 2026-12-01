import React, { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Filters from './components/Filters';
import BookForm from './components/BookForm';
import BottomSheet from './components/BottomSheet';
import BookList from './components/BookList';
import BookDetailsModal from './components/BookDetailsModal';
import ErrorBanner from './components/ErrorBanner';
import Loader from './components/Loader';
import bookService from './services/bookService';
import './App.css';

function App() {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTitle, setSearchTitle] = useState('');
  const [searchAuthor, setSearchAuthor] = useState('');

  const [selectedBook, setSelectedBook] = useState(null);

  // A single piece of state drives the Add/Edit sheet:
  // - `null` while the sheet is closed
  // - `{}`   while adding a new book
  // - a book object while editing an existing one
  const [editingBook, setEditingBook] = useState(null);
  const isSheetOpen = editingBook !== null;

  const loadBooks = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTitle.trim()) params.title = searchTitle.trim();
      if (searchAuthor.trim()) params.author = searchAuthor.trim();

      const response = await bookService.getBooks(params);
      setBooks(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load books.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchTitle, searchAuthor]);

  // Debounce search-driven refetches slightly so we don't hammer the API
  // on every keystroke, while status filter changes fetch immediately.
  useEffect(() => {
    const timer = setTimeout(loadBooks, 250);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  const openAddSheet = () => setEditingBook({});
  const openEditSheet = (book) => setEditingBook(book);
  const closeSheet = () => setEditingBook(null);

  // Handles both create (no id on editingBook) and edit (has an id).
  const handleSaveBook = async (formData) => {
    setIsSubmitting(true);
    setError('');
    try {
      if (editingBook?.id) {
        await bookService.updateBook(editingBook.id, formData);
      } else {
        await bookService.createBook(formData);
      }
      await loadBooks();
      closeSheet();
    } catch (err) {
      setError(err.message || 'Failed to save book.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (book) => {
    setError('');
    const newStatus = book.status === 'read' ? 'unread' : 'read';
    try {
      await bookService.updateBookStatus(book.id, newStatus);
      setBooks((prev) =>
        prev.map((b) => (b.id === book.id ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      setError(err.message || 'Failed to update book status.');
    }
  };

  const handleDelete = async (book) => {
    setError('');
    const confirmed = window.confirm(`Delete "${book.title}"? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await bookService.deleteBook(book.id);
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
    } catch (err) {
      setError(err.message || 'Failed to delete book.');
    }
  };

  const handleClearSearch = () => {
    setSearchTitle('');
    setSearchAuthor('');
  };

  return (
    <div className="app">
      <Header />

      <main className="app__main">
        <ErrorBanner message={error} onDismiss={() => setError('')} />

        <div className="app__toolbar">
          <Filters
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            searchTitle={searchTitle}
            searchAuthor={searchAuthor}
            onSearchTitleChange={setSearchTitle}
            onSearchAuthorChange={setSearchAuthor}
            onClearSearch={handleClearSearch}
          />
          <button type="button" className="btn btn--primary btn--add" onClick={openAddSheet}>
            + Add a book
          </button>
        </div>

        {isLoading ? (
          <Loader label="Loading your library..." />
        ) : (
          <BookList
            books={books}
            onToggleStatus={handleToggleStatus}
            onEdit={openEditSheet}
            onDelete={handleDelete}
            onViewDetails={setSelectedBook}
          />
        )}
      </main>

      {isSheetOpen && (
        <BottomSheet title={editingBook.id ? 'Edit book' : 'Add a new book'} onClose={closeSheet}>
          <BookForm
            initialData={editingBook}
            onSubmit={handleSaveBook}
            onCancel={closeSheet}
            isSubmitting={isSubmitting}
          />
        </BottomSheet>
      )}

      <BookDetailsModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onToggleStatus={handleToggleStatus}
        onEdit={openEditSheet}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default App;
