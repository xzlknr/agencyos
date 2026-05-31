"use client";

import * as React from "react";
import { Button, Tabs, type Tab } from "@/src/components/ui";
import {
  kanbanColumns,
  kanbanFixtures,
  kanbanPriorityMeta,
  projectsTeamAvatars,
  type KanbanCard,
  type KanbanPriority,
} from "@/src/lib/demo-fixtures";

const teamById = new Map(projectsTeamAvatars.map((m) => [m.id, m]));

function Avatar({ id, size = 22 }: { id: string; size?: number }) {
  const m = teamById.get(id);
  if (!m) return null;
  return (
    <span
      title={m.name}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: m.swatch,
        color: "#fff",
        display: "inline-grid",
        placeItems: "center",
        fontSize: 10,
        fontWeight: 600,
        flexShrink: 0,
      }}
    >
      {m.initials}
    </span>
  );
}

function PriorityDot({ p }: { p: KanbanPriority }) {
  const meta = kanbanPriorityMeta[p];
  return (
    <span
      title={meta.label}
      style={{
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: meta.color,
        display: "inline-block",
        flexShrink: 0,
        boxShadow:
          p === "urgent" ? `0 0 0 3px var(--danger-bg)` : undefined,
      }}
    />
  );
}

function KanbanCardEl({ card }: { card: KanbanCard }) {
  const dueOverdue =
    card.status !== "done" &&
    /^May/.test(card.due) &&
    Number(card.due.replace(/[^0-9]/g, "")) < 31;
  return (
    <article
      className="kanban-card"
      tabIndex={0}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius-card)",
        padding: "10px 12px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        fontSize: 13,
        cursor: "grab",
        transition:
          "box-shadow 120ms ease, border-color 120ms ease, transform 120ms ease",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: "var(--ink-3)",
          fontSize: 11.5,
        }}
      >
        <span className="mono" style={{ color: "var(--ink-2)" }}>
          {card.id}
        </span>
        <span aria-hidden style={{ color: "var(--line-hi)" }}>·</span>
        <span>{card.project}</span>
        <span
          className="kanban-handle"
          aria-hidden
          style={{
            marginLeft: "auto",
            color: "var(--ink-3)",
            fontSize: 12,
            opacity: 0,
            transition: "opacity 120ms ease",
            letterSpacing: "0.05em",
          }}
        >
          ⋮⋮
        </span>
      </header>
      <div
        style={{
          color: "var(--ink)",
          fontWeight: 500,
          lineHeight: 1.4,
        }}
      >
        {card.title}
      </div>
      <footer
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginTop: 2,
        }}
      >
        <PriorityDot p={card.priority} />
        <span
          className="num"
          style={{
            fontSize: 11.5,
            color: dueOverdue ? "var(--danger)" : "var(--ink-3)",
          }}
        >
          {card.due}
        </span>
        <span style={{ marginLeft: "auto" }}>
          <Avatar id={card.assignee} size={20} />
        </span>
      </footer>
    </article>
  );
}

function ColumnEl({ label, cards }: { label: string; cards: KanbanCard[] }) {
  return (
    <section
      style={{
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius-card)",
        padding: 10,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 280,
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "2px 4px 4px",
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 12,
            fontWeight: 600,
            color: "var(--ink)",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {label}
        </h3>
        <span
          className="num"
          style={{
            color: "var(--ink-3)",
            fontSize: 11.5,
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 9,
            padding: "1px 6px",
          }}
        >
          {cards.length}
        </span>
        <button
          type="button"
          aria-label={`Add ticket to ${label}`}
          style={{
            marginLeft: "auto",
            width: 22,
            height: 22,
            borderRadius: 4,
            border: "1px solid var(--line)",
            background: "var(--surface)",
            color: "var(--ink-2)",
            cursor: "pointer",
            fontSize: 14,
            lineHeight: 1,
            display: "inline-grid",
            placeItems: "center",
          }}
        >
          +
        </button>
      </header>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {cards.length === 0 ? (
          <div
            style={{
              fontSize: 12,
              color: "var(--ink-3)",
              padding: "16px 8px",
              textAlign: "center",
              border: "1px dashed var(--line)",
              borderRadius: "var(--radius)",
            }}
          >
            No tickets
          </div>
        ) : (
          cards.map((c) => <KanbanCardEl key={c.id} card={c} />)
        )}
      </div>
    </section>
  );
}

const filterTabs: Tab[] = [
  { key: "all", label: "All tickets", count: kanbanFixtures.length, tone: "neutral" },
  {
    key: "mine",
    label: "Mine",
    count: kanbanFixtures.filter((c) => c.assignee === "kaan").length,
    tone: "accent",
  },
  {
    key: "urgent",
    label: "Urgent",
    count: kanbanFixtures.filter((c) => c.priority === "urgent").length,
    tone: "danger",
  },
];

export default function TicketsPage() {
  const [tab, setTab] = React.useState("all");
  const [query, setQuery] = React.useState("");

  const visible = React.useMemo(() => {
    return kanbanFixtures.filter((c) => {
      if (tab === "mine" && c.assignee !== "kaan") return false;
      if (tab === "urgent" && c.priority !== "urgent") return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !c.title.toLowerCase().includes(q) &&
          !c.id.toLowerCase().includes(q) &&
          !c.project.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [tab, query]);

  return (
    <div style={{ padding: "24px 28px 48px", maxWidth: 1480 }}>
      <style>{`
        .kanban-card:hover { box-shadow: var(--shadow); border-color: var(--line-hi); }
        .kanban-card:hover .kanban-handle { opacity: 1; }
        .kanban-card:active { cursor: grabbing; box-shadow: 0 8px 24px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.06); transform: translateY(-1px); border-color: var(--accent); }
        .kanban-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      `}</style>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div>
          <h1>Tickets</h1>
          <div
            style={{
              color: "var(--ink-3)",
              fontSize: 13,
              marginTop: 2,
            }}
          >
            <span className="num">{kanbanFixtures.length}</span> tickets across{" "}
            <span className="num">{kanbanColumns.length}</span> stages
          </div>
        </div>
        <div style={{ display: "inline-flex", gap: 8 }}>
          <Button variant="secondary">Group: Status</Button>
          <Button
            variant="primary"
            leftIcon={<span style={{ fontSize: 14, lineHeight: 1 }}>+</span>}
          >
            New ticket
          </Button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius-card)",
          padding: 10,
          marginTop: 18,
          boxShadow: "var(--shadow)",
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tickets — TET-218, hero…"
          style={{
            height: 28,
            border: "1px solid var(--line)",
            borderRadius: "var(--radius)",
            background: "var(--bg-2)",
            color: "var(--ink)",
            padding: "0 10px",
            fontSize: 13,
            fontFamily: "var(--font-sans)",
            outline: "none",
            minWidth: 260,
          }}
        />
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 11.5,
            color: "var(--ink-3)",
          }}
        >
          <span>Priority</span>
          {(Object.keys(kanbanPriorityMeta) as KanbanPriority[]).map((p) => (
            <span
              key={p}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                color: "var(--ink-2)",
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: kanbanPriorityMeta[p].color,
                  display: "inline-block",
                }}
              />
              {kanbanPriorityMeta[p].label}
            </span>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Tabs tabs={filterTabs} value={tab} onChange={setTab} />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${kanbanColumns.length}, minmax(280px, 1fr))`,
          gap: 12,
          marginTop: 14,
          overflowX: "auto",
          paddingBottom: 8,
        }}
      >
        {kanbanColumns.map((col) => (
          <ColumnEl
            key={col.key}
            label={col.label}
            cards={visible.filter((c) => c.status === col.key)}
          />
        ))}
      </div>
    </div>
  );
}
