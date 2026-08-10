import React, { useEffect, useState } from 'react';
import { complaintService } from '../services/complaintService';
import ComplaintCard from '../components/ComplaintCard';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, DEPT_COLORS, STATUS_COLORS } from '../utils/constants';
import { groupComplaints } from '../utils/groupComplaints';

const STATUSES = ['ALL', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

export default function StaffDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await complaintService.getStaffComplaints();
      setComplaints(data);
    } catch { setComplaints([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (complaint, status, file) => {
    try {
      const ids = complaint.groupedIds || [complaint.id];
      await Promise.all(ids.map(id => complaintService.updateStatus(id, status, file)));
      load();
    } catch {}
  };

  let filtered = filter === 'ALL' ? complaints : complaints.filter(c => c.status === filter);
  if (search.trim()) {
    filtered = filtered.filter(c =>
      c.description?.toLowerCase().includes(search.toLowerCase()) ||
      c.category?.toLowerCase().includes(search.toLowerCase()) ||
      c.location?.toLowerCase().includes(search.toLowerCase())
    );
  }

  const groupedFiltered = groupComplaints(filtered);

  const myDept = user?.department || 'General';
  const myDeptComplaints = complaints.filter(c => c.department === myDept);
  const generalComplaints = complaints.filter(c => c.department === 'General' && c.department !== myDept);
  const assignedToMe = complaints.filter(c => c.assignedTo?.id === user?.id);
  const pending = complaints.filter(c => ['OPEN', 'ASSIGNED', 'IN_PROGRESS'].includes(c.status)).length;
  const resolved = complaints.filter(c => c.status === 'RESOLVED').length;

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{ ...s.deptBadge, background: DEPT_COLORS[myDept] || '#6b7280' }}>
              {myDept}
            </span>
            <span style={s.roleTag}>STAFF</span>
          </div>
          <h1 style={s.title}>Department Queue</h1>
          <p style={s.sub}>{user?.name} · You see {myDept} complaints + all General complaints</p>
        </div>
      </div>

      {/* Stats */}
      <div style={s.statRow}>
        {[
          { label: 'Total in Queue', value: complaints.length, color: '#00e5ff' },
          { label: `${myDept} Specific`, value: myDeptComplaints.length, color: DEPT_COLORS[myDept] || '#6b7280' },
          { label: 'General', value: generalComplaints.length, color: '#6b7280' },
          { label: 'Assigned to Me', value: assignedToMe.length, color: '#8b5cf6' },
          { label: 'Pending', value: pending, color: '#f59e0b' },
          { label: 'Resolved', value: resolved, color: '#10b981' },
        ].map(stat => (
          <div key={stat.label} style={s.statCard}>
            <span style={{ ...s.statValue, color: stat.color }}>{stat.value}</span>
            <span style={s.statLabel}>{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Flow Info Banner */}
      <div style={s.flowBanner}>
        <span style={s.flowIcon}>🔄</span>
        <span style={s.flowText}>
          <strong>Complaint Flow:</strong> User files complaint → AI auto-classifies & routes to your department → You update status → User gets notified. 
          General complaints are visible to all staff.
        </span>
      </div>

      {/* Toolbar */}
      <div style={s.toolbar}>
        <div style={s.tabs}>
          {STATUSES.map(st => (
            <button key={st} onClick={() => setFilter(st)}
              style={{ ...s.tab, ...(filter === st ? s.tabActive : {}) }}>
              {st.replace('_', ' ')}
              <span style={s.tabCount}>
                {st === 'ALL' ? complaints.length : complaints.filter(c => c.status === st).length}
              </span>
            </button>
          ))}
        </div>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search complaints…" style={s.search} />
      </div>

      {/* Complaints Grid */}
      {loading ? (
        <div style={s.empty}>Loading your department queue…</div>
      ) : groupedFiltered.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>✅</div>
          No complaints in this view.
        </div>
      ) : (
        <div style={s.grid}>
          {groupedFiltered.map(c => (
            <div key={c.id} style={{ position: 'relative' }}>
              {/* Tag if it's a General complaint */}
              {c.department === 'General' && myDept !== 'General' && (
                <div style={s.generalTag}>GENERAL</div>
              )}
              {/* Tag if assigned directly to me */}
              {c.assignedTo?.id === user?.id && (
                <div style={s.assignedTag}>ASSIGNED TO ME</div>
              )}
              <ComplaintCard complaint={c} role="STAFF" onStatusChange={handleStatusChange} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0a0f1e', padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
  header: { marginBottom: '1.5rem' },
  title: { fontFamily: "'Syne', sans-serif", fontSize: '2rem', fontWeight: 800, color: '#fff', margin: 0 },
  sub: { fontFamily: "'DM Sans', sans-serif", color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginTop: '4px' },
  deptBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '0.72rem', fontWeight: 700, color: '#fff', padding: '3px 10px', borderRadius: '20px', letterSpacing: '0.05em' },
  roleTag: { fontFamily: "'DM Sans', sans-serif", fontSize: '0.72rem', fontWeight: 700, color: '#00e5ff', border: '1px solid rgba(0,229,255,0.4)', padding: '3px 10px', borderRadius: '20px', letterSpacing: '0.08em' },
  statRow: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.75rem', marginBottom: '1rem' },
  statCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '4px' },
  statValue: { fontFamily: "'Syne', sans-serif", fontSize: '1.6rem', fontWeight: 800 },
  statLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  flowBanner: { background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.15)', borderRadius: '10px', padding: '0.85rem 1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '10px' },
  flowIcon: { fontSize: '1.1rem', flexShrink: 0 },
  flowText: { fontFamily: "'DM Sans', sans-serif", fontSize: '0.83rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' },
  tabs: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  tab: { fontFamily: "'DM Sans', sans-serif", background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.76rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
  tabActive: { background: 'rgba(0,229,255,0.1)', borderColor: 'rgba(0,229,255,0.4)', color: '#00e5ff' },
  tabCount: { background: 'rgba(255,255,255,0.08)', borderRadius: '10px', padding: '1px 6px', fontSize: '0.7rem' },
  search: { fontFamily: "'DM Sans', sans-serif", background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', padding: '8px 14px', fontSize: '0.87rem', outline: 'none', width: '220px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' },
  empty: { fontFamily: "'DM Sans', sans-serif", color: 'rgba(255,255,255,0.35)', textAlign: 'center', padding: '4rem 2rem', fontSize: '0.95rem' },
  generalTag: { position: 'absolute', top: '8px', right: '8px', zIndex: 2, background: 'rgba(107,114,128,0.8)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', letterSpacing: '0.06em' },
  assignedTag: { position: 'absolute', top: '8px', right: '8px', zIndex: 2, background: 'rgba(139,92,246,0.8)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', letterSpacing: '0.06em' },
};
