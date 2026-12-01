import React from 'react';
import BookCard from './BookCard';

function BookList({ books, onToggleStatus, onEdit, onDelete, onViewDetails }) {
  if (books.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon" aria-hidden="true">🔎</span>
        <p>No books match your current filters.</p>
      </div>
    );
  }

  return (
    <ul className="book-list">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
          onViewDetails={onViewDetails}
        />
      ))}
    </ul>
  );
}

export default BookList;
