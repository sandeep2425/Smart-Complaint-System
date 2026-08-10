import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ComplaintForm from './components/ComplaintForm';
import { ROLES } from './utils/constants';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function NewComplaintPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <ComplaintForm onSuccess={() => {}} />
    </div>
  );
}

function LandingPage() {
  const { user } = useAuth();
  if (user) {
    if (user.role === ROLES.ADMIN) return <Navigate to="/admin" />;
    if (user.role === ROLES.STAFF) return <Navigate to="/staff" />;
    return <Navigate to="/dashboard" />;
  }
  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', padding: '2rem' }}>
      <div style={{ position: 'absolute', width: '700px', height: '700px', background: 'radial-gradient(circle, rgba(0,229,255,0.05) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: '3.5rem', fontWeight: 800, color: '#fff', textAlign: 'center', margin: 0, lineHeight: 1.1 }}>
        AI & IoT Smart<br />
        <span style={{ color: '#00e5ff' }}>Civic Complaints</span>
      </h1>
      <p style={{ fontFamily: "'DM Sans', sans-serif", color: 'rgba(255,255,255,0.45)', fontSize: '1.1rem', textAlign: 'center', maxWidth: '540px', lineHeight: 1.6 }}>
        Intelligent complaint routing powered by NLP classification and real-time IoT sensor alerts from ESP32 devices deployed across the city.
      </p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <a href="/register" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, background: '#00e5ff', color: '#0a0f1e', textDecoration: 'none', borderRadius: '8px', padding: '12px 28px', fontSize: '0.95rem' }}>
          Get Started
        </a>
        <a href="/login" style={{ fontFamily: "'DM Sans', sans-serif", border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)', textDecoration: 'none', borderRadius: '8px', padding: '12px 28px', fontSize: '0.95rem' }}>
          Sign In
        </a>
      </div>
      <div style={{ display: 'flex', gap: '2.5rem', marginTop: '1rem' }}>
        {['🤖 AI Classification', '📡 IoT Integration', '🔐 Role-Based Access', '📊 Live Analytics'].map((f) => (
          <span key={f} style={{ fontFamily: "'DM Sans'", fontSize: '0.82rem', color: 'rgba(255,255,255,0.3)' }}>{f}</span>
        ))}
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontFamily: "'Syne', sans-serif", color: '#00e5ff', fontSize: '1rem', letterSpacing: '0.1em' }}>Loading…</span>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div style={{ background: '#0a0f1e', minHeight: '100vh' }}>
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={
              <ProtectedRoute roles={[ROLES.USER]}>
                <UserDashboard />
              </ProtectedRoute>
            } />

            <Route path="/complaint/new" element={
              <ProtectedRoute roles={[ROLES.USER]}>
                <NewComplaintPage />
              </ProtectedRoute>
            } />

            <Route path="/staff" element={
              <ProtectedRoute roles={[ROLES.STAFF]}>
                <StaffDashboard />
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
