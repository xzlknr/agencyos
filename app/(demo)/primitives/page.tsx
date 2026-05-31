"use client";

import * as React from "react";
import {
  Button,
  Card,
  DataTable,
  Pill,
  ProgressBar,
  StatRow,
  Tabs,
  type Column,
} from "@/src/components/ui";
import { projects, stats, type ProjectRow } from "@/src/lib/demo-fixtures";

const dueColor = {
  ink: "var(--ink)",
  "ink-2": "var(--ink-2)",
  "ink-3": "var(--ink-3)",
  danger: "var(--danger)",
} as const;

const columns: Column<ProjectRow>[] = [
  {
    key: "project",
    header: "Project",
    render: (row) => (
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
          }}
        >
          {row.initials}
        </div>
        <div>
          <div style={{ fontWeight: 600 }}>{row.name}</div>
          <div style={{ color: "var(--ink-3)", fontSize: 12 }}>{row.client}</div>
        </div>
      </div>
    ),
  },
  { key: "status", header: "Status", render: (r) => <Pill tone={r.status.tone} label={r.status.label} /> },
  { key: "progress", header: "Progress", render: (r) => <ProgressBar value={r.progress} tone={r.progressTone} /> },
  { key: "hours", header: "Hours", type: "number", render: (r) => r.hours },
  { key: "budget", header: "Budget", type: "number", render: (r) => r.budget },
  {
    key: "due",
    header: "Due",
    type: "number",
    render: (r) => <span style={{ color: dueColor[r.dueTone ?? "ink-2"] }}>{r.due}</span>,
  },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h3
        style={{
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          color: "var(--ink-3)",
          fontWeight: 600,
          marginBottom: 12,
        }}
      >
        {title}
      </h3>
      {children}
    </section>
  );
}

function Pane({ theme }: { theme: "light" | "dark" }) {
  const [tab, setTab] = React.useState("all");
  return (
    <div
      data-theme={theme === "dark" ? "dark" : undefined}
      style={{
        background: "var(--bg-2)",
        color: "var(--ink)",
        flex: 1,
        minWidth: 0,
        padding: "28px",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: "var(--ink-3)",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          fontWeight: 600,
        }}
      >
        {theme}
      </div>
      <h1 style={{ marginTop: 4, marginBottom: 24 }}>Primitives</h1>

      <Section title="Buttons">
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <Button variant="primary">+ New project</Button>
          <Button variant="secondary">This week</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="icon" aria-label="search">⌕</Button>
          <Button variant="secondary" kbd="⌘K">Search</Button>
          <Button variant="secondary" size="sm">Small</Button>
        </div>
      </Section>

      <Section title="Pills">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Pill tone="ok" label="On track" />
          <Pill tone="warn" label="At risk" />
          <Pill tone="danger" label="Overdue" />
          <Pill tone="hold" label="On hold" />
          <Pill tone="neutral" label="Draft" />
          <Pill tone="accent" label="Featured" />
          <Pill tone="ok" label="No dot" dot={false} />
        </div>
      </Section>

      <Section title="Progress">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <ProgressBar value={32} />
          <ProgressBar value={64} tone="ok" />
          <ProgressBar value={88} tone="warn" />
          <ProgressBar value={96} tone="danger" />
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs
          tabs={[
            { key: "all", label: "All", count: 12 },
            { key: "active", label: "Active", count: 9 },
            { key: "risk", label: "At risk", count: 2, tone: "warn" },
            { key: "hold", label: "On hold", count: 1 },
          ]}
          value={tab}
          onChange={setTab}
        />
      </Section>

      <Section title="StatRow">
        <StatRow items={stats} />
      </Section>

      <Section title="DataTable">
        <DataTable columns={columns} rows={projects} rowKey={(r) => r.id} />
      </Section>

      <Section title="Card">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card title="Activity">
            <div style={{ fontSize: 13, color: "var(--ink-2)" }}>
              <strong>Jonas</strong> moved <strong>Hero layout</strong> to Review in{" "}
              <strong>Halsten rebrand</strong>
              <div style={{ color: "var(--ink-3)", fontSize: 12, marginTop: 2 }}>
                12 minutes ago
              </div>
            </div>
          </Card>
          <Card title="Invoice">
            <div style={{ fontSize: 13 }}>
              <span className="mono">INV-0241</span> sent to <strong>Halsten Bicycles</strong> ·{" "}
              <span className="num">€8,400</span>
            </div>
          </Card>
        </div>
      </Section>
    </div>
  );
}

export default function PrimitivesDemoPage() {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Pane theme="light" />
      <Pane theme="dark" />
    </div>
  );
}
