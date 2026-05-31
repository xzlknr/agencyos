"use client";

import * as React from "react";
import {
  Button,
  DataTable,
  Pill,
  ProgressBar,
  Tabs,
  type Column,
  type Tab,
} from "@/src/components/ui";
import {
  projectsFixtures,
  projectsTeamAvatars,
  type ProjectFullRow,
  type ProjectKind,
} from "@/src/lib/demo-fixtures";

const dueColor = {
  ink: "var(--ink)",
  "ink-2": "var(--ink-2)",
  "ink-3": "var(--ink-3)",
  danger: "var(--danger)",
} as const;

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
        border: "2px solid var(--surface)",
        boxShadow: "0 0 0 1px var(--line)",
        flexShrink: 0,
      }}
    >
      {m.initials}
    </span>
  );
}

function TeamStack({ ids }: { ids: string[] }) {
  const max = 4;
  const shown = ids.slice(0, max);
  const extra = ids.length - shown.length;
  return (
    <div style={{ display: "inline-flex", alignItems: "center" }}>
      {shown.map((id, i) => (
        <span
          key={id}
          style={{ marginLeft: i === 0 ? 0 : -6, display: "inline-flex" }}
        >
          <Avatar id={id} />
        </span>
      ))}
      {extra > 0 ? (
        <span
          className="num"
          style={{
            marginLeft: -6,
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            color: "var(--ink-2)",
            fontSize: 10,
            fontWeight: 600,
            display: "inline-grid",
            placeItems: "center",
          }}
        >
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

function ProjectCell({ row }: { row: ProjectFullRow }) {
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
      <div style={{ fontWeight: 600, color: "var(--ink)", fontSize: 13 }}>
        {row.name}
      </div>
    </div>
  );
}

const columns: Column<ProjectFullRow>[] = [
  { key: "project", header: "Project", render: (row) => <ProjectCell row={row} /> },
  {
    key: "client",
    header: "Client",
    render: (row) => (
      <span style={{ color: "var(--ink-2)", fontSize: 13 }}>{row.client}</span>
    ),
  },
  { key: "status", header: "Status", render: (row) => <Pill tone={row.status.tone} label={row.status.label} /> },
  { key: "progress", header: "Progress", render: (row) => <ProgressBar value={row.progress} tone={row.progressTone} /> },
  { key: "team", header: "Team", render: (row) => <TeamStack ids={row.team} /> },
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
  {
    key: "lastActivity",
    header: "Last activity",
    type: "number",
    render: (row) => (
      <span style={{ color: "var(--ink-3)" }}>{row.lastActivity}</span>
    ),
  },
];

const tabKinds: { key: "all" | ProjectKind; label: string; tone?: Tab["tone"] }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "risk", label: "At risk", tone: "warn" },
  { key: "hold", label: "On hold" },
  { key: "archived", label: "Archived" },
];

export default function ProjectsPage() {
  const [tab, setTab] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");
  const [client, setClient] = React.useState<string>("all");
  const [member, setMember] = React.useState<string | null>(null);

  const clients = React.useMemo(
    () => Array.from(new Set(projectsFixtures.map((p) => p.client))).sort(),
    [],
  );

  const counts = React.useMemo(() => {
    const c: Record<string, number> = { all: projectsFixtures.length };
    for (const p of projectsFixtures) c[p.kind] = (c[p.kind] ?? 0) + 1;
    return c;
  }, []);

  const tabs: Tab[] = tabKinds.map((t) => ({
    key: t.key,
    label: t.label,
    count: counts[t.key] ?? 0,
    tone: t.tone ?? "neutral",
  }));

  const filtered = React.useMemo(() => {
    return projectsFixtures.filter((p) => {
      if (tab !== "all" && p.kind !== tab) return false;
      if (client !== "all" && p.client !== client) return false;
      if (member && !p.team.includes(member)) return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.client.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [tab, client, member, query]);

  return (
    <div style={{ padding: "24px 28px 48px", maxWidth: 1280 }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 4,
        }}
      >
        <div>
          <h1>Projects</h1>
          <div
            style={{
              color: "var(--ink-3)",
              fontSize: 13,
              marginTop: 2,
            }}
          >
            <span className="num">{projectsFixtures.length}</span> engagements ·{" "}
            <span className="num">{counts.active ?? 0}</span> active ·{" "}
            <span className="num">{counts.risk ?? 0}</span> at risk
          </div>
        </div>
        <Button
          variant="primary"
          leftIcon={<span style={{ fontSize: 14, lineHeight: 1 }}>+</span>}
        >
          New project
        </Button>
      </div>

      {/* Filter bar */}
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
          placeholder="Search projects…"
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
            minWidth: 240,
          }}
        />
        <select
          value={client}
          onChange={(e) => setClient(e.target.value)}
          style={{
            height: 28,
            border: "1px solid var(--line)",
            borderRadius: "var(--radius)",
            background: "var(--surface)",
            color: "var(--ink)",
            fontSize: 13,
            padding: "0 8px",
            outline: "none",
          }}
        >
          <option value="all">All clients</option>
          {clients.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
            marginLeft: 4,
          }}
        >
          <span style={{ fontSize: 11.5, color: "var(--ink-3)", marginRight: 2 }}>
            Team
          </span>
          {projectsTeamAvatars.slice(0, 6).map((m) => {
            const active = member === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMember(active ? null : m.id)}
                title={m.name}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  height: 24,
                  padding: "0 8px 0 4px",
                  borderRadius: 12,
                  border: `1px solid ${active ? "var(--accent)" : "var(--line)"}`,
                  background: active ? "var(--accent-bg)" : "var(--surface)",
                  color: active ? "var(--accent)" : "var(--ink-2)",
                  fontSize: 11.5,
                  fontWeight: 500,
                  cursor: "pointer",
                  lineHeight: 1,
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: m.swatch,
                    color: "#fff",
                    fontSize: 9,
                    fontWeight: 600,
                    display: "inline-grid",
                    placeItems: "center",
                  }}
                >
                  {m.initials}
                </span>
                {m.name.split(" ")[0]}
              </button>
            );
          })}
          {member ? (
            <button
              type="button"
              onClick={() => setMember(null)}
              style={{
                fontSize: 11.5,
                color: "var(--ink-3)",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "0 4px",
              }}
            >
              Clear
            </button>
          ) : null}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Tabs tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(r) => r.id}
          empty="No projects match these filters."
        />
      </div>
    </div>
  );
}
