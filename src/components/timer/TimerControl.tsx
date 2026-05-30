import { useState } from 'react';
import { Clock3, TimerReset } from 'lucide-react';
import { byId, roundedTimerHours, type AppData } from '../../domain';
import { colleagueName, elapsedTimerLabel, projectName, ticketTitle } from '../../lib/view-helpers';
import type { ActiveTimer, TimerStartOptions } from '../../views/types';
import { TimerSavePreview } from './TimerSavePreview';
import { TimerStartPreview } from './TimerStartPreview';

export function TimerControl({ data, activeTimer, now, onStartTimer, onStopTimer, onReviewTimer, onCancelTimer }: { data: AppData; activeTimer: ActiveTimer | null; now: number; onStartTimer: (projectId: string, ticketId?: string, options?: TimerStartOptions) => void; onStopTimer: () => void; onReviewTimer: () => void; onCancelTimer: () => void }) {
  const [projectId, setProjectId] = useState(data.projects[0]?.id ?? '');
  const [ticketId, setTicketId] = useState('');
  const [colleagueId, setColleagueId] = useState(data.projects[0]?.leadId ?? data.colleagues[0]?.id ?? '');
  const [billable, setBillable] = useState(true);
  const [note, setNote] = useState('');
  const projectTickets = data.tickets.filter((ticket) => ticket.projectId === projectId);
  const selectedTicketId = projectTickets.some((ticket) => ticket.id === ticketId) ? ticketId : '';
  const defaultNote = selectedTicketId ? `Timer: ${ticketTitle(data, selectedTicketId)}` : `Timer: ${projectName(data, projectId)}`;
  const resolvedNote = note || defaultNote;

  if (activeTimer) {
    return (
      <section className="timerControl running">
        <TimerReset size={20} />
        <div>
          <p className="eyebrow">Timer running</p>
          <strong>{elapsedTimerLabel(activeTimer.startedAt, now)} · rounds to {roundedTimerHours(activeTimer.startedAt, now)}h</strong>
          <span>{projectName(data, activeTimer.projectId)} · {ticketTitle(data, activeTimer.ticketId)} · {colleagueName(data, activeTimer.colleagueId)} · {activeTimer.billable ? 'Billable' : 'Internal'}</span>
          <TimerSavePreview data={data} activeTimer={activeTimer} now={now} />
        </div>
        <button onClick={onStopTimer}>Stop and save</button>
        <button className="ghost" onClick={onReviewTimer}>Stop &amp; edit</button>
        <button className="ghost" onClick={onCancelTimer}>Discard</button>
      </section>
    );
  }

  return (
    <section className="timerControl">
      <TimerReset size={20} />
      <div>
        <p className="eyebrow">Start/stop timer</p>
        <strong>Track live work before it becomes a timesheet entry.</strong>
        <span>Choose project, ticket, person, billable status, and note before the timer starts.</span>
        <TimerStartPreview data={data} projectId={projectId} ticketId={selectedTicketId} colleagueId={colleagueId} billable={billable} note={resolvedNote} />
      </div>
      <label>Project
        <select value={projectId} onChange={(event) => {
          const nextProjectId = event.target.value;
          setProjectId(nextProjectId);
          setTicketId('');
          setColleagueId(byId(data.projects, nextProjectId)?.leadId ?? data.colleagues[0]?.id ?? '');
        }}>
          {data.projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}
        </select>
      </label>
      <label>Ticket
        <select value={selectedTicketId} onChange={(event) => {
          const nextTicketId = event.target.value;
          setTicketId(nextTicketId);
          const ticket = byId(data.tickets, nextTicketId);
          if (ticket?.assigneeId) setColleagueId(ticket.assigneeId);
        }}>
          <option value="">No ticket</option>
          {projectTickets.map((ticket) => <option value={ticket.id} key={ticket.id}>{ticket.title}</option>)}
        </select>
      </label>
      <label>Person
        <select value={colleagueId} onChange={(event) => setColleagueId(event.target.value)}>
          {data.colleagues.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}
        </select>
      </label>
      <label>Note
        <input value={note} placeholder={defaultNote} onChange={(event) => setNote(event.target.value)} />
      </label>
      <label className="timerBillable">
        <input type="checkbox" checked={billable} onChange={(event) => setBillable(event.target.checked)} />Billable
      </label>
      <button disabled={!projectId || !colleagueId} onClick={() => onStartTimer(projectId, selectedTicketId, { colleagueId, billable, note: resolvedNote })}>
        <Clock3 size={16} />Start timer
      </button>
    </section>
  );
}
