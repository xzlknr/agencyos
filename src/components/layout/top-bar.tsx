"use client";

import * as React from "react";
import { Button } from "@/src/components/ui/Button";

type Props = {
  primaryCta?: React.ReactNode;
};

export function TopBar({ primaryCta }: Props) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      style={{
        background: "var(--surface)",
        borderBottom: "1px solid var(--line)",
        padding: "12px 28px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        height: 52,
      }}
    >
      <div style={{ flex: 1, maxWidth: 480, position: "relative" }}>
        <span
          style={{
            position: "absolute",
            left: 9,
            top: 6,
            color: "var(--ink-3)",
            fontSize: 16,
            pointerEvents: "none",
          }}
        >
          ⌕
        </span>
        <input
          ref={inputRef}
          type="search"
          placeholder="Search projects, tickets, customers..."
          style={{
            width: "100%",
            height: 30,
            border: "1px solid var(--line)",
            borderRadius: "var(--radius)",
            padding: "0 38px 0 30px",
            fontSize: 13,
            background: "var(--bg-2)",
            color: "var(--ink)",
            outline: "none",
          }}
        />
        <span
          className="num"
          style={{
            position: "absolute",
            right: 8,
            top: 6,
            color: "var(--ink-3)",
            fontSize: 11,
            border: "1px solid var(--line)",
            borderRadius: 3,
            padding: "1px 5px",
            background: "var(--surface)",
            pointerEvents: "none",
          }}
        >
          ⌘K
        </span>
      </div>

      <Button variant="icon" aria-label="Notifications">
        <span style={{ fontSize: 14 }}>⌕</span>
      </Button>
      <Button variant="icon" aria-label="Flags">
        <span style={{ fontSize: 14 }}>⚑</span>
      </Button>
      <Button variant="secondary">This week</Button>
      {primaryCta ?? <Button variant="primary">+ New project</Button>}
    </div>
  );
}
