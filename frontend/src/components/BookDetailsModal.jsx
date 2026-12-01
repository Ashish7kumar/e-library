import React, { useEffect } from 'react';
import { formatDate } from '../utils/formatDate';

function BookDetailsModal({ book, onClose, onToggleStatus, onEdit, onDelete }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!book) return null;

  const isRead = book.status === 'read';

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <span className={`badge ${isRead ? 'badge--read' : 'badge--unread'}`}>
          {isRead ? 'Read' : 'Unread'}
        </span>

        <h2 id="modal-title" className="modal__title">{book.title}</h2>
        <p className="modal__author">by {book.author}</p>
        <p className="modal__date">Added on {formatDate(book.date)}</p>

        <p className="modal__description">
          {book.description ? book.description : 'No description provided.'}
        </p>

        <div className="modal__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              onToggleStatus(book);
              onClose();
            }}
          >
            Mark as {isRead ? 'Unread' : 'Read'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              onEdit(book);
              onClose();
            }}
          >
            ✏️ Edit
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              onDelete(book);
              onClose();
            }}
          >
            Delete book
          </button>
        </div>
      </div>
    </div>
  );
}

export default BookDetailsModal;
