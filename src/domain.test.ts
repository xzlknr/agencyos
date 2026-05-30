import { describe, expect, it } from 'vitest';
import { addTag, detectIdleGap, filterByTags, loggingStreak, planPomodoro, removeTag, roundHoursToIncrement, shouldAutoStopTimer, splitTimerOnIdle, tagsForEntries, weeklyTargetProgress } from './domain';
import type { ActiveTimer, TimeEntry } from './domain';
import { addDays, calculateMetrics, colleagueBillableRatio, colleagueDeliveryLoadPercent, colleagueLoadStatus, colleagueLoggedHours, colleagueOpenTicketEstimate, customerHours, customerReportRollups, customerRevenue, customerTickets, filterTimeEntriesForReport, filterTimeEntriesForTimesheet, formatCurrency, initialData, moveTicketOnBoard, projectBillableHours, projectBudgetRemaining, projectBudgetUsedPercent, projectDeliverySignal, projectEffectiveRate, projectEstimatedHours, projectEstimateUsedPercent, projectHours, projectNonBillableHours, projectRemainingEstimateHours, projectRevenue, reportScopeInsights, roundedTimerHours, ticketDeliverySignal, ticketEstimateUsedPercent, ticketLoggedHours, timeEntriesForWeek, timeEntryDraftForTicket, timeEntryImpactPreview, timeEntryDraftForTimesheetScope, weekStartDate, weeklyCapacityTargetHours, weeklyTimeCaptureFocus, weeklyTimerStarterQueue, weeklyTimesheetApprovalSnapshot, weeklyTimesheetAudit, weeklyTimesheetByColleague, weeklyTimesheetByCustomer, weeklyTimesheetByProject, weeklyTimesheetCapacity, weeklyTimesheetClientPacket, weeklyTimesheetCoach, weeklyTimesheetDayHealth, weeklyTimesheetDayReviewBriefs, weeklyTimesheetDayStartSuggestions, weeklyTimesheetReview, weeklyTimesheetReviewQueue, weeklyTimesheetValueSummary, weeklyUnloggedTickets } from './domain';

describe('AgencyOS operations metrics', () => {
  it('calculates dashboard metrics from projects, tickets, and time entries', () => {
    const metrics = calculateMetrics(initialData);

    expect(metrics.activeProjects).toBe(3);
    expect(metrics.openTickets).toBe(4);
    expect(metrics.atRisk).toBe(1);
    expect(metrics.totalHours).toBe(11);
    expect(metrics.billableHours).toBe(9.5);
    expect(metrics.utilization).toBe(86);
    expect(metrics.budget).toBe(87000);
    expect(metrics.revenue).toBe(1100);
  });

  it('rolls time up to project and ticket reporting', () => {
    expect(projectHours(initialData, 'proj-brand')).toBe(5.5);
    expect(projectBillableHours(initialData, 'proj-brand')).toBe(5.5);
    expect(projectRevenue(initialData, 'proj-brand')).toBe(660);
    expect(projectBudgetUsedPercent(initialData, 'proj-brand')).toBe(2);
    expect(ticketLoggedHours(initialData, 'tic-scope')).toBe(5.5);
    expect(ticketEstimateUsedPercent(initialData, 'tic-scope')).toBe(92);
    expect(ticketDeliverySignal(initialData, 'tic-scope')).toBe('Watch scope');
    expect(ticketDeliverySignal(initialData, 'tic-interviews')).toBe('No time yet');
  });

  it('calculates profitability-lite reporting signals', () => {
    expect(projectNonBillableHours(initialData, 'proj-erp')).toBe(1.5);
    expect(projectEffectiveRate(initialData, 'proj-erp')).toBe(80);
    expect(projectBudgetRemaining(initialData, 'proj-erp')).toBe(17560);
  });

  it('compares project logged time against ticket estimates', () => {
    expect(projectEstimatedHours(initialData, 'proj-brand')).toBe(13);
    expect(projectRemainingEstimateHours(initialData, 'proj-brand')).toBe(7.5);
    expect(projectEstimateUsedPercent(initialData, 'proj-brand')).toBe(42);
    expect(projectDeliverySignal(initialData, 'proj-brand')).toBe('On track');

    const overEstimate = {
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        { id: 'time-extra-scope', projectId: 'proj-brand', ticketId: 'tic-brief', colleagueId: 'col-mina', date: '2026-05-06', hours: 8, billable: true, note: 'Extra scope' },
      ],
    };

    expect(projectEstimateUsedPercent(overEstimate, 'proj-brand')).toBe(104);
    expect(projectDeliverySignal(overEstimate, 'proj-brand')).toBe('Over estimate');
  });

  it('keeps internal consulting time in workload totals without inflating revenue', () => {
    const data = {
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        {
          id: 'time-internal-retro',
          projectId: 'proj-brand',
          ticketId: 'tic-brief',
          colleagueId: 'col-mina',
          date: '2026-05-06',
          hours: 2,
          billable: false,
          note: 'Internal delivery retro',
        },
      ],
    };

    expect(projectHours(data, 'proj-brand')).toBe(7.5);
    expect(projectBillableHours(data, 'proj-brand')).toBe(5.5);
    expect(projectRevenue(data, 'proj-brand')).toBe(660);
    expect(customerHours(data, 'cust-northstar')).toBe(7.5);
    expect(customerRevenue(data, 'cust-northstar')).toBe(660);
    expect(calculateMetrics(data).totalHours).toBe(13);
    expect(calculateMetrics(data).billableHours).toBe(9.5);
  });

  it('connects customer and colleague screens to delivery work', () => {
    expect(customerHours(initialData, 'cust-acme')).toBe(5.5);
    expect(customerRevenue(initialData, 'cust-acme')).toBe(440);
    expect(customerTickets(initialData, 'cust-acme').map((ticket) => ticket.id)).toEqual(['tic-scope']);
    expect(colleagueLoggedHours(initialData, 'col-sara')).toBe(2);
    expect(colleagueOpenTicketEstimate(initialData, 'col-sara')).toBe(9);
  });

  it('classifies colleague delivery load and billable ratio for capacity planning', () => {
    expect(colleagueBillableRatio(initialData, 'col-leo')).toBe(0);
    expect(colleagueBillableRatio(initialData, 'col-mina')).toBe(100);
    expect(colleagueDeliveryLoadPercent(initialData, 'col-sara')).toBe(17);
    expect(colleagueLoadStatus(42)).toBe('Underbooked');
    expect(colleagueLoadStatus(72)).toBe('Healthy');
    expect(colleagueLoadStatus(101)).toBe('Overloaded');
  });

  it('moves and reorders tickets on the board without losing ticket data', () => {
    const moved = moveTicketOnBoard(initialData, 'tic-assets', 'In progress', 'tic-brief');

    expect(moved.tickets.map((ticket) => ticket.id).slice(0, 2)).toEqual(['tic-assets', 'tic-brief']);
    expect(moved.tickets.find((ticket) => ticket.id === 'tic-assets')?.status).toBe('In progress');
    expect(moved.tickets.find((ticket) => ticket.id === 'tic-assets')?.assigneeId).toBe('col-sara');
  });

  it('rounds running timers into safe quarter-hour entries', () => {
    expect(roundedTimerHours('2026-05-06T10:00:00.000Z', Date.parse('2026-05-06T10:04:00.000Z'))).toBe(0.25);
    expect(roundedTimerHours('2026-05-06T10:00:00.000Z', Date.parse('2026-05-06T10:37:00.000Z'))).toBe(0.5);
    expect(roundedTimerHours('2026-05-06T10:00:00.000Z', Date.parse('2026-05-06T11:53:00.000Z'))).toBe(2);
  });

  it('previews timer save impact before creating the time entry', () => {
    const billableImpact = timeEntryImpactPreview(initialData, {
      projectId: 'proj-brand',
      ticketId: 'tic-brief',
      colleagueId: 'col-mina',
      date: '2026-05-06',
      hours: 0.5,
      billable: true,
      note: 'Timer preview',
    });

    expect(billableImpact).toMatchObject({
      hours: 0.5,
      revenue: 60,
      projectHoursAfter: 6,
      estimateUsedAfter: 46,
      budgetUsedAfter: 2,
      deliverySignalAfter: 'On track',
      ticketEstimateUsedAfter: 50,
      needsTicket: false,
    });

    const projectLevelImpact = timeEntryImpactPreview(initialData, {
      projectId: 'proj-brand',
      ticketId: '',
      colleagueId: 'col-mina',
      date: '2026-05-06',
      hours: 1,
      billable: true,
      note: 'Client call',
    });

    expect(projectLevelImpact.needsTicket).toBe(true);
    expect(projectLevelImpact.ticketEstimateUsedAfter).toBeNull();
  });

  it('groups time entries into weekly colleague timesheets', () => {
    expect(weekStartDate('2026-05-06')).toBe('2026-05-04');
    expect(addDays('2026-05-04', 6)).toBe('2026-05-10');
    expect(timeEntriesForWeek(initialData, '2026-05-06')).toHaveLength(4);

    const rows = weeklyTimesheetByColleague(initialData, '2026-05-06');
    const mina = rows.find((row) => row.colleague.id === 'col-mina');
    const leo = rows.find((row) => row.colleague.id === 'col-leo');

    expect(mina?.dailyHours).toEqual([0, 3.5, 0, 0, 0, 0, 0]);
    expect(mina?.total).toBe(3.5);
    expect(mina?.billable).toBe(3.5);
    expect(leo?.internal).toBe(1.5);
  });


  it('groups weekly timesheet time by project for delivery review', () => {
    const rows = weeklyTimesheetByProject(initialData, '2026-05-06');

    expect(rows.map((row) => row.project.id)).toEqual(['proj-brand', 'proj-erp']);
    expect(rows[0]).toMatchObject({ total: 5.5, billable: 5.5, internal: 0 });
    expect(rows[0].dailyHours).toEqual([0, 5.5, 0, 0, 0, 0, 0]);
    expect(rows[1]).toMatchObject({ total: 5.5, billable: 4, internal: 1.5 });
    expect(weeklyTimesheetByProject(initialData, '2026-05-13')).toEqual([]);
  });

  it('groups weekly timesheet time by customer for client review', () => {
    const rows = weeklyTimesheetByCustomer(initialData, '2026-05-06');

    expect(rows.map((row) => row.customer.id)).toEqual(['cust-acme', 'cust-northstar']);
    expect(rows[0]).toMatchObject({ total: 5.5, billable: 4, internal: 1.5, earnedRevenue: 440, projectCount: 1 });
    expect(rows[0].dailyHours).toEqual([1.5, 4, 0, 0, 0, 0, 0]);
    expect(rows[1]).toMatchObject({ total: 5.5, billable: 5.5, internal: 0, earnedRevenue: 660, projectCount: 1 });
    expect(weeklyTimesheetByCustomer(initialData, '2026-05-13')).toEqual([]);
  });

  it('drops tickets at the end of the target status when no card target is provided', () => {
    const moved = moveTicketOnBoard(initialData, 'tic-interviews', 'In progress');

    expect(moved.tickets.map((ticket) => ticket.id)).toEqual(['tic-brief', 'tic-assets', 'tic-scope', 'tic-interviews']);
    expect(moved.tickets.at(-1)?.status).toBe('In progress');
  });

  it('surfaces unlogged active tickets for the selected timesheet scope', () => {
    expect(weeklyUnloggedTickets(initialData, { weekDate: '2026-05-06' }).map((ticket) => ticket.id)).toEqual(['tic-interviews']);
    expect(weeklyUnloggedTickets(initialData, { weekDate: '2026-05-13', projectId: 'proj-brand' }).map((ticket) => ticket.id)).toEqual(['tic-brief', 'tic-assets']);
    expect(weeklyUnloggedTickets(initialData, { weekDate: '2026-05-13', colleagueId: 'col-sara' }).map((ticket) => ticket.id)).toEqual(['tic-assets', 'tic-interviews']);
  });

  it('summarizes the next weekly time capture focus', () => {
    const focus = weeklyTimeCaptureFocus(initialData, { weekDate: '2026-05-13', projectId: 'proj-brand' });

    expect(focus).toMatchObject({
      totalUnloggedTickets: 2,
      priorityCount: 1,
      dueThisWeekCount: 2,
      missingEstimateHours: 7.5,
      weekStart: '2026-05-11',
      weekEnd: '2026-05-17',
    });
    expect(focus.topTicket?.id).toBe('tic-brief');
  });

  it('prioritizes unlogged tickets into a weekly timer starter queue', () => {
    const queue = weeklyTimerStarterQueue(initialData, { weekDate: '2026-05-13', projectId: 'proj-brand' });

    expect(queue.map((item) => item.ticket.id)).toEqual(['tic-brief', 'tic-assets']);
    expect(queue[0]).toMatchObject({
      urgency: 'Due this week',
      remainingEstimateHours: 4.5,
      suggestedHours: 2,
      billable: true,
      note: 'Timer: Finalize launch briefing',
    });
    expect(queue[0].project?.id).toBe('proj-brand');
    expect(queue[0].assignee?.id).toBe('col-mina');
  });

  it('marks overdue weekly timer starter suggestions before planned work', () => {
    const data = {
      ...initialData,
      tickets: [
        ...initialData.tickets,
        { id: 'tic-overdue-small', projectId: 'proj-brand', title: 'Overdue polish', description: 'Small overdue item.', assigneeId: 'col-sara', status: 'Todo' as const, priority: 'Medium' as const, estimateHours: 0.5, dueDate: '2026-05-09' },
      ],
    };

    const queue = weeklyTimerStarterQueue(data, { weekDate: '2026-05-13', projectId: 'proj-brand' });

    expect(queue.map((item) => item.ticket.id)).toEqual(['tic-brief', 'tic-overdue-small', 'tic-assets']);
    expect(queue[1]).toMatchObject({ urgency: 'Overdue', suggestedHours: 0.5 });
  });

  it('connects daily timesheet cards to due timer start suggestions', () => {
    const suggestions = weeklyTimesheetDayStartSuggestions(initialData, { weekDate: '2026-05-13', projectId: 'proj-brand' });

    expect(suggestions.map((day) => [day.date, day.suggestion?.ticket.id ?? null])).toEqual([
      ['2026-05-11', null],
      ['2026-05-12', 'tic-brief'],
      ['2026-05-13', null],
      ['2026-05-14', null],
      ['2026-05-15', 'tic-assets'],
      ['2026-05-16', null],
      ['2026-05-17', null],
    ]);
    expect(suggestions[1].suggestion).toMatchObject({ urgency: 'Due this week', suggestedHours: 2, note: 'Timer: Finalize launch briefing' });
  });

  it('puts overdue timer suggestions on the first day of the selected week', () => {
    const data = {
      ...initialData,
      tickets: [
        ...initialData.tickets,
        { id: 'tic-overdue-small', projectId: 'proj-brand', title: 'Overdue polish', description: 'Small overdue item.', assigneeId: 'col-sara', status: 'Todo' as const, priority: 'Medium' as const, estimateHours: 0.5, dueDate: '2026-05-09' },
      ],
    };

    const suggestions = weeklyTimesheetDayStartSuggestions(data, { weekDate: '2026-05-13', projectId: 'proj-brand' });

    expect(suggestions[0].suggestion).toMatchObject({ urgency: 'Overdue', suggestedHours: 0.5 });
    expect(suggestions[0].suggestion?.ticket.id).toBe('tic-overdue-small');
  });

  it('summarizes weekly timesheet readiness before review', () => {
    const review = weeklyTimesheetReview(initialData, { weekDate: '2026-05-06' });

    expect(review.status).toBe('Needs time capture');
    expect(review.totalHours).toBe(11);
    expect(review.billableHours).toBe(9.5);
    expect(review.internalHours).toBe(1.5);
    expect(review.billableRatio).toBe(86);
    expect(review.contributorCount).toBe(4);
    expect(review.coveredAssigneeCount).toBe(3);
    expect(review.expectedAssigneeCount).toBe(3);
    expect(review.unloggedTicketCount).toBe(1);
    expect(review.missingAssignees.map((person) => person.id)).toEqual([]);

    expect(weeklyTimesheetReview(initialData, { weekDate: '2026-05-13', projectId: 'proj-brand' })).toMatchObject({
      status: 'No time logged',
      totalHours: 0,
      unloggedTicketCount: 2,
    });
  });




  it('builds a client-ready weekly packet from clean billable entries', () => {
    expect(weeklyTimesheetClientPacket(initialData, { weekDate: '2026-05-06' })).toMatchObject({
      status: 'Draft needs cleanup',
      totalHours: 9.5,
      earnedRevenue: 1100,
      customerCount: 2,
      includedEntryCount: 3,
      excludedEntryCount: 1,
      headline: '9.5h client-ready across 2 customers',
    });

    const packet = weeklyTimesheetClientPacket(initialData, { weekDate: '2026-05-06', projectId: 'proj-brand' });
    expect(packet.status).toBe('Ready to send');
    expect(packet.customers.map((customer) => customer.customer.id)).toEqual(['cust-northstar']);
    expect(packet.customers[0]).toMatchObject({ hours: 5.5, revenue: 660, projectCount: 1, entryCount: 2 });
    expect(packet.customers[0].highlights).toEqual(['Launch briefing draft', 'Asset checklist structure']);

    expect(weeklyTimesheetClientPacket(initialData, { weekDate: '2026-05-13' })).toMatchObject({
      status: 'No client time',
      totalHours: 0,
      customerCount: 0,
      headline: 'No billable, ticket-linked notes are ready for client sharing yet.',
    });
  });

  it('builds a weekly review queue for entries that need cleanup', () => {
    const data = {
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        { id: 'time-missing-ticket', projectId: 'proj-brand', ticketId: '', colleagueId: 'col-mina', date: '2026-05-06', hours: 1, billable: true, note: 'Client workshop' },
        { id: 'time-missing-note', projectId: 'proj-brand', ticketId: 'tic-brief', colleagueId: 'col-mina', date: '2026-05-06', hours: 0.5, billable: true, note: '   ' },
      ],
    };

    const queue = weeklyTimesheetReviewQueue(data, { weekDate: '2026-05-06' });

    expect(queue.map((item) => [item.entry.id, item.issue])).toEqual([
      ['time-missing-ticket', 'Missing ticket'],
      ['time-missing-note', 'Missing note'],
      ['time-4', 'Confirm internal'],
    ]);
    expect(queue[0]).toMatchObject({
      project: { id: 'proj-brand' },
      colleague: { id: 'col-mina' },
      action: 'Attach a delivery ticket before client reporting.',
    });
    expect(weeklyTimesheetReviewQueue(initialData, { weekDate: '2026-05-13' })).toEqual([]);
  });

  it('summarizes weekly timesheet approval readiness for client review', () => {
    expect(weeklyTimesheetApprovalSnapshot(initialData, { weekDate: '2026-05-06' })).toMatchObject({
      status: 'Needs cleanup',
      nextAction: 'Capture time for active tickets without weekly entries.',
      cleanupItemCount: 1,
      clientReadyHours: 9.5,
      billableHours: 9.5,
      internalHours: 1.5,
      coverageLabel: '3/3 assignees covered',
    });

    const ready = {
      ...initialData,
      tickets: initialData.tickets.map((ticket) => ticket.id === 'tic-interviews' ? { ...ticket, status: 'Done' as const } : ticket),
      timeEntries: initialData.timeEntries.filter((entry) => entry.billable),
    };

    expect(weeklyTimesheetApprovalSnapshot(ready, { weekDate: '2026-05-06' })).toMatchObject({
      status: 'Ready for client review',
      nextAction: 'Review and export this week with confidence.',
      cleanupItemCount: 0,
      clientReadyHours: 9.5,
    });

    expect(weeklyTimesheetApprovalSnapshot(initialData, { weekDate: '2026-05-13' })).toMatchObject({
      status: 'Needs time',
      nextAction: 'Log scoped time before reviewing this week.',
      clientReadyHours: 0,
    });
  });

  it('coaches the next weekly timesheet action from cleanup, capture, client, and capacity signals', () => {
    const coach = weeklyTimesheetCoach(initialData, { weekDate: '2026-05-06' });

    expect(coach).toMatchObject({
      headline: 'Clean up 1 timesheet item',
      primaryAction: 'Start with the top missing ticket.',
      attentionCount: 3,
      ready: false,
    });
    expect(coach.checklist.map((item) => [item.label, item.status, item.tone])).toEqual([
      ['Capture coverage', 'Gaps remain', 'amber'],
      ['Export hygiene', 'Cleanup needed', 'amber'],
      ['Client packet', 'Draft needs cleanup', 'amber'],
      ['Capacity check', 'No spikes', 'green'],
    ]);

    const ready = {
      ...initialData,
      tickets: initialData.tickets.map((ticket) => ticket.id === 'tic-interviews' ? { ...ticket, status: 'Done' as const } : ticket),
      timeEntries: initialData.timeEntries.filter((entry) => entry.billable),
    };

    expect(weeklyTimesheetCoach(ready, { weekDate: '2026-05-06' })).toMatchObject({
      headline: 'Ready to package for client review',
      primaryAction: 'Approve and export this weekly packet.',
      attentionCount: 0,
      ready: true,
    });
  });

  it('summarizes weekly timesheet client value for review', () => {
    expect(weeklyTimesheetValueSummary(initialData, { weekDate: '2026-05-06' })).toMatchObject({
      totalHours: 11,
      billableHours: 9.5,
      internalHours: 1.5,
      billableRatio: 86,
      earnedRevenue: 1100,
      nonBillableValue: 165,
      effectiveRate: 100,
      billableRate: 116,
    });

    expect(weeklyTimesheetValueSummary(initialData, { weekDate: '2026-05-06', projectId: 'proj-brand' })).toMatchObject({
      earnedRevenue: 660,
      nonBillableValue: 0,
      billableRatio: 100,
    });
    expect(weeklyTimesheetValueSummary(initialData, { weekDate: '2026-05-13' })).toMatchObject({
      earnedRevenue: 0,
      effectiveRate: 0,
      billableRate: 0,
    });
  });

  it('summarizes daily timesheet health against scoped capacity', () => {
    const days = weeklyTimesheetDayHealth(initialData, { weekDate: '2026-05-06' });

    expect(days.map((day) => [day.date, day.totalHours, day.status])).toEqual([
      ['2026-05-04', 1.5, 'Light capture'],
      ['2026-05-05', 9.5, 'Light capture'],
      ['2026-05-06', 0, 'No time'],
      ['2026-05-07', 0, 'No time'],
      ['2026-05-08', 0, 'No time'],
      ['2026-05-09', 0, 'No time'],
      ['2026-05-10', 0, 'No time'],
    ]);
    expect(days[0]).toMatchObject({ billableHours: 0, internalHours: 1.5, entryCount: 1, targetHours: 19.4, usagePercent: 8 });
    expect(days[5]).toMatchObject({ targetHours: 0, usagePercent: 0, status: 'No time' });

    const cleanup = weeklyTimesheetDayHealth({
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        { id: 'time-needs-cleanup', projectId: 'proj-brand', ticketId: '', colleagueId: 'col-mina', date: '2026-05-06', hours: 1, billable: true, note: '' },
      ],
    }, { weekDate: '2026-05-06' });

    expect(cleanup[2]).toMatchObject({ status: 'Needs cleanup', missingTicketCount: 1, missingNoteCount: 1 });
  });

  it('builds daily review briefs for scoped timesheet closeout', () => {
    const briefs = weeklyTimesheetDayReviewBriefs(initialData, { weekDate: '2026-05-06' });

    expect(briefs[0]).toMatchObject({
      date: '2026-05-04',
      totalHours: 1.5,
      internalHours: 1.5,
      cleanupCount: 0,
      firstCleanupEntryId: '',
      firstInternalEntryId: 'time-4',
      headline: '1.5h internal time to confirm',
      topProject: { id: 'proj-erp' },
      topContributor: { id: 'col-leo' },
    });
    expect(briefs[1]).toMatchObject({
      date: '2026-05-05',
      totalHours: 9.5,
      billableHours: 9.5,
      headline: 'Client-ready day',
      topProject: { id: 'proj-brand' },
      topProjectHours: 5.5,
      topContributor: { id: 'col-jonas' },
      topContributorHours: 4,
    });
    expect(briefs[2]).toMatchObject({ date: '2026-05-06', entryCount: 0, headline: 'No work captured yet' });

    const cleanup = weeklyTimesheetDayReviewBriefs({
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        { id: 'time-needs-cleanup', projectId: 'proj-brand', ticketId: '', colleagueId: 'col-mina', date: '2026-05-06', hours: 1, billable: true, note: '' },
      ],
    }, { weekDate: '2026-05-06' });

    expect(cleanup[2]).toMatchObject({ cleanupCount: 1, firstCleanupEntryId: 'time-needs-cleanup', headline: '1 cleanup item before review', action: 'Open the affected entries and add tickets or notes.' });
  });

  it('audits weekly timesheets for export cleanup signals', () => {
    const audit = weeklyTimesheetAudit(initialData, { weekDate: '2026-05-06' });

    expect(audit).toMatchObject({
      entryCount: 4,
      projectCount: 2,
      contributorCount: 4,
      totalHours: 11,
      billableHours: 9.5,
      internalHours: 1.5,
      missingTicketCount: 0,
      missingNoteCount: 0,
      internalEntryCount: 1,
      readyForExport: true,
    });

    expect(weeklyTimesheetAudit({
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        { id: 'time-needs-cleanup', projectId: 'proj-brand', ticketId: '', colleagueId: 'col-mina', date: '2026-05-06', hours: 1, billable: true, note: '' },
      ],
    }, { weekDate: '2026-05-06' })).toMatchObject({
      missingTicketCount: 1,
      missingNoteCount: 1,
      readyForExport: false,
    });
  });

  it('turns weekly time into capacity signals for timesheet review', () => {
    expect(weeklyCapacityTargetHours(initialData.colleagues[0])).toBe(32.8);

    const signals = weeklyTimesheetCapacity(initialData, { weekDate: '2026-05-06' });

    expect(signals.map((signal) => signal.person.id)).toEqual(['col-mina', 'col-jonas', 'col-sara', 'col-leo']);
    expect(signals[0]).toMatchObject({ loggedHours: 3.5, billableHours: 3.5, internalHours: 0, targetHours: 32.8, usagePercent: 11, status: 'Light' });
    expect(signals.find((signal) => signal.person.id === 'col-leo')).toMatchObject({ loggedHours: 1.5, billableHours: 0, internalHours: 1.5 });

    const overloaded = {
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        { id: 'time-capacity-spike', projectId: 'proj-brand', ticketId: 'tic-brief', colleagueId: 'col-mina', date: '2026-05-06', hours: 36, billable: true, note: 'Launch crunch' },
      ],
    };

    expect(weeklyTimesheetCapacity(overloaded, { weekDate: '2026-05-06' })[0]).toMatchObject({ person: initialData.colleagues[0], usagePercent: 120, status: 'Over capacity' });
    expect(weeklyTimesheetCapacity(initialData, { weekDate: '2026-05-06', colleagueId: 'col-sara' }).map((signal) => signal.person.id)).toEqual(['col-sara']);
  });


  it('creates a safe manual time draft from an unlogged ticket', () => {
    expect(timeEntryDraftForTicket(initialData, 'tic-interviews', '2026-05-06')).toEqual({
      projectId: 'proj-market',
      ticketId: 'tic-interviews',
      colleagueId: 'col-sara',
      date: '2026-05-06',
      hours: 0.25,
      billable: true,
      note: 'Quick log: Draft interview guide',
    });

    expect(timeEntryDraftForTicket(initialData, 'missing-ticket', '2026-05-06')).toBeNull();
  });

  it('prefills manual time entries from the active timesheet scope', () => {
    expect(timeEntryDraftForTimesheetScope(initialData, { weekDate: '2026-05-07', projectId: 'proj-erp', colleagueId: 'col-leo' })).toEqual({
      projectId: 'proj-erp',
      ticketId: '',
      colleagueId: 'col-leo',
      date: '2026-05-07',
      hours: 1,
      billable: true,
      note: 'Manual log for week of 2026-05-04',
    });

    expect(timeEntryDraftForTimesheetScope(initialData, { weekDate: '2026-05-07' })).toMatchObject({
      projectId: 'proj-brand',
      colleagueId: 'col-mina',
      date: '2026-05-07',
    });
  });

  it('filters weekly timesheet time by week, project, and person', () => {
    expect(filterTimeEntriesForTimesheet(initialData, { weekDate: '2026-05-06' }).map((entry) => entry.id)).toEqual(['time-1', 'time-2', 'time-3', 'time-4']);
    expect(filterTimeEntriesForTimesheet(initialData, { weekDate: '2026-05-06', projectId: 'proj-brand' }).map((entry) => entry.id)).toEqual(['time-1', 'time-2']);
    expect(filterTimeEntriesForTimesheet(initialData, { weekDate: '2026-05-06', colleagueId: 'col-leo' }).map((entry) => entry.id)).toEqual(['time-4']);
    expect(filterTimeEntriesForTimesheet(initialData, { weekDate: '2026-05-13' })).toHaveLength(0);
  });

  it('filters report time by period, customer, project, person, and work type', () => {
    expect(filterTimeEntriesForReport(initialData, { period: '7', customerId: 'cust-acme' }).map((entry) => entry.id)).toEqual(['time-3', 'time-4']);
    expect(filterTimeEntriesForReport(initialData, { period: 'all', projectId: 'proj-brand', colleagueId: 'col-sara' }).map((entry) => entry.id)).toEqual(['time-2']);
    expect(filterTimeEntriesForReport(initialData, { period: 'all', billable: 'billable' }).map((entry) => entry.id)).toEqual(['time-1', 'time-2', 'time-3']);
    expect(filterTimeEntriesForReport(initialData, { period: 'all', customerId: 'cust-acme', billable: 'internal' }).map((entry) => entry.id)).toEqual(['time-4']);
    expect(filterTimeEntriesForReport(initialData, { period: '7', customerId: 'cust-northstar', projectId: 'proj-erp' })).toHaveLength(0);
  });

  it('summarizes report scope by customer value', () => {
    const rollups = customerReportRollups(initialData, filterTimeEntriesForReport(initialData, { period: 'all' }));

    expect(rollups.map((rollup) => rollup.customer.id)).toEqual(['cust-northstar', 'cust-acme']);
    expect(rollups[0]).toMatchObject({ hours: 5.5, billableHours: 5.5, internalHours: 0, projectCount: 1, revenue: 660 });
    expect(rollups[1]).toMatchObject({ hours: 5.5, billableHours: 4, internalHours: 1.5, projectCount: 1, revenue: 440 });
  });

  it('coaches report scope insights from billable mix, client concentration, internal drag, and budget', () => {
    const insights = reportScopeInsights(initialData, filterTimeEntriesForReport(initialData, { period: 'all' }));

    expect(insights).toMatchObject({
      headline: 'Report scope looks healthy',
      primaryAction: 'Export this scope or narrow the filters for a client review.',
      attentionCount: 0,
      totalHours: 11,
      billableHours: 9.5,
      internalHours: 1.5,
      billableRatio: 86,
      revenue: 1100,
    });
    expect(insights.insights.map((item) => [item.label, item.status, item.tone])).toEqual([
      ['Billable mix', '86% billable', 'green'],
      ['Client concentration', 'Northstar Labs leads', 'green'],
      ['Internal drag', '14% internal', 'green'],
      ['Budget watch', 'Brand refresh rollout at 2%', 'green'],
    ]);

    const internalHeavy = {
      ...initialData,
      timeEntries: [
        ...initialData.timeEntries,
        { id: 'time-internal-strategy', projectId: 'proj-brand', ticketId: 'tic-brief', colleagueId: 'col-mina', date: '2026-05-06', hours: 8, billable: false, note: 'Internal strategy review' },
      ],
    };
    const warnings = reportScopeInsights(internalHeavy, filterTimeEntriesForReport(internalHeavy, { period: 'all', customerId: 'cust-northstar' }));

    expect(warnings.headline).toBe('Review 3 report signals');
    expect(warnings.attentionCount).toBe(3);
    expect(warnings.insights.map((item) => item.tone)).toEqual(['amber', 'amber', 'amber', 'green']);
    expect(reportScopeInsights(initialData, [])).toMatchObject({
      headline: 'No report signal in this scope yet',
      attentionCount: 0,
      primaryAction: 'Log time or widen the filters before reviewing revenue.',
    });
  });

  it('formats agency budgets as EUR', () => {
    expect(formatCurrency(42000)).toContain('42.000');
    expect(formatCurrency(42000)).toContain('€');
  });
});

describe('Toggl-grade time tracking primitives', () => {
  const MINUTE = 60_000;
  const HOUR = 60 * MINUTE;

  const makeEntry = (overrides: Partial<TimeEntry>): TimeEntry => ({
    id: overrides.id ?? 'e',
    projectId: 'p',
    ticketId: 't',
    colleagueId: 'c',
    date: '2026-05-04',
    hours: 1,
    billable: true,
    note: '',
    ...overrides,
  });

  describe('planPomodoro', () => {
    it('starts in a focus phase at t=0', () => {
      const plan = planPomodoro(0, 25, 5, 15, 4, 0);
      expect(plan.currentPhase).toBe('focus');
      expect(plan.phaseStartedAt).toBe(0);
      expect(plan.phaseEndsAt).toBe(25 * MINUTE);
      expect(plan.nextPhase).toBe('short-break');
      expect(plan.completedFocusSessions).toBe(0);
    });

    it('transitions to a short break after the first focus block', () => {
      const plan = planPomodoro(0, 25, 5, 15, 4, 27 * MINUTE);
      expect(plan.currentPhase).toBe('short-break');
      expect(plan.nextPhase).toBe('focus');
      expect(plan.completedFocusSessions).toBe(1);
    });

    it('emits a long break after four focus sessions', () => {
      // 4 focus (100) + 3 short breaks (15) = 115 minutes -> long break starts
      const plan = planPomodoro(0, 25, 5, 15, 4, 116 * MINUTE);
      expect(plan.currentPhase).toBe('long-break');
      expect(plan.nextPhase).toBe('focus');
    });

    it('wraps into the next cycle cleanly', () => {
      const cycle = (25 * 4 + 5 * 3 + 15) * MINUTE; // 130 min
      const plan = planPomodoro(0, 25, 5, 15, 4, cycle + 5 * MINUTE);
      expect(plan.currentPhase).toBe('focus');
      expect(plan.phaseStartedAt).toBe(cycle);
    });
  });

  describe('detectIdleGap & splitTimerOnIdle', () => {
    it('reports not idle within the threshold', () => {
      const result = detectIdleGap(0, 2 * MINUTE, 5);
      expect(result.isIdle).toBe(false);
      expect(result.suggestedAction).toBe('keep');
    });

    it('flags idle past threshold and suggests keep at minor idle', () => {
      const result = detectIdleGap(0, 6 * MINUTE, 5);
      expect(result.isIdle).toBe(true);
      expect(result.suggestedAction).toBe('keep');
    });

    it('suggests split for moderate idle gaps', () => {
      const result = detectIdleGap(0, 15 * MINUTE, 5);
      expect(result.suggestedAction).toBe('split');
    });

    it('suggests discard for very long idle gaps', () => {
      const result = detectIdleGap(0, 60 * MINUTE, 5);
      expect(result.suggestedAction).toBe('discard');
    });

    it('splits an active timer into a kept slice and a discarded idle slice', () => {
      const timer: ActiveTimer = { startedAtMs: 0, projectId: 'p' };
      const now = 30 * MINUTE;
      const result = splitTimerOnIdle(timer, 10 * MINUTE, now);
      expect(result.kept.startedAtMs).toBe(now);
      expect(result.kept.projectId).toBe('p');
      expect(result.discarded).toEqual({ fromMs: 20 * MINUTE, toMs: now });
    });
  });

  describe('tag helpers', () => {
    it('adds tags case-insensitively and ignores duplicates', () => {
      const entry = makeEntry({});
      const tagged = addTag(addTag(entry, 'Design'), 'design');
      expect(tagged.tags).toEqual(['Design']);
    });

    it('removes tags regardless of case', () => {
      const entry = makeEntry({ tags: ['Design', 'qa'] });
      expect(removeTag(entry, 'DESIGN').tags).toEqual(['qa']);
    });

    it('returns the same reference when the tag is absent on remove', () => {
      const entry = makeEntry({ tags: ['qa'] });
      expect(removeTag(entry, 'design')).toBe(entry);
    });

    it('rolls up tag counts, total hours, and billable hours', () => {
      const entries = [
        makeEntry({ id: 'a', hours: 2, billable: true, tags: ['Design'] }),
        makeEntry({ id: 'b', hours: 3, billable: false, tags: ['design', 'qa'] }),
        makeEntry({ id: 'c', hours: 1, billable: true, tags: ['QA'] }),
      ];
      const rollup = tagsForEntries(entries);
      expect(rollup.get('design')).toEqual({ count: 2, hours: 5, billableHours: 2 });
      expect(rollup.get('qa')).toEqual({ count: 2, hours: 4, billableHours: 1 });
    });

    it('filters entries by any or all tag modes', () => {
      const entries = [
        makeEntry({ id: 'a', tags: ['design'] }),
        makeEntry({ id: 'b', tags: ['qa', 'design'] }),
        makeEntry({ id: 'c', tags: ['qa'] }),
        makeEntry({ id: 'd' }),
      ];
      expect(filterByTags(entries, ['design']).map((e) => e.id)).toEqual(['a', 'b']);
      expect(filterByTags(entries, ['design', 'qa'], 'all').map((e) => e.id)).toEqual(['b']);
      expect(filterByTags(entries, ['design', 'qa'], 'any').map((e) => e.id)).toEqual(['a', 'b', 'c']);
      expect(filterByTags(entries, []).length).toBe(4);
    });
  });

  describe('weeklyTargetProgress', () => {
    it('sums logged hours within the ISO week for the colleague', () => {
      const entries = [
        makeEntry({ id: 'a', colleagueId: 'col-1', date: '2026-05-04', hours: 4 }),
        makeEntry({ id: 'b', colleagueId: 'col-1', date: '2026-05-07', hours: 3 }),
        makeEntry({ id: 'c', colleagueId: 'col-1', date: '2026-04-26', hours: 8 }),
        makeEntry({ id: 'd', colleagueId: 'col-2', date: '2026-05-05', hours: 5 }),
      ];
      const progress = weeklyTargetProgress(entries, 'col-1', '2026-05-06', 40);
      expect(progress.logged).toBe(7);
      expect(progress.target).toBe(40);
      expect(progress.percent).toBe(18);
      expect(progress.remaining).toBe(33);
      expect(progress.onTrack).toBe(false);
    });

    it('flags on track when target is met or exceeded', () => {
      const entries = [makeEntry({ colleagueId: 'col-1', date: '2026-05-04', hours: 41 })];
      expect(weeklyTargetProgress(entries, 'col-1', '2026-05-06', 40).onTrack).toBe(true);
    });

    it('handles a zero target gracefully', () => {
      expect(weeklyTargetProgress([], 'col-1', '2026-05-06', 0).percent).toBe(0);
    });
  });

  describe('loggingStreak', () => {
    it('counts consecutive days backward from today', () => {
      const entries = [
        makeEntry({ id: 'a', date: '2026-05-04', hours: 1 }),
        makeEntry({ id: 'b', date: '2026-05-05', hours: 1 }),
        makeEntry({ id: 'c', date: '2026-05-06', hours: 1 }),
        makeEntry({ id: 'd', date: '2026-05-01', hours: 1 }),
      ];
      const streak = loggingStreak(entries, 'c', '2026-05-06');
      expect(streak.currentStreakDays).toBe(3);
      expect(streak.longestStreakDays).toBe(3);
    });

    it('breaks the current streak when today has no entry', () => {
      const entries = [makeEntry({ date: '2026-05-04', hours: 1 })];
      const streak = loggingStreak(entries, 'c', '2026-05-06');
      expect(streak.currentStreakDays).toBe(0);
      expect(streak.longestStreakDays).toBe(1);
    });

    it('returns zeros when the colleague has no entries', () => {
      expect(loggingStreak([], 'c', '2026-05-06')).toEqual({ currentStreakDays: 0, longestStreakDays: 0 });
    });
  });

  describe('shouldAutoStopTimer', () => {
    it('keeps timers running within max hours', () => {
      const timer: ActiveTimer = { startedAtMs: 0 };
      expect(shouldAutoStopTimer(timer, 6 * HOUR, 12).shouldStop).toBe(false);
    });

    it('stops timers past max hours with a reason', () => {
      const timer: ActiveTimer = { startedAtMs: 0 };
      const decision = shouldAutoStopTimer(timer, 13 * HOUR, 12);
      expect(decision.shouldStop).toBe(true);
      expect(decision.reason).toMatch(/max 12h/);
    });

    it('stops timers that claim to start in the future', () => {
      const timer: ActiveTimer = { startedAtMs: 2 * HOUR };
      const decision = shouldAutoStopTimer(timer, HOUR);
      expect(decision.shouldStop).toBe(true);
      expect(decision.reason).toMatch(/future/);
    });
  });

  describe('roundHoursToIncrement', () => {
    it('rounds to the nearest 15-minute increment by default', () => {
      expect(roundHoursToIncrement(1.2)).toBe(1.25);
      expect(roundHoursToIncrement(1.05)).toBe(1);
    });

    it('rounds up for over-billing protection', () => {
      expect(roundHoursToIncrement(1.05, 15, 'up')).toBe(1.25);
    });

    it('rounds down for conservative billing', () => {
      expect(roundHoursToIncrement(1.24, 15, 'down')).toBe(1);
    });

    it('supports custom increments', () => {
      expect(roundHoursToIncrement(0.4, 30, 'nearest')).toBe(0.5);
      expect(roundHoursToIncrement(0.2, 30, 'down')).toBe(0);
    });

    it('returns input untouched when increment is non-positive', () => {
      expect(roundHoursToIncrement(1.2345, 0)).toBe(1.2345);
    });
  });
});

// ============================================================================
// Kanban-board depth tests
// ============================================================================
import {
  KANBAN_STATUSES,
  checkWipLimit,
  evaluateBoardPolicies,
  groupTicketsBySwimlane,
  isBlocked,
  unblockChain,
  blockingImpact,
  ticketAgeInColumn,
  staleTicketsByColumn,
  cycleTime,
  cycleTimeStats,
  reorderTicketInColumn,
  moveAcrossColumns,
  kanbanColumnHealth,
} from './domain';
import type { KanbanTicket, KanbanColumnPolicy, StatusChangeLogEntry } from './domain';

function kanbanTicket(overrides: Partial<KanbanTicket> & { id: string }): KanbanTicket {
  return {
    id: overrides.id,
    projectId: 'proj-1',
    title: overrides.id,
    description: '',
    assigneeId: 'col-1',
    status: 'Todo',
    priority: 'Medium',
    estimateHours: 2,
    dueDate: '2026-06-01',
    ...overrides,
  };
}

const KANBAN_DAY = 24 * 60 * 60 * 1000;

describe('Kanban WIP limits', () => {
  const tickets: KanbanTicket[] = [
    kanbanTicket({ id: 't1', status: 'In progress' }),
    kanbanTicket({ id: 't2', status: 'In progress' }),
    kanbanTicket({ id: 't3', status: 'In progress', priority: 'Urgent' }),
    kanbanTicket({ id: 't4', status: 'Todo' }),
  ];

  it('reports current vs limit and over-limit state', () => {
    const r = checkWipLimit(tickets, { status: 'In progress', wipLimit: 2 });
    expect(r.current).toBe(3);
    expect(r.limit).toBe(2);
    expect(r.isOverLimit).toBe(true);
  });

  it('honors exempt priorities when counting', () => {
    const r = checkWipLimit(tickets, { status: 'In progress', wipLimit: 2, exemptPriorities: ['Urgent'] });
    expect(r.current).toBe(2);
    expect(r.isOverLimit).toBe(false);
  });

  it('flags wouldExceed for a new candidate', () => {
    const candidate = kanbanTicket({ id: 't-new', status: 'In progress' });
    const r = checkWipLimit(tickets, { status: 'In progress', wipLimit: 3 }, candidate);
    expect(r.wouldExceed).toBe(true);
  });

  it('sets exemptApplied when candidate is exempt priority', () => {
    const candidate = kanbanTicket({ id: 't-new', status: 'In progress', priority: 'Urgent' });
    const r = checkWipLimit(tickets, { status: 'In progress', wipLimit: 1, exemptPriorities: ['Urgent'] }, candidate);
    expect(r.exemptApplied).toBe(true);
    expect(r.wouldExceed).toBe(false);
  });

  it('evaluateBoardPolicies returns per-column checks and blocked moves', () => {
    const policies: KanbanColumnPolicy[] = [
      { status: 'In progress', wipLimit: 2 },
      { status: 'Review', wipLimit: 1 },
    ];
    const r = evaluateBoardPolicies(tickets, policies);
    expect(KANBAN_STATUSES.every((s) => r.perColumn[s] !== undefined)).toBe(true);
    expect(r.perColumn['In progress'].isOverLimit).toBe(true);
    expect(r.blockedMoves.some((m) => m.toStatus === 'In progress')).toBe(true);
    expect(r.blockedMoves.find((m) => m.toStatus === 'In progress')!.reason).toBe('wip-limit');
  });
});

describe('Kanban swimlanes', () => {
  const tickets: KanbanTicket[] = [
    kanbanTicket({ id: 't1', assigneeId: 'col-a', priority: 'High', projectId: 'p-1', dueDate: '2026-06-01' }),
    kanbanTicket({ id: 't2', assigneeId: 'col-b', priority: 'Urgent', projectId: 'p-1', dueDate: '2026-06-08' }),
    kanbanTicket({ id: 't3', assigneeId: 'col-a', priority: 'Low', projectId: 'p-2', dueDate: '' }),
  ];
  const data = {
    colleagues: [
      { id: 'col-a', name: 'Aria', role: 'eng', capacity: 40, billableRate: 120, active: true },
      { id: 'col-b', name: 'Bram', role: 'eng', capacity: 40, billableRate: 110, active: true },
    ],
    projects: [
      { id: 'p-1', name: 'Atlas', customerId: 'c-1', leadId: 'col-a', status: 'Active' as const, budget: 1000, hourlyRate: 100, startDate: '', endDate: '', summary: '', memberIds: [] },
      { id: 'p-2', name: 'Beacon', customerId: 'c-2', leadId: 'col-b', status: 'Active' as const, budget: 1000, hourlyRate: 100, startDate: '', endDate: '', summary: '', memberIds: [] },
    ],
    customers: [
      { id: 'c-1', name: 'Acme', segment: '', owner: '', health: 'Healthy' as const, revenueTarget: 0 },
      { id: 'c-2', name: 'Beta', segment: '', owner: '', health: 'Healthy' as const, revenueTarget: 0 },
    ],
  };

  it('groups by assignee with colleague names', () => {
    const lanes = groupTicketsBySwimlane(tickets, 'assignee', data);
    expect(lanes.map((l) => l.laneLabel)).toEqual(['Aria', 'Bram']);
    expect(lanes[0].tickets.map((t) => t.id)).toEqual(['t1', 't3']);
  });

  it('groups by priority in canonical order', () => {
    const lanes = groupTicketsBySwimlane(tickets, 'priority');
    expect(lanes.map((l) => l.laneLabel)).toEqual(['Urgent', 'High', 'Low']);
  });

  it('groups by project name', () => {
    const lanes = groupTicketsBySwimlane(tickets, 'project', data);
    expect(lanes.map((l) => l.laneLabel)).toEqual(['Atlas', 'Beacon']);
  });

  it('groups by customer via project', () => {
    const lanes = groupTicketsBySwimlane(tickets, 'customer', data);
    expect(lanes.map((l) => l.laneLabel).sort()).toEqual(['Acme', 'Beta']);
  });

  it('groups by ISO due-week with empties bucketed last', () => {
    const lanes = groupTicketsBySwimlane(tickets, 'dueWeek');
    const last = lanes[lanes.length - 1];
    expect(last.laneLabel).toBe('No due date');
  });
});

describe('Kanban blocking', () => {
  const all: KanbanTicket[] = [
    kanbanTicket({ id: 'a' }),
    kanbanTicket({ id: 'b', blockedBy: ['a'] }),
    kanbanTicket({ id: 'c', blockedBy: ['b'] }),
    kanbanTicket({ id: 'd', blockedBy: ['a'], status: 'Done' }),
  ];

  it('isBlocked reports unresolved blockers', () => {
    const r = isBlocked(all[1], all);
    expect(r.blocked).toBe(true);
    expect(r.unresolvedBlockers).toEqual(['a']);
  });

  it('isBlocked treats Done blockers as resolved', () => {
    const all2 = all.map((t) => (t.id === 'a' ? { ...t, status: 'Done' as const } : t));
    expect(isBlocked(all2[1], all2).blocked).toBe(false);
  });

  it('unblockChain returns transitive blockers', () => {
    expect(unblockChain('c', all).sort()).toEqual(['a', 'b']);
  });

  it('blockingImpact lists direct and transitive blocked tickets', () => {
    const impact = blockingImpact('a', all);
    expect(impact.directBlocked).toContain('b');
    expect(impact.transitiveBlocked).toContain('c');
    expect(impact.totalHoursStuck).toBeGreaterThan(0);
  });

  it('blockingImpact excludes Done tickets from hoursStuck', () => {
    const impact = blockingImpact('a', all);
    // 'd' is Done; only b and c (2h each) count
    expect(impact.totalHoursStuck).toBe(4);
  });
});

describe('Kanban ticket age & staleness', () => {
  const now = new Date('2026-06-10T00:00:00Z').getTime();

  it('computes age in days and hours', () => {
    const t = kanbanTicket({ id: 't1' });
    const age = ticketAgeInColumn(t, now - 3 * KANBAN_DAY, now);
    expect(age.days).toBe(3);
    expect(age.hours).toBe(72);
    expect(age.isStale).toBe(false);
  });

  it('flags stale when > threshold and not Done', () => {
    const t = kanbanTicket({ id: 't1' });
    const age = ticketAgeInColumn(t, now - 10 * KANBAN_DAY, now);
    expect(age.isStale).toBe(true);
  });

  it('never marks Done tickets stale', () => {
    const t = kanbanTicket({ id: 't1', status: 'Done' });
    const age = ticketAgeInColumn(t, now - 30 * KANBAN_DAY, now);
    expect(age.isStale).toBe(false);
  });

  it('staleTicketsByColumn buckets by current status', () => {
    const tickets: KanbanTicket[] = [
      kanbanTicket({ id: 't1', status: 'Review' }),
      kanbanTicket({ id: 't2', status: 'In progress' }),
      kanbanTicket({ id: 't3', status: 'Done' }),
    ];
    const log: StatusChangeLogEntry[] = [
      { ticketId: 't1', status: 'Review', at: now - 9 * KANBAN_DAY },
      { ticketId: 't2', status: 'In progress', at: now - 2 * KANBAN_DAY },
      { ticketId: 't3', status: 'Done', at: now - 20 * KANBAN_DAY },
    ];
    const r = staleTicketsByColumn(tickets, log, now, 7);
    expect(r['Review'].map((t) => t.id)).toEqual(['t1']);
    expect(r['In progress']).toEqual([]);
    expect(r['Done']).toEqual([]);
  });
});

describe('Kanban cycle/lead time', () => {
  const base = new Date('2026-06-01T00:00:00Z').getTime();
  const log: StatusChangeLogEntry[] = [
    { ticketId: 't1', status: 'Backlog', at: base },
    { ticketId: 't1', status: 'Todo', at: base + 1 * KANBAN_DAY },
    { ticketId: 't1', status: 'In progress', at: base + 2 * KANBAN_DAY },
    { ticketId: 't1', status: 'Review', at: base + 4 * KANBAN_DAY },
    { ticketId: 't1', status: 'Done', at: base + 5 * KANBAN_DAY },
    { ticketId: 't2', status: 'Todo', at: base },
    { ticketId: 't2', status: 'In progress', at: base + 1 * KANBAN_DAY },
    { ticketId: 't2', status: 'Done', at: base + 3 * KANBAN_DAY },
  ];

  it('computes lead and cycle time per ticket', () => {
    const r = cycleTime(log, 't1');
    expect(r.leadTimeMs).toBe(5 * KANBAN_DAY);
    expect(r.cycleTimeMs).toBe(4 * KANBAN_DAY);
    expect(r.perStatusMs['In progress']).toBe(2 * KANBAN_DAY);
  });

  it('returns nulls for unfinished tickets', () => {
    const partial: StatusChangeLogEntry[] = [{ ticketId: 'x', status: 'Todo', at: base }];
    const r = cycleTime(partial, 'x');
    expect(r.leadTimeMs).toBeNull();
    expect(r.cycleTimeMs).toBeNull();
  });

  it('aggregates median and p90 across tickets', () => {
    const stats = cycleTimeStats(log);
    expect(stats.sampleSize).toBe(2);
    expect(stats.medianLeadTimeMs).not.toBeNull();
    expect(stats.p90LeadTimeMs).not.toBeNull();
  });

  it('respects filter predicate', () => {
    const stats = cycleTimeStats(log, (id) => id === 't1');
    expect(stats.sampleSize).toBe(1);
    expect(stats.medianLeadTimeMs).toBe(5 * KANBAN_DAY);
  });
});

describe('Kanban reorder utilities', () => {
  const tickets: KanbanTicket[] = [
    kanbanTicket({ id: 'a', status: 'Todo' }),
    kanbanTicket({ id: 'b', status: 'Todo' }),
    kanbanTicket({ id: 'c', status: 'In progress' }),
    kanbanTicket({ id: 'd', status: 'In progress' }),
  ];

  it('reorders within a column before a target', () => {
    const r = reorderTicketInColumn(tickets, 'b', 'a', 'Todo');
    expect(r.map((t) => t.id)).toEqual(['b', 'a', 'c', 'd']);
  });

  it('moves across columns and appends at end if no before', () => {
    const r = moveAcrossColumns(tickets, 'a', 'In progress');
    expect(r.map((t) => t.id)).toEqual(['b', 'c', 'd', 'a']);
    expect(r.find((t) => t.id === 'a')!.status).toBe('In progress');
  });

  it('moves across columns and inserts before target', () => {
    const r = moveAcrossColumns(tickets, 'a', 'In progress', 'd');
    expect(r.map((t) => t.id)).toEqual(['b', 'c', 'a', 'd']);
  });

  it('returns input unchanged for unknown ticket id', () => {
    expect(reorderTicketInColumn(tickets, 'zzz', undefined, 'Todo')).toBe(tickets);
  });
});

describe('Kanban column health', () => {
  const now = new Date('2026-06-10T00:00:00Z').getTime();
  const tickets: KanbanTicket[] = [
    kanbanTicket({ id: 't1', status: 'In progress' }),
    kanbanTicket({ id: 't2', status: 'In progress' }),
    kanbanTicket({ id: 't3', status: 'Review', blockedBy: ['t1'] }),
    kanbanTicket({ id: 't4', status: 'Done' }),
  ];
  const log: StatusChangeLogEntry[] = [
    { ticketId: 't1', status: 'In progress', at: now - 10 * KANBAN_DAY },
    { ticketId: 't2', status: 'In progress', at: now - 2 * KANBAN_DAY },
    { ticketId: 't3', status: 'Review', at: now - 1 * KANBAN_DAY },
  ];

  it('summarises count, pressure, stale, oldest, blocked', () => {
    const r = kanbanColumnHealth(tickets, [{ status: 'In progress', wipLimit: 2 }], log, now);
    expect(r['In progress'].count).toBe(2);
    expect(r['In progress'].wipPressure).toBe(1);
    expect(r['In progress'].staleCount).toBe(1);
    expect(r['In progress'].oldestDays).toBeGreaterThanOrEqual(10);
    expect(r['Review'].blockedCount).toBe(1);
  });
});
