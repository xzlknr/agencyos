"use client";

import * as React from "react";
import {
  Card,
  DataTable,
  Pill,
  ProgressBar,
  StatRow,
  Tabs,
  type Column,
  type Tab,
} from "@/src/components/ui";
import { activity, projects, stats, tasks, type ProjectRow } from "@/src/lib/demo-fixtures";

const dueColor = {
  ink: "var(--ink)",
  "ink-2": "var(--ink-2)",
  "ink-3": "var(--ink-3)",
  danger: "var(--danger)",
} as const;

function ProjectCell({ row }: { row: ProjectRow }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: 5,
          background: row.swatch,
          display: "grid",
          placeItems: "center",
          color: "#fff",
          fontWeight: 600,
          fontSize: 11,
          flexShrink: 0,
        }}
      >
        {row.initials}
      </div>
      <div>
        <div style={{ fontWeight: 600, color: "var(--ink)", fontSize: 13 }}>{row.name}</div>
        <div style={{ color: "var(--ink-3)", fontSize: 12 }}>{row.client}</div>
      </div>
    </div>
  );
}

const columns: Column<ProjectRow>[] = [
  {
    key: "project",
    header: "Project",
    render: (row) => <ProjectCell row={row} />,
  },
  {
    key: "status",
    header: "Status",
    render: (row) => <Pill tone={row.status.tone} label={row.status.label} />,
  },
  {
    key: "progress",
    header: "Progress",
    render: (row) => <ProgressBar value={row.progress} tone={row.progressTone} />,
  },
  { key: "hours", header: "Hours", type: "number", render: (row) => row.hours },
  { key: "budget", header: "Budget", type: "number", render: (row) => row.budget },
  {
    key: "due",
    header: "Due",
    type: "number",
    render: (row) => (
      <span style={{ color: dueColor[row.dueTone ?? "ink-2"] }}>{row.due}</span>
    ),
  },
];

const tabs: Tab[] = [
  { key: "all", label: "All", count: 12, tone: "neutral" },
  { key: "active", label: "Active", count: 9, tone: "neutral" },
  { key: "risk", label: "At risk", count: 2, tone: "warn" },
  { key: "hold", label: "On hold", count: 1, tone: "neutral" },
];

export default function DashboardPage() {
  const [tab, setTab] = React.useState("all");
  const filteredProjects = React.useMemo(() => {
    if (tab === "all") return projects;
    if (tab === "active") return projects.filter((p) => p.status.tone === "ok");
    if (tab === "risk") return projects.filter((p) => p.status.tone === "warn" || p.status.tone === "danger");
    if (tab === "hold") return projects.filter((p) => p.status.tone === "hold");
    return projects;
  }, [tab]);

  return (
    <div style={{ padding: "24px 28px 48px", maxWidth: 1280 }}>
      <h1>Dashboard</h1>
      <div
        style={{
          color: "var(--ink-3)",
          fontSize: 13,
          marginTop: 2,
          marginBottom: 22,
        }}
      >
        <span className="num">May 26 – Jun 1</span> · Week <span className="num">22</span>
      </div>

      <StatRow items={stats} />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          margin: "24px 0 10px",
        }}
      >
        <h2>Projects</h2>
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
      </div>

      <DataTable
        columns={columns}
        rows={filteredProjects}
        rowKey={(r) => r.id}
        onRowClick={(r) => console.log("open project", r.id)}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.5fr 1fr",
          gap: 16,
          marginTop: 20,
        }}
      >
        <Card title="Activity">
          {activity.map((a, i) => (
            <div
              key={a.id}
              style={{
                display: "flex",
                gap: 10,
                padding: "8px 0",
                borderBottom: i === activity.length - 1 ? "none" : "1px solid var(--line)",
                fontSize: 13,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: "var(--accent-bg)",
                  color: "var(--accent)",
                  fontSize: 10,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  fontWeight: 600,
                }}
              >
                {a.initials}
              </div>
              <div>
                <div>
                  {a.kind === "invoice" ? (
                    <>
                      Invoice <strong className="mono">{a.subject}</strong> sent to{" "}
                      <strong>{a.project}</strong> · <span className="num">{a.amount}</span>
                    </>
                  ) : a.kind === "log" ? (
                    <>
                      <strong>{a.actor}</strong> logged <span className="num">{a.subject}</span> on{" "}
                      <strong>{a.project}</strong>
                    </>
                  ) : a.kind === "ticket" ? (
                    <>
                      <strong>{a.actor}</strong> closed{" "}
                      <strong className="mono">{a.subject}</strong> · &quot;{a.project}&quot;
                    </>
                  ) : (
                    <>
                      <strong>{a.actor}</strong> moved <strong>{a.subject}</strong> to Review in{" "}
                      <strong>{a.project}</strong>
                    </>
                  )}
                </div>
                <div style={{ color: "var(--ink-3)", fontSize: 12, marginTop: 2 }}>{a.when}</div>
              </div>
            </div>
          ))}
        </Card>

        <Card title="Your tasks">
          {tasks.map((t, i) => (
            <TaskRow key={t.id} task={t} last={i === tasks.length - 1} />
          ))}
        </Card>
      </div>
    </div>
  );
}

function TaskRow({
  task,
  last,
}: {
  task: (typeof tasks)[number];
  last: boolean;
}) {
  const [done, setDone] = React.useState(!!task.done);
  const whenStyle: React.CSSProperties =
    task.tone === "accent"
      ? { background: "var(--accent-bg)", color: "var(--accent)" }
      : task.tone === "danger"
        ? { background: "var(--danger-bg)", color: "var(--danger)" }
        : { background: "var(--bg-2)", color: "var(--ink-2)" };

  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 0",
        borderBottom: last ? "none" : "1px solid var(--line)",
        fontSize: 13,
        cursor: "pointer",
      }}
    >
      <input
        type="checkbox"
        checked={done}
        onChange={(e) => setDone(e.target.checked)}
        style={{ accentColor: "var(--accent)", width: 14, height: 14 }}
      />
      <span
        style={{
          color: done ? "var(--ink-3)" : "var(--ink)",
          textDecoration: done ? "line-through" : "none",
        }}
      >
        {task.label}
      </span>
      <span
        style={{
          marginLeft: "auto",
          fontSize: 11,
          fontWeight: 600,
          padding: "1px 6px",
          borderRadius: 4,
          ...whenStyle,
        }}
      >
        {task.when}
      </span>
    </label>
  );
}
