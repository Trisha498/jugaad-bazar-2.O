
import { useState } from "react";
import { Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import "./SearchBar.css";

function SearchBar({ placeholder = "Search books, gadgets, notes..." }) {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchTerm.trim();

    if (!query) return;

    navigate(`/marketplace?search=${encodeURIComponent(query)}`);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  return (
    <form className="search-bar" onSubmit={handleSearch}>
      <Search size={20} className="search-icon" />

      <input
        type="text"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
      />

      {searchTerm && (
        <button
          type="button"
          className="search-clear"
          onClick={clearSearch}
          aria-label="Clear search"
        >
          <X size={17} />
        </button>
      )}

      <button type="submit" className="search-submit">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
