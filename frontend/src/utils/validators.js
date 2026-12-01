/**
 * Client-side validation for the "Add a book" form.
 * Mirrors the backend's rules (title/author required) so the user gets
 * immediate feedback without waiting on a round-trip to the API.
 * Returns an object mapping field name -> error message; a field with
 * no error is simply absent from the returned object.
 */
export function validateBookForm({ title, author }) {
  const errors = {};

  if (!title || !title.trim()) {
    errors.title = 'Title is required.';
  }

  if (!author || !author.trim()) {
    errors.author = 'Author name is required.';
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
