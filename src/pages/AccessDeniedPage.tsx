import { AlertOctagon, LogOut, MessageSquare, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';

export const AccessDeniedPage = () => {
  const signOut = useAuthStore((state) => state.signOut);
  const user = useAuthStore((state) => state.user);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  };

  const paymentReference = user ? user.id.slice(0, 8).toUpperCase() : 'PILOT';
  const whatsappUrl = `https://wa.me/923343124115?text=Hi%20DealFlow%20Team,%20my%20account%20access%20is%20disabled.%20Reference%20ID:%20${paymentReference}`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-900">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card md:p-8">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertOctagon className="h-7 w-7" />
            </div>
            
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">Access Pending</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your DealFlow pilot account is currently inactive. This happens if your 14-day trial has concluded or payment confirmation is pending.
            </p>
          </div>

          <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your Payment Reference</div>
            <div className="mt-1 font-mono text-base font-bold text-slate-900 tracking-wider">{paymentReference}</div>
            <div className="mt-2 text-xs leading-5 text-slate-500">
              Provide this ID when contacting support to expedite your activation.
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <Button asChild className="w-full gap-2" size="lg">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageSquare className="h-4 w-4" />
                Contact WhatsApp Support
              </a>
            </Button>

            <Button asChild variant="outline" className="w-full gap-2" size="lg">
              <a href="tel:03343124115">
                <Phone className="h-4 w-4" />
                Call 0334-3124115
              </a>
            </Button>
          </div>

          <div className="mt-6 flex justify-center border-t border-slate-200 pt-6">
            <Button
              type="button"
              variant="ghost"
              className="gap-2 text-slate-500 hover:text-slate-900"
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" />
              Sign Out of Account
            </Button>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-slate-400">
          DealFlow CRM &copy; {new Date().getFullYear()} · Karachi, Pakistan
        </div>
      </div>
    </main>
  );
};
