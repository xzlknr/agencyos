import { CheckCircle2 } from 'lucide-react';
import type { AppData } from '../../domain';
import { colleagueName, elapsedTimerLabel, projectName, ticketTitle } from '../../lib/view-helpers';
import type { ActiveTimer } from '../../views/types';
import { TimerSavePreview } from './TimerSavePreview';

export function ActiveTimerBar({ data, activeTimer, now, onStop, onReview, onCancel }: { data: AppData; activeTimer: ActiveTimer; now: number; onStop: () => void; onReview: () => void; onCancel: () => void }) {
  return <section className="activeTimerBar" aria-live="polite"><div><p className="eyebrow">Running timer</p><strong>{elapsedTimerLabel(activeTimer.startedAt, now)} · {projectName(data, activeTimer.projectId)}</strong><span>{ticketTitle(data, activeTimer.ticketId)} · {colleagueName(data, activeTimer.colleagueId)} · {activeTimer.billable ? 'Billable' : 'Internal'}</span><TimerSavePreview data={data} activeTimer={activeTimer} now={now} compact /></div><div><button onClick={onStop}><CheckCircle2 size={16}/>Stop and save</button><button className="ghost" onClick={onReview}>Stop & edit</button><button className="ghost" onClick={onCancel}>Discard</button></div></section>;
}
