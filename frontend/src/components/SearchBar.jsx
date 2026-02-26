import React, { useState } from 'react';
import { FaSearch } from 'react-icons/fa';

/**
 * SearchBar Component
 * Allows users to search songs by title or artist
 */
const SearchBar = ({ onSearch, placeholder = 'Search songs or artists...' }) => {
  const [query, setQuery] = useState('');

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    onSearch(value);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <div className="relative w-full">
      <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full bg-dark-card hover:bg-dark-hover focus:bg-dark-hover text-white pl-12 pr-4 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-primary transition-all"
      />
      {query && (
        <button
          onClick={handleClear}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default SearchBar;
