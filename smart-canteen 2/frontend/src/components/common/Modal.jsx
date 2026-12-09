import React, { useEffect } from 'react';

export function Modal({ isOpen, onClose, title, subtitle, children, width = 760 }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop animate-fade-in" onClick={onClose}>
      <div
        className="modal-panel animate-scale-in"
        style={{ maxWidth: `min(${width}px, 94vw)` }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-header">
          <div>
            {subtitle && <span className="eyebrow">{subtitle}</span>}
            <h3>{title}</h3>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
