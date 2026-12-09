import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('sc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isOffline, setIsOffline] = useState(
    () => localStorage.getItem('sc_token') === 'demo-mode-token'
  );

  const login = (userData, offline = false) => {
    setUser(userData);
    setIsOffline(offline);
    localStorage.setItem('sc_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setIsOffline(false);
    localStorage.removeItem('sc_user');
    localStorage.removeItem('sc_token');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isStaff = user?.role === 'STAFF' || isAdmin;

  return (
    <AuthContext.Provider value={{ user, isAdmin, isStaff, isOffline, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
