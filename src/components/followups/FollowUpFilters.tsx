import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatBudgetLong } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { KARACHI_AREAS, PROPERTY_TYPES, type PropertyType } from '@/types';

export interface FollowUpFiltersState {
  budgetMax: number | null;
  area: string;
  propertyTypes: PropertyType[];
  dateGroup: 'all' | 'overdue' | 'today' | 'upcoming';
}

export const DEFAULT_FILTERS: FollowUpFiltersState = {
  budgetMax: null,
  area: '',
  propertyTypes: [],
  dateGroup: 'all',
};

interface FollowUpFiltersProps {
  filters: FollowUpFiltersState;
  onChange: (filters: FollowUpFiltersState) => void;
}

const DATE_GROUP_OPTIONS: { value: FollowUpFiltersState['dateGroup']; label: string; tone: string }[] = [
  { value: 'all', label: 'All', tone: 'bg-slate-100 text-slate-700' },
  { value: 'overdue', label: 'Overdue', tone: 'bg-red-100 text-red-700' },
  { value: 'today', label: 'Today', tone: 'bg-amber-100 text-amber-700' },
  { value: 'upcoming', label: 'Next 7 Days', tone: 'bg-blue-100 text-blue-700' },
];

export const FollowUpFilters = ({ filters, onChange }: FollowUpFiltersProps) => {
  const [budgetInput, setBudgetInput] = useState<string>(filters.budgetMax != null ? String(filters.budgetMax) : '');

  const handleBudgetChange = (value: string) => {
    setBudgetInput(value);
    const parsed = parseInt(value.replace(/\D/g, ''), 10);
    onChange({ ...filters, budgetMax: isNaN(parsed) || parsed <= 0 ? null : parsed });
  };

  const togglePropertyType = (type: PropertyType) => {
    const current = filters.propertyTypes;
    const next = current.includes(type) ? current.filter((t) => t !== type) : [...current, type];
    onChange({ ...filters, propertyTypes: next });
  };

  const budgetPreview = filters.budgetMax && filters.budgetMax > 0 ? `= ${formatBudgetLong(filters.budgetMax)}` : '= Enter a budget';

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
      {/* Budget */}
      <div className="space-y-2">
        <Label htmlFor="filter-budget" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Budget (PKR)
        </Label>
        <Input
          id="filter-budget"
          type="number"
          min="0"
          placeholder="e.g. 4500000"
          value={budgetInput}
          onChange={(e) => handleBudgetChange(e.target.value)}
        />
        <p className="text-xs text-slate-500">{budgetPreview}</p>
      </div>

      {/* Area */}
      <div className="space-y-2">
        <Label htmlFor="filter-area" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Area
        </Label>
        <Input
          id="filter-area"
          list="filter-karachi-areas"
          placeholder="Search or type an area"
          value={filters.area}
          onChange={(e) => onChange({ ...filters, area: e.target.value })}
        />
        <datalist id="filter-karachi-areas">
          {KARACHI_AREAS.map((area) => (
            <option key={area} value={area} />
          ))}
        </datalist>
        <p className="text-xs text-slate-500">Selected: {filters.area || 'No area selected yet'}</p>
      </div>

      {/* Property Type */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Property Type
        </Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PROPERTY_TYPES.map((type) => {
            const selected = filters.propertyTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => togglePropertyType(type)}
                className={cn(
                  'min-h-[40px] rounded-xl border px-3 py-2 text-sm font-medium transition-colors',
                  selected
                    ? 'border-primary bg-primary-light text-primary'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                )}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Follow-up Date */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Follow-up Date
        </Label>
        <div className="grid grid-cols-2 gap-2">
          {DATE_GROUP_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ ...filters, dateGroup: opt.value })}
              className={cn(
                'min-h-[36px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors',
                filters.dateGroup === opt.value
                  ? `${opt.tone} border-transparent`
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear button */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-full text-slate-500"
        onClick={() => {
          setBudgetInput('');
          onChange(DEFAULT_FILTERS);
        }}
      >
        <X className="mr-2 h-3.5 w-3.5" />
        Clear all filters
      </Button>
    </div>
  );
};

interface FilterTriggerProps {
  open: boolean;
  onToggle: () => void;
  activeCount: number;
}

export const FilterTrigger = ({ open, onToggle, activeCount }: FilterTriggerProps) => (
  <button
    type="button"
    onClick={onToggle}
    className={cn(
      'relative flex h-10 min-w-[40px] items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors',
      open || activeCount > 0
        ? 'border-primary bg-primary-light text-primary'
        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
    )}
  >
    <SlidersHorizontal className="h-4 w-4" />
    {activeCount > 0 && (
      <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
        {activeCount}
      </span>
    )}
  </button>
);
