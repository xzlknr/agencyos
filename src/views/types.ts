import type { TicketStatus, TimeEntry, TimeEntryDraft } from '../domain';

export type ActiveTimer = { projectId: string; ticketId: string; colleagueId: string; billable: boolean; note: string; startedAt: string };
export type TimerStartOptions = { colleagueId?: string; billable?: boolean; note?: string };
export type DragTicket = { id: string; status: TicketStatus };
export type { TimeEntry, TimeEntryDraft };
