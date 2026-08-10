import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === ROLES.ADMIN) return '/admin';
    if (user.role === ROLES.STAFF) return '/staff';
    return '/dashboard';
  };

  const navLinks = user
    ? [
        { label: 'Dashboard', to: getDashboardLink() },
        ...(user.role === ROLES.USER ? [{ label: 'New Complaint', to: '/complaint/new' }] : []),
        ...(user.role === ROLES.ADMIN ? [{ label: 'Analytics', to: '/admin/analytics' }] : []),
      ]
    : [];

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <div style={styles.logoMark}>⬡</div>
        <Link to="/" style={styles.brandName}>CivicSense</Link>
      </div>

      {/* Desktop links */}
      <div style={styles.links}>
        {navLinks.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            style={{ ...styles.link, ...(isActive(l.to) ? styles.linkActive : {}) }}
          >
            {l.label}
          </Link>
        ))}
      </div>

      {user ? (
        <div style={styles.userArea}>
          <div style={styles.roleBadge}>{user.role}</div>
          <span style={styles.userName}>{user.name}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Sign out</button>
        </div>
      ) : (
        <div style={styles.userArea}>
          <Link to="/login" style={styles.loginBtn}>Login</Link>
          <Link to="/register" style={styles.registerBtn}>Register</Link>
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 2rem',
    height: '64px',
    background: '#0a0f1e',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    backdropFilter: 'blur(12px)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoMark: {
    fontSize: '22px',
    color: '#00e5ff',
    lineHeight: 1,
  },
  brandName: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.25rem',
    color: '#fff',
    textDecoration: 'none',
    letterSpacing: '-0.02em',
  },
  links: {
    display: 'flex',
    gap: '2rem',
  },
  link: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.55)',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: 500,
    transition: 'color 0.2s',
  },
  linkActive: {
    color: '#00e5ff',
  },
  userArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  roleBadge: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.65rem',
    fontWeight: 700,
    letterSpacing: '0.1em',
    color: '#00e5ff',
    background: 'rgba(0,229,255,0.1)',
    border: '1px solid rgba(0,229,255,0.3)',
    borderRadius: '4px',
    padding: '2px 8px',
  },
  userName: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.75)',
    fontSize: '0.875rem',
  },
  logoutBtn: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '6px',
    color: 'rgba(255,255,255,0.6)',
    padding: '6px 14px',
    fontSize: '0.8rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  loginBtn: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.7)',
    textDecoration: 'none',
    fontSize: '0.9rem',
  },
  registerBtn: {
    fontFamily: "'DM Sans', sans-serif",
    background: '#00e5ff',
    color: '#0a0f1e',
    textDecoration: 'none',
    fontSize: '0.85rem',
    fontWeight: 700,
    padding: '7px 18px',
    borderRadius: '6px',
  },
};
