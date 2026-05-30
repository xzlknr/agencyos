import { type DragEvent, type KeyboardEvent, useMemo, useState } from 'react';
import { Clock3, Play } from 'lucide-react';
import {
  type AppData,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
  priorities,
  ticketDeliverySignal,
  ticketEstimateUsedPercent,
  ticketLoggedHours,
  ticketStatuses,
} from '../domain';
import { colleagueName, initials, projectName } from '../lib/view-helpers';
import type { ActiveTimer } from './types';
import './KanbanBoard.css';

type GroupBy = 'status' | 'assignee' | 'priority';
type DragInfo = { id: string; groupKey: string };
type DropTarget = { groupKey: string; beforeTicketId?: string };

type Group = { key: string; label: string; tickets: Ticket[] };

export function KanbanBoard({
  data,
  tickets,
  onMoveTicket,
  onStartTimer,
  activeTimer,
  onEdit,
  onDelete,
  onReassign,
  onChangePriority,
}: {
  data: AppData;
  tickets: Ticket[];
  onMoveTicket: (ticketId: string, status: TicketStatus, beforeTicketId?: string) => void;
  onStartTimer: (projectId: string, ticketId?: string) => void;
  activeTimer: ActiveTimer | null;
  onEdit: (ticketId: string) => void;
  onDelete: (ticketId: string) => void;
  onReassign?: (ticketId: string, assigneeId: string) => void;
  onChangePriority?: (ticketId: string, priority: TicketPriority) => void;
}) {
  const [groupBy, setGroupBy] = useState<GroupBy>('status');
  const [dragged, setDragged] = useState<DragInfo | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

  const groups: Group[] = useMemo(() => {
    if (groupBy === 'status') {
      return ticketStatuses.map((status) => ({
        key: status,
        label: status,
        tickets: tickets.filter((t) => t.status === status),
      }));
    }
    if (groupBy === 'assignee') {
      return data.colleagues.map((person) => ({
        key: person.id,
        label: person.name,
        tickets: tickets.filter((t) => t.assigneeId === person.id),
      }));
    }
    return priorities.map((priority) => ({
      key: priority,
      label: priority,
      tickets: tickets.filter((t) => t.priority === priority),
    }));
  }, [groupBy, tickets, data.colleagues]);

  function ticketGroupKey(ticket: Ticket): string {
    if (groupBy === 'status') return ticket.status;
    if (groupBy === 'assignee') return ticket.assigneeId;
    return ticket.priority;
  }

  function canCrossGroup(): boolean {
    if (groupBy === 'status') return true;
    if (groupBy === 'assignee') return !!onReassign;
    return !!onChangePriority;
  }

  function startDrag(event: DragEvent<HTMLElement>, ticket: Ticket) {
    const info: DragInfo = { id: ticket.id, groupKey: ticketGroupKey(ticket) };
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', ticket.id);
    setDragged(info);
  }

  function allowDrop(event: DragEvent<HTMLElement>, groupKey: string, beforeTicketId?: string) {
    if (!dragged) return;
    const sameGroup = dragged.groupKey === groupKey;
    if (!sameGroup && !canCrossGroup()) return;
    event.preventDefault();
    if (beforeTicketId) event.stopPropagation();
    event.dataTransfer.dropEffect = 'move';
    setDropTarget({ groupKey, beforeTicketId });
  }

  function drop(event: DragEvent<HTMLElement>, groupKey: string, beforeTicketId?: string) {
    event.preventDefault();
    if (beforeTicketId) event.stopPropagation();
    if (!dragged) {
      setDropTarget(null);
      return;
    }
    if (dragged.id === beforeTicketId) {
      setDragged(null);
      setDropTarget(null);
      return;
    }
    const sameGroup = dragged.groupKey === groupKey;
    if (!sameGroup && !canCrossGroup()) {
      setDragged(null);
      setDropTarget(null);
      return;
    }
    const ticket = tickets.find((t) => t.id === dragged.id);
    if (ticket) {
      if (groupBy === 'status') {
        onMoveTicket(ticket.id, groupKey as TicketStatus, beforeTicketId);
      } else if (groupBy === 'assignee' && !sameGroup && onReassign) {
        onReassign(ticket.id, groupKey);
      } else if (groupBy === 'priority' && !sameGroup && onChangePriority) {
        onChangePriority(ticket.id, groupKey as TicketPriority);
      } else if (sameGroup) {
        // Same-group reorder — fall back to moveTicket reorder using existing status.
        onMoveTicket(ticket.id, ticket.status, beforeTicketId);
      }
    }
    setDragged(null);
    setDropTarget(null);
  }

  function endDrag() {
    setDragged(null);
    setDropTarget(null);
  }

  return (
    <div className="kbWrap" aria-label="Kanban board">
      <div className="kbToolbar" role="tablist" aria-label="Group tickets by">
        {(['status', 'assignee', 'priority'] as GroupBy[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={groupBy === key}
            className={`kbSegment ${groupBy === key ? 'is-active' : ''}`}
            onClick={() => setGroupBy(key)}
          >
            {key === 'status' ? 'Status' : key === 'assignee' ? 'Assignee' : 'Priority'}
          </button>
        ))}
      </div>

      <div className="kbBoard" aria-label="Drag tickets between columns or use the card menu to move them">
        {groups.map((group) => {
          const count = group.tickets.length;
          const estimateSum = group.tickets.reduce((sum, t) => sum + (t.estimateHours || 0), 0);
          const isWipHot = groupBy === 'status' && group.key === 'In progress' && count > 5;
          const isColumnTarget = dropTarget?.groupKey === group.key && !dropTarget.beforeTicketId;
          return (
            <section
              key={group.key}
              className={`kbColumn ${dragged ? 'is-dropReady' : ''} ${isColumnTarget ? 'is-dropTarget' : ''}`}
              onDragOver={(e) => allowDrop(e, group.key)}
              onDrop={(e) => drop(e, group.key)}
              onDragLeave={() => setDropTarget(null)}
            >
              <header className="kbColHead">
                <div className="kbColTitle">
                  <strong>{group.label}</strong>
                  {isWipHot && <span className="kbWipDot" title="High WIP — consider limiting in-progress" />}
                </div>
                <div className="kbColMeta">
                  <span>{count}</span>
                  <span aria-hidden="true">·</span>
                  <span>{estimateSum}h est</span>
                </div>
              </header>

              <div className="kbColBody">
                {count === 0 ? (
                  <div className="kbEmpty">No tickets in {group.label.toLowerCase()}</div>
                ) : (
                  group.tickets.map((ticket) => (
                    <KanbanCard
                      key={ticket.id}
                      data={data}
                      ticket={ticket}
                      isDragging={dragged?.id === ticket.id}
                      showDropBarBefore={dropTarget?.groupKey === group.key && dropTarget.beforeTicketId === ticket.id}
                      onDragStart={(e) => startDrag(e, ticket)}
                      onDragEnd={endDrag}
                      onDragOver={(e) => allowDrop(e, group.key, ticket.id)}
                      onDrop={(e) => drop(e, group.key, ticket.id)}
                      onEdit={() => onEdit(ticket.id)}
                      onDelete={() => onDelete(ticket.id)}
                      onStartTimer={() => onStartTimer(ticket.projectId, ticket.id)}
                      timerRunning={!!activeTimer}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function KanbanCard({
  data,
  ticket,
  isDragging,
  showDropBarBefore,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onEdit,
  onDelete,
  onStartTimer,
  timerRunning,
}: {
  data: AppData;
  ticket: Ticket;
  isDragging: boolean;
  showDropBarBefore: boolean;
  onDragStart: (event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragOver: (event: DragEvent<HTMLElement>) => void;
  onDrop: (event: DragEvent<HTMLElement>) => void;
  onEdit: () => void;
  onDelete: () => void;
  onStartTimer: () => void;
  timerRunning: boolean;
}) {
  const logged = ticketLoggedHours(data, ticket.id);
  const used = ticketEstimateUsedPercent(data, ticket.id);
  const signal = ticketDeliverySignal(data, ticket.id);
  const due = new Date(ticket.dueDate);
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const dueSoon = !Number.isNaN(due.getTime()) && (due.getTime() - now) / 86400000 < 3;
  const overdue = !Number.isNaN(due.getTime()) && due.getTime() < now;
  const priorityClass = `kb-prio-${ticket.priority.toLowerCase()}`;
  const usedTone = used >= 100 ? 'danger' : used >= 80 ? 'warn' : 'ok';
  const signalTone =
    signal === 'Over estimate' ? 'danger' : signal === 'Watch scope' ? 'warn' : signal === 'On track' ? 'ok' : 'muted';

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      onEdit();
    }
  }

  return (
    <>
      {showDropBarBefore && <div className="kbDropBar" aria-hidden="true" />}
      <article
        className={`kbCard ${priorityClass} ${isDragging ? 'is-dragging' : ''}`}
        draggable
        tabIndex={0}
        role="button"
        aria-label={`Ticket ${ticket.title}`}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onKeyDown={onKeyDown}
        onClick={onEdit}
      >
        <span className={`kbStrip ${priorityClass}`} aria-hidden="true" />
        <div className="kbCardBody">
          <div className="kbCardHead">
            <h4 className="kbTitle">{ticket.title}</h4>
            <button
              type="button"
              className="kbPlay"
              title={timerRunning ? 'A timer is already running' : 'Start timer'}
              disabled={timerRunning}
              onClick={(e) => {
                e.stopPropagation();
                onStartTimer();
              }}
              aria-label="Start timer"
            >
              <Play size={13} />
            </button>
          </div>
          <div className="kbMeta">
            <span className="kbPill kbProject" title={projectName(data, ticket.projectId)}>
              {projectName(data, ticket.projectId)}
            </span>
            <span className="kbAvatar" title={colleagueName(data, ticket.assigneeId)}>
              {initials(colleagueName(data, ticket.assigneeId))}
            </span>
            <span className={`kbPill kbDue ${overdue ? 'is-overdue' : dueSoon ? 'is-soon' : ''}`}>
              {due.toLocaleDateString()}
            </span>
            <span className={`kbPill kbHours kb-${usedTone}`} title={`${used}% of estimate used`}>
              <Clock3 size={11} />
              {logged}/{ticket.estimateHours}h
            </span>
            <span className={`kbSignalDot kb-${signalTone}`} title={signal} aria-label={`Delivery signal: ${signal}`} />
          </div>
          <div className="kbCardActions">
            <button
              type="button"
              className="kbLink"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
            >
              Edit
            </button>
            <button
              type="button"
              className="kbLink kbDanger"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
            >
              Delete
            </button>
          </div>
        </div>
      </article>
    </>
  );
}
