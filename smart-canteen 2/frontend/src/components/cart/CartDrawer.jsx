import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { PICKUP_SLOTS } from '../../services/mockData';

export function CartDrawer({ isOpen, onClose, onViewOrders }) {
  const { user } = useAuth();
  const { items, changeQty, clearCart, total, estimatedPrepMinutes } = useCart();
  const { showToast } = useToast();

  const [pickupSlot, setPickupSlot] = useState('1:00 PM');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmedOrder(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePlaceOrder = async () => {
    if (!items.length || placing) return;
    setPlacing(true);
    try {
      const created = await api.createOrder({
        pickupSlot,
        items,
        specialInstructions: notes.trim(),
        customer: user,
      });
      setConfirmedOrder(created);
      clearCart();
      setNotes('');
      showToast(`Order ${created.orderNumber} sent to kitchen!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not place order', 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="drawer-overlay animate-fade-in" onClick={onClose}>
      <aside
        className="cart-drawer animate-slide-left"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Your tray"
      >
        <div className="cart-head">
          <div>
            <span className="eyebrow">YOUR TRAY</span>
            <h2>{confirmedOrder ? 'Order Confirmed!' : 'Ready when you are.'}</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close tray"
          >
            ×
          </button>
        </div>

        {confirmedOrder ? (
          <div className="cart-success animate-scale-in">
            <div className="success-circle">✓</div>
            <span className="order-code-pill">{confirmedOrder.orderNumber}</span>
            <h3>Sent straight to the kitchen</h3>
            <p>
              Scheduled for <strong>{confirmedOrder.pickupSlot}</strong> · Est. prep{' '}
              <strong>~{confirmedOrder.estimatedPrepMinutes || 10} mins</strong>.
            </p>
            <div className="success-actions">
              <button
                type="button"
                className="btn-primary btn-full"
                onClick={() => {
                  onClose();
                  onViewOrders();
                }}
              >
                Track Order Live →
              </button>
              <button
                type="button"
                className="btn-secondary btn-full"
                onClick={() => setConfirmedOrder(null)}
              >
                Start Another Order
              </button>
            </div>
          </div>
        ) : (
          <div className="cart-body">
            <div className="cart-items-list">
              {items.length === 0 ? (
                <div className="cart-empty">
                  <span>🥡</span>
                  <p>Your tray is waiting for something delicious.</p>
                </div>
              ) : (
                items.map((item) => (
                  <div className="cart-row" key={item.id}>
                    <div className="cart-row-info">
                      <span className="cart-emoji">{item.emoji || '🍽️'}</span>
                      <div>
                        <strong>{item.name}</strong>
                        <small>₹{item.price} each</small>
                      </div>
                    </div>
                    <div className="cart-row-controls">
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, -1)}
                        aria-label={`Remove one ${item.name}`}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, 1)}
                        aria-label={`Add one ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="cart-footer-controls">
                <label className="field-label">
                  PICKUP TIME SLOT
                  <select
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                  >
                    {PICKUP_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-label">
                  KITCHEN NOTES (OPTIONAL)
                  <input
                    type="text"
                    maxLength={200}
                    placeholder="e.g. Less spicy, extra chutney, no ice"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>

                <div className="cart-summary-box">
                  <div className="summary-line">
                    <span>Estimated Prep</span>
                    <span>~{estimatedPrepMinutes} mins</span>
                  </div>
                  <div className="summary-line total-line">
                    <span>Total Payable</span>
                    <strong>₹{total}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-primary btn-full"
                  disabled={placing}
                  onClick={handlePlaceOrder}
                >
                  {placing ? 'Placing Pre-Order...' : `Place Pre-Order · ₹${total} →`}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
