import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { AddItemModal } from './AddItemModal';

const STATUS_COLORS = {
  NEW: '#004e89',
  ON_STOVE: '#ff6b35',
  READY: '#1e9a69',
  PICKED_UP: '#64748b',
  CANCELLED: '#d90429',
};

export function AdminDashboard() {
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [menu, setMenu] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const [stats, items] = await Promise.all([api.getAnalytics(), api.getMenu()]);
      setAnalytics(stats);
      setMenu(items);
    } catch (err) {
      showToast(err.message || 'Failed to load admin console', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveDish = async (payload, existingId) => {
    try {
      if (existingId) {
        const updated = await api.updateMenuItem(existingId, payload);
        setMenu((prev) => prev.map((m) => (m.id === existingId ? updated : m)));
        showToast(`Updated "${payload.name}"`, 'success');
      } else {
        const created = await api.createMenuItem(payload);
        setMenu((prev) => [created, ...prev]);
        showToast(`Added "${payload.name}" to catalog`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Could not save menu item', 'error');
      throw err;
    }
  };

  const handleToggleStock = async (item) => {
    try {
      const updated = await api.toggleMenuItem(item.id);
      setMenu((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, available: updated.available } : m))
      );
      showToast(
        `${item.name} marked ${updated.available ? 'In Stock' : 'Sold Out'}`,
        'info',
        2000
      );
    } catch (err) {
      showToast(err.message || 'Failed to toggle availability', 'error');
    }
  };

  const handleDeleteDish = async (item) => {
    try {
      await api.deleteMenuItem(item.id);
      setMenu((prev) => prev.filter((m) => m.id !== item.id));
      setConfirmDeleteId(null);
      showToast(`Removed "${item.name}" from menu`, 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete dish', 'error');
    }
  };

  const visibleMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? menu.filter(
          (m) =>
            m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
        )
      : menu;
  }, [menu, search]);

  const pieData = (analytics?.statuses || []).filter((s) => s.value > 0);
  const barData = analytics?.peakHours || [];
  const topItems = analytics?.topItems || [];

  return (
    <section className="page-container">
      <div className="section-header-row">
        <div>
          <span className="eyebrow">ADMIN MANAGEMENT CONSOLE</span>
          <h2 className="section-heading">See what&apos;s selling.</h2>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          + Add New Dish
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <small>ORDERS TODAY</small>
          <strong>{loading ? '—' : analytics?.ordersToday ?? 0}</strong>
          <span className="kpi-sub">Active &amp; completed orders</span>
        </div>
        <div className="kpi-card">
          <small>LIVE KITCHEN QUEUE</small>
          <strong>{loading ? '—' : analytics?.liveQueueCount ?? 0}</strong>
          <span className="kpi-sub">New, cooking &amp; ready</span>
        </div>
        <div className="kpi-card">
          <small>REVENUE</small>
          <strong>₹{loading ? '—' : analytics?.totalRevenue ?? 0}</strong>
          <span className="kpi-sub">Server-verified totals</span>
        </div>
        <div className="kpi-card">
          <small>AVG PREP TIME</small>
          <strong>{loading ? '—' : `${analytics?.avgPrepTimeMinutes ?? 10}m`}</strong>
          <span className="kpi-sub">Across active menu</span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="surface-card">
          <div className="card-head-inline">
            <h3>Orders by Pickup Slot</h3>
            <span className="eyebrow">DEMAND SPREAD</span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={barData}>
              <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#ff6b35" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="surface-card">
          <div className="card-head-inline">
            <h3>Order Status Mix</h3>
            <span className="eyebrow">REAL-TIME</span>
          </div>
          {pieData.length === 0 ? (
            <div className="chart-empty">No order status data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] || '#ff6b35'}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {topItems.length > 0 && (
        <div className="surface-card top-sellers-card">
          <div className="card-head-inline">
            <h3>Top Ordered Dishes</h3>
            <span className="eyebrow">POPULARITY</span>
          </div>
          <div className="top-sellers-list">
            {topItems.map((dish, idx) => (
              <div key={dish.name} className="top-seller-pill">
                <span className="rank-num">#{idx + 1}</span>
                <strong>{dish.name}</strong>
                <span className="seller-qty">{dish.quantity} sold</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="surface-card menu-manager-card">
        <div className="manager-header">
          <div>
            <h3>Menu Catalog Manager ({menu.length})</h3>
            <p className="manager-sub">Toggle stock instantly, edit pricing, or launch new dishes.</p>
          </div>
          <input
            type="search"
            className="manager-search"
            placeholder="Filter catalog..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="crud-table">
          {visibleMenu.map((item) => (
            <div key={item.id} className="crud-row">
              <div className="crud-dish">
                <span className="crud-emoji">{item.emoji || '🍽️'}</span>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.category} · {item.dietaryTag || 'VEG'} · {item.prepTimeMinutes || 10}m
                  </small>
                </div>
              </div>

              <strong className="crud-price">₹{item.price}</strong>

              <div>
                <button
                  type="button"
                  className={`stock-toggle ${item.available !== false ? 'in-stock' : 'out-stock'}`}
                  onClick={() => handleToggleStock(item)}
                >
                  {item.available !== false ? '● In Stock' : '○ Sold Out'}
                </button>
              </div>

              <div className="crud-actions">
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    setEditingItem(item);
                    setModalOpen(true);
                  }}
                >
                  Edit
                </button>

                {confirmDeleteId === item.id ? (
                  <div className="inline-confirm">
                    <button
                      type="button"
                      className="btn-danger-sm"
                      onClick={() => handleDeleteDish(item)}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      className="btn-link-muted"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-link-danger"
                    onClick={() => setConfirmDeleteId(item.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AddItemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveDish}
        editingItem={editingItem}
      />
    </section>
  );
}
