import React, { useState } from "react";
import { Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./searchbar.css";

const trending = [
  "Paper Craft",
  "Wedding Gift",
  "Baby Shower",
  "Festive Gift",
  "Custom Art"
];

const categories = [
  { label: "All", value: "" },
  { label: "Gifts", value: "gifts" },
  { label: "Decor", value: "decor" },
  { label: "Art", value: "art" },
];

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const navigate = useNavigate(); // ⭐ FIX: add navigate

  const doSearch = () => {
    if (query.trim() === "") return;

    navigate(`/products?tag=${encodeURIComponent(query)}`); // ⭐ FIX: real navigation
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    doSearch();
  };

  const handleClear = () => setQuery("");

  const handleTrendingClick = (item) => {
    setQuery(item); // ⭐ only fill search input
  };

  return (
    <div className="searchbar-section">
      <form
        className={`searchbar-form ${isFocused ? "focused" : ""}`}
        onSubmit={handleSubmit}
      >
        <Search className="search-icon1" size={20} />

        <select
          className="category-dropdown"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Gifts, decor, and more..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              doSearch();
            }
          }}
        />

        {query && (
          <button
            type="button"
            className="clear-btn"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={20} />
          </button>
        )}

        <button
          type="button"
          className="submit-btn"
          onClick={doSearch} // ⭐ FIX: call doSearch
        >
          Search
        </button>
      </form>

      <div className="trending-searches">
        <span>Trending: </span>
        {trending.map((item) => (
          <button
            key={item}
            className="trending-tag"
            type="button"
            onClick={() => handleTrendingClick(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;
