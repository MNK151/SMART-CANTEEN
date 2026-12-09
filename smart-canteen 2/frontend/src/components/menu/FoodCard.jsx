import React from 'react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

const DIET_META = {
  VEG: { label: 'VEG', className: 'diet-veg', symbol: '●' },
  VEGAN: { label: 'VEGAN', className: 'diet-vegan', symbol: '🌱' },
  NON_VEG: { label: 'NON-VEG', className: 'diet-nonveg', symbol: '▲' },
};

export function FoodCard({ item, previewOnly = false }) {
  const { addItem, changeQty, getItemQuantity } = useCart();
  const { showToast } = useToast();
  const qty = previewOnly ? 0 : getItemQuantity(item.id);
  const isAvailable = item.available !== false;
  const diet = DIET_META[item.dietaryTag] || DIET_META.VEG;

  const handleAdd = () => {
    if (previewOnly || !isAvailable) return;
    addItem(item);
    showToast(`Added ${item.name} to tray`, 'success', 2000);
  };

  return (
    <article className={`food-card ${!isAvailable ? 'sold-out' : ''}`}>
      <div className="food-media">
        <div className="food-badges-top">
          <span className={`diet-badge ${diet.className}`}>
            <span>{diet.symbol}</span> {diet.label}
          </span>
          {item.featured && <span className="featured-pill">★ Popular</span>}
        </div>
        <div className="food-emoji">{item.emoji || '🍽️'}</div>
        {!isAvailable && <div className="sold-out-ribbon">SOLD OUT</div>}
      </div>

      <div className="food-body">
        <div className="food-meta-row">
          <span className="tag">{item.category}</span>
          <span className="prep-meta">
            ⏱ {item.prepTimeMinutes || 10}m
            {item.calories ? ` · ${item.calories} kcal` : ''}
          </span>
        </div>

        <h3>{item.name}</h3>
        <p>{item.description || 'Prepared fresh to order in the campus kitchen.'}</p>

        <div className="food-footer">
          <strong className="price-tag">₹{Number(item.price || 0).toFixed(0)}</strong>

          {!isAvailable ? (
            <span className="unavailable-label">Unavailable</span>
          ) : qty > 0 ? (
            <div className="qty-stepper" aria-label={`Quantity for ${item.name}`}>
              <button
                type="button"
                onClick={() => changeQty(item.id, -1)}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => changeQty(item.id, 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-add-item"
              onClick={handleAdd}
              aria-label={`Add ${item.name} to tray`}
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
