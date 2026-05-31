import * as React from "react";

export type PillTone = "ok" | "warn" | "danger" | "hold" | "neutral" | "accent";

const tones: Record<PillTone, { bg: string; fg: string; dot: string }> = {
  ok:      { bg: "var(--ok-bg)",     fg: "var(--ok)",     dot: "var(--ok)" },
  warn:    { bg: "var(--warn-bg)",   fg: "var(--warn)",   dot: "var(--warn)" },
  danger:  { bg: "var(--danger-bg)", fg: "var(--danger)", dot: "var(--danger)" },
  hold:    { bg: "var(--hold-bg)",   fg: "var(--ink-2)",  dot: "var(--ink-3)" },
  neutral: { bg: "var(--bg-2)",      fg: "var(--ink-2)",  dot: "var(--ink-3)" },
  accent:  { bg: "var(--accent-bg)", fg: "var(--accent)", dot: "var(--accent)" },
};

type Props = {
  tone?: PillTone;
  label: React.ReactNode;
  dot?: boolean;
};

export function Pill({ tone = "neutral", label, dot = true }: Props) {
  const t = tones[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 11.5,
        fontWeight: 600,
        padding: "2px 8px",
        borderRadius: 10,
        background: t.bg,
        color: t.fg,
        lineHeight: 1.4,
        whiteSpace: "nowrap",
      }}
    >
      {dot ? (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: t.dot,
            display: "inline-block",
          }}
        />
      ) : null}
      {label}
    </span>
  );
}
