"use client";

import * as React from "react";
import {
  Button,
  Card,
  Pill,
  ProgressBar,
} from "@/src/components/ui";
import { teamFixtures, type TeamMember } from "@/src/lib/demo-fixtures";

const roleFilters: { key: string; label: string }[] = [
  { key: "all", label: "All roles" },
  { key: "design", label: "Design" },
  { key: "engineering", label: "Engineering" },
  { key: "production", label: "Production" },
];

const capacityFilters: { key: string; label: string }[] = [
  { key: "all", label: "Any capacity" },
  { key: "over", label: "Over 85%" },
  { key: "available", label: "Under 70%" },
];

function roleBucket(role: string): string {
  const r = role.toLowerCase();
  if (r.includes("engineer")) return "engineering";
  if (r.includes("producer")) return "production";
  if (r.includes("designer") || r.includes("design")) return "design";
  return "other";
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { key: string; label: string }[];
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
      }}
    >
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          appearance: "none",
          height: 30,
          padding: "0 26px 0 12px",
          border: "1px solid var(--line-hi)",
          borderRadius: "var(--radius)",
          background: "var(--surface)",
          color: "var(--ink)",
          fontSize: 13,
          fontFamily: "inherit",
          cursor: "pointer",
          boxShadow: "var(--shadow)",
        }}
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
      <span
        style={{
          position: "absolute",
          right: 9,
          top: "50%",
          transform: "translateY(-50%)",
          color: "var(--ink-3)",
          fontSize: 11,
          pointerEvents: "none",
        }}
      >
        ⌄
      </span>
    </div>
  );
}

function MemberCard({ member }: { member: TeamMember }) {
  const overloaded = member.capacity > 85;
  return (
    <Card padding={18}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            background: member.swatch,
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontWeight: 600,
            fontSize: 14,
            flexShrink: 0,
          }}
        >
          {member.initials}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: "var(--ink)", fontSize: 14 }}>{member.name}</div>
          <div style={{ color: "var(--ink-3)", fontSize: 12 }}>{member.role}</div>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: 6,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Capacity
          </span>
          <span
            className="num"
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: overloaded ? "var(--warn)" : "var(--ink-2)",
            }}
          >
            {member.capacity}%
          </span>
        </div>
        <ProgressBar value={member.capacity} tone={overloaded ? "warn" : "accent"} width="100%" />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginTop: 14,
          paddingTop: 12,
          borderTop: "1px solid var(--line)",
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          This week
        </span>
        <span className="num" style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)" }}>
          {member.hoursThisWeek}
          <span style={{ color: "var(--ink-3)", fontWeight: 500, fontSize: 12, marginLeft: 2 }}>h</span>
        </span>
      </div>

      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
          Active projects
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {member.activeProjects.length === 0 ? (
            <span style={{ color: "var(--ink-3)", fontSize: 12 }}>None</span>
          ) : (
            member.activeProjects.map((p) => (
              <Pill key={p} tone="neutral" label={p} dot={false} />
            ))
          )}
        </div>
      </div>
    </Card>
  );
}

export default function TeamPage() {
  const [role, setRole] = React.useState("all");
  const [capacity, setCapacity] = React.useState("all");

  const filtered = React.useMemo(() => {
    return teamFixtures.filter((m) => {
      if (role !== "all" && roleBucket(m.role) !== role) return false;
      if (capacity === "over" && m.capacity <= 85) return false;
      if (capacity === "available" && m.capacity >= 70) return false;
      return true;
    });
  }, [role, capacity]);

  const overloadedCount = teamFixtures.filter((m) => m.capacity > 85).length;

  return (
    <div style={{ padding: "24px 28px 48px", maxWidth: 1400 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
        <div>
          <h1>Team</h1>
          <div style={{ color: "var(--ink-3)", fontSize: 13, marginTop: 2 }}>
            <span className="num">{teamFixtures.length}</span> people ·{" "}
            <span className="num">{overloadedCount}</span> over <span className="num">85%</span> capacity
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="secondary" size="sm">Manage roles</Button>
          <Button variant="primary" size="sm">+ Invite teammate</Button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          margin: "22px 0 18px",
          flexWrap: "wrap",
        }}
      >
        <FilterSelect value={role} onChange={setRole} options={roleFilters} />
        <FilterSelect value={capacity} onChange={setCapacity} options={capacityFilters} />
        <span style={{ marginLeft: "auto", color: "var(--ink-3)", fontSize: 12 }}>
          Showing <span className="num">{filtered.length}</span> of <span className="num">{teamFixtures.length}</span>
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 16,
        }}
      >
        {filtered.map((m) => (
          <MemberCard key={m.id} member={m} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div
          style={{
            marginTop: 24,
            padding: 32,
            textAlign: "center",
            color: "var(--ink-3)",
            border: "1px dashed var(--line)",
            borderRadius: "var(--radius-card, 8px)",
            background: "var(--surface)",
          }}
        >
          No teammates match the current filter.
        </div>
      ) : null}
    </div>
  );
}
