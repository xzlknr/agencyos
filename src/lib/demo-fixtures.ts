// Demo data shared by /dashboard and /demo/primitives.
// Mirrors sketches/003-stripe-crisp/index.html — single source of truth.

import type { PillTone } from "@/src/components/ui";

export type ProjectStatus = "ok" | "warn" | "danger" | "hold";

export type ProjectRow = {
  id: string;
  initials: string;
  name: string;
  client: string;
  swatch: string;
  status: { tone: PillTone; label: string };
  progress: number;
  progressTone?: "accent" | "ok" | "warn" | "danger";
  hours: string;
  budget: string;
  due: string;
  dueTone?: "ink" | "ink-2" | "ink-3" | "danger";
};

export const projects: ProjectRow[] = [
  {
    id: "halsten",
    initials: "HB",
    name: "Halsten rebrand",
    client: "Halsten Bicycles",
    swatch: "var(--accent)",
    status: { tone: "ok", label: "On track" },
    progress: 64,
    hours: "42 / 80h",
    budget: "€16,800",
    due: "Jun 14",
    dueTone: "ink-2",
  },
  {
    id: "nordkraft",
    initials: "NK",
    name: "Q3 campaign launch",
    client: "Nordkraft",
    swatch: "var(--ok)",
    status: { tone: "warn", label: "At risk" },
    progress: 82,
    hours: "118 / 120h",
    budget: "€24,000",
    due: "Jun 03",
    dueTone: "danger",
  },
  {
    id: "maeve",
    initials: "MC",
    name: "Website refresh",
    client: "Maeve & Co",
    swatch: "var(--warn)",
    status: { tone: "ok", label: "On track" },
    progress: 35,
    hours: "28 / 80h",
    budget: "€14,400",
    due: "Jul 02",
    dueTone: "ink-2",
  },
  {
    id: "tetra",
    initials: "TL",
    name: "Brand guidelines v2",
    client: "Tetra Labs",
    swatch: "var(--danger)",
    status: { tone: "danger", label: "Overdue" },
    progress: 96,
    progressTone: "danger",
    hours: "76 / 60h",
    budget: "€12,000",
    due: "May 28",
    dueTone: "danger",
  },
  {
    id: "lumen",
    initials: "LH",
    name: "App store assets",
    client: "Lumen Health",
    swatch: "var(--ink-3)",
    status: { tone: "hold", label: "On hold" },
    progress: 20,
    hours: "8 / 40h",
    budget: "€8,000",
    due: "—",
    dueTone: "ink-3",
  },
];

export type ActivityItem = {
  id: number;
  initials: string;
  when: string;
  text: string;
  subject: string;
  actor: string;
  project: string;
  kind: "move" | "log" | "ticket" | "invoice";
  amount?: string;
};

export const activity: ActivityItem[] = [
  { id: 1, initials: "JM", when: "12 minutes ago", text: "moved", subject: "Hero layout", actor: "Jonas", project: "Halsten rebrand", kind: "move" as const },
  { id: 2, initials: "EL", when: "an hour ago", text: "logged", subject: "3.5h", actor: "Elin", project: "Q3 campaign launch", kind: "log" as const },
  { id: 3, initials: "SR", when: "2 hours ago", text: "closed", subject: "TET-218", actor: "Sofia", project: "Update master colorways", kind: "ticket" as const },
  { id: 4, initials: "€", when: "yesterday", text: "Invoice sent", subject: "INV-0241", actor: "", project: "Halsten Bicycles", kind: "invoice" as const, amount: "€8,400" },
];

export type TaskItem = {
  id: string;
  label: string;
  done?: boolean;
  when: string;
  tone?: "neutral" | "accent" | "danger";
};

export const tasks: TaskItem[] = [
  { id: "t1", label: "Review Halsten hero variants", done: true, when: "done", tone: "neutral" },
  { id: "t2", label: "Sign off Q3 campaign artwork", when: "today", tone: "accent" },
  { id: "t3", label: "Tetra brand guide — chase client", when: "overdue", tone: "danger" },
  { id: "t4", label: "Submit May invoicing batch", when: "Fri", tone: "neutral" },
  { id: "t5", label: "1:1 with Elin", when: "Mon", tone: "neutral" },
];

export const stats = [
  {
    label: "Billable hours",
    value: "142.5",
    unit: "h",
    delta: { dir: "up" as const, text: "↑ 8%" },
    deltaSuffix: "vs last week",
    sparkline: [6, 10, 8, 14, 13, 18, 20, 23],
    sparkColor: "var(--accent)",
  },
  {
    label: "Revenue MTD",
    value: "€48,210",
    delta: { dir: "up" as const, text: "↑ 12%" },
    deltaSuffix: "over target",
    sparkline: [4, 7, 11, 10, 16, 17, 20, 24],
    sparkColor: "var(--ok)",
  },
  {
    label: "Active projects",
    value: "12",
    delta: { dir: "warn" as const, text: "2 at risk" },
    deltaSuffix: "1 on hold",
    sparkline: [13, 13, 15, 15, 17, 17, 15, 16],
    sparkColor: "var(--ink-3)",
  },
  {
    label: "Utilization",
    value: "74",
    unit: "%",
    delta: { dir: "dn" as const, text: "↓ 3%" },
    deltaSuffix: "vs last week",
    sparkline: [20, 19, 21, 17, 18, 14, 16, 12],
    sparkColor: "var(--danger)",
  },
];


// ──────────────────────────────────────────────────────────────────────────
// Projects view fixtures — extended row (client, team, last activity)
// ──────────────────────────────────────────────────────────────────────────

export type ProjectKind = "active" | "risk" | "hold" | "archived";

export type ProjectFullRow = ProjectRow & {
  team: string[];          // teamFixtures ids (when teamFixtures lands in main fixtures file). Falls back to inline.
  lastActivity: string;
  kind: ProjectKind;
};

export type ProjectTeamAvatar = { id: string; initials: string; name: string; swatch: string };

// Inline team roster (kept here so this branch does not depend on parallel branches
// landing the broader teamFixtures export first).
export const projectsTeamAvatars: ProjectTeamAvatar[] = [
  { id: "kaan",   initials: "KD", name: "Kaan Dönmez",    swatch: "var(--accent)" },
  { id: "elin",   initials: "EL", name: "Elin Sjögren",   swatch: "var(--ok)" },
  { id: "jonas",  initials: "JM", name: "Jonas Meier",    swatch: "var(--warn)" },
  { id: "sofia",  initials: "SR", name: "Sofia Reyes",    swatch: "var(--danger)" },
  { id: "marek",  initials: "MK", name: "Marek Novak",    swatch: "var(--ink-2)" },
  { id: "isabel", initials: "IL", name: "Isabel Lange",   swatch: "var(--ink-3)" },
  { id: "tomas",  initials: "TR", name: "Tomas Reinhold", swatch: "var(--accent)" },
  { id: "amelie", initials: "AC", name: "Amélie Costa",   swatch: "var(--ok)" },
];

export const projectsFixtures: ProjectFullRow[] = [
  {
    id: "halsten",
    initials: "HB",
    name: "Halsten rebrand",
    client: "Halsten Bicycles",
    swatch: "var(--accent)",
    status: { tone: "ok", label: "On track" },
    progress: 64,
    hours: "42 / 80h",
    budget: "€16,800",
    due: "Jun 14",
    dueTone: "ink-2",
    team: ["kaan", "elin", "jonas"],
    lastActivity: "12m ago",
    kind: "active",
  },
  {
    id: "nordkraft",
    initials: "NK",
    name: "Q3 campaign launch",
    client: "Nordkraft",
    swatch: "var(--ok)",
    status: { tone: "warn", label: "At risk" },
    progress: 82,
    hours: "118 / 120h",
    budget: "€24,000",
    due: "Jun 03",
    dueTone: "danger",
    team: ["elin", "sofia", "marek"],
    lastActivity: "1h ago",
    kind: "risk",
  },
  {
    id: "maeve",
    initials: "MC",
    name: "Website refresh",
    client: "Maeve & Co",
    swatch: "var(--warn)",
    status: { tone: "ok", label: "On track" },
    progress: 35,
    hours: "28 / 80h",
    budget: "€14,400",
    due: "Jul 02",
    dueTone: "ink-2",
    team: ["isabel", "sofia"],
    lastActivity: "3h ago",
    kind: "active",
  },
  {
    id: "tetra",
    initials: "TL",
    name: "Brand guidelines v2",
    client: "Tetra Labs",
    swatch: "var(--danger)",
    status: { tone: "danger", label: "Overdue" },
    progress: 96,
    progressTone: "danger",
    hours: "76 / 60h",
    budget: "€12,000",
    due: "May 28",
    dueTone: "danger",
    team: ["jonas", "tomas"],
    lastActivity: "yesterday",
    kind: "risk",
  },
  {
    id: "lumen",
    initials: "LH",
    name: "App store assets",
    client: "Lumen Health",
    swatch: "var(--ink-3)",
    status: { tone: "hold", label: "On hold" },
    progress: 20,
    hours: "8 / 40h",
    budget: "€8,000",
    due: "—",
    dueTone: "ink-3",
    team: ["amelie"],
    lastActivity: "2d ago",
    kind: "hold",
  },
  {
    id: "orbital",
    initials: "OR",
    name: "Orbital iOS launch kit",
    client: "Orbital Robotics",
    swatch: "var(--accent)",
    status: { tone: "ok", label: "On track" },
    progress: 48,
    hours: "54 / 120h",
    budget: "€22,500",
    due: "Aug 11",
    dueTone: "ink-2",
    team: ["kaan", "elin", "sofia", "tomas"],
    lastActivity: "4h ago",
    kind: "active",
  },
  {
    id: "stellar",
    initials: "ST",
    name: "Stellar growth audit",
    client: "Stellar Logistics",
    swatch: "var(--ok)",
    status: { tone: "warn", label: "At risk" },
    progress: 73,
    hours: "61 / 70h",
    budget: "€9,800",
    due: "Jun 21",
    dueTone: "danger",
    team: ["jonas", "amelie"],
    lastActivity: "30m ago",
    kind: "risk",
  },
  {
    id: "fjordline",
    initials: "FJ",
    name: "Fjordline brand archive",
    client: "Fjordline AS",
    swatch: "var(--ink-3)",
    status: { tone: "hold", label: "Archived" },
    progress: 100,
    hours: "92 / 90h",
    budget: "€18,200",
    due: "Closed",
    dueTone: "ink-3",
    team: ["marek", "isabel"],
    lastActivity: "Mar 4",
    kind: "archived",
  },
];

// ──────────────────────────────────────────────────────────────────────────
// Tickets / Kanban fixtures
// ──────────────────────────────────────────────────────────────────────────

export type KanbanStatus = "backlog" | "next" | "progress" | "review" | "done";
export type KanbanPriority = "low" | "med" | "high" | "urgent";

export type KanbanCard = {
  id: string;        // e.g. "TET-218"
  title: string;
  project: string;   // short label
  assignee: string;  // projectsTeamAvatars id
  priority: KanbanPriority;
  due: string;
  status: KanbanStatus;
};

export const kanbanColumns: { key: KanbanStatus; label: string }[] = [
  { key: "backlog",  label: "Backlog" },
  { key: "next",     label: "Up next" },
  { key: "progress", label: "In progress" },
  { key: "review",   label: "In review" },
  { key: "done",     label: "Done" },
];

export const kanbanPriorityMeta: Record<KanbanPriority, { label: string; color: string }> = {
  low:    { label: "Low",    color: "var(--ink-3)" },
  med:    { label: "Medium", color: "var(--accent)" },
  high:   { label: "High",   color: "var(--warn)" },
  urgent: { label: "Urgent", color: "var(--danger)" },
};

export const kanbanFixtures: KanbanCard[] = [
  { id: "HAL-104", title: "Audit current wordmark scaling",     project: "Halsten",   assignee: "jonas",  priority: "med",    due: "Jun 04", status: "backlog" },
  { id: "HAL-107", title: "Source archive bicycle photography", project: "Halsten",   assignee: "sofia",  priority: "low",    due: "Jun 09", status: "backlog" },
  { id: "NRD-052", title: "Translate hero copy to NO/SV",       project: "Nordkraft", assignee: "elin",   priority: "med",    due: "Jun 06", status: "backlog" },
  { id: "ORB-018", title: "iOS app icon variations v3",         project: "Orbital",   assignee: "tomas",  priority: "low",    due: "Jul 02", status: "backlog" },

  { id: "HAL-112", title: "Hero layout — desktop final pass",   project: "Halsten",   assignee: "jonas",  priority: "high",   due: "Jun 02", status: "next" },
  { id: "NRD-061", title: "Outdoor campaign sizing matrix",     project: "Nordkraft", assignee: "marek",  priority: "med",    due: "Jun 05", status: "next" },
  { id: "MAE-033", title: "Replace blog template hero",         project: "Maeve",     assignee: "sofia",  priority: "low",    due: "Jun 12", status: "next" },

  { id: "HAL-118", title: "Color system — accessible pairs",    project: "Halsten",   assignee: "elin",   priority: "high",   due: "Jun 01", status: "progress" },
  { id: "NRD-064", title: "Print artwork — Oslo billboards",    project: "Nordkraft", assignee: "kaan",   priority: "urgent", due: "May 31", status: "progress" },
  { id: "ORB-022", title: "Marketing site IA rewrite",          project: "Orbital",   assignee: "tomas",  priority: "med",    due: "Jun 10", status: "progress" },
  { id: "STL-009", title: "Audit Stellar landing funnels",      project: "Stellar",   assignee: "amelie", priority: "med",    due: "Jun 07", status: "progress" },

  { id: "TET-218", title: "Update master colorways",            project: "Tetra",     assignee: "sofia",  priority: "urgent", due: "May 29", status: "review" },
  { id: "HAL-121", title: "Typography spec — body & UI",        project: "Halsten",   assignee: "jonas",  priority: "med",    due: "Jun 03", status: "review" },
  { id: "MAE-036", title: "Footer redesign signoff",            project: "Maeve",     assignee: "isabel", priority: "low",    due: "Jun 08", status: "review" },

  { id: "TET-214", title: "Component library export pipeline",  project: "Tetra",     assignee: "tomas",  priority: "med",    due: "May 24", status: "done" },
  { id: "HAL-099", title: "Brand audit deck — internal review", project: "Halsten",   assignee: "elin",   priority: "low",    due: "May 22", status: "done" },
  { id: "NRD-040", title: "Concept sprint summary",             project: "Nordkraft", assignee: "marek",  priority: "med",    due: "May 20", status: "done" },
];
