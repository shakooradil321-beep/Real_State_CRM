import { useMemo, useState } from 'react';
import { CheckCircle2, Search, SlidersHorizontal } from 'lucide-react';

import { FollowUpItem } from '@/components/followups/FollowUpItem';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  FollowUpFilterSheet,
  DEFAULT_FILTERS,
  getFilteredFollowUps,
  type FilterState,
} from '@/components/followups/FollowUpFilterSheet';
import { useFollowUps } from '@/hooks/useFollowUps';
import { cn } from '@/lib/utils';
import type { FollowUpItem as FollowUpItemType } from '@/types';

export const FollowUpsPage = () => {
  const { all, totalDue } = useFollowUps();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);

  // Apply search & advanced filters
  const filteredItems = useMemo(() => {
    return getFilteredFollowUps(all, filters, searchQuery);
  }, [all, filters, searchQuery]);

  // Group items by status
  const groupedItems = useMemo(() => {
    const overdueGroup: FollowUpItemType[] = [];
    const todayGroup: FollowUpItemType[] = [];
    const upcomingGroup: FollowUpItemType[] = [];

    filteredItems.forEach((item) => {
      if (item.status === 'overdue') {
        overdueGroup.push(item);
      } else if (item.status === 'today') {
        todayGroup.push(item);
      } else {
        upcomingGroup.push(item);
      }
    });

    return [
      { id: 'overdue', label: 'Overdue', items: overdueGroup, titleColor: 'text-red-600', badgeVariant: 'danger' as const },
      { id: 'today', label: 'Today', items: todayGroup, titleColor: 'text-amber-700', badgeVariant: 'warning' as const },
      { id: 'upcoming', label: 'Upcoming', items: upcomingGroup, titleColor: 'text-blue-700', badgeVariant: 'info' as const },
    ];
  }, [filteredItems]);

  const hasActiveFilters =
    filters.when !== 'all' ||
    filters.propertyType !== 'all' ||
    filters.budgetRange !== 'any' ||
    filters.area !== '';

  const totalFilteredCount = filteredItems.length;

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
    <div className="space-y-5">
      {/* Title & Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold text-slate-900">Follow-ups</h1>
          <Badge className="bg-slate-100 text-slate-700">
            {totalDue}
          </Badge>
        </div>
      </div>

      {/* Search Bar + Filter Toggle */}
      <div className="sticky top-16 z-20 -mx-4 bg-slate-50/90 px-4 py-3 backdrop-blur-md sm:mx-0 sm:px-0 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by client name..."
            className="pl-10 h-11 bg-white border-slate-200 rounded-xl focus-visible:ring-slate-400 focus-visible:border-slate-300"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setFilterOpen(true)}
          className={cn(
            'h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition relative',
            hasActiveFilters && 'border-green-600 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800'
          )}
        >
          <SlidersHorizontal className="h-4.5 w-4.5" />
          {hasActiveFilters && (
            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-600 border-2 border-white" />
          )}
          <span className="sr-only">Filter</span>
        </Button>
      </div>

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-xs text-slate-500 mr-1">Active filters:</span>
          {filters.when !== 'all' && (
            <Badge variant="default" className="bg-slate-100/50 text-slate-700 border border-slate-200 rounded-lg text-[10px] capitalize py-0.5 px-2">
              When: {filters.when === 'upcoming' ? 'Next 7 days' : filters.when}
            </Badge>
          )}
          {filters.propertyType !== 'all' && (
            <Badge variant="default" className="bg-slate-100/50 text-slate-700 border border-slate-200 rounded-lg text-[10px] py-0.5 px-2">
              Type: {filters.propertyType}
            </Badge>
          )}
          {filters.budgetRange !== 'any' && (
            <Badge variant="default" className="bg-slate-100/50 text-slate-700 border border-slate-200 rounded-lg text-[10px] py-0.5 px-2">
              Budget: {filters.budgetRange === 'under_50l' ? 'Under 50L' : filters.budgetRange === '50l_1cr' ? '50L – 1Cr' : filters.budgetRange === '1cr_2cr' ? '1Cr – 2Cr' : '2Cr+'}
            </Badge>
          )}
          {filters.area && (
            <Badge variant="default" className="bg-slate-100/50 text-slate-700 border border-slate-200 rounded-lg text-[10px] py-0.5 px-2">
              Area: {filters.area}
            </Badge>
          )}
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="text-[11px] font-semibold text-primary hover:underline ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Filtered Results */}
      <div className="space-y-6">
        {totalFilteredCount > 0 ? (
          groupedItems.map((group) => {
            if (group.items.length === 0) return null;
            return (
              <div key={group.id} className="space-y-3">
                <div className="flex items-center gap-2">
                  <h3 className={cn('text-xs font-bold uppercase tracking-wider', group.titleColor)}>
                    {group.label}
                  </h3>
                  <Badge variant={group.badgeVariant} className="rounded-full px-2 py-0">
                    {group.items.length}
                  </Badge>
                </div>
                <div className="space-y-2.5">
                  {group.items.map((item) => (
                    <FollowUpItem key={item.deal.id} item={item} />
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center shadow-sm">
            <p className="text-sm font-medium text-slate-500">No follow-ups match the selected filters.</p>
            <Button
              type="button"
              variant="link"
              onClick={() => {
                setSearchQuery('');
                setFilters(DEFAULT_FILTERS);
              }}
              className="mt-2 text-primary font-semibold text-xs h-auto p-0"
            >
              Reset search & filters
            </Button>
          </div>
        )}
      </div>

      {/* Advanced Filter Modal */}
      <FollowUpFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        onApply={setFilters}
        allItems={all}
        searchQuery={searchQuery}
      />
    </div>
  );
};

