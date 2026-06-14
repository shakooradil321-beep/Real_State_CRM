import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AppLayout } from '@/components/layout/AppLayout';
import { Spinner } from '@/components/ui/spinner';
import { AccessDeniedPage } from '@/pages/AccessDeniedPage';
import { ClosedDealsPage } from '@/pages/ClosedDealsPage';
import { FollowUpsPage } from '@/pages/FollowUpsPage';
import { LegalPage } from '@/pages/LegalPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PipelinePage } from '@/pages/PipelinePage';
import { useAuthStore } from '@/store/authStore';

const FullScreenSpinner = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50">
    <Spinner className="h-8 w-8 text-primary" />
  </div>
);

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const initialized = useAuthStore((state) => state.initialized);
  const user = useAuthStore((state) => state.user);
  const isActive = useAuthStore((state) => state.isActive);

  if (!initialized) {
    return <FullScreenSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isActive) {
    return <Navigate to="/access-denied" replace />;
  }

  return <>{children}</>;
};

const RootRedirect = () => {
  const initialized = useAuthStore((state) => state.initialized);
  const user = useAuthStore((state) => state.user);
  const isActive = useAuthStore((state) => state.isActive);

  if (!initialized) {
    return <FullScreenSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={isActive ? '/pipeline' : '/access-denied'} replace />;
};

const PublicLoginRoute = () => {
  const initialized = useAuthStore((state) => state.initialized);
  const user = useAuthStore((state) => state.user);
  const isActive = useAuthStore((state) => state.isActive);

  if (!initialized) {
    return <FullScreenSpinner />;
  }

  if (user) {
    return <Navigate to={isActive ? '/pipeline' : '/access-denied'} replace />;
  }

  return <LoginPage />;
};

const AccessDeniedRoute = () => {
  const initialized = useAuthStore((state) => state.initialized);
  const user = useAuthStore((state) => state.user);
  const isActive = useAuthStore((state) => state.isActive);

  if (!initialized) {
    return <FullScreenSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (isActive) {
    return <Navigate to="/pipeline" replace />;
  }

  return <AccessDeniedPage />;
};

export const AppRouter = () => (
  <Routes>
    <Route path="/" element={<RootRedirect />} />
    <Route path="/login" element={<PublicLoginRoute />} />
    <Route path="/access-denied" element={<AccessDeniedRoute />} />
    <Route path="/terms" element={<LegalPage type="terms" />} />
    <Route path="/privacy" element={<LegalPage type="privacy" />} />
    <Route
      path="/pipeline"
      element={
        <ProtectedRoute>
          <AppLayout>
            <PipelinePage />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/followups"
      element={
        <ProtectedRoute>
          <AppLayout>
            <FollowUpsPage />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/closed"
      element={
        <ProtectedRoute>
          <AppLayout>
            <ClosedDealsPage />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

