"use client";

import * as React from "react";
import {
  Button,
  Pill,
  StatRow,
  Tabs,
  type StatItem,
  type Tab,
} from "@/src/components/ui";
import { timeFixtures, type TimeProjectRow, type TimeView } from "@/src/lib/demo-fixtures";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DATES = ["26", "27", "28", "29", "30", "31", "1"];

const tabs: Tab[] = [
  { key: "my", label: "My time" },
  { key: "team", label: "Team time" },
];

function totalsToStats(t: TimeView["totals"]): StatItem[] {
  return [
    { label: "Tracked", value: t.tracked, unit: "h" },
    { label: "Billable", value: t.billable, unit: "h", delta: { dir: "up", text: "82%" }, deltaSuffix: "of tracked" },
    { label: "Non-billable", value: t.nonBillable, unit: "h" },
    {
      label: "Overtime",
      value: t.overtime,
      unit: "h",
      delta:
        Number(t.overtime) > 0
          ? { dir: "warn", text: "above target" }
          : { dir: "up", text: "within target" },
    },
  ];
}

function HourCell({ value, isWeekend }: { value: number; isWeekend: boolean }) {
  const empty = value === 0;
  return (
    <div
      style={{
        padding: "10px 12px",
        textAlign: "right",
        borderLeft: "1px solid var(--line)",
        background: empty ? (isWeekend ? "var(--bg-2)" : "transparent") : "transparent",
        color: empty ? "var(--ink-3)" : "var(--ink)",
        fontFamily: empty ? "inherit" : "var(--font-mono, 'JetBrains Mono', ui-monospace, monospace)",
        fontVariantNumeric: "tabular-nums",
        fontWeight: empty ? 400 : 500,
        fontSize: 13,
        minHeight: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
      }}
    >
      {empty ? "—" : value.toFixed(1)}
    </div>
  );
}

function ProjectLabel({ row }: { row: TimeProjectRow }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px" }}>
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
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 600, color: "var(--ink)", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {row.name}
        </div>
        <div style={{ color: "var(--ink-3)", fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {row.client}
        </div>
      </div>
    </div>
  );
}

function WeekNav({ label, range }: { label: string; range: string }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <Button variant="secondary" size="sm" aria-label="Previous week">←</Button>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          height: 30,
          padding: "0 12px",
          border: "1px solid var(--line-hi)",
          borderRadius: "var(--radius)",
          background: "var(--surface)",
          boxShadow: "var(--shadow)",
          fontSize: 13,
        }}
      >
        <span style={{ fontWeight: 600 }} className="num">{label}</span>
        <span style={{ color: "var(--ink-3)" }}>·</span>
        <span style={{ color: "var(--ink-2)" }} className="num">{range}</span>
        <span style={{ color: "var(--ink-3)", marginLeft: 2 }}>⌄</span>
      </div>
      <Button variant="secondary" size="sm" aria-label="Next week">→</Button>
      <Button variant="ghost" size="sm">Today</Button>
    </div>
  );
}

export default function TimePage() {
  const [tab, setTab] = React.useState<"my" | "team">("my");
  const view = timeFixtures[tab];

  const dayTotals = React.useMemo(() => {
    const totals = new Array(7).fill(0);
    view.rows.forEach((r) => r.hours.forEach((h, i) => (totals[i] += h)));
    return totals;
  }, [view]);

  const gridTemplate = "minmax(220px, 260px) repeat(7, 1fr) 80px";

  return (
    <div style={{ padding: "24px 28px 48px", maxWidth: 1400 }}>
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
          <h1>Time</h1>
          <div style={{ color: "var(--ink-3)", fontSize: 13, marginTop: 2 }}>
            Week <span className="num">{view.weekNumber}</span> · <span className="num">{view.weekRange}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="secondary" size="sm">Export CSV</Button>
          <Button variant="primary" size="sm">+ New entry</Button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "20px 0 14px", gap: 12 }}>
        <WeekNav label={view.weekLabel} range={view.weekRange} />
        <Tabs tabs={tabs} value={tab} onChange={(k) => setTab(k as "my" | "team")} />
      </div>

      <StatRow items={totalsToStats(view.totals)} />

      <div style={{ marginTop: 22 }}>
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: "var(--radius-card, 8px)",
            boxShadow: "var(--shadow)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: gridTemplate,
              background: "var(--bg-2)",
              borderBottom: "1px solid var(--line)",
              fontSize: 11,
              fontWeight: 600,
              color: "var(--ink-3)",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            <div style={{ padding: "10px 14px" }}>Project</div>
            {DAYS.map((d, i) => {
              const weekend = i >= 5;
              return (
                <div
                  key={d}
                  style={{
                    padding: "10px 12px",
                    borderLeft: "1px solid var(--line)",
                    textAlign: "right",
                    color: weekend ? "var(--ink-3)" : "var(--ink-2)",
                  }}
                >
                  <div>{d}</div>
                  <div className="num" style={{ fontSize: 11, fontWeight: 500, color: "var(--ink-3)", marginTop: 1 }}>
                    {DATES[i]}
                  </div>
                </div>
              );
            })}
            <div style={{ padding: "10px 12px", borderLeft: "1px solid var(--line)", textAlign: "right" }}>Total</div>
          </div>

          {/* Rows */}
          {view.rows.map((row, idx) => {
            const total = row.hours.reduce((a, b) => a + b, 0);
            return (
              <div
                key={row.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: gridTemplate,
                  borderBottom: idx === view.rows.length - 1 ? "none" : "1px solid var(--line)",
                }}
              >
                <ProjectLabel row={row} />
                {row.hours.map((h, i) => (
                  <HourCell key={i} value={h} isWeekend={i >= 5} />
                ))}
                <div
                  style={{
                    padding: "10px 14px",
                    borderLeft: "1px solid var(--line)",
                    textAlign: "right",
                    fontWeight: 600,
                    fontSize: 13,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                  }}
                  className="num"
                >
                  {total.toFixed(1)}
                </div>
              </div>
            );
          })}

          {/* Footer totals */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: gridTemplate,
              background: "var(--bg-2)",
              borderTop: "1px solid var(--line)",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--ink-2)",
            }}
          >
            <div style={{ padding: "10px 14px", textTransform: "uppercase", letterSpacing: "0.04em", fontSize: 11, color: "var(--ink-3)" }}>
              Day total
            </div>
            {dayTotals.map((t, i) => (
              <div
                key={i}
                className="num"
                style={{
                  padding: "10px 12px",
                  borderLeft: "1px solid var(--line)",
                  textAlign: "right",
                  color: t === 0 ? "var(--ink-3)" : "var(--ink)",
                }}
              >
                {t === 0 ? "—" : t.toFixed(1)}
              </div>
            ))}
            <div
              className="num"
              style={{
                padding: "10px 14px",
                borderLeft: "1px solid var(--line)",
                textAlign: "right",
                color: "var(--ink)",
              }}
            >
              {dayTotals.reduce((a, b) => a + b, 0).toFixed(1)}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, color: "var(--ink-3)", fontSize: 12 }}>
          <Pill tone="accent" label="Billable" />
          <Pill tone="neutral" label="Internal" />
          <span style={{ marginLeft: "auto" }}>
            Empty cells show <span className="num">—</span>. Weekends shaded.
          </span>
        </div>
      </div>
    </div>
  );
}
