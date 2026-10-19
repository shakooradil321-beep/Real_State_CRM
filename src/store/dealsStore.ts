import { endOfMonth, isWithinInterval, parseISO, startOfMonth } from 'date-fns';
import { type RealtimeChannel } from '@supabase/supabase-js';
import { create } from 'zustand';

import { getDaysUntil } from '@/lib/formatters';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { CONNECTION_LOST_MESSAGE, isNetworkErrorMessage } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { Deal, DealInsert, DealStats, DealUpdate, FollowUpItem, Stage } from '@/types';

interface DealsState {
  deals: Deal[];
  loading: boolean;
  error: string | null;
  subscription: RealtimeChannel | null;
  fetchDeals: () => Promise<void>;
  addDeal: (data: DealInsert) => Promise<Deal>;
  updateDeal: (id: string, data: DealUpdate) => Promise<void>;
  deleteDeal: (id: string) => Promise<void>;
  restoreDeal: (deal: Deal) => Promise<Deal>;
  moveDeal: (id: string, newStage: Stage, newSortOrder: number) => Promise<void>;
  reorderDeals: (stageDeals: Deal[]) => Promise<void>;
  subscribeToDeals: () => void;
  unsubscribeFromDeals: () => void;
  reset: () => void;
  getDealsByStage: (stage: Stage) => Deal[];
  getFollowUpsToday: () => FollowUpItem[];
  getOverdueDeals: () => Deal[];
  getStats: () => DealStats;
}

const STAGE_ORDER: Stage[] = ['new_lead', 'visit', 'negotiation', 'closed'];

const sortDeals = (deals: Deal[]): Deal[] =>
  [...deals].sort((left, right) => {
    const stageDiff = STAGE_ORDER.indexOf(left.stage) - STAGE_ORDER.indexOf(right.stage);
    if (stageDiff !== 0) {
      return stageDiff;
    }

    if (left.sort_order !== right.sort_order) {
      return left.sort_order - right.sort_order;
    }

    return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
  });

const upsertDeal = (deals: Deal[], incoming: Deal): Deal[] => {
  const exists = deals.some((deal) => deal.id === incoming.id);
  return sortDeals(exists ? deals.map((deal) => (deal.id === incoming.id ? incoming : deal)) : [incoming, ...deals]);
};

const requireClient = () => {
  const user = useAuthStore.getState().user;

  if (!supabase || supabaseConfigError) {
    throw new Error(supabaseConfigError ?? 'Supabase is not configured');
  }

  if (!user) {
    throw new Error('You must be signed in to manage deals.');
  }

  return { client: supabase, user };
};

const mapStoreError = (error: unknown): string => {
  const message = error instanceof Error ? error.message : 'Unable to complete request.';
  return isNetworkErrorMessage(message) ? CONNECTION_LOST_MESSAGE : message;
};

export const useDealsStore = create<DealsState>((set, get) => ({
  deals: [],
  loading: false,
  error: null,
  subscription: null,
  fetchDeals: async () => {
    try {
      const { client, user } = requireClient();
      set({ loading: true, error: null });

      const { data, error } = await client
        .from('deals')
        .select('*')
        .eq('user_id', user.id)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      set({ deals: sortDeals((data ?? []) as Deal[]), loading: false, error: null });
    } catch (error) {
      set({ loading: false, error: mapStoreError(error) });
      throw error;
    }
  },
  addDeal: async (data) => {
    const { client, user } = requireClient();
    const now = new Date().toISOString();
    const stageDeals = get().getDealsByStage('new_lead');
    const nextSortOrder = stageDeals.length > 0 ? Math.min(...stageDeals.map((deal) => deal.sort_order)) - 1 : 0;
    const tempId = `temp-${Date.now()}`;

    const optimisticDeal: Deal = {
      ...data,
      id: tempId,
      user_id: user.id,
      stage: 'new_lead',
      sort_order: nextSortOrder,
      created_at: now,
      updated_at: now,
      closed_at: null,
      notes: data.notes || null,
      followup_date: data.followup_date || null,
    };

    set({ deals: upsertDeal(get().deals, optimisticDeal), error: null });

    const { data: created, error } = await client
      .from('deals')
      .insert({
        ...data,
        user_id: user.id,
        stage: 'new_lead',
        sort_order: nextSortOrder,
        notes: data.notes || null,
        followup_date: data.followup_date || null,
      })
      .select()
      .single();

    if (error || !created) {
      set({ deals: get().deals.filter((deal) => deal.id !== tempId), error: mapStoreError(error) });
      throw error ?? new Error('Unable to create deal.');
    }

    const createdDeal = created as Deal;
    set({ deals: sortDeals(get().deals.filter((deal) => deal.id !== tempId).concat(createdDeal)), error: null });
    return createdDeal;
  },
  updateDeal: async (id, data) => {
    const { client, user } = requireClient();
    const previousDeals = get().deals;
    const existing = previousDeals.find((deal) => deal.id === id);

    if (!existing) {
      return;
    }

    const optimisticDeal: Deal = {
      ...existing,
      ...data,
      notes: data.notes === undefined ? existing.notes : data.notes,
      followup_date: data.followup_date === undefined ? existing.followup_date : data.followup_date,
      updated_at: new Date().toISOString(),
    };

    set({ deals: upsertDeal(previousDeals, optimisticDeal), error: null });

    const { data: updated, error } = await client
      .from('deals')
      .update(data)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error || !updated) {
      set({ deals: previousDeals, error: mapStoreError(error) });
      throw error ?? new Error('Unable to update deal.');
    }

    set({ deals: upsertDeal(get().deals, updated as Deal), error: null });
  },
  deleteDeal: async (id) => {
    const { client, user } = requireClient();
    const previousDeals = get().deals;
    set({ deals: previousDeals.filter((deal) => deal.id !== id), error: null });

    const { error } = await client.from('deals').delete().eq('id', id).eq('user_id', user.id);

    if (error) {
      set({ deals: previousDeals, error: mapStoreError(error) });
      throw error;
    }
  },
  restoreDeal: async (deal) => {
    const { client, user } = requireClient();
    const { data, error } = await client
      .from('deals')
      .insert({
        client_name: deal.client_name,
        phone: deal.phone,
        budget: deal.budget,
        area: deal.area,
        property_type: deal.property_type,
        stage: deal.stage,
        notes: deal.notes,
        followup_date: deal.followup_date,
        sort_order: deal.sort_order,
        user_id: user.id,
      })
      .select()
      .single();

    if (error || !data) {
      set({ error: mapStoreError(error) });
      throw error ?? new Error('Unable to restore deal.');
    }

    const restored = data as Deal;
    set({ deals: upsertDeal(get().deals, restored), error: null });
    return restored;
  },
  moveDeal: async (id, newStage, newSortOrder) => {
    const { client, user } = requireClient();
    const previousDeals = get().deals;
    const existing = previousDeals.find((deal) => deal.id === id);

    if (!existing) {
      return;
    }

    const optimisticDeal: Deal = {
      ...existing,
      stage: newStage,
      sort_order: newSortOrder,
      updated_at: new Date().toISOString(),
      closed_at: newStage === 'closed' ? existing.closed_at ?? new Date().toISOString() : null,
    };

    set({ deals: upsertDeal(previousDeals, optimisticDeal), error: null });

    const { data, error } = await client
      .from('deals')
      .update({ stage: newStage, sort_order: newSortOrder })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error || !data) {
      set({ deals: previousDeals, error: mapStoreError(error) });
      throw error ?? new Error('Unable to move deal.');
    }

    set({ deals: upsertDeal(get().deals, data as Deal), error: null });
  },
  reorderDeals: async (stageDeals) => {
    if (stageDeals.length === 0) {
      return;
    }

    const { client, user } = requireClient();
    const previousDeals = get().deals;
    const updates = stageDeals.map((deal, index) => ({ ...deal, sort_order: index }));
    const updateMap = new Map(updates.map((deal) => [deal.id, deal]));

    set({
      deals: sortDeals(previousDeals.map((deal) => updateMap.get(deal.id) ?? deal)),
      error: null,
    });

    const responses = await Promise.all(
      updates.map((deal) => client.from('deals').update({ sort_order: deal.sort_order, stage: deal.stage }).eq('id', deal.id).eq('user_id', user.id)),
    );

    const failed = responses.find((response) => response.error);
    if (failed?.error) {
      set({ deals: previousDeals, error: mapStoreError(failed.error) });
      throw failed.error;
    }
  },
  subscribeToDeals: () => {
    const user = useAuthStore.getState().user;

    if (!supabase || !user || get().subscription) {
      return;
    }

    const subscription = supabase
      .channel(`deals-realtime-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'deals', filter: `user_id=eq.${user.id}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            set({ deals: upsertDeal(get().deals, payload.new as Deal) });
          }

          if (payload.eventType === 'UPDATE') {
            set({ deals: upsertDeal(get().deals, payload.new as Deal) });
          }

          if (payload.eventType === 'DELETE') {
            const deleted = payload.old as Deal;
            set({ deals: get().deals.filter((deal) => deal.id !== deleted.id) });
          }
        },
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          set({ error: CONNECTION_LOST_MESSAGE });
        }

        if (status === 'SUBSCRIBED') {
          set({ error: null });
        }
      });

    set({ subscription });
  },
  unsubscribeFromDeals: () => {
    const subscription = get().subscription;
    if (subscription && supabase) {
      void supabase.removeChannel(subscription);
    }

    set({ subscription: null });
  },
  reset: () => {
    get().unsubscribeFromDeals();
    set({ deals: [], loading: false, error: null });
  },
  getDealsByStage: (stage) =>
    get()
      .deals.filter((deal) => deal.stage === stage)
      .sort((left, right) => left.sort_order - right.sort_order),
  getFollowUpsToday: () =>
    get()
      .deals.filter((deal) => deal.stage !== 'closed' && Boolean(deal.followup_date) && getDaysUntil(deal.followup_date) <= 0)
      .map((deal) => {
        const daysUntil = getDaysUntil(deal.followup_date);
        return {
          deal,
          status: daysUntil < 0 ? 'overdue' : 'today',
          daysUntil,
        } satisfies FollowUpItem;
      })
      .sort((left, right) => left.daysUntil - right.daysUntil),
  getOverdueDeals: () =>
    get()
      .deals.filter((deal) => deal.stage !== 'closed' && Boolean(deal.followup_date) && getDaysUntil(deal.followup_date) < 0)
      .sort((left, right) => getDaysUntil(left.followup_date) - getDaysUntil(right.followup_date)),
  getStats: () => {
    const deals = get().deals;
    const range = { start: startOfMonth(new Date()), end: endOfMonth(new Date()) };

    return {
      totalActive: deals.filter((deal) => deal.stage !== 'closed').length,
      newLeads: deals.filter((deal) => deal.stage === 'new_lead').length,
      visits: deals.filter((deal) => deal.stage === 'visit').length,
      negotiations: deals.filter((deal) => deal.stage === 'negotiation').length,
      closedThisMonth: deals.filter((deal) => deal.closed_at && isWithinInterval(parseISO(deal.closed_at), range)).length,
    };
  },
}));
