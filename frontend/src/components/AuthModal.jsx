import React, { useState } from 'react';
import { X, ShieldCheck, UserCheck, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../services/api.js';

export default function AuthModal() {
  const { user, setActiveUser, authModalOpen, closeAuthModal } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'PATIENT',
  });
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const account =
        mode === 'login'
          ? await api.login({ email: form.email, password: form.password })
          : await api.register(form);
      setActiveUser(account);
      showToast(`Signed in as ${account.name} (${account.role}).`, 'success', 'Welcome!');
      closeAuthModal();
    } catch (err) {
      showToast(err.message, 'error', 'Authentication Failed');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (email, password) => {
    setLoading(true);
    try {
      const account = await api.login({ email, password });
      setActiveUser(account);
      showToast(`Switched to ${account.name} (${account.role}).`, 'success', 'Account Active');
      closeAuthModal();
    } catch (err) {
      showToast(err.message, 'error', 'Login Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="overlay-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="modal-panel" role="dialog" aria-modal="true">
        <div className="panel-header">
          <div>
            <h3>{mode === 'login' ? 'Sign In to CareBridge' : 'Create Patient Account'}</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
              Currently active: <strong>{user?.name || 'Guest'}</strong>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={closeAuthModal}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="panel-body">
          {/* One-click demo switcher */}
          <div
            style={{
              background: 'var(--teal-50)',
              border: '1px solid var(--teal-200)',
              borderRadius: 12,
              padding: 14,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--teal-800)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 10,
              }}
            >
              Quick Demo Access
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={loading}
                onClick={() => quickLogin('alex.morgan@carebridge.com', 'patient123')}
              >
                <UserCheck size={15} color="#0D9488" />
                Demo Patient
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={loading}
                onClick={() => quickLogin('admin@carebridge.com', 'admin123')}
              >
                <ShieldCheck size={15} color="#0D9488" />
                Demo Admin
              </button>
            </div>
          </div>

          <div className="tabs" style={{ width: '100%', justifyContent: 'stretch' }}>
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => setMode('login')}
            >
              <LogIn size={15} /> Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => setMode('register')}
            >
              <UserPlus size={15} /> Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="form-grid">
            {mode === 'register' && (
              <>
                <div className="form-field full">
                  <label>Full Name</label>
                  <input
                    className="input"
                    required
                    placeholder="Alex Morgan"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Phone</label>
                  <input
                    className="input"
                    placeholder="+1 (555) 123-4567"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Role</label>
                  <select
                    className="select"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="PATIENT">Patient</option>
                    <option value="ADMIN">Admin</option>
                    <option value="DOCTOR">Doctor</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-field full">
              <label>Email Address</label>
              <input
                type="email"
                className="input"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label>Password</label>
              <input
                type="password"
                className="input"
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div className="form-field full" style={{ marginTop: 8 }}>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
