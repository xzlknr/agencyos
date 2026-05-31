"use client";

import * as React from "react";
import {
  Card,
  DataTable,
  Pill,
  StatRow,
  Tabs,
  type Column,
  type Tab,
} from "@/src/components/ui";
import {
  reportsFixtures,
  type ReportsChartPoint,
  type ReportsProjectBreakdown,
  type ReportsRange,
} from "@/src/lib/demo-fixtures";

const marginColor = {
  ok: "var(--ok)",
  warn: "var(--warn)",
  danger: "var(--danger)",
} as const;

function ProjectCell({ row }: { row: ReportsProjectBreakdown }) {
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
        <div style={{ fontWeight: 600, color: "var(--ink)", fontSize: 13 }}>{row.project}</div>
        <div style={{ color: "var(--ink-3)", fontSize: 12 }}>{row.client}</div>
      </div>
    </div>
  );
}

const columns: Column<ReportsProjectBreakdown>[] = [
  {
    key: "project",
    header: "Project",
    render: (row) => <ProjectCell row={row} />,
  },
  { key: "hours", header: "Hours", type: "number", render: (row) => row.hours },
  { key: "billable", header: "Billable", type: "number", render: (row) => row.billable },
  { key: "rate", header: "Avg rate", type: "number", render: (row) => row.rate },
  {
    key: "revenue",
    header: "Revenue",
    type: "number",
    render: (row) => <span style={{ fontWeight: 600 }}>{row.revenue}</span>,
  },
  {
    key: "margin",
    header: "Margin",
    type: "number",
    render: (row) => (
      <span style={{ color: marginColor[row.marginTone], fontWeight: 600 }}>{row.margin}</span>
    ),
  },
];

const tabs: Tab[] = [
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "quarter", label: "Quarter" },
  { key: "ytd", label: "YTD" },
];

function RevenueChart({ data }: { data: ReportsChartPoint[] }) {
  // Inline SVG bar (revenue) + line (hours) — no chart lib.
  const W = 720;
  const H = 220;
  const padL = 44;
  const padR = 44;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxRev = Math.max(...data.map((d) => d.revenue));
  const maxHrs = Math.max(...data.map((d) => d.hours));
  const niceMaxRev = Math.ceil(maxRev / 10) * 10 || 10;
  const niceMaxHrs = Math.ceil(maxHrs / 100) * 100 || 100;

  const slot = plotW / data.length;
  const barW = Math.min(28, slot * 0.55);

  const linePts = data
    .map((d, i) => {
      const x = padL + slot * i + slot / 2;
      const y = padT + plotH - (d.hours / niceMaxHrs) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: "100%", height: H, display: "block" }}
        role="img"
        aria-label="Revenue and hours over time"
      >
        {/* horizontal grid */}
        {gridLines.map((g, i) => {
          const y = padT + plotH * (1 - g);
          return (
            <g key={i}>
              <line
                x1={padL}
                x2={W - padR}
                y1={y}
                y2={y}
                stroke="var(--line)"
                strokeWidth={1}
                strokeDasharray={i === 0 ? "" : "2 3"}
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                fontSize={10}
                fill="var(--ink-3)"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                €{Math.round(niceMaxRev * g)}k
              </text>
              <text
                x={W - padR + 8}
                y={y + 3}
                textAnchor="start"
                fontSize={10}
                fill="var(--ink-3)"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {Math.round(niceMaxHrs * g)}h
              </text>
            </g>
          );
        })}

        {/* bars */}
        {data.map((d, i) => {
          const x = padL + slot * i + (slot - barW) / 2;
          const h = (d.revenue / niceMaxRev) * plotH;
          const y = padT + plotH - h;
          return (
            <g key={d.label}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={3}
                fill="var(--accent)"
                opacity={0.92}
              />
              <text
                x={padL + slot * i + slot / 2}
                y={H - 10}
                textAnchor="middle"
                fontSize={11}
                fill="var(--ink-3)"
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* hours line */}
        <polyline
          fill="none"
          stroke="var(--ok)"
          strokeWidth={1.75}
          points={linePts}
        />
        {data.map((d, i) => {
          const x = padL + slot * i + slot / 2;
          const y = padT + plotH - (d.hours / niceMaxHrs) * plotH;
          return (
            <circle
              key={d.label}
              cx={x}
              cy={y}
              r={3}
              fill="var(--surface)"
              stroke="var(--ok)"
              strokeWidth={1.5}
            />
          );
        })}
      </svg>
    </div>
  );
}

function ChartLegend() {
  const swatch: React.CSSProperties = {
    width: 10,
    height: 10,
    borderRadius: 2,
    display: "inline-block",
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 12, color: "var(--ink-3)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <span style={{ ...swatch, background: "var(--accent)" }} /> Revenue
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <span style={{ ...swatch, background: "var(--ok)" }} /> Hours
      </span>
    </div>
  );
}

const rangeLabel: Record<ReportsRange, string> = {
  week: "Last 7 days",
  month: "Last 4 weeks",
  quarter: "Last 3 months",
  ytd: "Year to date",
};

export default function ReportsPage() {
  const [range, setRange] = React.useState<ReportsRange>("month");
  const chartData = reportsFixtures.chart[range];

  return (
    <div style={{ padding: "24px 28px 48px", maxWidth: 1280 }}>
      <h1>Reports</h1>
      <div
        style={{
          color: "var(--ink-3)",
          fontSize: 13,
          marginTop: 2,
          marginBottom: 22,
        }}
      >
        {rangeLabel[range]} · updated <span className="num">5 min</span> ago
      </div>

      <StatRow items={reportsFixtures.stats} />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          margin: "24px 0 10px",
        }}
      >
        <h2>Revenue &amp; hours</h2>
        <Tabs tabs={tabs} value={range} onChange={(k) => setRange(k as ReportsRange)} />
      </div>

      <Card padding="16px 18px 12px">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <div style={{ fontSize: 12, color: "var(--ink-3)" }}>
            Revenue billed (bars) vs hours logged (line)
          </div>
          <ChartLegend />
        </div>
        <RevenueChart data={chartData} />
      </Card>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          margin: "24px 0 10px",
        }}
      >
        <h2>Project breakdown</h2>
        <div style={{ fontSize: 12, color: "var(--ink-3)" }}>
          <span className="num">{reportsFixtures.breakdown.length}</span> projects in scope
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={reportsFixtures.breakdown}
        rowKey={(r) => r.id}
        onRowClick={(r) => console.log("open report", r.id)}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginTop: 20,
        }}
      >
        <Card title="Top customers">
          {reportsFixtures.topCustomers.map((c, i) => (
            <div
              key={c.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 0",
                borderBottom:
                  i === reportsFixtures.topCustomers.length - 1
                    ? "none"
                    : "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 5,
                  background: c.swatch,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 11,
                  flexShrink: 0,
                }}
              >
                {c.initials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontWeight: 600, color: "var(--ink)" }}>{c.name}</span>
                  <span className="num" style={{ color: "var(--ink-2)" }}>
                    {c.revenue}
                  </span>
                </div>
                <div
                  style={{
                    height: 4,
                    background: "var(--bg-2)",
                    borderRadius: 999,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${c.share}%`,
                      height: "100%",
                      background: "var(--accent)",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </Card>

        <Card title="Recent invoices">
          {reportsFixtures.recentInvoices.map((inv, i) => (
            <div
              key={inv.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 0",
                borderBottom:
                  i === reportsFixtures.recentInvoices.length - 1
                    ? "none"
                    : "1px solid var(--line)",
                fontSize: 13,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  <span className="mono" style={{ color: "var(--ink)", fontWeight: 600 }}>
                    {inv.number}
                  </span>
                  <span style={{ color: "var(--ink-3)", fontSize: 12 }}>{inv.client}</span>
                </div>
                <div style={{ color: "var(--ink-3)", fontSize: 12, marginTop: 2 }}>{inv.age}</div>
              </div>
              <span className="num" style={{ color: "var(--ink-2)", fontWeight: 600 }}>
                {inv.amount}
              </span>
              <Pill tone={inv.status.tone} label={inv.status.label} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
