import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

const STEPS = [
  { key: 'NEW', label: 'Ordered' },
  { key: 'ON_STOVE', label: 'On the Stove' },
  { key: 'READY', label: 'Ready for Pickup' },
];

export function OrderTracker({ onBackToMenu }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [menuCatalog, setMenuCatalog] = useState([]);
  const [tab, setTab] = useState('active');
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      const [ordersData, menuData] = await Promise.all([
        api.getMyOrders(user?.email),
        api.getMenu(),
      ]);
      setOrders(ordersData);
      setMenuCatalog(menuData);
    } catch (err) {
      showToast(err.message || 'Unable to fetch your orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [user?.email, showToast]);

  useEffect(() => {
    loadOrders();
    const timer = window.setInterval(loadOrders, 8000);
    return () => window.clearInterval(timer);
  }, [loadOrders]);

  const handleCancel = async (order) => {
    try {
      await api.cancelOrder(order.id);
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: 'CANCELLED' } : o))
      );
      showToast(`Cancelled ${order.orderNumber}`, 'info');
    } catch (err) {
      showToast(err.message || 'Cannot cancel this order', 'error');
    }
  };

  const handleReorder = (order) => {
    if (!order.itemSummary) return;
    let addedCount = 0;
    order.itemSummary.split(',').forEach((segment) => {
      const match = segment.trim().match(/^(.*?)\s+x(\d+)$/);
      const dishName = match ? match[1].trim() : segment.trim();
      const qty = match ? Number(match[2]) : 1;
      const found = menuCatalog.find(
        (m) => m.name.toLowerCase() === dishName.toLowerCase() && m.available !== false
      );
      if (found) {
        for (let i = 0; i < qty; i++) addItem(found);
        addedCount += qty;
      }
    });

    if (addedCount > 0) {
      showToast(`Added ${addedCount} item(s) from ${order.orderNumber} to tray`, 'success');
      onBackToMenu();
    } else {
      showToast('Those items are currently unavailable for reorder', 'error');
    }
  };

  const filtered = orders.filter((o) =>
    tab === 'active'
      ? ['NEW', 'ON_STOVE', 'READY'].includes(o.status)
      : ['PICKED_UP', 'CANCELLED'].includes(o.status)
  );

  const stepIndex = (status) => {
    if (status === 'NEW') return 0;
    if (status === 'ON_STOVE') return 1;
    if (status === 'READY' || status === 'PICKED_UP') return 2;
    return -1;
  };

  return (
    <section className="page-container">
      <div className="section-header-row">
        <div>
          <span className="eyebrow">LIVE ORDER TRACKER</span>
          <h2 className="section-heading">Keep an eye on lunch.</h2>
        </div>

        <div className="header-controls">
          <div className="segment-tabs">
            <button
              type="button"
              className={tab === 'active' ? 'segment-btn active' : 'segment-btn'}
              onClick={() => setTab('active')}
            >
              Active ({orders.filter((o) => ['NEW', 'ON_STOVE', 'READY'].includes(o.status)).length})
            </button>
            <button
              type="button"
              className={tab === 'history' ? 'segment-btn active' : 'segment-btn'}
              onClick={() => setTab('history')}
            >
              Past ({orders.filter((o) => ['PICKED_UP', 'CANCELLED'].includes(o.status)).length})
            </button>
          </div>

          <button type="button" className="btn-refresh" onClick={loadOrders}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="orders-stack">
          {[1, 2].map((n) => (
            <div key={n} className="skeleton-order" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-panel">
          <div className="empty-emoji">{tab === 'active' ? '🧾' : '📦'}</div>
          <h3>{tab === 'active' ? 'No active pre-orders' : 'No past orders yet'}</h3>
          <p>
            {tab === 'active'
              ? 'Head to the menu and pre-order your meal for a zero-queue pickup.'
              : 'Completed and cancelled orders will appear here.'}
          </p>
          <button type="button" className="btn-primary" onClick={onBackToMenu}>
            Browse Menu →
          </button>
        </div>
      ) : (
        <div className="orders-stack">
          {filtered.map((order) => {
            const idx = stepIndex(order.status);
            const isCancelled = order.status === 'CANCELLED';
            return (
              <article key={order.id} className="order-card animate-fade-in">
                <div className="order-card-top">
                  <div className="order-id-group">
                    <strong className="order-number">{order.orderNumber || `SC-${order.id}`}</strong>
                    <span className={`status-pill status-${order.status.toLowerCase()}`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="order-slot-meta">
                    <span>Pickup: <strong>{order.pickupSlot}</strong></span>
                    <strong className="order-price">₹{order.total}</strong>
                  </div>
                </div>

                <p className="order-summary-text">{order.itemSummary}</p>

                {order.specialInstructions && (
                  <div className="order-note-pill">
                    📝 Note: {order.specialInstructions}
                  </div>
                )}

                {!isCancelled && (
                  <div className="stepper" aria-label="Order progress">
                    {STEPS.map((step, i) => {
                      const state =
                        order.status === 'PICKED_UP' || i < idx
                          ? 'done'
                          : i === idx
                            ? 'active'
                            : 'upcoming';
                      return (
                        <React.Fragment key={step.key}>
                          <div className={`step-node ${state}`}>
                            <span className="step-dot">{state === 'done' ? '✓' : i + 1}</span>
                            <span className="step-label">{step.label}</span>
                          </div>
                          {i < STEPS.length - 1 && (
                            <div className={`step-line ${i < idx || order.status === 'PICKED_UP' ? 'filled' : ''}`} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}

                <div className="order-card-footer">
                  <small>
                    Est. prep ~{order.estimatedPrepMinutes || 10}m ·{' '}
                    {new Date(order.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </small>
                  <div className="order-actions">
                    {order.status === 'NEW' && (
                      <button
                        type="button"
                        className="btn-danger-ghost"
                        onClick={() => handleCancel(order)}
                      >
                        Cancel Order
                      </button>
                    )}
                    {(order.status === 'PICKED_UP' || order.status === 'CANCELLED') && (
                      <button
                        type="button"
                        className="btn-secondary-sm"
                        onClick={() => handleReorder(order)}
                      >
                        ↻ Reorder
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
