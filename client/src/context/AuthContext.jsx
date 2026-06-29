import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { FB, pingApi } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [apiOk, setApiOk] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const unsub = FB.onAuthChange((u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let alive = true;
    const tick = () => pingApi().then((ok) => alive && setApiOk(ok));
    tick();
    const id = setInterval(tick, 8000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const login = useCallback((u) => setUser(u), []);

  const logout = useCallback(async () => {
    setSigningOut(true);
    await FB.signOut();
    setUser(null);
    setSigningOut(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, authLoading, apiOk, login, logout, signingOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
