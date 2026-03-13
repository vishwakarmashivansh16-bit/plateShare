import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';

const ROLE_ROUTES: Record<UserRole, string[]> = {
  consumer: ['/', '/consumer', '/reservation', '/impact', '/auth'],
  restaurant: ['/', '/restaurant', '/reservation', '/impact', '/auth'],
  ngo: ['/', '/ngo', '/impact', '/auth'],
};

export function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const path = location.pathname;
  const allowed = ROLE_ROUTES[user.role];

  const isAllowed = allowed.some((r) => path === r || path.startsWith(r + '/'));
  const fallback = user.role === 'consumer' ? '/consumer' : user.role === 'restaurant' ? '/restaurant' : '/ngo';

  if (!isAllowed) {
    return <Navigate to={fallback} replace />;
  }
  return <>{children}</>;
}
