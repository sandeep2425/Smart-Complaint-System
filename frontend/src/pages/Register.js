import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    setError('');
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/login');
    } catch (e) {
      setError(e.response?.data?.message || 'Registration failed. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.glow} />
      <div style={styles.card}>
        <div style={styles.logo}>⬡ CivicSense</div>
        <h1 style={styles.title}>Create account</h1>
        <p style={styles.sub}>Join the civic complaint network</p>

        {[
          { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Your name' },
          { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
          { name: 'password', label: 'Password', type: 'password', placeholder: '6+ characters' },
          { name: 'confirmPassword', label: 'Confirm Password', type: 'password', placeholder: 'Repeat password' },
        ].map((f) => (
          <div key={f.name} style={{ marginBottom: '1rem' }}>
            <label style={styles.label}>{f.label}</label>
            <input
              type={f.type}
              name={f.name}
              value={form[f.name]}
              onChange={handleChange}
              placeholder={f.placeholder}
              style={styles.input}
            />
          </div>
        ))}

        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.btn} onClick={handleSubmit} disabled={loading}>
          {loading ? 'Creating account…' : 'Create Account'}
        </button>

        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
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
  },
  glow: {
    position: 'absolute',
    width: '600px',
    height: '600px',
    background: 'radial-gradient(circle, rgba(167,139,250,0.06) 0%, transparent 70%)',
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
  },
  footer: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.35)',
    fontSize: '0.85rem',
    textAlign: 'center',
  },
  link: { color: '#00e5ff', textDecoration: 'none', fontWeight: 500 },
};
