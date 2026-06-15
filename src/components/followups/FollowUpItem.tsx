import { MessageSquareText, Phone } from 'lucide-react';
import { useState } from 'react';

import { DealDetailSheet } from '@/components/deals/DealDetailSheet';
import { formatBudget, formatDate } from '@/lib/formatters';
import { buildDealWhatsAppUrl, cn, getAvatarColorClass, getInitials, toDialablePhone } from '@/lib/utils';
import { STAGE_CONFIG, type FollowUpItem as FollowUpItemType } from '@/types';

interface FollowUpItemProps {
  item: FollowUpItemType;
}

export const FollowUpItem = ({ item }: FollowUpItemProps) => {
  const [open, setOpen] = useState(false);
  const stageConfig = STAGE_CONFIG[item.deal.stage];
  const label =
    item.status === 'overdue'
      ? `${Math.abs(item.daysUntil)} day${Math.abs(item.daysUntil) === 1 ? '' : 's'} overdue`
      : item.status === 'today'
        ? 'Today'
        : `In ${item.daysUntil} day${item.daysUntil === 1 ? '' : 's'}`;

  const leftBorderColor =
    item.status === 'overdue'
      ? 'border-l-[3px] border-l-red-500'
      : item.status === 'today'
        ? 'border-l-[3px] border-l-amber-500'
        : 'border-l-[3px] border-l-blue-500';

  return (
    <>
      <div
        className={cn(
          'flex items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-2xl shadow-card transition-all hover:border-slate-300',
          leftBorderColor
        )}
      >
        <button
          type="button"
          className="flex flex-1 items-center gap-3 min-w-0 text-left focus:outline-none"
          onClick={() => setOpen(true)}
        >
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-semibold',
              getAvatarColorClass(item.deal.client_name)
            )}
          >
            {getInitials(item.deal.client_name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0 flex-wrap sm:flex-nowrap">
              <span className="text-sm font-semibold text-slate-900 truncate max-w-[120px] sm:max-w-[200px]">
                {item.deal.client_name}
              </span>
              <span className="text-xs font-semibold text-primary shrink-0">
                {formatBudget(item.deal.budget)}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1.5">
              <span>{item.deal.area} · {item.deal.property_type}</span>
              <span className={cn('px-1.5 py-0.2 rounded text-[10px] font-medium', stageConfig.badgeColor)}>
                {stageConfig.label}
              </span>
            </div>
            <div
              className={cn(
                'text-[10px] font-semibold mt-0.5 flex items-center gap-1',
                item.status === 'overdue' ? 'text-red-600' : item.status === 'today' ? 'text-amber-700' : 'text-blue-700'
              )}
            >
              <span>{label}</span>
              <span>·</span>
              <span>{formatDate(item.deal.followup_date)}</span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`tel:${toDialablePhone(item.deal.phone)}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100"
          >
            <Phone className="h-4.5 w-4.5" />
            <span className="sr-only">Call</span>
          </a>
          <a
            href={buildDealWhatsAppUrl(item.deal)}
            target="_blank"
            rel="noreferrer"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-green-200 bg-green-50 text-green-600 shadow-sm transition-colors hover:bg-green-100 hover:text-green-700 active:bg-green-200"
          >
            <MessageSquareText className="h-4.5 w-4.5" />
            <span className="sr-only">WhatsApp</span>
          </a>
        </div>
      </div>
      <DealDetailSheet deal={item.deal} open={open} onOpenChange={setOpen} />
    </>
  );
};

