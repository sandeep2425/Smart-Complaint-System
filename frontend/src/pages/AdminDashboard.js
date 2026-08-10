import React, { useEffect, useState, useCallback } from 'react';
import { complaintService } from '../services/complaintService';
import ComplaintCard from '../components/ComplaintCard';
import { DepartmentBarChart, StatusPieChart, ResolutionLineChart } from '../components/DashboardCharts';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, DEPT_COLORS } from '../utils/constants';
import { groupComplaints } from '../utils/groupComplaints';

const TABS = ['Overview', 'All Complaints', 'User Management', 'IoT Alerts'];
const STATUSES_FILTER = ['ALL', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [activeTab, setActiveTab] = useState('Overview');
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  // Assign modal
  const [assignModal, setAssignModal] = useState(null); // { complaint }
  const [assignDept, setAssignDept] = useState('');
  const [assignStaffId, setAssignStaffId] = useState('');
  // Create user modal
  const [createModal, setCreateModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'STAFF', department: '' });
  const [createMsg, setCreateMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [all, analy, staff, users] = await Promise.all([
        complaintService.getAllComplaints(),
        complaintService.getAnalytics(),
        complaintService.getAllStaff(),
        complaintService.getAllUsers(),
      ]);
      setComplaints(all);
      setAnalytics(analy);
      setStaffList(staff);
      setUserList(users);
    } catch (e) {
      console.error(e);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = async (complaint, status, file) => {
    try {
      const ids = complaint.groupedIds || [complaint.id];
      await Promise.all(ids.map(id => complaintService.updateStatus(id, status, file)));
      load();
    } catch {}
  };

  const handleAssignSubmit = async () => {
    if (!assignModal) return;
    try {
      const payload = {};
      if (assignDept) payload.department = assignDept;
      if (assignStaffId) payload.staffId = parseInt(assignStaffId);
      const ids = assignModal.complaint.groupedIds || [assignModal.complaint.id];
      await Promise.all(ids.map(id => complaintService.assignComplaint(id, payload)));
      setAssignModal(null); setAssignDept(''); setAssignStaffId('');
      load();
    } catch (e) { alert('Assignment failed: ' + e.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try { await complaintService.deleteComplaint(id); load(); } catch {}
  };

  const handleRoleChange = async (id, role) => {
    try { await complaintService.changeRole(id, role); load(); } catch {}
  };

  const handleDeptChange = async (id, dept) => {
    try { await complaintService.changeDepartment(id, dept); load(); } catch {}
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await complaintService.deleteUser(id); load(); } catch {}
  };

  const handleCreateUser = async () => {
    try {
      await complaintService.createUser(newUser);
      setCreateMsg('✅ User created!');
      setNewUser({ name: '', email: '', password: '', role: 'STAFF', department: '' });
      setTimeout(() => { setCreateModal(false); setCreateMsg(''); load(); }, 1200);
    } catch (e) { setCreateMsg('❌ ' + (e.response?.data?.message || e.message)); }
  };

  // Filter complaints
  let listComplaints = complaints;
  if (activeTab === 'IoT Alerts') listComplaints = complaints.filter(c => c.source === 'IOT');
  if (statusFilter !== 'ALL') listComplaints = listComplaints.filter(c => c.status === statusFilter);
  if (deptFilter !== 'ALL') listComplaints = listComplaints.filter(c => c.department === deptFilter);

  const groupedComplaints = groupComplaints(listComplaints);

  const totalC = complaints.length;
  const openUnassigned = complaints.filter(c => c.status === 'OPEN' && !c.assignedTo).length;
  const iotC = complaints.filter(c => c.source === 'IOT').length;
  const urgentC = complaints.filter(c => c.priority === 'URGENT' && !['RESOLVED', 'CLOSED'].includes(c.status)).length;
  const resolvedC = complaints.filter(c => c.status === 'RESOLVED').length;

  const baseDepts = ['Water Department', 'Sanitation', 'Electricity', 'Transport', 'Maintenance', 'General'];
  const dynamicDepartments = [...new Set([...baseDepts, ...userList.map(u => u.department).filter(Boolean)])];

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <span style={s.rolePill}>ADMIN</span>
          <h1 style={s.title}>Control Center</h1>
          <p style={s.sub}>Full system oversight · {user?.name}</p>
        </div>
        <div style={s.live}><span style={s.liveDot} /> Live</div>
      </div>

      {/* KPI Row */}
      <div style={s.kpiRow}>
        {[
          { label: 'Total Complaints', value: totalC, color: '#00e5ff', icon: '📋' },
          { label: 'Open / Unassigned', value: openUnassigned, color: '#f59e0b', icon: '⚠️' },
          { label: 'IoT Auto-Filed', value: iotC, color: '#a78bfa', icon: '📡' },
          { label: 'Urgent Pending', value: urgentC, color: '#ef4444', icon: '🔴' },
          { label: 'Resolved', value: resolvedC, color: '#10b981', icon: '✅' },
          { label: 'Avg Resolution', value: analytics ? `${analytics.avgResolutionHours}h` : '—', color: '#10b981', icon: '⏱️' },
        ].map(k => (
          <div key={k.label} style={s.kpiCard}>
            <span style={s.kpiIcon}>{k.icon}</span>
            <span style={{ ...s.kpiValue, color: k.color }}>{k.value}</span>
            <span style={s.kpiLabel}>{k.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={s.tabRow}>
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{ ...s.tab, ...(activeTab === t ? s.tabActive : {}) }}>
            {t}
            {t === 'User Management' && <span style={s.tabBadge}>{userList.length}</span>}
            {t === 'All Complaints' && <span style={s.tabBadge}>{complaints.length}</span>}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {activeTab === 'Overview' && (
        <div>
          {/* Department breakdown */}
          <div style={s.sectionTitle}>Complaints by Department</div>
          <div style={s.deptGrid}>
            {dynamicDepartments.map(dept => {
              const cnt = complaints.filter(c => c.department === dept).length;
              const open = complaints.filter(c => c.department === dept && c.status === 'OPEN').length;
              const resolved = complaints.filter(c => c.department === dept && c.status === 'RESOLVED').length;
              const staff = staffList.filter(u => u.department === dept);
              return (
                <div key={dept} style={s.deptCard}>
                  <div style={{ ...s.deptDot, background: DEPT_COLORS[dept] || '#6b7280' }} />
                  <div style={s.deptName}>{dept}</div>
                  <div style={s.deptStats}>
                    <span style={{ color: '#00e5ff' }}>{cnt} total</span>
                    <span style={{ color: '#f59e0b' }}>{open} open</span>
                    <span style={{ color: '#10b981' }}>{resolved} resolved</span>
                  </div>
                  <div style={s.deptStaff}>
                    {staff.length > 0
                      ? staff.map(u => <span key={u.id} style={s.staffChip}>{u.name}</span>)
                      : <span style={s.noStaff}>No staff assigned</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          {analytics && (
            <div style={s.chartsRow}>
              <div style={s.chartBox}>
                <div style={s.chartTitle}>By Department</div>
                <DepartmentBarChart data={analytics.departmentCounts} />
              </div>
              <div style={s.chartBox}>
                <div style={s.chartTitle}>Status Breakdown</div>
                <StatusPieChart data={analytics.statusCounts} />
              </div>
              <div style={s.chartBox}>
                <div style={s.chartTitle}>Weekly Trend</div>
                <ResolutionLineChart data={analytics.weeklyData} />
              </div>
            </div>
          )}

          {/* Unassigned alerts */}
          {openUnassigned > 0 && (
            <div style={s.alertBanner}>
              ⚠️ <strong>{openUnassigned} complaint{openUnassigned > 1 ? 's' : ''}</strong> are open and unassigned. Go to <em>All Complaints</em> → filter by OPEN to assign them.
            </div>
          )}
        </div>
      )}

      {/* ── ALL COMPLAINTS TAB ── */}
      {(activeTab === 'All Complaints' || activeTab === 'IoT Alerts') && (
        <div>
          <div style={s.filterRow}>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={s.select}>
              {STATUSES_FILTER.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} style={s.select}>
              <option value="ALL">All Departments</option>
              {dynamicDepartments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <span style={s.filterCount}>{groupedComplaints.length} groups ({listComplaints.length} total)</span>
          </div>

          {loading ? <div style={s.empty}>Loading…</div> : groupedComplaints.length === 0
            ? <div style={s.empty}>No complaints match the filter.</div>
            : (
              <div style={s.grid}>
                {groupedComplaints.map(c => (
                  <div key={c.id} style={{ position: 'relative' }}>
                    {/* Assigned-to label */}
                    {c.assignedTo && (
                      <div style={s.assignedLabel}>👤 {c.assignedTo.name} · {c.assignedTo.department}</div>
                    )}
                    {!c.assignedTo && c.status === 'OPEN' && (
                      <div style={s.unassignedLabel}>⚠️ Unassigned</div>
                    )}
                    <ComplaintCard complaint={c} role="ADMIN" onStatusChange={handleStatusChange} />
                    {/* Action buttons */}
                    <div style={s.cardActions}>
                      <button style={s.assignBtn} onClick={() => { setAssignModal({ complaint: c }); setAssignDept(c.department || ''); setAssignStaffId(''); }}>
                        🔀 Assign / Reassign
                      </button>
                      <button style={s.deleteBtn} onClick={() => handleDelete(c.id)}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>
      )}

      {/* ── USER MANAGEMENT TAB ── */}
      {activeTab === 'User Management' && (
        <div>
          <div style={s.umHeader}>
            <div style={s.sectionTitle}>All Users</div>
            <button style={s.createBtn} onClick={() => setCreateModal(true)}>+ Create Staff / Admin</button>
          </div>
          <div style={s.userTable}>
            <div style={s.tableHead}>
              <span>Name</span><span>Email</span><span>Role</span><span>Department</span><span>Actions</span>
            </div>
            {userList.map(u => (
              <div key={u.id} style={s.tableRow}>
                <span style={s.userName}>{u.name}</span>
                <span style={s.userEmail}>{u.email}</span>
                <select value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)} style={s.roleSelect}>
                  <option value="USER">USER</option>
                  <option value="STAFF">STAFF</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <select value={u.department || ''} onChange={e => handleDeptChange(u.id, e.target.value)} style={s.deptSelect}>
                  <option value="">— None —</option>
                  {dynamicDepartments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <button style={s.delUserBtn} onClick={() => handleDeleteUser(u.id)}>🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── ASSIGN MODAL ── */}
      {assignModal && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <h3 style={s.modalTitle}>Assign Complaint</h3>
            <label style={s.label}>Department</label>
            <select value={assignDept} onChange={e => setAssignDept(e.target.value)} style={s.modalSelect}>
              <option value="">— Keep current —</option>
              {dynamicDepartments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <label style={s.label}>Assign to Staff (optional)</label>
            <select value={assignStaffId} onChange={e => setAssignStaffId(e.target.value)} style={s.modalSelect}>
              <option value="">— Auto (first in dept) —</option>
              {staffList.map(st => (
                <option key={st.id} value={st.id}>{st.name} · {st.department || 'No dept'}</option>
              ))}
            </select>
            <div style={s.modalBtns}>
              <button style={s.confirmBtn} onClick={handleAssignSubmit}>Confirm</button>
              <button style={s.cancelBtn} onClick={() => setAssignModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ── CREATE USER MODAL ── */}
      {createModal && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <h3 style={s.modalTitle}>Create New User</h3>
            {['name', 'email', 'password'].map(field => (
              <input key={field} type={field === 'password' ? 'password' : 'text'}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                value={newUser[field]} onChange={e => setNewUser(p => ({ ...p, [field]: e.target.value }))}
                style={s.modalInput} />
            ))}
            <select value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))} style={s.modalSelect}>
              <option value="USER">USER</option>
              <option value="STAFF">STAFF</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            {newUser.role === 'STAFF' && (
              <>
                <input list="dept-list" value={newUser.department} onChange={e => setNewUser(p => ({ ...p, department: e.target.value }))} style={s.modalInput} placeholder="Type or select department" />
                <datalist id="dept-list">
                  {dynamicDepartments.map(d => <option key={d} value={d} />)}
                </datalist>
              </>
            )}
            {createMsg && <div style={s.createMsg}>{createMsg}</div>}
            <div style={s.modalBtns}>
              <button style={s.confirmBtn} onClick={handleCreateUser}>Create</button>
              <button style={s.cancelBtn} onClick={() => { setCreateModal(false); setCreateMsg(''); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0a0f1e', padding: '2rem', maxWidth: '1300px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' },
  rolePill: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.7rem', fontWeight: 700, color: '#00e5ff', border: '1px solid rgba(0,229,255,0.4)', padding: '3px 10px', borderRadius: '20px', letterSpacing: '0.08em', display: 'inline-block', marginBottom: '6px' },
  title: { fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: '#fff', margin: 0 },
  sub: { fontFamily: "'DM Sans',sans-serif", color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginTop: '4px' },
  live: { fontFamily: "'DM Sans',sans-serif", display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.85rem' },
  liveDot: { width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' },
  kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' },
  kpiCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '4px' },
  kpiIcon: { fontSize: '1.2rem' },
  kpiValue: { fontFamily: "'Syne',sans-serif", fontSize: '1.6rem', fontWeight: 800 },
  kpiLabel: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  tabRow: { display: 'flex', gap: '8px', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '0.5rem' },
  tab: { fontFamily: "'DM Sans',sans-serif", background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', padding: '8px 16px', fontSize: '0.88rem', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' },
  tabActive: { background: 'rgba(0,229,255,0.1)', color: '#00e5ff' },
  tabBadge: { background: 'rgba(255,255,255,0.1)', borderRadius: '10px', padding: '1px 7px', fontSize: '0.72rem' },
  sectionTitle: { fontFamily: "'Syne',sans-serif", fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' },
  deptGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' },
  deptCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', padding: '1rem' },
  deptDot: { width: '10px', height: '10px', borderRadius: '50%', marginBottom: '8px' },
  deptName: { fontFamily: "'Syne',sans-serif", fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '6px' },
  deptStats: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '8px' },
  deptStaff: { display: 'flex', flexWrap: 'wrap', gap: '4px' },
  staffChip: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.68rem', background: 'rgba(0,229,255,0.1)', color: '#00e5ff', borderRadius: '10px', padding: '2px 8px' },
  noStaff: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.68rem', color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' },
  chartsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' },
  chartBox: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '1.25rem' },
  chartTitle: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' },
  alertBanner: { fontFamily: "'DM Sans',sans-serif", background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '10px', padding: '0.85rem 1.2rem', color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' },
  filterRow: { display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap' },
  select: { fontFamily: "'DM Sans',sans-serif", background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', padding: '7px 12px', fontSize: '0.85rem', outline: 'none', cursor: 'pointer' },
  filterCount: { fontFamily: "'DM Sans',sans-serif", color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', marginLeft: 'auto' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' },
  empty: { fontFamily: "'DM Sans',sans-serif", color: 'rgba(255,255,255,0.35)', textAlign: 'center', padding: '4rem 2rem', fontSize: '0.95rem' },
  assignedLabel: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.72rem', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '3px 10px', borderRadius: '6px 6px 0 0', borderTop: '1px solid rgba(16,185,129,0.2)', borderLeft: '1px solid rgba(16,185,129,0.2)', borderRight: '1px solid rgba(16,185,129,0.2)' },
  unassignedLabel: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.72rem', color: '#f59e0b', background: 'rgba(245,158,11,0.1)', padding: '3px 10px', borderRadius: '6px 6px 0 0', borderTop: '1px solid rgba(245,158,11,0.2)', borderLeft: '1px solid rgba(245,158,11,0.2)', borderRight: '1px solid rgba(245,158,11,0.2)' },
  cardActions: { display: 'flex', gap: '6px', marginTop: '6px' },
  assignBtn: { fontFamily: "'DM Sans',sans-serif", flex: 1, background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.2)', color: '#00e5ff', borderRadius: '6px', padding: '7px', fontSize: '0.78rem', cursor: 'pointer' },
  deleteBtn: { background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', borderRadius: '6px', padding: '7px 10px', fontSize: '0.85rem', cursor: 'pointer' },
  umHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  createBtn: { fontFamily: "'DM Sans',sans-serif", background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.3)', color: '#00e5ff', borderRadius: '8px', padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer' },
  userTable: { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', overflow: 'hidden' },
  tableHead: { display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1.5fr 0.5fr', gap: '12px', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.04)', fontFamily: "'DM Sans',sans-serif", fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  tableRow: { display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1.5fr 0.5fr', gap: '12px', padding: '0.75rem 1rem', borderTop: '1px solid rgba(255,255,255,0.04)', alignItems: 'center' },
  userName: { fontFamily: "'DM Sans',sans-serif", color: '#fff', fontSize: '0.88rem' },
  userEmail: { fontFamily: "'DM Sans',sans-serif", color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis' },
  roleSelect: { fontFamily: "'DM Sans',sans-serif", background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', padding: '4px 8px', fontSize: '0.8rem', outline: 'none', cursor: 'pointer' },
  deptSelect: { fontFamily: "'DM Sans',sans-serif", background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', padding: '4px 8px', fontSize: '0.8rem', outline: 'none', cursor: 'pointer' },
  delUserBtn: { background: 'none', border: 'none', color: 'rgba(239,68,68,0.7)', cursor: 'pointer', fontSize: '1rem' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '2rem', width: '380px', display: 'flex', flexDirection: 'column', gap: '12px' },
  modalTitle: { fontFamily: "'Syne',sans-serif", color: '#fff', fontSize: '1.1rem', fontWeight: 700, margin: 0 },
  label: { fontFamily: "'DM Sans',sans-serif", color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', marginBottom: '-6px' },
  modalSelect: { fontFamily: "'DM Sans',sans-serif", background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', padding: '9px 12px', fontSize: '0.88rem', outline: 'none', cursor: 'pointer' },
  modalInput: { fontFamily: "'DM Sans',sans-serif", background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', padding: '9px 12px', fontSize: '0.88rem', outline: 'none' },
  modalBtns: { display: 'flex', gap: '8px', marginTop: '4px' },
  confirmBtn: { fontFamily: "'DM Sans',sans-serif", flex: 1, background: 'rgba(0,229,255,0.15)', border: '1px solid rgba(0,229,255,0.35)', color: '#00e5ff', borderRadius: '8px', padding: '10px', fontSize: '0.88rem', cursor: 'pointer', fontWeight: 600 },
  cancelBtn: { fontFamily: "'DM Sans',sans-serif", flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', borderRadius: '8px', padding: '10px', fontSize: '0.88rem', cursor: 'pointer' },
  createMsg: { fontFamily: "'DM Sans',sans-serif", fontSize: '0.85rem', color: '#10b981', textAlign: 'center' },
};
