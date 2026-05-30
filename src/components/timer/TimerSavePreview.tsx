import { roundedTimerHours, formatCurrency, timeEntryImpactPreview, type AppData } from '../../domain';
import { colleagueName, todayPlus } from '../../lib/view-helpers';
import type { ActiveTimer } from '../../views/types';

export function TimerSavePreview({ data, activeTimer, now, compact = false }: { data: AppData; activeTimer: ActiveTimer; now: number; compact?: boolean }) {
  const roundedHours = roundedTimerHours(activeTimer.startedAt, now);
  const impact = timeEntryImpactPreview(data, {
    projectId: activeTimer.projectId,
    ticketId: activeTimer.ticketId,
    colleagueId: activeTimer.colleagueId,
    date: todayPlus(0),
    hours: roundedHours,
    billable: activeTimer.billable,
    note: activeTimer.note,
  });
  return (
    <div className={compact ? 'timerSavePreview compact' : 'timerSavePreview'}>
      <span><strong>{impact.hours}h</strong><small>will be saved</small></span>
      <span><strong>{activeTimer.billable ? formatCurrency(impact.revenue) : 'Internal'}</strong><small>{activeTimer.billable ? 'projected revenue' : 'non-billable'}</small></span>
      <span><strong>{impact.estimateUsedAfter}% estimate</strong><small>{impact.deliverySignalAfter} after save</small></span>
      <span><strong>{colleagueName(data, activeTimer.colleagueId)}</strong><small>{activeTimer.note}</small></span>
    </div>
  );
}
