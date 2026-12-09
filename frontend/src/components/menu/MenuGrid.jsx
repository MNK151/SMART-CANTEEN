import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { HeroBanner } from './HeroBanner';
import { CategoryFilters } from './CategoryFilters';
import { FoodCard } from './FoodCard';

export function MenuGrid({ onViewOrders }) {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [dietary, setDietary] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    let active = true;
    api
      .getMenu()
      .then((data) => {
        if (active) setMenu(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleMenu = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = menu.filter((item) => {
      const matchesCat = category === 'ALL' || item.category === category;
      const matchesDiet = dietary === 'ALL' || (item.dietaryTag || 'VEG') === dietary;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q);
      return matchesCat && matchesDiet && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'prep-asc') return (a.prepTimeMinutes || 10) - (b.prepTimeMinutes || 10);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [menu, query, category, dietary, sortBy]);

  const availableCount = menu.filter((i) => i.available !== false).length;

  return (
    <section className="page-container">
      <HeroBanner
        totalDishes={menu.length}
        availableCount={availableCount}
        onViewOrders={onViewOrders}
      />

      <CategoryFilters
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        dietary={dietary}
        onDietaryChange={setDietary}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {loading ? (
        <div className="menu-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton-card" />
          ))}
        </div>
      ) : visibleMenu.length === 0 ? (
        <div className="empty-panel">
          <div className="empty-emoji">🍽️</div>
          <h3>No matching dishes found</h3>
          <p>Try clearing your search or switching category/dietary filters.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery('');
              setCategory('ALL');
              setDietary('ALL');
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="menu-grid">
          {visibleMenu.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
