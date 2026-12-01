import React from 'react';
import { formatDate } from '../utils/formatDate';

function BookCard({ book, onToggleStatus, onEdit, onDelete, onViewDetails }) {
  const isRead = book.status === 'read';

  return (
    <li className="book-card">
      <div className="book-card__main" onClick={() => onViewDetails(book)} role="presentation">
        <div className="book-card__header">
          <h3 className="book-card__title">{book.title}</h3>
          <span className={`badge ${isRead ? 'badge--read' : 'badge--unread'}`}>
            {isRead ? 'Read' : 'Unread'}
          </span>
        </div>
        <p className="book-card__author">by {book.author}</p>
        <p className="book-card__date">Added {formatDate(book.date)}</p>
      </div>

      <div className="book-card__actions">
        <button
          type="button"
          className="btn btn--small btn--ghost"
          onClick={() => onToggleStatus(book)}
        >
          Mark as {isRead ? 'Unread' : 'Read'}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onEdit(book)}
          aria-label={`Edit ${book.title}`}
          title="Edit"
        >
          ✏️
        </button>
        <button
          type="button"
          className="btn btn--small btn--danger"
          onClick={() => onDelete(book)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default BookCard;
