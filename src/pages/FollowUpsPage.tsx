import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

import { FollowUpItem } from '@/components/followups/FollowUpItem';
import { Badge } from '@/components/ui/badge';
import { useFollowUps } from '@/hooks/useFollowUps';
import { cn } from '@/lib/utils';

export const FollowUpsPage = () => {
  const { overdue, today, upcoming, totalDue, all } = useFollowUps();
  const [activeTab, setActiveTab] = useState<'all' | 'overdue' | 'today' | 'upcoming'>('all');

  const tabs = [
    { id: 'all' as const, label: 'All', count: all.length, dotColor: 'bg-slate-400' },
    { id: 'overdue' as const, label: 'Overdue', count: overdue.length, dotColor: 'bg-red-500' },
    { id: 'today' as const, label: 'Today', count: today.length, dotColor: 'bg-amber-500' },
    { id: 'upcoming' as const, label: 'Upcoming', count: upcoming.length, dotColor: 'bg-blue-500' },
  ];

  const filteredItems = useMemo(() => {
    switch (activeTab) {
      case 'overdue':
        return overdue;
      case 'today':
        return today;
      case 'upcoming':
        return upcoming;
      default:
        return all;
    }
  }, [activeTab, overdue, today, upcoming, all]);

  if (all.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-card">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-semibold text-slate-900">All caught up!</h2>
        <p className="mt-2 text-sm text-slate-500">No follow-ups pending.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold text-slate-900">Follow-ups</h1>
        <Badge className="bg-slate-100 text-slate-700">{totalDue}</Badge>
      </div>

      {/* Sticky Segmented Pill Selector */}
      <div className="sticky top-16 z-20 -mx-4 bg-slate-50/80 px-4 py-2 backdrop-blur-md sm:mx-0 sm:px-0">
        <div className="flex rounded-xl bg-slate-200/60 p-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-center text-xs font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/40',
                )}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', tab.dotColor)} />
                <span className="truncate">{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={cn(
                      'ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                      isActive ? 'bg-slate-100 text-slate-800' : 'bg-slate-300/50 text-slate-700'
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <FollowUpItem key={item.deal.id} item={item} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center shadow-sm">
            <p className="text-sm font-medium text-slate-500">No {activeTab === 'all' ? 'pending' : activeTab} follow-ups.</p>
          </div>
        )}
      </div>
    </div>
  );
};

