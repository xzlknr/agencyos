"use client";

import * as React from "react";
import {
  Button,
  Card,
  DataTable,
  Pill,
  type Column,
} from "@/src/components/ui";
import { customerFixtures, type CustomerRow, type CustomerStatus } from "@/src/lib/demo-fixtures";

const statusFilters: { key: CustomerStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "lead", label: "Lead" },
  { key: "churned", label: "Churned" },
];

function CustomerCell({ row }: { row: CustomerRow }) {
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
        <div style={{ color: "var(--ink-3)", fontSize: 12 }}>{row.industry}</div>
      </div>
    </div>
  );
}

function StatusChip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      type="button"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: 28,
        padding: "0 10px",
        borderRadius: 14,
        border: "1px solid",
        borderColor: active ? "var(--accent)" : "var(--line)",
        background: active ? "var(--accent-bg)" : "var(--surface)",
        color: active ? "var(--accent)" : "var(--ink-2)",
        fontSize: 12.5,
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "inherit",
      }}
    >
      {children}
      {typeof count === "number" ? (
        <span className="num" style={{ color: active ? "var(--accent)" : "var(--ink-3)" }}>
          {count}
        </span>
      ) : null}
    </button>
  );
}

export default function CustomersPage() {
  const [status, setStatus] = React.useState<CustomerStatus | "all">("all");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<CustomerRow | null>(null);

  const counts = React.useMemo(() => {
    const c: Record<string, number> = { all: customerFixtures.length, active: 0, lead: 0, churned: 0 };
    customerFixtures.forEach((r) => (c[r.status] = (c[r.status] ?? 0) + 1));
    return c;
  }, []);

  const filtered = React.useMemo(() => {
    return customerFixtures.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (query && !r.name.toLowerCase().includes(query.toLowerCase()) && !r.industry.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [status, query]);

  const columns: Column<CustomerRow>[] = [
    { key: "customer", header: "Customer", render: (row) => <CustomerCell row={row} /> },
    { key: "industry", header: "Industry", render: (row) => <span style={{ color: "var(--ink-2)" }}>{row.industry}</span> },
    {
      key: "open",
      header: "Open projects",
      type: "number",
      render: (row) => (
        <span className="num" style={{ color: row.openProjects === 0 ? "var(--ink-3)" : "var(--ink)" }}>
          {row.openProjects}
        </span>
      ),
    },
    {
      key: "mrr",
      header: "MRR",
      type: "number",
      render: (row) => <span className="num" style={{ color: row.mrr === "—" ? "var(--ink-3)" : "var(--ink)" }}>{row.mrr}</span>,
    },
    {
      key: "total",
      header: "Total revenue",
      type: "number",
      render: (row) => <span className="num" style={{ color: "var(--ink-2)" }}>{row.totalRevenue}</span>,
    },
    { key: "health", header: "Health", render: (row) => <Pill tone={row.health.tone} label={row.health.label} /> },
    {
      key: "lastContact",
      header: "Last contact",
      type: "number",
      render: (row) => <span className="num" style={{ color: "var(--ink-2)" }}>{row.lastContact}</span>,
    },
  ];

  return (
    <div style={{ padding: "24px 28px 48px", maxWidth: 1400 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
        <div>
          <h1>Customers</h1>
          <div style={{ color: "var(--ink-3)", fontSize: 13, marginTop: 2 }}>
            <span className="num">{customerFixtures.length}</span> accounts · <span className="num">5</span> active ·{" "}
            <span className="num">€15,600</span> MRR
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="secondary" size="sm">Import</Button>
          <Button variant="primary" size="sm">+ New customer</Button>
        </div>
      </div>

      {/* Filter bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          margin: "22px 0 14px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 360 }}>
          <span
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--ink-3)",
              fontSize: 14,
              pointerEvents: "none",
            }}
          >
            ⌕
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers or industries…"
            style={{
              width: "100%",
              height: 30,
              padding: "0 10px 0 30px",
              border: "1px solid var(--line)",
              borderRadius: "var(--radius)",
              background: "var(--bg-2)",
              color: "var(--ink)",
              fontSize: 13,
              fontFamily: "inherit",
              outline: "none",
            }}
          />
        </div>
        <div style={{ display: "inline-flex", gap: 6 }}>
          {statusFilters.map((f) => (
            <StatusChip
              key={f.key}
              active={status === f.key}
              onClick={() => setStatus(f.key)}
              count={counts[f.key]}
            >
              {f.label}
            </StatusChip>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 320px" : "1fr", gap: 16 }}>
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(r) => r.id}
          onRowClick={(r) => setSelected((cur) => (cur?.id === r.id ? null : r))}
          empty={<div style={{ padding: 32, textAlign: "center", color: "var(--ink-3)" }}>No customers match.</div>}
        />

        {selected ? (
          <Card
            title={selected.name}
            actions={
              <button
                onClick={() => setSelected(null)}
                style={{
                  border: 0,
                  background: "transparent",
                  color: "var(--ink-3)",
                  cursor: "pointer",
                  fontSize: 16,
                  lineHeight: 1,
                  padding: 4,
                }}
                aria-label="Close"
              >
                ×
              </button>
            }
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 6,
                  background: selected.swatch,
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                {selected.initials}
              </div>
              <div>
                <div style={{ fontSize: 12, color: "var(--ink-3)" }}>{selected.industry}</div>
                <div style={{ marginTop: 2 }}>
                  <Pill tone={selected.health.tone} label={selected.health.label} />
                </div>
              </div>
            </div>

            <DetailRow label="Status" value={selected.status[0].toUpperCase() + selected.status.slice(1)} />
            <DetailRow label="Open projects" value={String(selected.openProjects)} mono />
            <DetailRow label="MRR" value={selected.mrr} mono />
            <DetailRow label="Total revenue" value={selected.totalRevenue} mono />
            <DetailRow label="Last contact" value={selected.lastContact} mono last />

            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <Button variant="secondary" size="sm">Open profile</Button>
              <Button variant="primary" size="sm">Log contact</Button>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
  last,
}: {
  label: string;
  value: string;
  mono?: boolean;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "8px 0",
        borderBottom: last ? "none" : "1px solid var(--line)",
        fontSize: 13,
      }}
    >
      <span style={{ color: "var(--ink-3)" }}>{label}</span>
      <span className={mono ? "num" : undefined} style={{ color: "var(--ink)", fontWeight: mono ? 500 : 400 }}>
        {value}
      </span>
    </div>
  );
}
