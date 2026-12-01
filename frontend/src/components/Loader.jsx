import React from 'react';

function Loader({ label = 'Loading...' }) {
  return (
    <div className="loader">
      <div className="loader__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export default Loader;
