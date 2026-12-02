import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PublicUser } from '../../services/authService';
import * as authService from '../../services/authService';

interface AuthContextValue {
  user: PublicUser | null;
  /** True while the initial getMe() check is running. */
  loading: boolean;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (
    name: string,
    email: string,
    password: string,
    role: 'patient' | 'pharmacy'
  ) => Promise<PublicUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On first mount, restore the session from the fake token.
  useEffect(() => {
    let cancelled = false;
    authService
      .getMe()
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const u = await authService.login(email, password);
    setUser(u);
    return u;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: 'patient' | 'pharmacy'
  ) => {
    const u = await authService.register(name, email, password, role);
    setUser(u);
    return u;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook used by pages/components to read the current user. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
