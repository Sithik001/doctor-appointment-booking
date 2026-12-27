import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Stethoscope,
  CalendarDays,
  LayoutDashboard,
  Home,
  Search,
  Menu,
  X,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, openAuthModal } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAllowedAdmin =
    user?.role === 'ADMIN' &&
    user?.email?.toLowerCase() === 'sithikraj001@gmail.com';

  const initials = (user?.name || 'Guest')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">
            <Stethoscope size={21} strokeWidth={2.4} />
          </span>
          <span>
            Care<span className="brand-accent">Bridge</span>
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <Home size={16} /> Home
          </NavLink>
          <NavLink
            to="/doctors"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <Search size={16} /> Doctors
          </NavLink>
          <NavLink
            to="/appointments"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <CalendarDays size={16} /> My Appointments
          </NavLink>
          {isAllowedAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <LayoutDashboard size={16} /> Admin Portal
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="user-pill"
            onClick={openAuthModal}
            title="Switch account or sign in"
          >
            <span className="user-avatar">
              {user ? initials : <User size={14} />}
            </span>
            <span className="user-meta">
              <span className="user-name">
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </span>
              <span className="user-role">{user ? user.role : 'Account'}</span>
            </span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-icon mobile-menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
}
