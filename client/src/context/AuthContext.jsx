import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);
const VISIT_KEY = 'rh_visit_active';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      // Enforce re-login when visiting the website again in a new tab/browser visit
      const activeVisit = sessionStorage.getItem(VISIT_KEY);
      if (!activeVisit) {
        await api.logout().catch(() => {});
        setUser(null);
        return;
      }
      const res = await api.me();
      setUser(res.user || null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const login = async (credentials) => {
    const res = await api.login(credentials);
    sessionStorage.setItem(VISIT_KEY, '1');
    setUser(res.user);
    return res;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    sessionStorage.setItem(VISIT_KEY, '1');
    setUser(res.user);
    return res;
  };

  const logout = async () => {
    sessionStorage.removeItem(VISIT_KEY);
    await api.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
