import React, { useState } from 'react';
import { complaintService } from '../services/complaintService';
import { CATEGORIES } from '../utils/constants';

export default function ComplaintForm({ onSuccess }) {
  const [form, setForm] = useState({ description: '', category: '', location: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.description.trim()) { setError('Please describe your complaint.'); return; }
    setLoading(true);
    setError('');
    try {
      await complaintService.submitComplaint(form, file);
      setSuccess(true);
      setForm({ description: '', category: '', location: '' });
      setFile(null);
      if (onSuccess) onSuccess();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.successBox}>
        <div style={styles.successIcon}>✓</div>
        <h3 style={styles.successTitle}>Complaint Submitted</h3>
        <p style={styles.successText}>Our AI has classified your complaint and routed it to the right department. You can track progress in your dashboard.</p>
        <button style={styles.btn} onClick={() => setSuccess(false)}>Submit Another</button>
      </div>
    );
  }

  return (
    <div style={styles.formBox}>
      <div style={styles.formHeader}>
        <h2 style={styles.formTitle}>File a Complaint</h2>
        <p style={styles.formSub}>Our AI automatically classifies and routes your report</p>
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Description <span style={{ color: '#ef4444' }}>*</span></label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe the issue clearly — what, where, when…"
          style={styles.textarea}
          rows={5}
        />
      </div>

      <div style={styles.row}>
        <div style={{ ...styles.field, flex: 1 }}>
          <label style={styles.label}>Category (optional)</label>
          <select name="category" value={form.category} onChange={handleChange} style={styles.select}>
            <option value="">Auto-detect via AI</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div style={{ ...styles.field, flex: 1 }}>
          <label style={styles.label}>Location</label>
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. Block A, Sector 12"
            style={styles.input}
          />
        </div>
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Photo / Video Proof</label>
        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => setFile(e.target.files[0])}
          style={styles.fileInput}
        />
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}

      <button onClick={handleSubmit} disabled={loading} style={{ ...styles.btn, opacity: loading ? 0.6 : 1 }}>
        {loading ? 'Submitting…' : 'Submit Complaint'}
      </button>

      <p style={styles.hint}>
        🤖 AI will auto-classify category and priority · 📡 IoT alerts are filed automatically
      </p>
    </div>
  );
}

const styles = {
  formBox: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '2rem',
    maxWidth: '680px',
    width: '100%',
  },
  formHeader: { marginBottom: '1.75rem' },
  formTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '1.5rem',
    fontWeight: 800,
    color: '#fff',
    margin: 0,
  },
  formSub: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.4)',
    fontSize: '0.875rem',
    marginTop: '4px',
  },
  field: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.25rem' },
  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '0.8rem',
    fontWeight: 500,
    color: 'rgba(255,255,255,0.55)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  textarea: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: '#fff',
    padding: '12px 14px',
    fontSize: '0.9rem',
    resize: 'vertical',
    outline: 'none',
  },
  input: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: '#fff',
    padding: '10px 14px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  fileInput: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(255,255,255,0.04)',
    border: '1px dashed rgba(255,255,255,0.2)',
    borderRadius: '8px',
    color: '#fff',
    padding: '10px 14px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  select: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: 'rgba(255,255,255,0.8)',
    padding: '10px 14px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
  },
  row: { display: 'flex', gap: '1rem' },
  errorBox: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    marginBottom: '1rem',
  },
  btn: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    background: '#00e5ff',
    color: '#0a0f1e',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 28px',
    fontSize: '0.9rem',
    cursor: 'pointer',
    letterSpacing: '0.02em',
    width: '100%',
    marginBottom: '1rem',
  },
  hint: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.25)',
    fontSize: '0.78rem',
    textAlign: 'center',
  },
  successBox: {
    background: 'rgba(16,185,129,0.08)',
    border: '1px solid rgba(16,185,129,0.25)',
    borderRadius: '16px',
    padding: '2.5rem',
    textAlign: 'center',
    maxWidth: '480px',
  },
  successIcon: {
    width: '56px',
    height: '56px',
    background: 'rgba(16,185,129,0.2)',
    border: '2px solid #10b981',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    color: '#10b981',
    margin: '0 auto 1.25rem',
  },
  successTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.4rem',
    color: '#fff',
    margin: '0 0 0.5rem',
  },
  successText: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.55)',
    fontSize: '0.9rem',
    lineHeight: 1.6,
    marginBottom: '1.5rem',
  },
};
