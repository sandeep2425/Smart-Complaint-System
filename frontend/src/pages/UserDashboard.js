import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import ComplaintCard from '../components/ComplaintCard';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['ALL', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export default function UserDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await complaintService.getMyComplaints();
      setComplaints(data);
    } catch { setComplaints([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'ALL' ? complaints : complaints.filter((c) => c.status === filter);

  const stats = {
    total: complaints.length,
    open: complaints.filter((c) => c.status === 'OPEN').length,
    inProgress: complaints.filter((c) => ['ASSIGNED', 'IN_PROGRESS'].includes(c.status)).length,
    resolved: complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length,
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>My Complaints</h1>
          <p style={styles.greeting}>Hello, <strong>{user?.name}</strong> — here's an overview of your reports.</p>
        </div>
        <Link to="/complaint/new" style={styles.newBtn}>+ New Complaint</Link>
      </div>

      {/* Stat cards */}
      <div style={styles.statRow}>
        {[
          { label: 'Total Filed', value: stats.total, color: '#00e5ff' },
          { label: 'Open', value: stats.open, color: '#f59e0b' },
          { label: 'In Progress', value: stats.inProgress, color: '#8b5cf6' },
          { label: 'Resolved', value: stats.resolved, color: '#10b981' },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={styles.tabs}>
        {STATUSES.map((s) => (
          <button
            key={s}
            style={{ ...styles.tab, ...(filter === s ? styles.tabActive : {}) }}
            onClick={() => setFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={styles.empty}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
          <p>No complaints in this category.</p>
          <Link to="/complaint/new" style={{ color: '#00e5ff' }}>File your first complaint →</Link>
        </div>
      ) : (
        <div style={styles.grid}>
          {filtered.map((c) => (
            <ComplaintCard key={c.id} complaint={c} role="USER" />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0a0f1e',
    padding: '2rem',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
  },
  pageTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '2rem',
    fontWeight: 800,
    color: '#fff',
    margin: 0,
  },
  greeting: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.45)',
    fontSize: '0.9rem',
    marginTop: '4px',
  },
  newBtn: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    background: '#00e5ff',
    color: '#0a0f1e',
    textDecoration: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontSize: '0.88rem',
    whiteSpace: 'nowrap',
  },
  statRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
    marginBottom: '2rem',
  },
  statCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '12px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '2rem',
    fontWeight: 800,
  },
  statLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '0.78rem',
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
  },
  tab: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.4)',
    borderRadius: '6px',
    padding: '6px 14px',
    fontSize: '0.78rem',
    cursor: 'pointer',
    fontWeight: 500,
    letterSpacing: '0.05em',
  },
  tabActive: {
    background: 'rgba(0,229,255,0.1)',
    borderColor: 'rgba(0,229,255,0.4)',
    color: '#00e5ff',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1rem',
  },
  empty: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
    padding: '4rem 2rem',
    fontSize: '0.95rem',
  },
};
