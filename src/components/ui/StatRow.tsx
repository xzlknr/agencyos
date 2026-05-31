import * as React from "react";

export type StatDelta = {
  dir: "up" | "dn" | "warn";
  text: string;
};

export type StatItem = {
  label: string;
  value: React.ReactNode;
  unit?: string;
  delta?: StatDelta;
  deltaSuffix?: string;
  sparkline?: number[];
  sparkColor?: string;
};

type Props = {
  items: StatItem[];
};

const chipBg: Record<StatDelta["dir"], { bg: string; fg: string }> = {
  up:   { bg: "var(--ok-bg)",     fg: "var(--ok)" },
  dn:   { bg: "var(--danger-bg)", fg: "var(--danger)" },
  warn: { bg: "var(--warn-bg)",   fg: "var(--warn)" },
};

function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = 100 / (data.length - 1 || 1);
  const points = data
    .map((v, i) => {
      const x = i * stepX;
      const y = 26 - ((v - min) / range) * 22 - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      viewBox="0 0 100 28"
      preserveAspectRatio="none"
      style={{ height: 28, marginTop: 8, width: "100%", display: "block" }}
    >
      <polyline fill="none" stroke={color} strokeWidth={1.5} points={points} />
    </svg>
  );
}

export function StatRow({ items }: Props) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${items.length}, 1fr)`,
        gap: 12,
      }}
    >
      {items.map((it) => {
        const sparkColor =
          it.sparkColor ??
          (it.delta?.dir === "up"
            ? "var(--ok)"
            : it.delta?.dir === "dn"
              ? "var(--danger)"
              : it.delta?.dir === "warn"
                ? "var(--ink-3)"
                : "var(--accent)");
        return (
          <div
            key={it.label}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: "var(--radius-card)",
              padding: "14px 16px",
              boxShadow: "var(--shadow)",
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "var(--ink-2)",
                fontWeight: 500,
                marginBottom: 6,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {it.label}
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                color: "var(--ink)",
                lineHeight: 1.2,
              }}
            >
              {it.value}
              {it.unit ? (
                <span
                  style={{
                    color: "var(--ink-3)",
                    fontSize: 14,
                    marginLeft: 3,
                    fontWeight: 500,
                  }}
                >
                  {it.unit}
                </span>
              ) : null}
            </div>
            {it.delta ? (
              <div
                style={{
                  fontSize: 12,
                  color: "var(--ink-3)",
                  marginTop: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: 11,
                    padding: "1px 6px",
                    borderRadius: 4,
                    fontVariantNumeric: "tabular-nums",
                    background: chipBg[it.delta.dir].bg,
                    color: chipBg[it.delta.dir].fg,
                  }}
                >
                  {it.delta.text}
                </span>
                {it.deltaSuffix ? <span>{it.deltaSuffix}</span> : null}
              </div>
            ) : null}
            {it.sparkline ? <Sparkline data={it.sparkline} color={sparkColor} /> : null}
          </div>
        );
      })}
    </div>
  );
}
