import React, { useState } from 'react';
import { validateBookForm, hasErrors } from '../utils/validators';

/**
 * Add/Edit book form. Pass `initialData` (a book object) to pre-fill the
 * form for editing; omit it to create a new book. The parent (via
 * BottomSheet) controls when this form is shown/hidden.
 */
function BookForm({ initialData, onSubmit, onCancel, isSubmitting }) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    author: initialData?.author || '',
    description: initialData?.description || '',
    status: initialData?.status || 'unread',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateBookForm(form);
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }
    onSubmit(form);
  };

  return (
    <form className="book-form" onSubmit={handleSubmit} noValidate>
      <div className="book-form__row">
        <label className="book-form__label" htmlFor="title">Title *</label>
        <input
          id="title"
          type="text"
          value={form.title}
          onChange={handleChange('title')}
          className={errors.title ? 'input--error' : ''}
        />
        {errors.title && <p className="book-form__error">{errors.title}</p>}
      </div>

      <div className="book-form__row">
        <label className="book-form__label" htmlFor="author">Author *</label>
        <input
          id="author"
          type="text"
          value={form.author}
          onChange={handleChange('author')}
          className={errors.author ? 'input--error' : ''}
        />
        {errors.author && <p className="book-form__error">{errors.author}</p>}
      </div>

      <div className="book-form__row">
        <label className="book-form__label" htmlFor="description">Description</label>
        <textarea
          id="description"
          value={form.description}
          onChange={handleChange('description')}
          rows={3}
        />
      </div>

      <div className="book-form__row">
        <label className="book-form__label" htmlFor="status">Status</label>
        <select id="status" value={form.status} onChange={handleChange('status')}>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </select>
      </div>

      <div className="book-form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save book'}
        </button>
      </div>
    </form>
  );
}

export default BookForm;
