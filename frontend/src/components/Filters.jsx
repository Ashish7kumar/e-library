import React from 'react';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'read', label: 'Read' },
  { value: 'unread', label: 'Unread' },
];

function Filters({
  statusFilter,
  onStatusChange,
  searchTitle,
  searchAuthor,
  onSearchTitleChange,
  onSearchAuthorChange,
  onClearSearch,
}) {
  return (
    <section className="filters" aria-label="Book filters and search">
      <div className="filters__status">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`filter-pill ${statusFilter === opt.value ? 'filter-pill--active' : ''}`}
            onClick={() => onStatusChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="filters__search">
        <input
          type="text"
          className="filters__input"
          placeholder="Search by title..."
          value={searchTitle}
          onChange={(e) => onSearchTitleChange(e.target.value)}
          aria-label="Search by title"
        />
        <input
          type="text"
          className="filters__input"
          placeholder="Search by author..."
          value={searchAuthor}
          onChange={(e) => onSearchAuthorChange(e.target.value)}
          aria-label="Search by author"
        />
        {(searchTitle || searchAuthor) && (
          <button type="button" className="filters__clear" onClick={onClearSearch}>
            Clear
          </button>
        )}
      </div>
    </section>
  );
}

export default Filters;
