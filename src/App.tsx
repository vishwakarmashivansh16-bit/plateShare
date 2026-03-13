import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RoleGuard } from '@/components/RoleGuard';
import { AuthProvider } from '@/context/AuthContext';
import { AppDataProvider } from '@/context/AppDataContext';
import { FilterProvider } from '@/context/FilterContext';
import { LocaleProvider } from '@/context/LocaleContext';
import { AppLayout } from '@/layouts/AppLayout';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPage } from '@/pages/AuthPage';
import { ConsumerDashboard } from '@/pages/ConsumerDashboard';
import { RestaurantDashboard } from '@/pages/RestaurantDashboard';
import { ReservationPage } from '@/pages/ReservationPage';
import { ImpactDashboard } from '@/pages/ImpactDashboard';
import { NgoDashboard } from '@/pages/NgoDashboard';
import { NotFoundPage } from '@/pages/NotFoundPage';

export default function App() {
  return (
    <ErrorBoundary>
      <LocaleProvider>
        <AuthProvider>
          <AppDataProvider>
            <FilterProvider>
              <Routes>
                <Route element={<AppLayout />}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/consumer" element={<RoleGuard><ConsumerDashboard /></RoleGuard>} />
                  <Route path="/restaurant" element={<RoleGuard><RestaurantDashboard /></RoleGuard>} />
                  <Route path="/ngo" element={<RoleGuard><NgoDashboard /></RoleGuard>} />
                  <Route path="/impact" element={<ImpactDashboard />} />
                  <Route path="/reservation/:reservationId" element={<RoleGuard><ReservationPage /></RoleGuard>} />
                  <Route path="/reservation" element={<Navigate to="/reservation/res_1001" replace />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </FilterProvider>
          </AppDataProvider>
        </AuthProvider>
      </LocaleProvider>
    </ErrorBoundary>
  );
}

