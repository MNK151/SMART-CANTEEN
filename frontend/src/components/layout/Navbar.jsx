import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export function Navbar({ activeView, onViewChange, onOpenCart }) {
  const { user, isAdmin, isStaff, isOffline, logout } = useAuth();
  const { totalCount } = useCart();
  const [pulseBadge, setPulseBadge] = useState(false);

  useEffect(() => {
    if (totalCount === 0) return;
    setPulseBadge(true);
    const timer = window.setTimeout(() => setPulseBadge(false), 450);
    return () => window.clearTimeout(timer);
  }, [totalCount]);

  const navItems = [
    { id: 'menu', label: 'Menu' },
    { id: 'orders', label: 'My Orders' },
    ...(isStaff ? [{ id: 'kitchen', label: 'Kitchen KDS' }] : []),
    ...(isAdmin ? [{ id: 'admin', label: 'Admin' }] : []),
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onViewChange('menu')}
        >
          canteen<span className="brand-dot">.</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${activeView === item.id ? 'nav-active' : ''}`}
              onClick={() => onViewChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="user-pill">
            <span className={`mode-dot ${isOffline ? 'offline' : 'online'}`} title={isOffline ? 'Offline Demo Mode' : 'Connected to Spring Boot API'} />
            <span className="user-name">{user?.name}</span>
            <span className="role-chip">{user?.role}</span>
          </div>

          <button
            type="button"
            className={`tray-btn ${pulseBadge ? 'animate-bump' : ''}`}
            onClick={onOpenCart}
          >
            <span>Tray</span>
            <span className="tray-count">{totalCount}</span>
          </button>

          <button
            type="button"
            className="logout-btn"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
