import { Phone } from 'lucide-react';
import { useState } from 'react';

import { DealDetailSheet } from '@/components/deals/DealDetailSheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatBudget, formatDate } from '@/lib/formatters';
import { buildDealWhatsAppUrl, cn, toDialablePhone } from '@/lib/utils';
import { STAGE_CONFIG, type FollowUpItem as FollowUpItemType } from '@/types';

interface FollowUpItemProps {
  item: FollowUpItemType;
}

export const FollowUpItem = ({ item }: FollowUpItemProps) => {
  const [open, setOpen] = useState(false);
  const stageConfig = STAGE_CONFIG[item.deal.stage];
  const label = item.status === 'overdue' ? `${Math.abs(item.daysUntil)} day${Math.abs(item.daysUntil) === 1 ? '' : 's'} overdue` : item.status === 'today' ? 'Today' : `In ${item.daysUntil} day${item.daysUntil === 1 ? '' : 's'}`;

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <button type="button" className="w-full text-left" onClick={() => setOpen(true)}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900">{item.deal.client_name}</div>
              <div className="mt-1 text-xs text-slate-500">{item.deal.area}{" \u00B7 "}{item.deal.property_type}</div>
            </div>
            <Badge className={cn(stageConfig.badgeColor)}>{stageConfig.label}</Badge>
          </div>
          <div className="mt-3 text-sm font-medium text-primary">{formatBudget(item.deal.budget)}</div>
          <div className={cn('mt-2 text-xs font-medium', item.status === 'overdue' ? 'text-red-600' : item.status === 'today' ? 'text-amber-700' : 'text-blue-700')}>
            {label}{" \u00B7 "}{formatDate(item.deal.followup_date)}
          </div>
        </button>
        <div className="mt-4 flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <a href={`tel:${toDialablePhone(item.deal.phone)}`}>
              <Phone className="mr-2 h-4 w-4" />
              Phone
            </a>
          </Button>
          <Button asChild size="sm" className="flex-1">
            <a href={buildDealWhatsAppUrl(item.deal)} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </Button>
        </div>
      </div>
      <DealDetailSheet deal={item.deal} open={open} onOpenChange={setOpen} />
    </>
  );
};
