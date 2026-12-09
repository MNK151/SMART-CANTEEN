import React, { useCallback, useEffect, useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

const COLUMNS = [
  {
    status: 'NEW',
    title: 'New Orders',
    icon: '📥',
    tone: 'blue',
    nextStatus: 'ON_STOVE',
    actionLabel: 'Start Cooking →',
  },
  {
    status: 'ON_STOVE',
    title: 'On the Stove',
    icon: '🔥',
    tone: 'orange',
    nextStatus: 'READY',
    actionLabel: 'Mark Ready →',
  },
  {
    status: 'READY',
    title: 'Ready for Pickup',
    icon: '✅',
    tone: 'green',
    nextStatus: 'PICKED_UP',
    actionLabel: 'Hand Over ✓',
  },
];

function minutesAgo(isoString) {
  if (!isoString) return 'Just now';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 60000));
  return mins === 0 ? 'Just now' : `${mins}m ago`;
}

export function KitchenBoard() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoSync, setAutoSync] = useState(true);

  const loadQueue = useCallback(async () => {
    try {
      const data = await api.getKitchenQueue();
      setOrders(data);
    } catch (err) {
      showToast(err.message || 'Could not load kitchen queue', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadQueue();
    if (!autoSync) return undefined;
    const timer = window.setInterval(loadQueue, 6000);
    return () => window.clearInterval(timer);
  }, [loadQueue, autoSync]);

  const advanceOrder = async (order, nextStatus) => {
    setOrders((prev) =>
      nextStatus === 'PICKED_UP'
        ? prev.filter((o) => o.id !== order.id)
        : prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o))
    );

    try {
      await api.updateOrderStatus(order.id, nextStatus);
      showToast(`${order.orderNumber} → ${nextStatus.replace('_', ' ')}`, 'success', 2200);
    } catch (err) {
      showToast(err.message || 'Status update failed', 'error');
      loadQueue();
    }
  };

  return (
    <section className="page-container">
      <div className="section-header-row">
        <div>
          <span className="eyebrow">KITCHEN DISPLAY SYSTEM (KDS)</span>
          <h2 className="section-heading">Keep the line moving.</h2>
        </div>

        <div className="header-controls">
          <button
            type="button"
            className={`live-toggle ${autoSync ? 'on' : ''}`}
            onClick={() => setAutoSync((v) => !v)}
          >
            <span className={autoSync ? 'live-dot' : 'paused-dot'} />
            {autoSync ? 'LIVE SYNC ON' : 'SYNC PAUSED'}
          </button>
          <button type="button" className="btn-refresh" onClick={loadQueue}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="kanban-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-column" />
          ))}
        </div>
      ) : (
        <div className="kanban-grid">
          {COLUMNS.map((col) => {
            const list = orders.filter((o) => o.status === col.status);
            return (
              <div key={col.status} className="kanban-column">
                <div className="kanban-col-head">
                  <div className="kanban-col-title">
                    <span>{col.icon}</span>
                    <h3>{col.title}</h3>
                  </div>
                  <span className={`count-badge tone-${col.tone}`}>{list.length}</span>
                </div>

                <div className="kanban-ticket-list">
                  {list.length === 0 ? (
                    <div className="kanban-empty">No tickets in {col.title.toLowerCase()}</div>
                  ) : (
                    list.map((order) => (
                      <article key={order.id} className="kanban-ticket animate-fade-in">
                        <div className="ticket-header">
                          <strong>{order.orderNumber || `SC-${order.id}`}</strong>
                          <span className="ticket-age">{minutesAgo(order.createdAt)}</span>
                        </div>

                        <p className="ticket-items">{order.itemSummary}</p>

                        {order.specialInstructions && (
                          <div className="ticket-note">
                            ⚠ {order.specialInstructions}
                          </div>
                        )}

                        <div className="ticket-meta">
                          <span>Slot: <strong>{order.pickupSlot}</strong></span>
                          <span>{order.customerName || order.customerEmail}</span>
                        </div>

                        <button
                          type="button"
                          className={`btn-ticket-advance tone-${col.tone}`}
                          onClick={() => advanceOrder(order, col.nextStatus)}
                        >
                          {col.actionLabel}
                        </button>
                      </article>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
