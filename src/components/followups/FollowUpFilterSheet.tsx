import { useState, useEffect } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { PROPERTY_TYPES, type PropertyType, type FollowUpItem } from '@/types';

export interface FilterState {
  when: 'all' | 'overdue' | 'today' | 'upcoming';
  propertyType: 'all' | PropertyType;
  budgetRange: 'any' | 'under_50l' | '50l_1cr' | '1cr_2cr' | '2cr_plus';
  area: string;
}

export const DEFAULT_FILTERS: FilterState = {
  when: 'all',
  propertyType: 'all',
  budgetRange: 'any',
  area: '',
};

export const getFilteredFollowUps = (
  items: FollowUpItem[],
  filters: FilterState,
  searchQuery: string
): FollowUpItem[] => {
  const query = searchQuery.trim().toLowerCase();
  const areaQuery = filters.area.trim().toLowerCase();

  return items.filter((item) => {
    // 1. Client name search
    if (query && !item.deal.client_name.toLowerCase().includes(query)) {
      return false;
    }

    // 2. When filter
    if (filters.when !== 'all') {
      if (item.status !== filters.when) {
        return false;
      }
    }

    // 3. Property type filter
    if (filters.propertyType !== 'all') {
      if (item.deal.property_type !== filters.propertyType) {
        return false;
      }
    }

    // 4. Budget range filter
    if (filters.budgetRange !== 'any') {
      const budget = item.deal.budget;
      switch (filters.budgetRange) {
        case 'under_50l':
          if (budget >= 5000000) return false;
          break;
        case '50l_1cr':
          if (budget < 5000000 || budget > 10000000) return false;
          break;
        case '1cr_2cr':
          if (budget < 10000000 || budget > 20000000) return false;
          break;
        case '2cr_plus':
          if (budget < 20000000) return false;
          break;
      }
    }

    // 5. Area filter
    if (areaQuery && !item.deal.area.toLowerCase().includes(areaQuery)) {
      return false;
    }

    return true;
  });
};

interface FollowUpFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: FilterState;
  onApply: (filters: FilterState) => void;
  allItems: FollowUpItem[];
  searchQuery: string;
}

export const FollowUpFilterSheet = ({
  open,
  onOpenChange,
  filters,
  onApply,
  allItems,
  searchQuery,
}: FollowUpFilterSheetProps) => {
  const [draft, setDraft] = useState<FilterState>({ ...filters });

  // Reset drafts to current filter settings when open changes
  useEffect(() => {
    if (open) {
      setDraft({ ...filters });
    }
  }, [open, filters]);

  const handleReset = () => {
    setDraft({ ...DEFAULT_FILTERS });
  };

  const handleApply = () => {
    onApply(draft);
    onOpenChange(false);
  };

  const filteredCount = getFilteredFollowUps(allItems, draft, searchQuery).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="p-0 border-t-0 rounded-t-3xl overflow-hidden max-h-[90vh] flex flex-col bg-white">
        {/* Handle */}
        <div className="mx-auto h-1 w-12 rounded-full bg-slate-200 mt-3 shrink-0" />

        {/* Custom Header */}
        <div className="flex items-center justify-between px-6 pt-3 pb-2 border-b border-slate-100 shrink-0">
          <SheetTitle className="text-base font-semibold text-slate-900">Filter follow-ups</SheetTitle>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-primary hover:text-primary-dark transition"
          >
            Reset all
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* When */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">When</h4>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, when: 'all' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.when === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, when: 'overdue' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.when === 'overdue'
                    ? 'bg-red-50 text-red-700 border-red-200 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                Overdue
              </button>
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, when: 'today' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.when === 'today'
                    ? 'bg-amber-50 text-amber-800 border-amber-200 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, when: 'upcoming' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.when === 'upcoming'
                    ? 'bg-green-50 text-green-700 border-green-200 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                Next 7 days
              </button>
            </div>
          </div>

          {/* Property Type */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Property type</h4>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, propertyType: 'all' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.propertyType === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                All
              </button>
              {PROPERTY_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, propertyType: type }))}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                    draft.propertyType === type
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Budget range */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Budget range</h4>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, budgetRange: 'any' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.budgetRange === 'any'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                Any
              </button>
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, budgetRange: 'under_50l' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.budgetRange === 'under_50l'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                Under 50L
              </button>
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, budgetRange: '50l_1cr' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.budgetRange === '50l_1cr'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                50L – 1Cr
              </button>
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, budgetRange: '1cr_2cr' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.budgetRange === '1cr_2cr'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                1Cr – 2Cr
              </button>
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, budgetRange: '2cr_plus' }))}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold border transition',
                  draft.budgetRange === '2cr_plus'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                )}
              >
                2Cr+
              </button>
            </div>
          </div>

          {/* Area */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Area</h4>
            <Input
              type="text"
              value={draft.area}
              onChange={(e) => setDraft((prev) => ({ ...prev, area: e.target.value }))}
              placeholder="Search area..."
              className="bg-slate-50 border-slate-200 text-xs rounded-xl focus-visible:ring-slate-400"
            />
          </div>
        </div>

        {/* Footer Apply Button */}
        <div className="p-4 border-t border-slate-100 bg-white shrink-0 pb-6">
          <Button
            type="button"
            onClick={handleApply}
            className="w-full bg-green-700 hover:bg-green-800 text-white text-xs font-semibold py-3 rounded-xl transition shadow-sm"
          >
            Show {filteredCount} follow-up{filteredCount === 1 ? '' : 's'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
