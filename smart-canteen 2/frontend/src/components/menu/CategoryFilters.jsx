import React from 'react';

const CATEGORIES = ['ALL', 'MEALS', 'SNACKS', 'BEVERAGES', 'DESSERTS'];
const DIETARY_OPTIONS = [
  { id: 'ALL', label: 'All Diets' },
  { id: 'VEG', label: '🟢 Veg' },
  { id: 'VEGAN', label: '🌱 Vegan' },
  { id: 'NON_VEG', label: '🔴 Non-Veg' },
];

export function CategoryFilters({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  dietary,
  onDietaryChange,
  sortBy,
  onSortChange,
}) {
  return (
    <div className="menu-toolbar">
      <div className="toolbar-top">
        <div className="search-box">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="search"
            placeholder="Search dishes, ingredients..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </div>

        <div className="chips-scroll" role="tablist" aria-label="Menu categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-secondary">
        <div className="diet-pills">
          {DIETARY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`diet-chip ${dietary === opt.id ? 'active' : ''}`}
              onClick={() => onDietaryChange(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="sort-select-wrap">
          <span>SORT</span>
          <select value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
            <option value="featured">Chef&apos;s Picks</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="prep-asc">Fastest Prep</option>
          </select>
        </label>
      </div>
    </div>
  );
}
