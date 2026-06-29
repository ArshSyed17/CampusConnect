import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, Sparkles, ShieldCheck } from 'lucide-react';
import { G, APP_TAGLINE_NAV } from '../constants';
import { Btn, Pill } from './UI';

const linkClass = ({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`;

export function NavBar({ user, onLogout, signingOut, apiOk }) {
  const items = [
    { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { to: '/booking', label: 'Booking', Icon: CalendarDays },
    { to: '/events', label: 'Events', Icon: Sparkles },
    ...(user.role === 'admin' ? [{ to: '/admin', label: 'Admin', Icon: ShieldCheck }] : []),
  ];

  return (
    <nav className="cc-nav" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 1.25rem', position: 'sticky', top: 0, zIndex: 200, minHeight: 60 }}>
      <NavLink
        to="/dashboard"
        className="nav-link"
        style={{ marginRight: 16, flexShrink: 0, textDecoration: 'none', gap: 12, alignItems: 'center', display: 'inline-flex' }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            background: 'linear-gradient(145deg, #34d399 0%, #059669 50%, #047857 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(5, 150, 105, 0.3), 0 1px 0 rgba(255,255,255,0.35) inset',
            border: '1px solid rgba(255,255,255,0.4)',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 800, color: '#fff', letterSpacing: '-0.03em' }}>CC</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
          <span className="cc-logo-text" style={{ fontSize: 16, lineHeight: 1.2 }}>
            CampusConnect
          </span>
          <span className="cc-tagline--nav">{APP_TAGLINE_NAV}</span>
        </div>
        {apiOk && (
          <span
            style={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: 0.08,
              textTransform: 'uppercase',
              background: 'rgba(16, 185, 129, 0.15)',
              color: G.accent,
              border: '1px solid rgba(16, 185, 129, 0.28)',
              borderRadius: 99,
              padding: '2px 8px',
              flexShrink: 0,
            }}
          >
            Live
          </span>
        )}
      </NavLink>

      {items.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={linkClass} end={to === '/dashboard'}>
          <Icon size={17} strokeWidth={2} />
          {label}
        </NavLink>
      ))}

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 14 }}>
        <Pill color={user.role === 'admin' ? G.amber : G.accent} small>
          {user.role === 'admin' ? 'Administrator' : 'Student'}
        </Pill>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: `linear-gradient(145deg, ${G.accent}, ${G.teal})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 13,
            fontWeight: 700,
            color: '#fff',
            flexShrink: 0,
            boxShadow: '0 4px 14px rgba(5, 150, 105, 0.28), 0 1px 0 rgba(255,255,255,0.25) inset',
            border: '1px solid rgba(255,255,255,0.35)',
          }}
          title={user.email}
        >
          {(user.name || '?').charAt(0).toUpperCase()}
        </div>
        <Btn variant="ghost" size="sm" onClick={onLogout} loading={signingOut}>
          Sign out
        </Btn>
      </div>
    </nav>
  );
}
