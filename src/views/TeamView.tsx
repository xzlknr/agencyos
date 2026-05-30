import { Plus } from 'lucide-react';
import { colleagueBillableRatio, colleagueDeliveryLoadPercent, colleagueLoadStatus, colleagueLoggedHours, colleagueOpenTicketEstimate, type AppData } from '../domain';
import { PanelTitle, EmptyState, PersonRow } from '../components/cards';

export function TeamView({ data, onNew }: { data: AppData; onNew: () => void }) {
  const team = data.colleagues.map((person) => {
    const openTickets = data.tickets.filter((ticket) => ticket.assigneeId === person.id && ticket.status !== 'Done');
    const plannedHours = colleagueOpenTicketEstimate(data, person.id);
    const loggedHours = colleagueLoggedHours(data, person.id);
    const load = colleagueDeliveryLoadPercent(data, person.id);
    const status = colleagueLoadStatus(load);
    const billableRatio = colleagueBillableRatio(data, person.id);
    const projectCount = data.projects.filter((project) => project.memberIds?.includes(person.id) || project.leadId === person.id).length;
    return { person, openTickets, plannedHours, loggedHours, load, status, billableRatio, projectCount };
  });
  const overloaded = team.filter((item) => item.status === 'Overloaded').length;
  const underbooked = team.filter((item) => item.status === 'Underbooked').length;
  const totalLogged = team.reduce((sum, item) => sum + item.loggedHours, 0);
  const totalPlanned = team.reduce((sum, item) => sum + item.plannedHours, 0);

  return <section className="panel teamCockpit"><PanelTitle eyebrow="Team" title="Capacity and time cockpit" action="New colleague" onAction={onNew}/>{data.colleagues.length ? <><div className="teamOverview"><div><p className="eyebrow">Employee time overview</p><strong>{totalLogged}h logged · {totalPlanned}h planned</strong><span>{overloaded} overloaded, {underbooked} underbooked — capacity is visible before delivery slips.</span></div><button className="ghost" onClick={onNew}><Plus size={16}/>Add capacity</button></div><div className="peopleGrid">{team.map(({ person, openTickets, plannedHours, loggedHours, load, status, billableRatio, projectCount }) => (
    <article className={`personCard ${status.toLowerCase()}`} key={person.id}><div className="personCardHead"><PersonRow person={person}/><em className={status === 'Overloaded' ? 'amber' : status === 'Healthy' ? 'green' : 'blue'}>{status}</em></div><div className="capacityLine"><div><strong>{Math.min(100, load)}%</strong><small>delivery load</small></div><div><strong>{billableRatio}%</strong><small>billable ratio</small></div><div><strong>{projectCount}</strong><small>projects</small></div></div><div className="deliveryFacts"><span>{openTickets.length} open tickets</span><span>{plannedHours}h planned</span><span>{loggedHours}h logged</span></div><div className="meter" aria-label={`${person.name} delivery load ${load}%`}><i style={{ width: `${Math.min(100, load)}%` }} /></div><small>{person.billableRate}€/h · {person.capacity}h capacity signal · {load}% load from assigned work and logged time</small></article>
  ))}</div></> : <EmptyState title="No teammates yet" body="Add colleagues to make capacity, assignments, and billable rates visible across the agency." action="New colleague" onAction={onNew}/>}</section>;
}
