import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FB } from '../api';
import { Btn, FInput, Alert } from '../components/UI';
import { G, APP_TAGLINE } from '../constants';

export default function LoginPage() {
  const { user, authLoading, login } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('student@uni.edu.my');
  const [pass, setPass] = useState('password123');
  const [name, setName] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  if (authLoading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async () => {
    setErr('');
    if (!email.match(/\.(edu\.my|ac\.my|edu)$/i)) {
      setErr('Use a university email (*.edu.my, *.ac.my, or *.edu)');
      return;
    }
    if (pass.length < 6) {
      setErr('Password must be at least 6 characters');
      return;
    }
    if (mode === 'register' && name.trim().length < 2) {
      setErr('Enter your full name');
      return;
    }
    setLoading(true);
    try {
      const u =
        mode === 'register' ? await FB.signUp(email, pass, name.trim(), role) : await FB.signIn(email, pass);
      login(u);
    } catch (e) {
      setErr(e.message || 'Authentication failed');
    }
    setLoading(false);
  };

  return (
    <div className="cc-login-shell" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 56,
                height: 56,
                borderRadius: 16,
                background: 'linear-gradient(145deg, #34d399 0%, #059669 45%, #047857 100%)',
                marginBottom: 16,
                boxShadow:
                  '0 8px 28px rgba(5, 150, 105, 0.35), 0 2px 0 rgba(255,255,255,0.35) inset, 0 -2px 0 rgba(4, 120, 87, 0.25) inset',
                border: '1px solid rgba(255,255,255,0.45)',
              }}
            >
              <span style={{ fontSize: 18, fontWeight: 800, color: '#fff', letterSpacing: '-0.04em', textShadow: '0 1px 2px rgba(0,0,0,0.12)' }}>
                CC
              </span>
            </div>
            <h1 className="cc-logo-text" style={{ fontSize: 30, marginBottom: 0 }}>
              CampusConnect
            </h1>
            <p className="cc-tagline">{APP_TAGLINE}</p>
          </div>

          <div
            className="cc-panel cc-animate-in"
            style={{
              borderRadius: 18,
              padding: '2rem',
              boxShadow: '0 8px 40px rgba(5, 150, 105, 0.1), 0 1px 0 rgba(255,255,255,0.9) inset',
            }}
          >
            <div
              className="cc-panel"
              style={{
                display: 'flex',
                padding: 5,
                borderRadius: 12,
                marginBottom: 22,
                background: 'linear-gradient(180deg, rgba(236,253,245,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                boxShadow: '0 1px 0 rgba(255,255,255,0.8) inset',
              }}
            >
              {['login', 'register'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    border: 'none',
                    borderRadius: 10,
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: 'inherit',
                    transition: 'all .2s',
                    background: mode === m ? `linear-gradient(145deg, ${G.accent}, ${G.accentB})` : 'transparent',
                    color: mode === m ? '#fff' : G.muted,
                    boxShadow: mode === m ? '0 4px 16px rgba(5,150,105,0.35)' : 'none',
                  }}
                >
                  {m === 'login' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>

            {mode === 'register' && (
              <FInput label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex Chong Wei Jie" />
            )}
            <FInput label="University email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@uni.edu.my" />
            <FInput label="Password" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Minimum 6 characters" />

            {mode === 'register' && (
              <>
                <p style={{ fontSize: 11, fontWeight: 600, color: G.muted, marginBottom: 10, letterSpacing: 0.08 }}>ROLE</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
                  {[
                    { r: 'student', label: 'Student' },
                    { r: 'admin', label: 'Admin' },
                  ].map(({ r, label }) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className="cc-panel cc-panel--hover"
                      style={{
                        borderRadius: 12,
                        padding: '16px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        border: `1px solid ${role === r ? G.accent : G.border}`,
                        background: role === r ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255,255,255,0.6)',
                        color: G.text,
                        fontFamily: 'inherit',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {err && (
              <Alert type="error" onClose={() => setErr('')}>
                {err}
              </Alert>
            )}

            <Btn onClick={submit} loading={loading} style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 15 }}>
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
