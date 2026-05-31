"use client";

import * as React from "react";
import type { PillTone } from "./Pill";

export type Tab = {
  key: string;
  label: React.ReactNode;
  count?: number;
  tone?: PillTone;
};

type Props = {
  tabs: Tab[];
  value: string;
  onChange: (key: string) => void;
};

const toneColor: Record<PillTone, string> = {
  ok: "var(--ok)",
  warn: "var(--warn)",
  danger: "var(--danger)",
  hold: "var(--ink-3)",
  neutral: "var(--ink-3)",
  accent: "var(--accent)",
};

export function Tabs({ tabs, value, onChange }: Props) {
  return (
    <div
      style={{
        display: "inline-flex",
        gap: 2,
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius)",
        padding: 2,
      }}
    >
      {tabs.map((t) => {
        const active = t.key === value;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange(t.key)}
            style={{
              padding: "4px 10px",
              fontSize: 12.5,
              fontWeight: 500,
              color: active ? "var(--ink)" : "var(--ink-2)",
              background: active ? "var(--surface)" : "transparent",
              borderRadius: 4,
              border: "none",
              boxShadow: active ? "var(--shadow)" : "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              lineHeight: 1.4,
            }}
          >
            {t.label}
            {typeof t.count === "number" ? (
              <span
                className="num"
                style={{
                  color: t.tone ? toneColor[t.tone] : "var(--ink-3)",
                  marginLeft: 4,
                  fontSize: 11.5,
                }}
              >
                {t.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
