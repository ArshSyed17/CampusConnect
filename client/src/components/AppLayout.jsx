import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { NavBar } from './NavBar';
import { Spinner } from './UI';
import { G } from '../constants';

export function AppLayout() {
  const { user, authLoading, apiOk, logout, signingOut } = useAuth();

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Spinner size={40} />
        <p style={{ color: G.muted, fontSize: 14 }}>Loading session…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <NavBar user={user} onLogout={logout} signingOut={signingOut} apiOk={apiOk} />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <footer
        style={{
          textAlign: 'center',
          padding: '1.5rem',
          borderTop: '1px solid var(--border)',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(240,253,244,0.9) 100%)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <p style={{ fontSize: 12, color: G.muted }}>CampusConnect · ITM3206 Software Engineering · React + JSON Server</p>
      </footer>
    </div>
  );
}
