import { type AuthChangeEvent, type Session, type User } from '@supabase/supabase-js';
import { create } from 'zustand';

import { supabase, supabaseConfigError } from '@/lib/supabase';
import { formatAuthError } from '@/lib/utils';
import type { AuthUser } from '@/types';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  isActive: boolean;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

let authSubscription: { unsubscribe: () => void } | null = null;

const getEmailRedirectUrl = (): string | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  return `${window.location.origin}/login`;
};

const mapUser = (user: User | null): AuthUser | null => {
  if (!user?.email) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
  };
};

const fetchUserAccess = async (userId: string | undefined): Promise<boolean> => {
  if (!userId || !supabase) {
    return true;
  }

  try {
    const { data } = await supabase
      .from('user_access')
      .select('is_active')
      .eq('user_id', userId)
      .maybeSingle();

    return data ? data.is_active : true;
  } catch {
    return true;
  }
};

const handleAuthState = async (set: (partial: Partial<AuthState>) => void, session: Session | null) => {
  const user = mapUser(session?.user ?? null);
  const isActive = user ? await fetchUserAccess(user.id) : true;
  set({
    user,
    isActive,
    loading: false,
    initialized: true,
  });
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,
  isActive: true,
  initialize: async () => {
    if (supabaseConfigError || !supabase) {
      set({ initialized: true, loading: false, user: null, isActive: true });
      return;
    }

    if (authSubscription) {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      await handleAuthState(set, session);
      return;
    }

    set({ loading: true });

    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) {
      set({ loading: false, initialized: true, isActive: true });
      throw error;
    }

    await handleAuthState(set, session);

    authSubscription = supabase.auth.onAuthStateChange(
      async (_event: AuthChangeEvent, nextSession: Session | null) => {
        await handleAuthState(set, nextSession);
      },
    ).data.subscription;
  },
  signIn: async (email, password) => {
    if (!supabase) {
      throw new Error(supabaseConfigError ?? 'Supabase is not configured');
    }

    set({ loading: true });
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      set({ loading: false });
      throw new Error(formatAuthError(error.message));
    }

    set({ loading: false });
  },
  signUp: async (email, password) => {
    if (!supabase) {
      throw new Error(supabaseConfigError ?? 'Supabase is not configured');
    }

    set({ loading: true });
    const emailRedirectTo = getEmailRedirectUrl();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: emailRedirectTo
        ? {
            emailRedirectTo,
          }
        : undefined,
    });

    if (error) {
      set({ loading: false });
      throw new Error(formatAuthError(error.message));
    }

    set({ loading: false });
  },
  signOut: async () => {
    if (!supabase) {
      set({ user: null, loading: false });
      return;
    }

    set({ loading: true });
    const { error } = await supabase.auth.signOut();

    if (error) {
      set({ loading: false });
      throw new Error(error.message);
    }

    set({ user: null, loading: false });
  },
}));
