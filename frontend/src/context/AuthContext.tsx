import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'react-toastify';
import * as authService from '../services/auth.service';
import { setAccessToken, setSessionExpiredHandler } from '../services/api';
import type { AuthUser, Session } from '../types/auth';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean; // true while the session is restored after a page reload
  login: (session: Session) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// One shared call, so React StrictMode (which runs effects twice in dev)
// does not use the refresh cookie twice.
let restorePromise: Promise<Session> | null = null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    restorePromise ??= authService.refreshSession();
    restorePromise
      .then((session) => {
        setAccessToken(session.accessToken);
        setUser(session.user);
      })
      .catch(() => clearSession())
      .finally(() => setIsLoading(false));
  }, [clearSession]);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearSession();
      toast.warning('Your session has expired. Please log in again.');
    });
    return () => setSessionExpiredHandler(null);
  }, [clearSession]);

  const login = useCallback((session: Session) => {
    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      restorePromise = null;
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, isLoading, login, logout }),
    [user, isLoading, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The hook belongs next to its provider, so this file exports both on purpose
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}