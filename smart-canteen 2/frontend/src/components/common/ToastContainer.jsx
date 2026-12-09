import React from 'react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: '✓',
  error: '!',
  info: '●',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-card toast-${toast.type} animate-slide-up`}>
          <span className="toast-badge">{ICONS[toast.type] || '●'}</span>
          <span className="toast-text">{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
