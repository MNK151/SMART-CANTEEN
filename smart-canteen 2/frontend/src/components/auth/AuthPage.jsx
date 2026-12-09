import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

const QUICK_ACCOUNTS = [
  { label: 'Student', email: 'student@campus.test', password: 'password' },
  { label: 'Kitchen Staff', email: 'staff@campus.test', password: 'password' },
  { label: 'Admin', email: 'admin@campus.test', password: 'password' },
];

export function AuthPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('student@campus.test');
  const [password, setPassword] = useState('password');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(name, email, password);

      login(result.user, result.offline);
      showToast(
        result.offline
          ? `Signed in as ${result.user.name} (Demo Mode)`
          : `Welcome back, ${result.user.name}!`,
        result.offline ? 'info' : 'success'
      );
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (acct) => {
    setEmail(acct.email);
    setPassword(acct.password);
    setError('');
    setSubmitting(true);
    try {
      const result = await api.login(acct.email, acct.password);
      login(result.user, result.offline);
      showToast(`Signed in as ${acct.label}`, 'success');
    } catch (err) {
      setError(err.message || 'Quick login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-card animate-scale-in">
        <div className="auth-brand-row">
          <span className="eyebrow">SMART CANTEEN · CAMPUS EATS</span>
          <span className="auth-pill">Zero Queue</span>
        </div>

        <h1>
          Good food.
          <br />
          <em>Zero wait.</em>
        </h1>
        <p className="auth-lead">
          Pre-order campus meals, customize kitchen notes, and track preparation live from stove to counter.
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Create Student Account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="field-label">
              FULL NAME
              <input
                type="text"
                required
                minLength={2}
                placeholder="e.g. Ananya Verma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}

          <label className="field-label">
            CAMPUS EMAIL
            <input
              type="email"
              required
              placeholder="you@campus.test"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="field-label">
            PASSWORD
            <input
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" className="btn-primary btn-full" disabled={submitting}>
            {submitting
              ? 'Signing in...'
              : mode === 'login'
                ? 'Enter Canteen →'
                : 'Create Account & Enter →'}
          </button>
        </form>

        <div className="quick-roles">
          <span className="quick-roles-label">INSTANT DEMO ACCESS</span>
          <div className="quick-roles-grid">
            {QUICK_ACCOUNTS.map((acct) => (
              <button
                key={acct.label}
                type="button"
                className="quick-role-btn"
                disabled={submitting}
                onClick={() => quickLogin(acct)}
              >
                {acct.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
