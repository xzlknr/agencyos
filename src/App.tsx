import { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, FolderKanban, TicketCheck, TimerReset, CircleDollarSign, Handshake, UsersRound, CheckCircle2, Search, Plus } from 'lucide-react';
import { TicketsView } from './views/TicketsView';
import { TimeView } from './views/TimeView';
import { Dashboard } from './views/Dashboard';
import { ProjectsView } from './views/ProjectsView';
import { ReportsView } from './views/ReportsView';
import { CustomersView } from './views/CustomersView';
import { TeamView } from './views/TeamView';
import { ActiveTimerBar } from './components/timer/ActiveTimerBar';
import { EntityModal } from './components/EntityModal';
import { PanelTitle, EmptyState } from './components/cards';
import { colleagueName, customerName, ctaFor, defaultModalFor, headlineFor, leadName, projectName, ticketTitle, todayPlus } from './lib/view-helpers';
import type { ActiveTimer, TimerStartOptions } from './views/types';
import type { View, Modal } from './viewTypes';
import { byId, calculateMetrics, initialData, makeId, moveTicketOnBoard, roundedTimerHours, timeEntryDraftForTicket, type AppData, type Colleague, type Customer, type CustomerHealth, type Project, type ProjectStatus, type Ticket, type TicketPriority, type TicketStatus, type TimeEntry, type TimeEntryDraft } from './domain';

const storageKey = 'agencyos.ops.v1';
const activeTimerKey = 'agencyos.activeTimer.v1';

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? { ...initialData, ...JSON.parse(raw) as AppData } : initialData;
  } catch {
    return initialData;
  }
}

function loadActiveTimer(): ActiveTimer | null {
  try {
    const raw = localStorage.getItem(activeTimerKey);
    return raw ? JSON.parse(raw) as ActiveTimer : null;
  } catch {
    return null;
  }
}

export function App() {
  const [view, setView] = useState<View>('Dashboard');
  const [data, setData] = useState<AppData>(() => loadData());
  const [query, setQuery] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(() => initialData.projects[0]?.id ?? '');
  const [selectedCustomerId, setSelectedCustomerId] = useState(() => initialData.customers[0]?.id ?? '');
  const [modal, setModal] = useState<Modal>(null);
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [editingTimeEntryId, setEditingTimeEntryId] = useState<string | null>(null);
  const [timeEntryDraft, setTimeEntryDraft] = useState<TimeEntryDraft | null>(null);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(() => loadActiveTimer());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => localStorage.setItem(storageKey, JSON.stringify(data)), [data]);
  useEffect(() => {
    if (activeTimer) localStorage.setItem(activeTimerKey, JSON.stringify(activeTimer));
    else localStorage.removeItem(activeTimerKey);
  }, [activeTimer]);
  useEffect(() => {
    if (!activeTimer) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [activeTimer]);

  const metrics = useMemo(() => calculateMetrics(data), [data]);
  const safeSelectedProjectId = data.projects.some((project) => project.id === selectedProjectId) ? selectedProjectId : data.projects[0]?.id ?? '';
  const safeSelectedCustomerId = data.customers.some((customer) => customer.id === selectedCustomerId) ? selectedCustomerId : data.customers[0]?.id ?? '';
  const selectedProject = byId(data.projects, safeSelectedProjectId) ?? data.projects[0];
  const selectedCustomer = byId(data.customers, safeSelectedCustomerId) ?? data.customers[0];
  const lowerQuery = query.toLowerCase();
  const filteredProjects = data.projects.filter((project) => [project.name, customerName(data, project.customerId), leadName(data, project.leadId), project.status].join(' ').toLowerCase().includes(lowerQuery));
  const filteredTickets = data.tickets.filter((ticket) => [ticket.title, projectName(data, ticket.projectId), colleagueName(data, ticket.assigneeId), ticket.status, ticket.priority].join(' ').toLowerCase().includes(lowerQuery));

  function addProject(form: FormData) {
    const project: Project = {
      id: makeId('proj'),
      name: String(form.get('name') || 'New project'),
      customerId: String(form.get('customerId') || data.customers[0]?.id),
      leadId: String(form.get('leadId') || data.colleagues[0]?.id),
      status: form.get('status') as ProjectStatus,
      budget: Number(form.get('budget') || 0),
      hourlyRate: Number(form.get('hourlyRate') || 100),
      startDate: String(form.get('startDate') || todayPlus(0)),
      endDate: String(form.get('endDate') || todayPlus(30)),
      summary: String(form.get('summary') || ''),
      memberIds: Array.from(new Set([String(form.get('leadId') || data.colleagues[0]?.id), ...form.getAll('memberIds').map(String)])).filter(Boolean),
    };
    setData((current) => ({ ...current, projects: [project, ...current.projects] }));
    setSelectedProjectId(project.id);
    setView('Projects');
    setModal(null);
  }

  function addTicket(form: FormData) {
    const id = editingTicketId ?? makeId('tic');
    const ticket: Ticket = {
      id,
      projectId: String(form.get('projectId') || selectedProject?.id),
      title: String(form.get('title') || 'New ticket'),
      description: String(form.get('description') || ''),
      assigneeId: String(form.get('assigneeId') || data.colleagues[0]?.id),
      status: form.get('status') as TicketStatus,
      priority: form.get('priority') as TicketPriority,
      estimateHours: Number(form.get('estimateHours') || 1),
      dueDate: String(form.get('dueDate') || todayPlus(7)),
    };
    setData((current) => ({
      ...current,
      tickets: editingTicketId
        ? current.tickets.map((item) => item.id === id ? ticket : item)
        : [ticket, ...current.tickets],
    }));
    setSelectedProjectId(ticket.projectId);
    setEditingTicketId(null);
    setModal(null);
  }

  function editTicket(ticketId: string) {
    const ticket = byId(data.tickets, ticketId);
    if (!ticket) return;
    setEditingTicketId(ticket.id);
    setSelectedProjectId(ticket.projectId);
    setModal('ticket');
  }

  function deleteTicket(ticketId: string) {
    const ticket = byId(data.tickets, ticketId);
    if (!ticket) return;
    const timeCount = data.timeEntries.filter((entry) => entry.ticketId === ticketId).length;
    const confirmed = window.confirm(`Delete “${ticket.title}”?${timeCount ? ` ${timeCount} linked time entr${timeCount === 1 ? 'y will' : 'ies will'} stay in reports without a ticket link.` : ''}`);
    if (!confirmed) return;
    setData((current) => ({
      ...current,
      tickets: current.tickets.filter((item) => item.id !== ticketId),
      timeEntries: current.timeEntries.map((entry) => entry.ticketId === ticketId ? { ...entry, ticketId: '' } : entry),
    }));
  }

  function startTimer(projectId: string, ticketId = '', options: TimerStartOptions = {}) {
    if (activeTimer) return;
    const project = byId(data.projects, projectId);
    const ticket = byId(data.tickets, ticketId);
    const colleagueId = options.colleagueId || ticket?.assigneeId || project?.leadId || data.colleagues[0]?.id || '';
    if (!project || !colleagueId) return;
    setActiveTimer({
      projectId: project.id,
      ticketId,
      colleagueId,
      billable: options.billable ?? true,
      note: options.note?.trim() || (ticket ? `Timer: ${ticket.title}` : `Timer: ${project.name}`),
      startedAt: new Date().toISOString(),
    });
    setSelectedProjectId(project.id);
  }

  function stopTimer() {
    if (!activeTimer) return;
    const entry: TimeEntry = {
      id: makeId('time'),
      projectId: activeTimer.projectId,
      ticketId: activeTimer.ticketId,
      colleagueId: activeTimer.colleagueId,
      date: todayPlus(0),
      hours: roundedTimerHours(activeTimer.startedAt),
      billable: activeTimer.billable,
      note: activeTimer.note,
    };
    setData((current) => ({ ...current, timeEntries: [entry, ...current.timeEntries] }));
    setSelectedProjectId(entry.projectId);
    setActiveTimer(null);
  }

  function reviewTimerEntry() {
    if (!activeTimer) return;
    const draft: TimeEntryDraft = {
      projectId: activeTimer.projectId,
      ticketId: activeTimer.ticketId,
      colleagueId: activeTimer.colleagueId,
      date: todayPlus(0),
      hours: roundedTimerHours(activeTimer.startedAt),
      billable: activeTimer.billable,
      note: activeTimer.note,
    };
    setSelectedProjectId(draft.projectId);
    setEditingTimeEntryId(null);
    setTimeEntryDraft(draft);
    setActiveTimer(null);
    setModal('time');
  }

  function cancelTimer() {
    if (!activeTimer) return;
    const confirmed = window.confirm(`Discard the running timer for ${projectName(data, activeTimer.projectId)}?`);
    if (confirmed) setActiveTimer(null);
  }

  function saveTimeEntry(form: FormData) {
    const id = editingTimeEntryId ?? makeId('time');
    const entry: TimeEntry = {
      id,
      projectId: String(form.get('projectId') || selectedProject?.id),
      ticketId: String(form.get('ticketId') || ''),
      colleagueId: String(form.get('colleagueId') || data.colleagues[0]?.id),
      date: String(form.get('date') || todayPlus(0)),
      hours: Number(form.get('hours') || 1),
      billable: form.get('billable') === 'on',
      note: String(form.get('note') || ''),
    };
    setData((current) => ({
      ...current,
      timeEntries: editingTimeEntryId
        ? current.timeEntries.map((item) => item.id === id ? entry : item)
        : [entry, ...current.timeEntries],
    }));
    setSelectedProjectId(entry.projectId);
    setEditingTimeEntryId(null);
    setTimeEntryDraft(null);
    setModal(null);
  }

  function editTimeEntry(entryId: string) {
    const entry = byId(data.timeEntries, entryId);
    if (!entry) return;
    setEditingTimeEntryId(entry.id);
    setTimeEntryDraft(null);
    setSelectedProjectId(entry.projectId);
    setModal('time');
  }

  function openTimeEntryDraft(draft: TimeEntryDraft | null = null) {
    setEditingTimeEntryId(null);
    setTimeEntryDraft(draft);
    if (draft?.projectId) setSelectedProjectId(draft.projectId);
    setModal('time');
  }

  function quickLogTicket(ticketId: string, date: string) {
    const draft = timeEntryDraftForTicket(data, ticketId, date);
    if (!draft) return;
    openTimeEntryDraft(draft);
  }

  function deleteTimeEntry(entryId: string) {
    const entry = byId(data.timeEntries, entryId);
    if (!entry) return;
    const confirmed = window.confirm(`Delete ${entry.hours}h for ${projectName(data, entry.projectId)} on ${entry.date}?`);
    if (!confirmed) return;
    setData((current) => ({ ...current, timeEntries: current.timeEntries.filter((item) => item.id !== entryId) }));
  }

  function addCustomer(form: FormData) {
    const customer: Customer = { id: makeId('cust'), name: String(form.get('name') || 'New customer'), segment: String(form.get('segment') || 'Consulting'), owner: String(form.get('owner') || 'Unassigned'), health: form.get('health') as CustomerHealth, revenueTarget: Number(form.get('revenueTarget') || 0) };
    setData((current) => ({ ...current, customers: [customer, ...current.customers] }));
    setSelectedCustomerId(customer.id);
    setModal(null);
  }

  function updateCustomerHealth(customerId: string, health: CustomerHealth) {
    setData((current) => ({ ...current, customers: current.customers.map((customer) => customer.id === customerId ? { ...customer, health } : customer) }));
  }

  function addColleague(form: FormData) {
    const colleague: Colleague = { id: makeId('col'), name: String(form.get('name') || 'New colleague'), role: String(form.get('role') || 'Consultant'), capacity: Number(form.get('capacity') || 60), billableRate: Number(form.get('billableRate') || 100), active: true };
    setData((current) => ({ ...current, colleagues: [colleague, ...current.colleagues] }));
    setModal(null);
  }

  function moveTicket(ticketId: string, status: TicketStatus, beforeTicketId?: string) {
    setData((current) => moveTicketOnBoard(current, ticketId, status, beforeTicketId));
  }

  function reassignTicket(ticketId: string, assigneeId: string) {
    setData((current) => ({
      ...current,
      tickets: current.tickets.map((item) => item.id === ticketId ? { ...item, assigneeId } : item),
    }));
  }

  function changeTicketPriority(ticketId: string, priority: TicketPriority) {
    setData((current) => ({
      ...current,
      tickets: current.tickets.map((item) => item.id === ticketId ? { ...item, priority } : item),
    }));
  }

  function exportCsv(entries = data.timeEntries) {
    const rows = [['Date', 'Customer', 'Project', 'Ticket', 'Person', 'Hours', 'Billable', 'Note'], ...entries.map((entry) => [entry.date, customerName(data, byId(data.projects, entry.projectId)?.customerId ?? ''), projectName(data, entry.projectId), ticketTitle(data, entry.ticketId), colleagueName(data, entry.colleagueId), String(entry.hours), entry.billable ? 'yes' : 'no', entry.note])];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agencyos-time-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand"><span className="brandMark">A</span><div><strong>AgencyOS</strong><small>Consulting operations</small></div></div>
        <nav>
          {[
            ['Dashboard', LayoutDashboard], ['Projects', FolderKanban], ['Tickets', TicketCheck], ['Time', TimerReset], ['Reports', CircleDollarSign], ['Customers', Handshake], ['Team', UsersRound],
          ].map(([label, Icon]) => <button className={view === label ? 'active' : ''} key={label as string} onClick={() => setView(label as View)}><Icon size={18}/>{label as string}</button>)}
        </nav>
        <div className="opensource"><CheckCircle2 size={18}/><strong>Real agency workflow</strong><p>Projects → tickets → assignments → time → reports. Onboarding comes later.</p></div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div><p className="eyebrow">{view}</p><h1>{headlineFor(view)}</h1></div>
          <div className="actions"><label className="search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects, tickets, people..." /></label><button onClick={() => setModal(defaultModalFor(view))} aria-label={`${ctaFor(view)}`}><Plus size={18} aria-hidden="true"/>{ctaFor(view)}</button></div>
        </header>

        {activeTimer && <ActiveTimerBar data={data} activeTimer={activeTimer} now={now} onStop={stopTimer} onReview={reviewTimerEntry} onCancel={cancelTimer} />}

        {view === 'Dashboard' && <Dashboard data={data} metrics={metrics} onSelectProject={(id) => { setSelectedProjectId(id); setView('Projects'); }} onNewProject={() => setModal('project')} onNewTicket={() => setModal('ticket')} onLogTime={() => setModal('time')} onOpenReports={() => setView('Reports')} />}
        {view === 'Projects' && (selectedProject ? <ProjectsView data={data} projects={filteredProjects} selectedProject={selectedProject} onSelectProject={setSelectedProjectId} onNewProject={() => setModal('project')} onNewTicket={() => setModal('ticket')} onEditTicket={editTicket} onDeleteTicket={deleteTicket} onLogTime={() => setModal('time')} onEditTime={editTimeEntry} onDeleteTime={deleteTimeEntry} onMoveTicket={moveTicket} onReassignTicket={reassignTicket} onChangeTicketPriority={changeTicketPriority} onStartTimer={startTimer} activeTimer={activeTimer} /> : <section className="panel"><PanelTitle eyebrow="Projects" title="Portfolio" /><EmptyState title="No projects yet" body="Create the first client project to open the cockpit, tickets, and time workflow." action="Create project" onAction={() => setModal('project')}/></section>)}
        {view === 'Tickets' && <TicketsView data={data} tickets={filteredTickets} onMoveTicket={moveTicket} onStartTimer={startTimer} activeTimer={activeTimer} onNew={() => setModal('ticket')} onEdit={editTicket} onDelete={deleteTicket} />}
        {view === 'Time' && <TimeView data={data} activeTimer={activeTimer} now={now} onStartTimer={startTimer} onStopTimer={stopTimer} onReviewTimer={reviewTimerEntry} onCancelTimer={cancelTimer} onNew={openTimeEntryDraft} onQuickLog={quickLogTicket} onEdit={editTimeEntry} onDelete={deleteTimeEntry} onExport={exportCsv} />}
        {view === 'Reports' && <ReportsView data={data} metrics={metrics} onExport={exportCsv} onLogTime={() => setModal('time')} />}
        {view === 'Customers' && <CustomersView data={data} selectedCustomer={selectedCustomer} onSelectCustomer={setSelectedCustomerId} onUpdateHealth={updateCustomerHealth} onNew={() => setModal('customer')} onNewProject={() => setModal('project')} onOpenProject={(id) => { setSelectedProjectId(id); setView('Projects'); }} onLogTime={() => setModal('time')} />}
        {view === 'Team' && <TeamView data={data} onNew={() => setModal('colleague')} />}
      </section>

      {modal && <EntityModal modal={modal} data={data} selectedProjectId={selectedProject?.id ?? ''} editingTicket={editingTicketId ? byId(data.tickets, editingTicketId) : undefined} editingTimeEntry={editingTimeEntryId ? byId(data.timeEntries, editingTimeEntryId) : undefined} timeEntryDraft={timeEntryDraft ?? undefined} onClose={() => { setModal(null); setEditingTicketId(null); setEditingTimeEntryId(null); setTimeEntryDraft(null); }} onProject={addProject} onTicket={addTicket} onTime={saveTimeEntry} onCustomer={addCustomer} onColleague={addColleague} />}
    </main>
  );
}
