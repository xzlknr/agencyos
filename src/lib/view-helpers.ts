import { byId, type AppData, type ProjectStatus, type TicketPriority, type TicketStatus } from '../domain';

export function statusClass(status: ProjectStatus | TicketStatus | TicketPriority) {
  return ['Active', 'In progress', 'High', 'Urgent', 'At risk'].includes(status) ? 'amber' : ['Done', 'Review'].includes(status) ? 'green' : status === 'Planning' || status === 'Backlog' ? 'blue' : 'neutral';
}

export function initials(name: string) {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

export function todayPlus(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function elapsedTimerLabel(startedAt: string, now = Date.now()) {
  const elapsedSeconds = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}

export function customerName(data: AppData, id: string) { return byId(data.customers, id)?.name ?? 'Unknown customer'; }
export function projectName(data: AppData, id: string) { return byId(data.projects, id)?.name ?? 'Unknown project'; }
export function colleagueName(data: AppData, id: string) { return byId(data.colleagues, id)?.name ?? 'Unassigned'; }
export function leadName(data: AppData, id: string) { return colleagueName(data, id); }
export function ticketTitle(data: AppData, id: string) { return byId(data.tickets, id)?.title ?? 'No ticket'; }

import type { View, Modal } from '../viewTypes';

export function headlineFor(view: View) { return ({ Dashboard: 'Agency operations that connect work, people, and money.', Projects: 'A real project cockpit with tickets, time, and team.', Tickets: 'Assign, move, and track delivery tickets.', Time: 'Log billable and internal consulting time.', Reports: 'See hours, revenue, utilization, and project load.', Customers: 'Manage client accounts around real delivery.', Team: 'Understand workload, rates, and assignments.' })[view]; }
export function ctaFor(view: View) { return view === 'Tickets' ? 'New ticket' : view === 'Time' ? 'Log time' : view === 'Customers' ? 'New customer' : view === 'Team' ? 'New colleague' : 'New project'; }
export function defaultModalFor(view: View): Modal { return view === 'Tickets' ? 'ticket' : view === 'Time' ? 'time' : view === 'Customers' ? 'customer' : view === 'Team' ? 'colleague' : 'project'; }
