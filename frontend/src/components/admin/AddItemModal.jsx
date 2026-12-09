import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { FoodCard } from '../menu/FoodCard';

const EMOJI_CHOICES = ['🍛', '🌯', '🍔', '🍕', '🍜', '🌮', '🥗', '🧋', '☕', '🍋', '🍰', '🍫', '🥟', '🥪'];

const EMPTY_FORM = {
  name: '',
  category: 'MEALS',
  description: '',
  emoji: '🍛',
  price: 80,
  dietaryTag: 'VEG',
  prepTimeMinutes: 10,
  calories: 380,
  featured: false,
  available: true,
};

export function AddItemModal({ isOpen, onClose, onSave, editingItem }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setForm({
        name: editingItem.name || '',
        category: editingItem.category || 'MEALS',
        description: editingItem.description || '',
        emoji: editingItem.emoji || '🍽️',
        price: editingItem.price ?? 80,
        dietaryTag: editingItem.dietaryTag || 'VEG',
        prepTimeMinutes: editingItem.prepTimeMinutes ?? 10,
        calories: editingItem.calories ?? '',
        featured: Boolean(editingItem.featured),
        available: editingItem.available !== false,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingItem, isOpen]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(
        {
          ...form,
          price: Number(form.price),
          prepTimeMinutes: Number(form.prepTimeMinutes) || 10,
          calories: form.calories === '' ? null : Number(form.calories),
        },
        editingItem?.id
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? `Edit "${editingItem.name}"` : 'Add New Menu Dish'}
      subtitle="MENU CATALOG STUDIO"
      width={840}
    >
      <div className="dish-modal-grid">
        <form className="dish-form" onSubmit={handleSubmit}>
          <label className="field-label">
            DISH NAME
            <input
              type="text"
              required
              maxLength={120}
              placeholder="e.g. Paneer Tikka Bowl"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </label>

          <div className="form-row-2">
            <label className="field-label">
              CATEGORY
              <select
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
              >
                <option value="MEALS">MEALS</option>
                <option value="SNACKS">SNACKS</option>
                <option value="BEVERAGES">BEVERAGES</option>
                <option value="DESSERTS">DESSERTS</option>
              </select>
            </label>

            <label className="field-label">
              DIETARY TAG
              <select
                value={form.dietaryTag}
                onChange={(e) => update('dietaryTag', e.target.value)}
              >
                <option value="VEG">🟢 Vegetarian</option>
                <option value="VEGAN">🌱 Vegan</option>
                <option value="NON_VEG">🔴 Non-Veg</option>
              </select>
            </label>
          </div>

          <div className="form-row-3">
            <label className="field-label">
              PRICE (₹)
              <input
                type="number"
                required
                min={1}
                max={10000}
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
              />
            </label>

            <label className="field-label">
              PREP (MINS)
              <input
                type="number"
                required
                min={1}
                max={180}
                value={form.prepTimeMinutes}
                onChange={(e) => update('prepTimeMinutes', e.target.value)}
              />
            </label>

            <label className="field-label">
              CALORIES
              <input
                type="number"
                min={0}
                max={5000}
                placeholder="380"
                value={form.calories}
                onChange={(e) => update('calories', e.target.value)}
              />
            </label>
          </div>

          <div className="field-label">
            DISH ICON
            <div className="emoji-picker">
              {EMOJI_CHOICES.map((em) => (
                <button
                  key={em}
                  type="button"
                  className={`emoji-btn ${form.emoji === em ? 'selected' : ''}`}
                  onClick={() => update('emoji', em)}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <label className="field-label">
            DESCRIPTION
            <textarea
              rows={3}
              maxLength={300}
              placeholder="Short appetizing description of ingredients and flavour..."
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </label>

          <div className="checkbox-row">
            <label className="checkbox-pill">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => update('featured', e.target.checked)}
              />
              <span>★ Mark as Popular / Chef&apos;s Pick</span>
            </label>
            <label className="checkbox-pill">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => update('available', e.target.checked)}
              />
              <span>In Stock Now</span>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Publish Dish →'}
            </button>
          </div>
        </form>

        <div className="dish-preview-pane">
          <span className="eyebrow">LIVE STUDENT PREVIEW</span>
          <FoodCard
            previewOnly
            item={{
              ...form,
              name: form.name || 'Your New Dish',
              description:
                form.description || 'Freshly prepared with campus kitchen ingredients.',
              price: Number(form.price) || 0,
            }}
          />
        </div>
      </div>
    </Modal>
  );
}
