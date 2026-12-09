import React, { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { AuthPage } from './components/auth/AuthPage';
import { MenuGrid } from './components/menu/MenuGrid';
import { OrderTracker } from './components/orders/OrderTracker';
import { KitchenBoard } from './components/kitchen/KitchenBoard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CartDrawer } from './components/cart/CartDrawer';
import { ToastContainer } from './components/common/ToastContainer';

export function App() {
  const { user, isAdmin, isStaff } = useAuth();
  const [activeView, setActiveView] = useState('menu');
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    if (activeView === 'admin' && !isAdmin) setActiveView('menu');
    if (activeView === 'kitchen' && !isStaff) setActiveView('menu');
  }, [activeView, isAdmin, isStaff]);

  if (!user) {
    return (
      <>
        <AuthPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="app-shell">
      <Navbar
        activeView={activeView}
        onViewChange={setActiveView}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="main-workspace">
        {activeView === 'menu' && (
          <MenuGrid onViewOrders={() => setActiveView('orders')} />
        )}
        {activeView === 'orders' && (
          <OrderTracker onBackToMenu={() => setActiveView('menu')} />
        )}
        {activeView === 'kitchen' && isStaff && <KitchenBoard />}
        {activeView === 'admin' && isAdmin && <AdminDashboard />}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <div>
            <strong>smart canteen.</strong> — Zero-Queue Campus Pre-Order &amp; Kitchen System
          </div>
          <div className="footer-meta">Spring Boot 3 · React 18 · Live KDS</div>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onViewOrders={() => setActiveView('orders')}
      />
      <ToastContainer />
    </div>
  );
}
