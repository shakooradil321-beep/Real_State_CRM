import { Building2, LogOut } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { getAvatarColorClass, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

const titles: Record<string, string> = {
  '/pipeline': 'Pipeline',
  '/followups': 'Follow-ups',
  '/closed': 'Closed Deals',
};

export const TopBar = () => {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const title = titles[location.pathname] ?? 'DealFlow';
  const initials = getInitials(user?.email ?? 'DF');

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-primary">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-slate-900">DealFlow</div>
            <div className="text-xs text-slate-500">Karachi real estate pipeline</div>
          </div>
        </div>
        <h1 className="truncate text-base font-semibold text-slate-900 md:text-xl">{title}</h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm"
            >
              <span className={getAvatarColorClass(user?.email ?? initials) + ' flex h-10 w-10 items-center justify-center rounded-full'}>{initials}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <div className="px-3 py-2 text-xs text-slate-500">{user?.email}</div>
            <DropdownMenuItem onClick={() => void handleSignOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
