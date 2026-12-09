import { PICKUP_SLOTS, SEED_MENU, SEED_ORDERS } from './mockData';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const STORAGE_PREFIX = 'sc_';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function ensureLocalSeed() {
  if (!localStorage.getItem(`${STORAGE_PREFIX}menu`)) {
    writeLocal('menu', SEED_MENU);
  }
  if (!localStorage.getItem(`${STORAGE_PREFIX}orders`)) {
    writeLocal('orders', SEED_ORDERS);
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem(`${STORAGE_PREFIX}token`);
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && token !== 'demo-mode-token' ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      message = data.detail || data.message || data.title || message;
    } catch {
      const text = await response.text();
      if (text) message = text;
    }
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  if (response.status === 204) return null;
  return response.json();
}

function isNetworkFailure(err) {
  return err instanceof TypeError || !err.status;
}

function buildLocalAnalytics(orders) {
  const active = orders.filter((o) => o.status !== 'CANCELLED');
  const liveQueueCount = orders.filter((o) =>
    ['NEW', 'ON_STOVE', 'READY'].includes(o.status)
  ).length;
  const totalRevenue = active.reduce((sum, o) => sum + (o.total || 0), 0);
  const avgPrep = active.length
    ? Math.round(
        active.reduce((sum, o) => sum + (o.estimatedPrepMinutes || 10), 0) / active.length
      )
    : 10;

  const statusLabels = {
    NEW: 'New Orders',
    ON_STOVE: 'On the Stove',
    READY: 'Ready for Pickup',
    PICKED_UP: 'Picked Up',
    CANCELLED: 'Cancelled',
  };

  const statuses = Object.keys(statusLabels).map((key) => ({
    status: key,
    name: statusLabels[key],
    value: orders.filter((o) => o.status === key).length,
  }));

  const peakHours = PICKUP_SLOTS.slice(0, 7).map((slot) => ({
    hour: slot.replace(':00 ', ' '),
    orders: active.filter((o) => o.pickupSlot === slot).length,
  }));

  const dishCounts = {};
  active.forEach((order) => {
    (order.itemSummary || '').split(',').forEach((segment) => {
      const match = segment.trim().match(/^(.*?)\s+x(\d+)$/);
      if (match) {
        const name = match[1].trim();
        dishCounts[name] = (dishCounts[name] || 0) + Number(match[2]);
      }
    });
  });

  const topItems = Object.entries(dishCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, quantity]) => ({ name, quantity }));

  return {
    ordersToday: active.length,
    liveQueueCount,
    totalRevenue,
    avgPrepTimeMinutes: avgPrep,
    statuses,
    peakHours,
    topItems,
  };
}

export const api = {
  async login(email, password) {
    try {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(`${STORAGE_PREFIX}token`, data.token);
      return { user: data.user, offline: false };
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;

      ensureLocalSeed();
      const lower = email.trim().toLowerCase();
      const role = lower.includes('admin')
        ? 'ADMIN'
        : lower.includes('staff')
          ? 'STAFF'
          : 'STUDENT';
      const name =
        role === 'ADMIN' ? 'Canteen Admin' : role === 'STAFF' ? 'Chef Rohan' : 'Aarav Patel';
      const user = { id: 1, email: lower, name, role };
      localStorage.setItem(`${STORAGE_PREFIX}token`, 'demo-mode-token');
      return { user, offline: true };
    }
  },

  async register(name, email, password) {
    try {
      const data = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      localStorage.setItem(`${STORAGE_PREFIX}token`, data.token);
      return { user: data.user, offline: false };
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;

      ensureLocalSeed();
      const user = {
        id: Date.now(),
        email: email.trim().toLowerCase(),
        name: name.trim(),
        role: 'STUDENT',
      };
      localStorage.setItem(`${STORAGE_PREFIX}token`, 'demo-mode-token');
      return { user, offline: true };
    }
  },

  async getMenu() {
    ensureLocalSeed();
    try {
      const data = await request('/menu');
      writeLocal('menu', data);
      return data;
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      return readLocal('menu', SEED_MENU);
    }
  },

  async createMenuItem(payload) {
    ensureLocalSeed();
    try {
      return await request('/menu', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const menu = readLocal('menu', SEED_MENU);
      const item = {
        ...payload,
        id: Date.now(),
        available: payload.available !== false,
      };
      writeLocal('menu', [item, ...menu]);
      return item;
    }
  },

  async updateMenuItem(id, payload) {
    ensureLocalSeed();
    try {
      return await request(`/menu/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const menu = readLocal('menu', SEED_MENU);
      const updated = menu.map((m) => (m.id === id ? { ...m, ...payload, id } : m));
      writeLocal('menu', updated);
      return updated.find((m) => m.id === id);
    }
  },

  async toggleMenuItem(id) {
    ensureLocalSeed();
    try {
      return await request(`/menu/${id}/toggle`, { method: 'PATCH' });
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const menu = readLocal('menu', SEED_MENU);
      const updated = menu.map((m) => (m.id === id ? { ...m, available: !m.available } : m));
      writeLocal('menu', updated);
      return updated.find((m) => m.id === id);
    }
  },

  async deleteMenuItem(id) {
    ensureLocalSeed();
    try {
      return await request(`/menu/${id}`, { method: 'DELETE' });
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const menu = readLocal('menu', SEED_MENU);
      writeLocal(
        'menu',
        menu.filter((m) => m.id !== id)
      );
      return null;
    }
  },

  async createOrder({ pickupSlot, items, specialInstructions, customer }) {
    ensureLocalSeed();
    try {
      return await request('/orders', {
        method: 'POST',
        body: JSON.stringify({
          pickupSlot,
          specialInstructions,
          items: items.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
        }),
      });
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const orders = readLocal('orders', SEED_ORDERS);
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const maxPrep = items.reduce(
        (max, i) => Math.max(max, i.prepTimeMinutes || 10),
        5
      );
      const newOrder = {
        id: Date.now(),
        orderNumber: `SC-${Math.floor(1050 + Math.random() * 8900)}`,
        pickupSlot,
        specialInstructions: specialInstructions || '',
        status: 'NEW',
        total,
        estimatedPrepMinutes: maxPrep,
        itemSummary: items.map((i) => `${i.name} x${i.quantity}`).join(', '),
        customerEmail: customer?.email || 'student@campus.test',
        customerName: customer?.name || 'Student',
        createdAt: new Date().toISOString(),
      };
      writeLocal('orders', [newOrder, ...orders]);
      return newOrder;
    }
  },

  async getMyOrders(customerEmail) {
    ensureLocalSeed();
    try {
      return await request('/orders/my');
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const orders = readLocal('orders', SEED_ORDERS);
      return orders.filter(
        (o) => !customerEmail || o.customerEmail.toLowerCase() === customerEmail.toLowerCase()
      );
    }
  },

  async cancelOrder(orderId) {
    ensureLocalSeed();
    try {
      return await request(`/orders/${orderId}/cancel`, { method: 'PATCH' });
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const orders = readLocal('orders', SEED_ORDERS);
      const updated = orders.map((o) =>
        o.id === orderId && o.status === 'NEW' ? { ...o, status: 'CANCELLED' } : o
      );
      writeLocal('orders', updated);
      return updated.find((o) => o.id === orderId);
    }
  },

  async getKitchenQueue() {
    ensureLocalSeed();
    try {
      return await request('/orders/kitchen');
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const orders = readLocal('orders', SEED_ORDERS);
      return orders
        .filter((o) => ['NEW', 'ON_STOVE', 'READY'].includes(o.status))
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
  },

  async updateOrderStatus(orderId, status) {
    ensureLocalSeed();
    try {
      return await request(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const orders = readLocal('orders', SEED_ORDERS);
      const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
      writeLocal('orders', updated);
      return updated.find((o) => o.id === orderId);
    }
  },

  async getAnalytics() {
    ensureLocalSeed();
    try {
      return await request('/admin/analytics');
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      const orders = readLocal('orders', SEED_ORDERS);
      return buildLocalAnalytics(orders);
    }
  },
};
