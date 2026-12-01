import React from 'react';

function Header() {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <span className="app-header__icon" aria-hidden="true">📚</span>
        <div>
          <h1 className="app-header__title">Book Library</h1>
          <p className="app-header__subtitle">Track what you've read, and what's waiting</p>
        </div>
      </div>
    </header>
  );
}

export default Header;
