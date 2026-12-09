import React from 'react';

export function HeroBanner({ totalDishes, availableCount, onViewOrders }) {
  return (
    <section className="hero-banner animate-fade-in">
      <div className="hero-copy">
        <div className="hero-badge-row">
          <span className="eyebrow">TODAY&apos;S CAMPUS MENU</span>
          <span className="hero-status-pill">
            <span className="live-dot" /> Kitchen Open · Fast Pickup
          </span>
        </div>
        <h1>
          Made for your
          <br />
          <em>next break.</em>
        </h1>
        <p>
          Skip the 20-minute lunch counter rush. Pick your slot, add notes for the chef, and walk straight to pickup.
        </p>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>{availableCount}/{totalDishes}</strong>
            <span>Fresh dishes ready</span>
          </div>
          <div className="hero-metric">
            <strong>~10m</strong>
            <span>Avg kitchen prep</span>
          </div>
          <button type="button" className="hero-track-link" onClick={onViewOrders}>
            Track active orders →
          </button>
        </div>
      </div>

      <div className="hero-art-wrap" aria-hidden="true">
        <div className="hero-art animate-float">🥗</div>
        <div className="hero-art-chip">🔥 Hot off the wok</div>
      </div>
    </section>
  );
}
