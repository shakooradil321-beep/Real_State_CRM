import { useEffect } from 'react';
import toast from 'react-hot-toast';

import { StatsSummary } from '@/components/dashboard/StatsSummary';
import { PipelineBoard } from '@/components/pipeline/PipelineBoard';
import { DealCardSkeleton } from '@/components/pipeline/DealCardSkeleton';
import { useDeals } from '@/hooks/useDeals';
import { STAGES, STAGE_CONFIG, type Deal, type Stage } from '@/types';

export const PipelinePage = () => {
  const { deals, loading, fetchDeals } = useDeals();

  useEffect(() => {
    void fetchDeals().catch(() => undefined);
  }, [fetchDeals]);

  const showInitialSkeleton = loading && deals.length === 0;

  const handleStageMoved = (deal: Deal, stage: Stage) => {
    toast.success(`${deal.client_name} moved to ${STAGE_CONFIG[stage].label}.`);
  };

  if (showInitialSkeleton) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
        <div className="flex gap-4 overflow-x-auto pb-3 md:grid md:grid-cols-4 md:overflow-visible">
          {STAGES.map((stage) => (
            <div key={stage} className="w-[85vw] flex-shrink-0 rounded-2xl border border-slate-200 bg-white p-3 md:w-auto">
              <div className="mb-3 h-12 rounded-xl bg-slate-100" />
              <div className="space-y-3">
                <DealCardSkeleton />
                <DealCardSkeleton />
                <DealCardSkeleton />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <StatsSummary />
      <PipelineBoard onStageMoved={handleStageMoved} />
    </div>
  );
};
