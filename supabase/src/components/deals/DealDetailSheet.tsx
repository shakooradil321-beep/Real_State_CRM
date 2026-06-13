import { format } from 'date-fns';
import { CalendarClock, MapPin, MessageSquareText, Pencil, Phone, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import { DeleteDealDialog } from '@/components/deals/DeleteDealDialog';
import { EditDealModal } from '@/components/deals/EditDealModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { formatBudgetLong, formatDate, formatPhone, getDaysUntil, isOverdue, isToday } from '@/lib/formatters';
import { buildDealWhatsAppUrl, cn, getAvatarColorClass, getInitials, toDialablePhone } from '@/lib/utils';
import { useDealsStore } from '@/store/dealsStore';
import { STAGE_CONFIG, STAGES, type Deal, type Stage } from '@/types';

interface DealDetailSheetProps {
  deal: Deal;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  readOnly?: boolean;
}

export const DealDetailSheet = ({ deal, open, onOpenChange, readOnly = false }: DealDetailSheetProps) => {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const updateDeal = useDealsStore((state) => state.updateDeal);

  const stageConfig = STAGE_CONFIG[deal.stage];
  const followUpStatus = useMemo(() => {
    if (!deal.followup_date) {
      return 'No follow-up scheduled';
    }

    if (isOverdue(deal.followup_date)) {
      const overdueDays = Math.abs(getDaysUntil(deal.followup_date));
      return `OVERDUE - ${overdueDays} day${overdueDays === 1 ? '' : 's'} ago`;
    }

    if (isToday(deal.followup_date)) {
      return 'Due today';
    }

    return formatDate(deal.followup_date);
  }, [deal.followup_date]);

  const handleQuickStageChange = async (stage: Stage) => {
    try {
      await updateDeal(deal.id, { stage });
      toast.success(`Moved to ${STAGE_CONFIG[stage].label}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update stage.');
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-xl">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Back
            </Button>
            {!readOnly ? (
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" onClick={() => setEditOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button type="button" variant="outline" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </div>
            ) : null}
          </div>

          <div className="space-y-6 px-4 py-6 sm:px-6">
            <div className="flex items-start gap-4">
              <div className={cn('flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-semibold', getAvatarColorClass(deal.client_name))}>
                {getInitials(deal.client_name)}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-semibold text-slate-900">{deal.client_name}</h2>
                {readOnly ? (
                  <Badge className={cn('mt-2 inline-flex', stageConfig.badgeColor)}>{stageConfig.label}</Badge>
                ) : (
                  <Popover>
                    <PopoverTrigger asChild>
                      <button type="button" className={cn('mt-2 rounded-full px-3 py-1 text-[11px] font-semibold', stageConfig.badgeColor)}>
                        {stageConfig.label}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-2">
                      <div className="mb-2 text-xs font-medium text-slate-500">Quick stage change</div>
                      <div className="space-y-1">
                        {STAGES.map((stage) => (
                          <Button
                            key={stage}
                            type="button"
                            variant={stage === deal.stage ? 'secondary' : 'ghost'}
                            className="w-full justify-start"
                            onClick={() => void handleQuickStageChange(stage)}
                          >
                            {STAGE_CONFIG[stage].label}
                          </Button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
            </div>

            <Separator />

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Contact</h3>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">Phone</div>
                    <div className="text-sm font-medium text-slate-900">{formatPhone(deal.phone)}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                      <a href={`tel:${toDialablePhone(deal.phone)}`}>
                        <Phone className="mr-2 h-4 w-4" />
                        Call
                      </a>
                    </Button>
                    <Button asChild size="sm">
                      <a href={buildDealWhatsAppUrl(deal)} target="_blank" rel="noreferrer">
                        WA
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Deal Info</h3>
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500"><CalendarClock className="h-4 w-4" /> Budget</span>
                  <span className="font-medium text-primary">{formatBudgetLong(deal.budget)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500"><MapPin className="h-4 w-4" /> Area</span>
                  <span className="font-medium text-slate-900">{deal.area}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Type</span>
                  <span className="font-medium text-slate-900">{deal.property_type}</span>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Follow-Up</h3>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
                <div className="text-sm text-slate-900">{deal.followup_date ? format(new Date(deal.followup_date), 'MMMM d, yyyy') : 'No follow-up scheduled'}</div>
                <div className={cn('mt-2 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold', isOverdue(deal.followup_date) ? 'bg-red-100 text-red-700' : isToday(deal.followup_date) ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600')}>
                  {followUpStatus}
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Notes</h3>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <MessageSquareText className="mt-0.5 h-4 w-4 text-slate-400" />
                  <p>{deal.notes?.trim() ? deal.notes : 'No notes added yet.'}</p>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Timeline</h3>
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-card">
                <div className="flex justify-between gap-3"><span className="text-slate-500">Added</span><span>{format(new Date(deal.created_at), 'MMMM d, yyyy')}</span></div>
                <div className="flex justify-between gap-3"><span className="text-slate-500">Updated</span><span>{format(new Date(deal.updated_at), 'MMMM d, yyyy')}</span></div>
                <div className="flex justify-between gap-3"><span className="text-slate-500">Closed</span><span>{deal.closed_at ? format(new Date(deal.closed_at), 'MMMM d, yyyy') : '-'}</span></div>
              </div>
            </section>
          </div>
        </SheetContent>
      </Sheet>
      {!readOnly ? <EditDealModal deal={deal} open={editOpen} onOpenChange={setEditOpen} /> : null}
      {!readOnly ? <DeleteDealDialog deal={deal} open={deleteOpen} onOpenChange={setDeleteOpen} onDeleted={() => onOpenChange(false)} /> : null}
    </>
  );
};
