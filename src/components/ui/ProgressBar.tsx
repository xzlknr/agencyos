import * as React from "react";

type Props = {
  value: number;
  max?: number;
  tone?: "accent" | "ok" | "warn" | "danger";
  width?: number | string;
};

const toneFill: Record<NonNullable<Props["tone"]>, string> = {
  accent: "var(--accent)",
  ok: "var(--ok)",
  warn: "var(--warn)",
  danger: "var(--danger)",
};

export function ProgressBar({ value, max = 100, tone = "accent", width = 90 }: Props) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      style={{
        height: 4,
        background: "var(--bg-2)",
        borderRadius: 2,
        overflow: "hidden",
        width,
      }}
    >
      <span
        style={{
          display: "block",
          height: "100%",
          width: `${pct}%`,
          background: toneFill[tone],
        }}
      />
    </div>
  );
}
