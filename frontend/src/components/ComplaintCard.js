import React, { useState } from 'react';
import { STATUS_COLORS, PRIORITY_COLORS, API_BASE_URL } from '../utils/constants';

export default function ComplaintCard({ complaint, onStatusChange, onAssign, role }) {
  const [resolutionFile, setResolutionFile] = useState(null);
  const [error, setError] = useState('');

  const {
    id, description, category, priority, status, source,
    department, createdAt, resolvedAt, location,
    userAttachment, resolutionAttachment, repeatCount
  } = complaint;

  const baseUrl = API_BASE_URL.replace('/api', '');

  const statusColor = STATUS_COLORS[status] || '#6b7280';
  const priorityColor = PRIORITY_COLORS[priority] || '#6b7280';

  const nextStatus = {
    OPEN: 'ASSIGNED',
    ASSIGNED: 'IN_PROGRESS',
    IN_PROGRESS: 'RESOLVED',
    RESOLVED: 'CLOSED',
  };

  return (
    <div style={styles.card}>
      {/* Top ribbon */}
      <div style={{ ...styles.ribbon, background: priorityColor }} />

      {repeatCount > 1 && (
        <div style={styles.repeatBadge}>
          🔥 Repeated {repeatCount} Times
        </div>
      )}

      <div style={styles.header}>
        <div style={styles.meta}>
          <span style={{ ...styles.badge, background: `${statusColor}20`, color: statusColor, border: `1px solid ${statusColor}40` }}>
            {status}
          </span>
          <span style={{ ...styles.badge, background: `${priorityColor}20`, color: priorityColor, border: `1px solid ${priorityColor}40` }}>
            {priority}
          </span>
          {source === 'IOT' && (
            <span style={styles.iotBadge}>📡 IoT</span>
          )}
        </div>
        <span style={styles.idLabel}>#{id}</span>
      </div>

      <p style={styles.description}>{description}</p>

      {(userAttachment || resolutionAttachment) && (
        <div style={styles.attachmentContainer}>
          {userAttachment && <AttachmentViewer url={`${baseUrl}${userAttachment}`} label="Issue Proof" />}
          {resolutionAttachment && <AttachmentViewer url={`${baseUrl}${resolutionAttachment}`} label="Resolution Proof" />}
        </div>
      )}

      <div style={styles.details}>
        {category && <Detail label="Category" value={category} />}
        {department && <Detail label="Department" value={department} />}
        {location && <Detail label="Location" value={location} />}
        <Detail label="Filed" value={new Date(createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
        {resolvedAt && <Detail label="Resolved" value={new Date(resolvedAt).toLocaleDateString('en-IN')} />}
      </div>

      {/* Action row for staff / admin */}
      {(role === 'STAFF' || role === 'ADMIN') && status !== 'CLOSED' && (
        <div style={styles.actions}>
          {onStatusChange && nextStatus[status] && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {nextStatus[status] === 'RESOLVED' && (
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) => { setResolutionFile(e.target.files[0]); setError(''); }}
                  style={styles.fileInput}
                />
              )}
              {error && <span style={{ color: '#ef4444', fontSize: '0.75rem', fontFamily: "'DM Sans'" }}>{error}</span>}
              <button
                style={styles.actionBtn}
                onClick={() => {
                  if (nextStatus[status] === 'RESOLVED' && !resolutionFile) {
                    setError('A photo or video is required to mark as RESOLVED.');
                    return;
                  }
                  setError('');
                  onStatusChange(complaint, nextStatus[status], resolutionFile);
                }}
              >
                → Mark {nextStatus[status].replace('_', ' ')}
              </button>
            </div>
          )}
          {role === 'ADMIN' && onAssign && (
            <select
              style={styles.select}
              defaultValue=""
              onChange={(e) => e.target.value && onAssign(id, e.target.value)}
            >
              <option value="" disabled>Assign dept…</option>
              {['Water Department', 'Sanitation', 'Electricity', 'Transport', 'Maintenance', 'General'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          )}
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
      <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontFamily: "'DM Sans'" }}>{label}:</span>
      <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem', fontFamily: "'DM Sans'" }}>{value}</span>
    </div>
  );
}

function AttachmentViewer({ url, label }) {
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" style={styles.viewFileBtn}>
      📎 View {label}
    </a>
  );
}

const styles = {
  card: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    padding: '1.25rem',
    position: 'relative',
    overflow: 'hidden',
    transition: 'border-color 0.2s, transform 0.2s',
  },
  ribbon: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
  },
  repeatBadge: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.75rem',
    fontWeight: 800,
    background: 'rgba(239, 68, 68, 0.15)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '4px',
    padding: '4px 8px',
    marginBottom: '1rem',
    display: 'inline-block',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  meta: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  badge: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.65rem',
    fontWeight: 700,
    letterSpacing: '0.05em',
    borderRadius: '4px',
    padding: '2px 8px',
  },
  iotBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '0.7rem',
    background: 'rgba(139,92,246,0.15)',
    color: '#a78bfa',
    border: '1px solid rgba(139,92,246,0.3)',
    borderRadius: '4px',
    padding: '2px 8px',
  },
  idLabel: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.2)',
    fontWeight: 700,
  },
  description: {
    fontFamily: "'DM Sans', sans-serif",
    color: 'rgba(255,255,255,0.85)',
    fontSize: '0.92rem',
    lineHeight: 1.55,
    marginBottom: '0.75rem',
  },
  details: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px 20px',
    marginBottom: '1rem',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    paddingTop: '0.75rem',
  },
  actionBtn: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(0,229,255,0.1)',
    border: '1px solid rgba(0,229,255,0.25)',
    color: '#00e5ff',
    borderRadius: '6px',
    padding: '6px 14px',
    fontSize: '0.8rem',
    cursor: 'pointer',
    fontWeight: 500,
  },
  select: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    color: 'rgba(255,255,255,0.7)',
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '0.8rem',
    cursor: 'pointer',
  },
  attachmentContainer: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginBottom: '1rem',
  },
  viewFileBtn: {
    fontFamily: "'DM Sans', sans-serif",
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.15)',
    color: '#fff',
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '0.8rem',
    textDecoration: 'none',
    transition: 'background 0.2s',
  },
  fileInput: {
    fontFamily: "'DM Sans', sans-serif",
    background: 'rgba(255,255,255,0.04)',
    border: '1px dashed rgba(255,255,255,0.2)',
    borderRadius: '6px',
    color: '#fff',
    padding: '6px 10px',
    fontSize: '0.8rem',
    outline: 'none',
  },
};
