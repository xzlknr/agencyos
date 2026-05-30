import { BriefcaseBusiness } from 'lucide-react';
import { formatCurrency, projectBudgetUsedPercent, projectHours, type AppData, type Colleague, type Customer, type Project } from '../domain';
import { customerName, initials, leadName, statusClass } from '../lib/view-helpers';

export function ProjectTeamStrip({ data, project }: { data: AppData; project: Project }) {
  const members = data.colleagues.filter((person) => project.memberIds?.includes(person.id) || person.id === project.leadId);
  return <section className="projectTeamStrip" aria-label="Project team"><div><p className="eyebrow">Team assignment</p><strong>{members.length} people on this engagement</strong></div>{members.map((person) => {
    const openWork = data.tickets.filter((ticket) => ticket.projectId === project.id && ticket.assigneeId === person.id && ticket.status !== 'Done');
    const loggedHours = data.timeEntries.filter((entry) => entry.projectId === project.id && entry.colleagueId === person.id).reduce((sum, entry) => sum + entry.hours, 0);
    return <span key={person.id}>{initials(person.name)}<small>{person.name} · {loggedHours}h · {openWork.length} open</small></span>;
  })}</section>;
}

export function ProjectSummary({ data, project }: { data: AppData; project: Project }) { return <div className="projectSummary"><div><strong>{project.name}</strong><span>{customerName(data, project.customerId)} · Lead {leadName(data, project.leadId)}</span></div><em className={statusClass(project.status)}>{project.status}</em><small>{projectHours(data, project.id)}h · {projectBudgetUsedPercent(data, project.id)}% of {formatCurrency(project.budget)}</small></div>; }
export function PersonRow({ person }: { person: Colleague }) { return <div className="person"><span>{initials(person.name)}</span><div><strong>{person.name}</strong><small>{person.role}</small></div><b>{person.capacity}%</b></div>; }
export function CustomerRow({ customer, open }: { customer: Customer; open: number }) { return <div className="customer"><BriefcaseBusiness/><div><strong>{customer.name}</strong><small>{open} projects · {customer.segment}</small></div><em>{customer.health}</em></div>; }
export function PanelTitle({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action?: string; onAction?: () => void }) { return <div className="panelHead"><div><p className="eyebrow">{eyebrow}</p><h3>{title}</h3></div>{action && <button className="linkButton" onClick={onAction}>{action}</button>}</div>; }
export function EmptyState({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) { return <div className="emptyState"><strong>{title}</strong><p>{body}</p><button className="linkButton" onClick={onAction}>{action}</button></div>; }
