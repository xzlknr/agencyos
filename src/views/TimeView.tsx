import './TimeView.css';
import { Clock3, TimerReset, Square, Plus, Download, FileText, Briefcase, ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  addDays,
  byId,
  filterTimeEntriesForTimesheet,
  formatCurrency,
  roundedTimerHours,
  timeEntryDraftForTimesheetScope,
  timeEntryImpactPreview,
  weekStartDate,
  weeklyTimeCaptureFocus,
  weeklyTimerStarterQueue,
  weeklyTimesheetApprovalSnapshot,
  weeklyTimesheetAudit,
  weeklyTimesheetByColleague,
  weeklyTimesheetByCustomer,
  weeklyTimesheetByProject,
  weeklyTimesheetCapacity,
  weeklyTimesheetClientPacket,
  weeklyTimesheetCoach,
  weeklyTimesheetDayHealth,
  weeklyTimesheetDayReviewBriefs,
  weeklyTimesheetDayStartSuggestions,
  weeklyTimesheetReview,
  weeklyTimesheetReviewQueue,
  weeklyTimesheetValueSummary,
  weeklyUnloggedTickets,
  type AppData,
  type TimeEntry,
  type TimeEntryDraft,
} from '../domain';
import { EmptyState, PanelTitle } from '../App';
import { colleagueName, customerName, elapsedTimerLabel, projectName, statusClass, ticketTitle, todayPlus } from '../lib/view-helpers';
import type { ActiveTimer, TimerStartOptions } from './types';

type GroupMode = 'day' | 'project' | 'person' | 'customer';

const WEEKDAY = (date: string) =>
  new Date(`${date}T00:00:00.000Z`).toLocaleDateString(undefined, { weekday: 'short' });

export function TimeView({
  data,
  activeTimer,
  now,
  onStartTimer,
  onStopTimer,
  onReviewTimer,
  onCancelTimer,
  onNew,
  onQuickLog,
  onEdit,
  onDelete,
  onExport,
}: {
  data: AppData;
  activeTimer: ActiveTimer | null;
  now: number;
  onStartTimer: (projectId: string, ticketId?: string, options?: TimerStartOptions) => void;
  onStopTimer: () => void;
  onReviewTimer: () => void;
  onCancelTimer: () => void;
  onNew: (draft?: TimeEntryDraft | null) => void;
  onQuickLog: (ticketId: string, date: string) => void;
  onEdit: (entryId: string) => void;
  onDelete: (entryId: string) => void;
  onExport: (entries?: TimeEntry[]) => void;
}) {
  const latestDate = data.timeEntries.reduce(
    (latest, entry) => (entry.date > latest ? entry.date : latest),
    data.timeEntries[0]?.date ?? todayPlus(0),
  );
  const [selectedWeekDate, setSelectedWeekDate] = useState(latestDate);
  const [projectId, setProjectId] = useState('');
  const [colleagueId, setColleagueId] = useState('');
  const [activeDay, setActiveDay] = useState<string | null>(null);
  const [groupMode, setGroupMode] = useState<GroupMode>('day');
  const [drawer, setDrawer] = useState<null | 'audit' | 'packet' | 'controls'>(null);

  const filters = { weekDate: selectedWeekDate, projectId, colleagueId };
  const weekStart = weekStartDate(selectedWeekDate);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const scopedEntries = filterTimeEntriesForTimesheet(data, filters);
  const scopedData = { ...data, timeEntries: scopedEntries };

  const byColleague = weeklyTimesheetByColleague(scopedData, selectedWeekDate).filter((r) => r.total > 0);
  const byProject = weeklyTimesheetByProject(scopedData, selectedWeekDate);
  const byCustomer = weeklyTimesheetByCustomer(scopedData, selectedWeekDate);
  const dayHealth = weeklyTimesheetDayHealth(data, filters);
  const dayStartSuggestions = new Map(
    weeklyTimesheetDayStartSuggestions(data, filters).map((d) => [d.date, d.suggestion]),
  );
  const dayReviews = weeklyTimesheetDayReviewBriefs(data, filters);
  const review = weeklyTimesheetReview(data, filters);
  const audit = weeklyTimesheetAudit(data, filters);
  const approval = weeklyTimesheetApprovalSnapshot(data, filters);
  const valueSummary = weeklyTimesheetValueSummary(data, filters);
  const clientPacket = weeklyTimesheetClientPacket(data, filters);
  const coach = weeklyTimesheetCoach(data, filters);
  const capacity = weeklyTimesheetCapacity(data, filters);
  const reviewQueue = weeklyTimesheetReviewQueue(data, filters);
  const captureFocus = weeklyTimeCaptureFocus(data, filters);
  const timerQueue = weeklyTimerStarterQueue(data, filters).slice(0, 4);
  const unloggedTickets = weeklyUnloggedTickets(data, filters).slice(0, 5);

  const weeklyTotal = byColleague.reduce((s, r) => s + r.total, 0);
  const weeklyBillable = byColleague.reduce((s, r) => s + r.billable, 0);
  const weeklyInternal = weeklyTotal - weeklyBillable;
  const today = todayPlus(0);
  const todayEntries = scopedEntries.filter((e) => e.date === today);
  const todayBillable = todayEntries.filter((e) => e.billable).reduce((s, e) => s + e.hours, 0);
  const todayInternal = todayEntries.filter((e) => !e.billable).reduce((s, e) => s + e.hours, 0);

  const visibleEntries = useMemo(() => {
    const list = activeDay ? scopedEntries.filter((e) => e.date === activeDay) : scopedEntries;
    return [...list].sort((a, b) => (b.date === a.date ? 0 : b.date.localeCompare(a.date)));
  }, [scopedEntries, activeDay]);

  function openScopedTimeEntry() {
    onNew(timeEntryDraftForTimesheetScope(data, filters));
  }
  function openDayTimeEntry(date: string) {
    onNew(timeEntryDraftForTimesheetScope(data, { ...filters, weekDate: date }));
  }

  if (!data.timeEntries.length) {
    return (
      <section className="panel timeViewPanel">
        <PanelTitle eyebrow="Time management" title="Weekly timesheet" action="Log time" onAction={() => onNew()} />
        <TimerControl
          data={data}
          activeTimer={activeTimer}
          now={now}
          onStartTimer={onStartTimer}
          onStopTimer={onStopTimer}
          onReviewTimer={onReviewTimer}
          onCancelTimer={onCancelTimer}
        />
        <EmptyState
          title="No time entries yet"
          body="Start with a manual entry so reports can show billable hours, utilization, and earned revenue."
          action="Log time"
          onAction={onNew}
        />
      </section>
    );
  }

  return (
    <section className="panel timeViewPanel" aria-label="Weekly time tracking">
      {/* ─────────────── 1. Sticky header strip ─────────────── */}
      <header className="tv-header" role="banner">
        <div className="tv-header-left">
          {activeTimer ? (
            <div className="tv-timer-pill" role="status" aria-label="Active timer">
              <span className="tv-timer-dot" aria-hidden />
              <span className="tv-timer-clock">{elapsedTimerLabel(activeTimer.startedAt, now)}</span>
              <span className="tv-timer-meta">
                {projectName(data, activeTimer.projectId)}
                {activeTimer.ticketId ? ` · ${ticketTitle(data, activeTimer.ticketId)}` : ''}
                {' · '}
                {colleagueName(data, activeTimer.colleagueId)}
              </span>
              <button type="button" className="tv-btn-stop" onClick={onStopTimer} aria-label="Stop timer">
                <Square size={12} fill="currentColor" /> Stop
              </button>
              <button type="button" className="tv-btn-ghost-sm" onClick={onReviewTimer}>Edit</button>
              <button type="button" className="tv-btn-ghost-sm" onClick={onCancelTimer}>Discard</button>
            </div>
          ) : (
            <button type="button" className="tv-btn-ghost" onClick={() => setDrawer(drawer === 'controls' ? null : 'controls')}>
              <Clock3 size={14} /> Start a timer
            </button>
          )}
        </div>

        <div className="tv-header-stats">
          <div className="tv-stat">
            <span className="tv-stat-label">Today</span>
            <span className="tv-stat-value">{todayBillable + todayInternal}h</span>
            <span className="tv-stat-split">
              <span className="tv-dot tv-dot-billable" /> {todayBillable}h billable
              <span className="tv-dot tv-dot-internal" /> {todayInternal}h internal
            </span>
          </div>
          <div className="tv-stat">
            <span className="tv-stat-label">Week of {weekStart}</span>
            <span className="tv-stat-value">{weeklyTotal}h</span>
            <span className="tv-stat-split">{weeklyBillable}h billable · {review.billableRatio}% mix</span>
          </div>
          <em className={`tv-pill ${approval.status === 'Ready for client review' ? 'tv-pill-ok' : approval.status === 'Needs cleanup' ? 'tv-pill-warn' : 'tv-pill-neutral'}`}>
            {review.status}
          </em>
        </div>

        <div className="tv-header-actions">
          <label className="tv-filter">
            <span>Week</span>
            <input
              type="date"
              value={selectedWeekDate}
              onChange={(e) => { setSelectedWeekDate(e.target.value || latestDate); setActiveDay(null); }}
            />
          </label>
          <label className="tv-filter">
            <span>Project</span>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">All</option>
              {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="tv-filter">
            <span>Person</span>
            <select value={colleagueId} onChange={(e) => setColleagueId(e.target.value)}>
              <option value="">Everyone</option>
              {data.colleagues.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <button type="button" className="tv-btn-primary" onClick={openScopedTimeEntry}>
            <Plus size={14} /> Add time
          </button>
        </div>
      </header>

      {/* Inline timer controls drawer */}
      {drawer === 'controls' && !activeTimer && (
        <div className="tv-controls-drawer">
          <TimerControl
            data={data}
            activeTimer={activeTimer}
            now={now}
            onStartTimer={(pid, tid, opts) => { onStartTimer(pid, tid, opts); setDrawer(null); }}
            onStopTimer={onStopTimer}
            onReviewTimer={onReviewTimer}
            onCancelTimer={onCancelTimer}
          />
        </div>
      )}

      {/* ─────────────── 2. Week navigator ─────────────── */}
      <nav className="tv-week-nav" aria-label="Week navigator">
        {dayHealth.map((day) => {
          const total = day.totalHours || 0;
          const billPct = total > 0 ? Math.round((day.billableHours / total) * 100) : 0;
          const isActive = activeDay === day.date;
          const suggestion = dayStartSuggestions.get(day.date);
          return (
            <button
              type="button"
              key={day.date}
              className={`tv-day ${isActive ? 'is-active' : ''} ${day.totalHours ? 'has-hours' : ''}`}
              onClick={() => setActiveDay(isActive ? null : day.date)}
              aria-pressed={isActive}
              title={suggestion ? `Suggested: ${suggestion.ticket.title}` : day.status}
            >
              <span className="tv-day-weekday">{day.label}</span>
              <span className="tv-day-date">{day.date.slice(5)}</span>
              <span className="tv-day-hours">{total ? `${total}h` : '—'}</span>
              <span className="tv-day-bar" aria-hidden>
                <span className="tv-day-bar-billable" style={{ width: `${billPct}%` }} />
                <span className="tv-day-bar-internal" style={{ width: `${100 - billPct}%` }} />
              </span>
              <span className="tv-day-status">{day.status}</span>
            </button>
          );
        })}
      </nav>

      {/* ─────────────── 3. Two-pane body ─────────────── */}
      <div className="tv-body">
        <div className="tv-pane-left">
          <div className="tv-group-toolbar" role="tablist" aria-label="Group entries by">
            <span className="tv-group-label">Group by</span>
            {(['day', 'project', 'person', 'customer'] as GroupMode[]).map((mode) => (
              <button
                key={mode}
                role="tab"
                aria-selected={groupMode === mode}
                className={`tv-group-tab ${groupMode === mode ? 'is-active' : ''}`}
                onClick={() => setGroupMode(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
            <span className="tv-group-spacer" />
            {activeDay && (
              <button type="button" className="tv-btn-ghost-sm" onClick={() => setActiveDay(null)}>
                Clear day filter ({activeDay.slice(5)})
              </button>
            )}
          </div>

          {/* Grouped totals matrix */}
          {groupMode === 'person' && (
            <GroupTable
              label="Person"
              weekDays={weekDays}
              rows={byColleague.map((r) => ({
                key: r.colleague.id,
                title: r.colleague.name,
                subtitle: `${r.billable}h billable · ${r.internal}h internal`,
                daily: r.dailyHours,
                total: r.total,
              }))}
              weeklyTotal={weeklyTotal}
              weeklyBillable={weeklyBillable}
              weeklyInternal={weeklyInternal}
              emptyAction={openScopedTimeEntry}
            />
          )}
          {groupMode === 'project' && (
            <GroupTable
              label="Project"
              weekDays={weekDays}
              rows={byProject.map((r) => ({
                key: r.project.id,
                title: r.project.name,
                subtitle: `${customerName(data, r.project.customerId)} · ${r.billable}h billable`,
                daily: r.dailyHours,
                total: r.total,
              }))}
              weeklyTotal={weeklyTotal}
              weeklyBillable={weeklyBillable}
              weeklyInternal={weeklyInternal}
              emptyAction={openScopedTimeEntry}
            />
          )}
          {groupMode === 'customer' && (
            <GroupTable
              label="Customer"
              weekDays={weekDays}
              rows={byCustomer.map((r) => ({
                key: r.customer.id,
                title: r.customer.name,
                subtitle: `${r.projectCount} project${r.projectCount === 1 ? '' : 's'} · ${formatCurrency(r.earnedRevenue)} earned`,
                daily: r.dailyHours,
                total: r.total,
              }))}
              weeklyTotal={weeklyTotal}
              weeklyBillable={weeklyBillable}
              weeklyInternal={weeklyInternal}
              emptyAction={openScopedTimeEntry}
            />
          )}
          {groupMode === 'day' && (
            <div className="tv-entry-list" aria-label="Time entries">
              {weekDays.map((date) => {
                const dayEntries = (activeDay ? [activeDay] : weekDays).includes(date)
                  ? scopedEntries.filter((e) => e.date === date)
                  : [];
                if (!dayEntries.length) return null;
                const total = dayEntries.reduce((s, e) => s + e.hours, 0);
                const bill = dayEntries.filter((e) => e.billable).reduce((s, e) => s + e.hours, 0);
                return (
                  <section className="tv-day-group" key={date}>
                    <header className="tv-day-group-head">
                      <strong>{WEEKDAY(date)} · {date.slice(5)}</strong>
                      <span>{total}h · {bill}h billable</span>
                      <button type="button" className="tv-btn-ghost-sm" onClick={() => openDayTimeEntry(date)}>
                        <Plus size={12} /> Add
                      </button>
                    </header>
                    {dayEntries.map((entry) => (
                      <TimeRow
                        key={entry.id}
                        data={data}
                        entry={entry}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onResume={(e) => onStartTimer(e.projectId, e.ticketId, {
                          colleagueId: e.colleagueId,
                          billable: e.billable,
                          note: e.note ? `Resume: ${e.note}` : undefined,
                        })}
                        resumeDisabled={!!activeTimer}
                      />
                    ))}
                  </section>
                );
              })}
              {!visibleEntries.length && (
                <EmptyState
                  title="No time in this scope"
                  body="Adjust the week, project, person, or day filter — or log time before exporting."
                  action="Log time"
                  onAction={openScopedTimeEntry}
                />
              )}
            </div>
          )}

          {groupMode !== 'day' && (
            <div className="tv-entry-list tv-entry-list-flat" aria-label="Time entries">
              <h4 className="tv-section-title">Activity {activeDay ? `· ${WEEKDAY(activeDay)} ${activeDay.slice(5)}` : ''}</h4>
              {visibleEntries.length ? visibleEntries.map((entry) => (
                <TimeRow
                  key={entry.id}
                  data={data}
                  entry={entry}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onResume={(e) => onStartTimer(e.projectId, e.ticketId, {
                    colleagueId: e.colleagueId,
                    billable: e.billable,
                    note: e.note ? `Resume: ${e.note}` : undefined,
                  })}
                  resumeDisabled={!!activeTimer}
                />
              )) : <EmptyState title="Nothing logged here" body="Try another filter or log time in scope." action="Log time" onAction={openScopedTimeEntry} />}
            </div>
          )}
        </div>

        {/* Right pane: three stacked cards */}
        <aside className="tv-pane-right" aria-label="Coaching and signals">
          {/* Capacity & coach */}
          <article className="tv-card">
            <header className="tv-card-head">
              <span className="tv-eyebrow">Capacity &amp; coach</span>
              <strong>{coach.headline}</strong>
              <span className="tv-card-sub">{coach.primaryAction}</span>
            </header>
            <div className="tv-coach-grid">
              {coach.checklist.slice(0, 4).map((item) => (
                <div key={item.label} className={`tv-coach-item tone-${item.tone}`}>
                  <strong>{item.label}</strong>
                  <em className="tv-pill">{item.status}</em>
                  <small>{item.detail}</small>
                </div>
              ))}
            </div>
            {capacity.slice(0, 4).map((signal) => (
              <div key={signal.person.id} className="tv-capacity-row">
                <div className="tv-capacity-head">
                  <strong>{signal.person.name}</strong>
                  <em className={`tv-pill ${signal.status === 'Over capacity' ? 'tv-pill-warn' : signal.status === 'Healthy' ? 'tv-pill-ok' : 'tv-pill-neutral'}`}>{signal.status}</em>
                </div>
                <div className="tv-capacity-meter" aria-hidden>
                  <span style={{ width: `${Math.min(100, signal.usagePercent)}%` }} />
                </div>
                <small>{signal.loggedHours}h / {signal.targetHours}h · {signal.billableHours}h billable</small>
              </div>
            ))}
            {captureFocus.topTicket && (
              <div className="tv-capture-focus">
                <small className="tv-eyebrow">Capture focus</small>
                <strong>{captureFocus.topTicket.title}</strong>
                <span>{captureFocus.priorityCount} urgent · {captureFocus.dueThisWeekCount} due · {captureFocus.missingEstimateHours}h missing</span>
                <button
                  type="button"
                  className="tv-btn-ghost-sm"
                  disabled={!!activeTimer}
                  onClick={() => onStartTimer(captureFocus.topTicket!.projectId, captureFocus.topTicket!.id)}
                >
                  <Clock3 size={12} /> {activeTimer ? 'Timer running' : 'Start timer'}
                </button>
              </div>
            )}
          </article>

          {/* Unlogged tickets */}
          <article className="tv-card">
            <header className="tv-card-head">
              <span className="tv-eyebrow">Unlogged tickets</span>
              <strong>{unloggedTickets.length || 'No'} ticket{unloggedTickets.length === 1 ? '' : 's'} without time</strong>
              <span className="tv-card-sub">Start a timer or quick-log before exporting.</span>
            </header>
            {unloggedTickets.length ? unloggedTickets.map((t) => (
              <div key={t.id} className="tv-unlogged-row">
                <div className="tv-unlogged-meta">
                  <strong>{t.title}</strong>
                  <small>{projectName(data, t.projectId)} · {colleagueName(data, t.assigneeId)} · due {t.dueDate}</small>
                </div>
                <em className={`tv-pill ${statusClass(t.priority)}`}>{t.priority}</em>
                <div className="tv-row-actions">
                  <button type="button" className="tv-btn-ghost-sm" disabled={!!activeTimer} onClick={() => onStartTimer(t.projectId, t.id)}>
                    <Clock3 size={12} /> Start
                  </button>
                  <button type="button" className="tv-btn-ghost-sm" onClick={() => onQuickLog(t.id, activeDay || selectedWeekDate)}>
                    Quick log
                  </button>
                </div>
              </div>
            )) : <p className="tv-card-empty">All active tickets have time captured. ✓</p>}
            {timerQueue.length > 0 && (
              <details className="tv-subdetails">
                <summary>Timer starter queue ({timerQueue.length}) <ChevronDown size={12} /></summary>
                {timerQueue.map((s) => (
                  <div key={s.ticket.id} className="tv-unlogged-row tv-subitem">
                    <div className="tv-unlogged-meta">
                      <strong>{s.ticket.title}</strong>
                      <small>{s.project?.name ?? 'Unknown'} · {s.assignee?.name ?? 'Unassigned'} · {s.remainingEstimateHours}h left</small>
                    </div>
                    <em className={`tv-pill ${s.urgency === 'Overdue' ? 'tv-pill-warn' : 'tv-pill-neutral'}`}>{s.urgency}</em>
                    <button
                      type="button"
                      className="tv-btn-ghost-sm"
                      disabled={!!activeTimer}
                      onClick={() => onStartTimer(s.ticket.projectId, s.ticket.id, { colleagueId: s.ticket.assigneeId, billable: s.billable, note: s.note })}
                    >
                      <Clock3 size={12} /> {activeTimer ? 'Running' : `${s.suggestedHours}h`}
                    </button>
                  </div>
                ))}
              </details>
            )}
          </article>

          {/* Day reviews */}
          <article className="tv-card">
            <header className="tv-card-head">
              <span className="tv-eyebrow">Day reviews</span>
              <strong>Close each day before export</strong>
              <span className="tv-card-sub">Top project, contributor, and cleanup per day.</span>
            </header>
            {dayReviews.map((day) => {
              const dayEntries = scopedEntries.filter((e) => e.date === day.date);
              const reviewEntryId = day.firstCleanupEntryId || day.firstInternalEntryId || dayEntries[0]?.id || '';
              const label = day.cleanupCount ? 'Fix entry' : day.internalHours ? 'Review internal' : day.entryCount ? 'Review' : 'Log day';
              return (
                <div key={day.date} className={`tv-day-review tone-${day.cleanupCount ? 'warn' : day.entryCount ? 'ok' : 'muted'}`}>
                  <div className="tv-day-review-head">
                    <strong>{WEEKDAY(day.date)} {day.date.slice(5)}</strong>
                    <b>{day.totalHours ? `${day.totalHours}h` : '—'}</b>
                  </div>
                  <small>{day.headline}</small>
                  <small className="tv-muted">{day.action}</small>
                  <div className="tv-row-actions">
                    <button
                      type="button"
                      className="tv-btn-ghost-sm"
                      onClick={() => day.entryCount ? reviewEntryId && onEdit(reviewEntryId) : openDayTimeEntry(day.date)}
                    >
                      {label}
                    </button>
                    {dayEntries.length > 0 && (
                      <button type="button" className="tv-btn-ghost-sm" onClick={() => onExport(dayEntries)}>
                        Export day
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {reviewQueue.length > 0 && (
              <details className="tv-subdetails">
                <summary>Review queue ({reviewQueue.length}) <ChevronDown size={12} /></summary>
                {reviewQueue.slice(0, 6).map((item) => (
                  <div key={`${item.entry.id}-${item.issue}`} className="tv-review-queue-item">
                    <div>
                      <strong>{item.issue}</strong>
                      <small>{item.project?.name ?? 'Unknown'} · {item.colleague?.name ?? 'Unknown'} · {item.entry.hours}h on {item.entry.date}</small>
                    </div>
                    <button type="button" className="tv-btn-ghost-sm" onClick={() => onEdit(item.entry.id)}>Edit</button>
                  </div>
                ))}
              </details>
            )}
          </article>
        </aside>
      </div>

      {/* ─────────────── 4. Footer rail ─────────────── */}
      <footer className="tv-footer" role="contentinfo">
        <div className="tv-value-summary" aria-label="Value summary">
          <div className="tv-value-item">
            <small>Earned</small>
            <strong>{formatCurrency(valueSummary.earnedRevenue)}</strong>
          </div>
          <div className="tv-value-item">
            <small>Effective €/h</small>
            <strong>{formatCurrency(valueSummary.effectiveRate)}</strong>
          </div>
          <div className="tv-value-item">
            <small>Billable €/h</small>
            <strong>{formatCurrency(valueSummary.billableRate)}</strong>
          </div>
          <div className="tv-value-item">
            <small>Non-billable value</small>
            <strong>{formatCurrency(valueSummary.nonBillableValue)}</strong>
          </div>
        </div>
        <div className="tv-footer-actions">
          <button type="button" className="tv-btn-ghost" disabled={!scopedEntries.length} onClick={() => onExport(scopedEntries)}>
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className={`tv-btn-ghost ${drawer === 'audit' ? 'is-active' : ''}`} onClick={() => setDrawer(drawer === 'audit' ? null : 'audit')}>
            <FileText size={14} /> Audit
          </button>
          <button type="button" className={`tv-btn-ghost ${drawer === 'packet' ? 'is-active' : ''}`} onClick={() => setDrawer(drawer === 'packet' ? null : 'packet')}>
            <Briefcase size={14} /> Client packet
          </button>
        </div>
      </footer>

      {drawer === 'audit' && (
        <div className="tv-drawer" role="dialog" aria-label="Weekly audit drawer">
          <header className="tv-drawer-head">
            <strong>Export audit</strong>
            <em className={`tv-pill ${audit.readyForExport ? 'tv-pill-ok' : 'tv-pill-warn'}`}>
              {audit.readyForExport ? 'Ready to export' : 'Needs cleanup'}
            </em>
            <button type="button" className="tv-btn-ghost-sm" onClick={() => setDrawer(null)}>Close</button>
          </header>
          <div className="tv-drawer-grid">
            <div><small>Entries</small><strong>{audit.entryCount}</strong></div>
            <div><small>Projects</small><strong>{audit.projectCount}</strong></div>
            <div><small>Contributors</small><strong>{audit.contributorCount}</strong></div>
            <div><small>Missing ticket</small><strong>{audit.missingTicketCount}</strong></div>
            <div><small>Missing notes</small><strong>{audit.missingNoteCount}</strong></div>
            <div><small>Internal entries</small><strong>{audit.internalEntryCount}</strong></div>
            <div><small>Internal hours</small><strong>{audit.internalHours}h</strong></div>
            <div><small>Cleanup items</small><strong>{approval.cleanupItemCount}</strong></div>
            <div><small>Coverage</small><strong>{approval.coverageLabel}</strong></div>
            <div className="tv-drawer-full"><small>Next action</small><strong>{approval.nextAction}</strong></div>
          </div>
        </div>
      )}

      {drawer === 'packet' && (
        <div className="tv-drawer" role="dialog" aria-label="Client packet drawer">
          <header className="tv-drawer-head">
            <strong>Client packet</strong>
            <em className="tv-pill">{clientPacket.status}</em>
            <button type="button" className="tv-btn-ghost-sm" onClick={() => setDrawer(null)}>Close</button>
          </header>
          <p className="tv-drawer-headline">{clientPacket.headline}</p>
          <div className="tv-drawer-grid">
            <div><small>Ready value</small><strong>{formatCurrency(clientPacket.earnedRevenue)}</strong></div>
            <div><small>Clean entries</small><strong>{clientPacket.includedEntryCount}</strong></div>
            <div><small>Held back</small><strong>{clientPacket.excludedEntryCount}</strong></div>
          </div>
          {clientPacket.customers.length ? (
            <ul className="tv-packet-list">
              {clientPacket.customers.slice(0, 5).map((c) => (
                <li key={c.customer.id}>
                  <strong>{c.customer.name}</strong>
                  <span>{c.hours}h · {formatCurrency(c.revenue)} · {c.projectCount} project{c.projectCount === 1 ? '' : 's'}</span>
                  <small>{c.highlights.join(' · ')}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tv-card-empty">No client-ready entries yet. Add billable time with a ticket and note.</p>
          )}
        </div>
      )}
    </section>
  );
}

/* ───────── Group totals matrix ───────── */
function GroupTable({
  label,
  weekDays,
  rows,
  weeklyTotal,
  weeklyBillable,
  weeklyInternal,
  emptyAction,
}: {
  label: string;
  weekDays: string[];
  rows: { key: string; title: string; subtitle: string; daily: number[]; total: number }[];
  weeklyTotal: number;
  weeklyBillable: number;
  weeklyInternal: number;
  emptyAction: () => void;
}) {
  if (!rows.length) {
    return <EmptyState title={`No ${label.toLowerCase()} totals yet`} body="Adjust filters or log time in scope." action="Log time" onAction={emptyAction} />;
  }
  const dailyTotals = weekDays.map((_, i) => rows.reduce((s, r) => s + (r.daily[i] || 0), 0));
  return (
    <div className="tv-matrix" role="table" aria-label={`Weekly totals by ${label.toLowerCase()}`}>
      <div className="tv-matrix-row tv-matrix-head" role="row">
        <span>{label}</span>
        {weekDays.map((d) => <span key={d}>{WEEKDAY(d)}</span>)}
        <span>Total</span>
      </div>
      {rows.map((row) => (
        <div className="tv-matrix-row" role="row" key={row.key}>
          <span className="tv-matrix-title">
            <strong>{row.title}</strong>
            <small>{row.subtitle}</small>
          </span>
          {row.daily.map((h, i) => (
            <span key={`${row.key}-${weekDays[i]}`} className={h ? 'has-hours' : ''}>{h ? `${h}h` : '—'}</span>
          ))}
          <b>{row.total}h</b>
        </div>
      ))}
      <div className="tv-matrix-row tv-matrix-total" role="row">
        <span className="tv-matrix-title">
          <strong>Total</strong>
          <small>{weeklyBillable}h billable · {weeklyInternal}h internal</small>
        </span>
        {dailyTotals.map((h, i) => (
          <span key={`total-${weekDays[i]}`} className={h ? 'has-hours' : ''}>{h ? `${h}h` : '—'}</span>
        ))}
        <b>{weeklyTotal}h</b>
      </div>
    </div>
  );
}

/* ───────── Exported sub-components (unchanged public API) ───────── */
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

export function TimeRow({ data, entry, onEdit, onDelete, onResume, resumeDisabled = false }: { data: AppData; entry: TimeEntry; onEdit?: (entryId: string) => void; onDelete?: (entryId: string) => void; onResume?: (entry: TimeEntry) => void; resumeDisabled?: boolean }) {
  return (
    <div className="tv-entry-row">
      <span className="tv-entry-hours">{entry.hours}h</span>
      <span className="tv-entry-meta">
        <strong>{projectName(data, entry.projectId)}<span className="tv-entry-sep">→</span>{ticketTitle(data, entry.ticketId)}</strong>
        <small>{colleagueName(data, entry.colleagueId)} · {entry.date}{entry.note ? ` · ${entry.note}` : ''}</small>
      </span>
      <span className={`tv-bdot ${entry.billable ? 'is-billable' : 'is-internal'}`} aria-label={entry.billable ? 'Billable' : 'Internal'} />
      <div className="tv-entry-actions">
        {onResume && (
          <button type="button" disabled={resumeDisabled} title={resumeDisabled ? 'Stop or discard the running timer before resuming another entry.' : undefined} onClick={() => onResume(entry)}>
            Resume
          </button>
        )}
        {onEdit && <button type="button" onClick={() => onEdit(entry.id)}>Edit</button>}
        {onDelete && <button type="button" className="tv-danger" onClick={() => onDelete(entry.id)}>Delete</button>}
      </div>
    </div>
  );
}
