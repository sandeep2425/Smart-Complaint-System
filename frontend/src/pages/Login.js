import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      if (user.role === ROLES.ADMIN) navigate('/admin');
      else if (user.role === ROLES.STAFF) navigate('/staff');
      else navigate('/dashboard');
    } catch {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.glow} />
      <div style={styles.card}>
        <div style={styles.logo}>⬡ CivicSense</div>
        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.sub}>Sign in to your account</p>

        <Field label="Email" type="email" value={form.email}
          onChange={(v) => setForm({ ...form, email: v })} placeholder="you@example.com" />
        <Field label="Password" type="password" value={form.password}
          onChange={(v) => setForm({ ...form, password: v })} placeholder="••••••••" />

        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.btn} onClick={handleSubmit} disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <p style={styles.footer}>
          No account? <Link to="/register" style={styles.link}>Register here</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, type, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: '1.1rem' }}>
      <label style={styles.label}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={styles.input}
      />
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0a0f1e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: '600px',
    height: '600px',
    background: 'radial-gradient(circle, rgba(0,229,255,0.06) 0%, transparent 70%)',
    borderRadius: '50%',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
  card: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: '20px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '400px',
    position: 'relative',
    zIndex: 1,
  },
  logo: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.1rem',
    color: '#00e5ff',
    marginBottom: '2rem',
    letterSpacing: '-0.02em',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '1.75rem',
    fontWeight: 800,
    color: '#fff',
    margin: '0 0 6px',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.4)',
    fontSize: '0.9rem',
    marginBottom: '1.75rem',
  },
  label: {
    display: 'block',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '0.78rem',
    fontWeight: 500,
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: '#fff',
    padding: '11px 14px',
    fontSize: '0.92rem',
    outline: 'none',
    boxSizing: 'border-box',
  },
  error: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    marginBottom: '1rem',
    fontFamily: "'DM Sans', sans-serif",
  },
  btn: {
    width: '100%',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    background: '#00e5ff',
    color: '#0a0f1e',
    border: 'none',
    borderRadius: '8px',
    padding: '13px',
    fontSize: '0.95rem',
    cursor: 'pointer',
    marginTop: '0.5rem',
    marginBottom: '1.25rem',
    letterSpacing: '0.02em',
  },
  footer: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.35)',
    fontSize: '0.85rem',
    textAlign: 'center',
  },
  link: { color: '#00e5ff', textDecoration: 'none', fontWeight: 500 },
};
