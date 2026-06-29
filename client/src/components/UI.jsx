import { useState } from 'react';
import { X, CircleCheck, CircleX, Info, Loader2 } from 'lucide-react';
import { G } from '../constants';

export function Pill({ children, color = G.accent, small }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        background: `${color}18`,
        color,
        border: `1px solid ${color}35`,
        borderRadius: 99,
        padding: small ? '2px 10px' : '4px 12px',
        fontSize: small ? 11 : 12,
        fontWeight: 600,
        letterSpacing: 0.02,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

export function Card({ children, onClick, hover = true, style = {}, glow, className = '' }) {
  const [hov, setHov] = useState(false);
  const base = 'cc-panel';
  const hoverCls = hover ? 'cc-panel--hover' : '';
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      onClick={onClick}
      onMouseEnter={() => hover && setHov(true)}
      onMouseLeave={() => hover && setHov(false)}
      className={`${base} ${hover ? hoverCls : ''} ${className}`.trim()}
      style={{
        borderRadius: 12,
        padding: '1.25rem',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: hov && hover && glow ? `0 8px 24px ${glow}18` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Btn({ children, onClick, variant = 'primary', size = 'md', disabled, loading, style = {}, type = 'button' }) {
  const [hov, setHov] = useState(false);
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    fontFamily: 'inherit',
    fontWeight: 600,
    borderRadius: 8,
    border: 'none',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'all .18s',
    opacity: disabled ? 0.5 : 1,
    fontSize: size === 'sm' ? 12 : 14,
    padding: size === 'sm' ? '6px 14px' : '10px 20px',
  };
  const variants = {
    primary: {
      background: hov ? G.accentB : G.accent,
      color: '#fff',
      boxShadow: hov ? '0 6px 22px rgba(5, 150, 105, 0.35)' : '0 2px 10px rgba(5, 150, 105, 0.22)',
    },
    ghost: {
      background: hov ? '#ecfdf5' : 'rgba(255,255,255,0.95)',
      color: G.textSec,
      border: `1px solid ${G.border}`,
    },
    danger: {
      background: hov ? '#dc2626' : 'rgba(239,68,68,0.12)',
      color: hov ? '#fff' : G.red,
      border: `1px solid rgba(248,113,113,0.35)`,
    },
    success: {
      background: hov ? '#059669' : 'rgba(16,185,129,0.12)',
      color: hov ? '#fff' : G.green,
      border: `1px solid rgba(52,211,153,0.35)`,
    },
    amber: {
      background: hov ? '#d97706' : 'rgba(245,158,11,0.12)',
      color: hov ? '#fff' : G.amber,
      border: `1px solid rgba(251,191,36,0.35)`,
    },
  };
  return (
    <button
      type={type}
      onClick={disabled || loading ? undefined : onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={disabled || loading}
      style={{ ...base, ...(variants[variant] || variants.primary), ...style }}
    >
      {loading ? <Loader2 size={16} className="cc-spin" strokeWidth={2.5} /> : null}
      {children}
    </button>
  );
}

export function Spinner({ size = 20, color = G.accent }) {
  return <Loader2 size={size} color={color} className="cc-spin" strokeWidth={2.5} />;
}

export function StatusBadge({ status }) {
  const cfg = {
    pending: { color: G.amber, label: 'Pending' },
    approved: { color: G.green, label: 'Approved' },
    rejected: { color: G.red, label: 'Rejected' },
    cancelled: { color: G.muted, label: 'Cancelled' },
    confirmed: { color: G.accent, label: 'Confirmed' },
    maintenance: { color: G.red, label: 'Maintenance' },
    active: { color: G.green, label: 'Available' },
  };
  const { color, label } = cfg[status] || { color: G.muted, label: status };
  return <Pill color={color} small>{label}</Pill>;
}

export function Modal({ open, onClose, title, children, width = 520 }) {
  if (!open) return null;
  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 78, 59, 0.35)',
        backdropFilter: 'blur(6px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="cc-panel cc-animate-in"
        style={{
          borderRadius: 14,
          padding: '1.75rem',
          width: '100%',
          maxWidth: width,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 24px 48px rgba(5, 150, 105, 0.12), 0 1px 0 rgba(255,255,255,0.9) inset',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: G.text }}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              background: '#f1f5f9',
              border: '1px solid var(--border)',
              color: G.textSec,
              width: 36,
              height: 36,
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const inputBase = {
  width: '100%',
  borderRadius: 10,
  padding: '11px 14px',
  color: G.text,
  fontSize: 14,
  fontFamily: 'inherit',
};

export function FInput({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: G.muted, marginBottom: 6, letterSpacing: 0.06 }}>
          {label.toUpperCase()}
        </label>
      )}
      <input
        {...props}
        className={`cc-input ${props.className || ''}`}
        style={{
          ...inputBase,
          border: `1px solid ${error ? G.red : G.border}`,
          background: '#ffffff',
          ...(props.style || {}),
        }}
      />
      {error && (
        <p style={{ color: G.red, fontSize: 11, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CircleX size={12} /> {error}
        </p>
      )}
    </div>
  );
}

export function FTextarea({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: G.muted, marginBottom: 6, letterSpacing: 0.06 }}>
          {label.toUpperCase()}
        </label>
      )}
      <textarea
        {...props}
        className={`cc-input ${props.className || ''}`}
        style={{
          ...inputBase,
          resize: 'vertical',
          border: `1px solid ${error ? G.red : G.border}`,
          background: '#ffffff',
          ...(props.style || {}),
        }}
      />
      {error && (
        <p style={{ color: G.red, fontSize: 11, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CircleX size={12} /> {error}
        </p>
      )}
    </div>
  );
}

export function FSelect({ label, error, children, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: G.muted, marginBottom: 6, letterSpacing: 0.06 }}>
          {label.toUpperCase()}
        </label>
      )}
      <select
        {...props}
        className={`cc-input ${props.className || ''}`}
        style={{
          ...inputBase,
          border: `1px solid ${error ? G.red : G.border}`,
          background: '#ffffff',
          cursor: 'pointer',
          ...(props.style || {}),
        }}
      >
        {children}
      </select>
      {error && (
        <p style={{ color: G.red, fontSize: 11, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CircleX size={12} /> {error}
        </p>
      )}
    </div>
  );
}

export function Alert({ type = 'success', children, onClose }) {
  const cfg = {
    success: { bg: 'rgba(16,185,129,0.1)', border: 'rgba(52,211,153,0.35)', color: G.green, Icon: CircleCheck },
    error: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(248,113,113,0.35)', color: G.red, Icon: CircleX },
    info: { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.3)', color: G.accent, Icon: Info },
  };
  const c = cfg[type] || cfg.info;
  const I = c.Icon;
  return (
    <div
      className="cc-animate-in"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 12,
        padding: '12px 16px',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        fontSize: 13,
        color: c.color,
      }}
    >
      <I size={18} strokeWidth={2} />
      <span style={{ flex: 1 }}>{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: c.color, cursor: 'pointer', padding: 4 }}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: IconCmp, title, sub, action }) {
  return (
    <div className="cc-panel" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: 12 }}>
      {IconCmp && (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16, color: 'var(--text-muted)', opacity: 0.5 }}>
          <IconCmp size={52} strokeWidth={1.25} />
        </div>
      )}
      <p style={{ fontSize: 16, fontWeight: 600, color: G.textSec, marginBottom: 6 }}>{title}</p>
      <p style={{ fontSize: 13, color: G.muted, marginBottom: action ? 20 : 0, maxWidth: 360, marginLeft: 'auto', marginRight: 'auto' }}>{sub}</p>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon: IconCmp, color = G.accent, sub, loading }) {
  return (
    <Card hover={false} glow={color}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: `linear-gradient(145deg, ${color}28, ${color}10)`,
            border: `1px solid ${color}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: 'none',
          }}
        >
          {IconCmp && <IconCmp size={22} color={color} strokeWidth={2} />}
        </div>
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: G.muted, letterSpacing: 0.08, textTransform: 'uppercase', marginBottom: 4 }}>{label}</p>
          {loading ? <Spinner size={22} color={color} /> : <p style={{ fontSize: 30, fontWeight: 800, color, lineHeight: 1, letterSpacing: '-0.02em' }}>{value}</p>}
          {sub && <p style={{ fontSize: 11, color: G.muted, marginTop: 4 }}>{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

export function TabBar({ children, style }) {
  return (
    <div
      className="cc-panel"
      style={{
        display: 'flex',
        gap: 4,
        padding: 5,
        width: 'fit-content',
        borderRadius: 10,
        marginBottom: 20,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function TabButton({ active, accent = G.accent, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={active ? '' : 'tab-pill tab-pill--inactive'}
      style={{
        padding: '8px 18px',
        borderRadius: 10,
        border: 'none',
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 600,
        fontFamily: 'inherit',
        transition: 'all .2s',
        background: active ? accent : 'transparent',
        color: active ? '#fff' : undefined,
        boxShadow: active ? `0 4px 16px ${accent}40` : 'none',
      }}
    >
      {children}
    </button>
  );
}

export function PageHeader({ title, subtitle, aside }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
      <div>
        <h1 className="cc-page-title" style={{ marginBottom: subtitle ? 6 : 0 }}>
          {title}
        </h1>
        {subtitle && <p style={{ fontSize: 13, color: G.muted }}>{subtitle}</p>}
      </div>
      {aside}
    </div>
  );
}
