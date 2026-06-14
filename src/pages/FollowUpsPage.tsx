import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';

import { FollowUpItem } from '@/components/followups/FollowUpItem';
import { FollowUpFilters, FilterTrigger, DEFAULT_FILTERS } from '@/components/followups/FollowUpFilters';
import type { FollowUpFiltersState } from '@/components/followups/FollowUpFilters';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useFollowUps } from '@/hooks/useFollowUps';
import type { FollowUpItem as FollowUpItemType } from '@/types';

const Section = ({ title, count, tone, children }: { title: string; count: number; tone: string; children: ReactNode }) => {
  if (count === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className={`text-sm font-semibold ${tone}`}>{title}</h2>
        <Badge className="bg-slate-100 text-slate-700">{count}</Badge>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
};

const countActiveFilters = (filters: FollowUpFiltersState): number => {
  let count = 0;
  if (filters.budgetMax != null && filters.budgetMax > 0) count++;
  if (filters.area.trim()) count++;
  if (filters.propertyTypes.length > 0) count++;
  if (filters.dateGroup !== 'all') count++;
  return count;
};

const applyFilters = (items: FollowUpItemType[], query: string, filters: FollowUpFiltersState): FollowUpItemType[] => {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedArea = filters.area.trim().toLowerCase();

  return items.filter((item) => {
    const deal = item.deal;

    // Search by client name
    if (normalizedQuery && !deal.client_name.toLowerCase().includes(normalizedQuery)) {
      return false;
    }

    // Budget max filter
    if (filters.budgetMax != null && filters.budgetMax > 0 && deal.budget > filters.budgetMax) {
      return false;
    }

    // Area filter
    if (normalizedArea && !deal.area.toLowerCase().includes(normalizedArea)) {
      return false;
    }

    // Property type filter
    if (filters.propertyTypes.length > 0 && !filters.propertyTypes.includes(deal.property_type)) {
      return false;
    }

    // Date group filter
    if (filters.dateGroup !== 'all' && item.status !== filters.dateGroup) {
      return false;
    }

    return true;
  });
};

export const FollowUpsPage = () => {
  const { all } = useFollowUps();
  const [query, setQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<FollowUpFiltersState>(DEFAULT_FILTERS);

  const activeFilterCount = countActiveFilters(filters);

  const filteredItems = useMemo(() => applyFilters(all, query, filters), [all, query, filters]);

  const filteredOverdue = filteredItems.filter((item) => item.status === 'overdue');
  const filteredToday = filteredItems.filter((item) => item.status === 'today');
  const filteredUpcoming = filteredItems.filter((item) => item.status === 'upcoming');
  const filteredTotalDue = filteredOverdue.length + filteredToday.length;
  const hasActiveSearch = query.trim().length > 0 || activeFilterCount > 0;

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
      {/* Header */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold text-slate-900">Follow-ups</h1>
        <Badge className="bg-slate-100 text-slate-700">{filteredTotalDue}</Badge>
      </div>

      {/* Search + Filter Row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by client name..."
            className="pl-10"
          />
        </div>
        <FilterTrigger
          open={filtersOpen}
          onToggle={() => setFiltersOpen((prev) => !prev)}
          activeCount={activeFilterCount}
        />
      </div>

      {/* Collapsible filter panel */}
      {filtersOpen && (
        <FollowUpFilters
          filters={filters}
          onChange={setFilters}
        />
      )}

      {/* No results message */}
      {hasActiveSearch && filteredItems.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500 shadow-card">
          No follow-ups match your search or filters.
        </div>
      )}

      {/* Results sections */}
      {filteredItems.length > 0 && (
        <>
          <Section title="Overdue" count={filteredOverdue.length} tone="text-red-700">
            {filteredOverdue.map((item) => (
              <FollowUpItem key={item.deal.id} item={item} />
            ))}
          </Section>

          <Section title="Today" count={filteredToday.length} tone="text-amber-700">
            {filteredToday.map((item) => (
              <FollowUpItem key={item.deal.id} item={item} />
            ))}
          </Section>

          <Section title="Next 7 days" count={filteredUpcoming.length} tone="text-blue-700">
            {filteredUpcoming.map((item) => (
              <FollowUpItem key={item.deal.id} item={item} />
            ))}
          </Section>
        </>
      )}
    </div>
  );
};
