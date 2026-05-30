import { formatCurrency, timeEntryImpactPreview, type AppData } from '../../domain';
import { projectName, ticketTitle, todayPlus } from '../../lib/view-helpers';

export function TimerStartPreview({ data, projectId, ticketId, colleagueId, billable, note }: { data: AppData; projectId: string; ticketId: string; colleagueId: string; billable: boolean; note: string }) {
  if (!projectId || !colleagueId) return null;
  const impact = timeEntryImpactPreview(data, { projectId, ticketId, colleagueId, date: todayPlus(0), hours: 0.25, billable, note });
  return (
    <div className="timerStartPreview" aria-label="Timer start impact preview">
      <span><strong>{projectName(data, projectId)}</strong><small>{ticketId ? ticketTitle(data, ticketId) : impact.needsTicket ? 'No ticket linked yet' : 'Project-level time'}</small></span>
      <span><strong>{billable ? formatCurrency(impact.revenue) : 'Internal'}</strong><small>first 15 min impact</small></span>
      <span><strong>{impact.estimateUsedAfter}% estimate</strong><small>{impact.ticketEstimateUsedAfter === null ? `${impact.budgetUsedAfter}% budget after first save` : `${impact.ticketEstimateUsedAfter}% ticket estimate`}</small></span>
    </div>
  );
}
