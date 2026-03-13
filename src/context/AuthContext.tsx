import React, { createContext, useContext, useMemo, useState } from 'react';
import type { User, UserRole } from '@/types';
import { users } from '@/mock/data';

type LoggedInUser = { name: string; email: string; role: UserRole };

type AuthState = {
  user: User;
  setRole: (role: UserRole) => void;
  isLoggedIn: boolean;
  loggedInUser: LoggedInUser | null;
  login: (name: string, email: string, role: UserRole) => void;
  logout: () => void;
};

const STORAGE_KEY = 'plateshare.auth';
function loadAuth(): LoggedInUser | null {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (!s) return null;
    const v = JSON.parse(s);
    if (v?.name && v?.email && v?.role) return v;
  } catch {}
  return null;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>('consumer');
  const [loggedInUser, setLoggedInUser] = useState<LoggedInUser | null>(loadAuth);

  const user = useMemo(() => {
    if (loggedInUser) {
      const base = users.find((x) => x.role === loggedInUser.role) ?? users[0]!;
      return { ...base, name: loggedInUser.name, role: loggedInUser.role };
    }
    const u = users.find((x) => x.role === role);
    return u ?? users[0]!;
  }, [role, loggedInUser]);

  const login = (name: string, email: string, role: UserRole) => {
    const payload: LoggedInUser = { name: name.trim() || 'User', email, role };
    setLoggedInUser(payload);
    setRole(role);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  };

  const logout = () => {
    setLoggedInUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo<AuthState>(
    () => ({
      user,
      setRole,
      isLoggedIn: !!loggedInUser,
      loggedInUser,
      login,
      logout,
    }),
    [user, loggedInUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
