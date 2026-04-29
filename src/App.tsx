import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AlertTriangle, Building2 } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

import { supabaseConfigError } from '@/lib/supabase';
import { AppRouter } from '@/router';
import { useAuthStore } from '@/store/authStore';
import { useDealsStore } from '@/store/dealsStore';

const MissingConfigScreen = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
    <div className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-card">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div className="mb-2 flex items-center justify-center gap-2 text-slate-900">
        <Building2 className="h-5 w-5 text-primary" />
        <span className="text-xl font-semibold">DealFlow</span>
      </div>
      <p className="text-sm text-slate-600">{supabaseConfigError}</p>
    </div>
  </div>
);

export default function App() {
  const initialize = useAuthStore((state) => state.initialize);
  const user = useAuthStore((state) => state.user);
  const subscribeToDeals = useDealsStore((state) => state.subscribeToDeals);
  const unsubscribeFromDeals = useDealsStore((state) => state.unsubscribeFromDeals);
  const resetDeals = useDealsStore((state) => state.reset);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (user) {
      subscribeToDeals();
      return;
    }

    unsubscribeFromDeals();
    resetDeals();
  }, [resetDeals, subscribeToDeals, unsubscribeFromDeals, user]);

  if (supabaseConfigError) {
    return <MissingConfigScreen />;
  }

  return (
    <BrowserRouter>
      <AppRouter />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            padding: '12px 14px',
          },
        }}
      />
    </BrowserRouter>
  );
}
