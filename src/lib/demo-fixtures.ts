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

// ---------------------------------------------------------------------------
// Reports fixtures (namespaced as reportsFixtures to avoid merge conflicts
// with the parallel time/customers/team/projects/kanban fixture work).
// ---------------------------------------------------------------------------

export type ReportsRange = "week" | "month" | "quarter" | "ytd";

export type ReportsStat = {
  label: string;
  value: string;
  unit?: string;
  delta: { dir: "up" | "dn" | "warn"; text: string };
  deltaSuffix: string;
  sparkline: number[];
  sparkColor: string;
};

export type ReportsChartPoint = { label: string; revenue: number; hours: number };

export type ReportsProjectBreakdown = {
  id: string;
  initials: string;
  swatch: string;
  project: string;
  client: string;
  hours: string;
  billable: string;
  rate: string;
  revenue: string;
  margin: string;
  marginTone: "ok" | "warn" | "danger";
};

export type ReportsCustomer = {
  id: string;
  initials: string;
  swatch: string;
  name: string;
  revenue: string;
  share: number; // 0..100
};

export type ReportsInvoice = {
  id: string;
  number: string;
  client: string;
  amount: string;
  status: { tone: PillTone; label: string };
  age: string;
};

export const reportsFixtures: {
  stats: ReportsStat[];
  chart: Record<ReportsRange, ReportsChartPoint[]>;
  breakdown: ReportsProjectBreakdown[];
  topCustomers: ReportsCustomer[];
  recentInvoices: ReportsInvoice[];
} = {
  stats: [
    {
      label: "Revenue",
      value: "€186,420",
      delta: { dir: "up", text: "↑ 14%" },
      deltaSuffix: "vs prior period",
      sparkline: [22, 28, 26, 34, 31, 40, 44, 52],
      sparkColor: "var(--ok)",
    },
    {
      label: "Billable hours",
      value: "1,284",
      unit: "h",
      delta: { dir: "up", text: "↑ 6%" },
      deltaSuffix: "vs prior period",
      sparkline: [60, 72, 68, 80, 86, 92, 88, 96],
      sparkColor: "var(--accent)",
    },
    {
      label: "Utilization",
      value: "76",
      unit: "%",
      delta: { dir: "warn", text: "↘ 2%" },
      deltaSuffix: "below 78% target",
      sparkline: [80, 78, 79, 76, 77, 75, 76, 74],
      sparkColor: "var(--warn)",
    },
    {
      label: "AR aging 30+",
      value: "€24,800",
      delta: { dir: "dn", text: "↑ €4.2k" },
      deltaSuffix: "across 4 invoices",
      sparkline: [10, 12, 14, 13, 18, 19, 22, 25],
      sparkColor: "var(--danger)",
    },
  ],

  chart: {
    week: [
      { label: "Mon", revenue: 6.4, hours: 38 },
      { label: "Tue", revenue: 8.1, hours: 44 },
      { label: "Wed", revenue: 7.6, hours: 41 },
      { label: "Thu", revenue: 9.2, hours: 48 },
      { label: "Fri", revenue: 10.4, hours: 52 },
      { label: "Sat", revenue: 2.1, hours: 9 },
      { label: "Sun", revenue: 1.3, hours: 4 },
    ],
    month: [
      { label: "W1", revenue: 38.2, hours: 268 },
      { label: "W2", revenue: 44.8, hours: 296 },
      { label: "W3", revenue: 49.6, hours: 312 },
      { label: "W4", revenue: 53.8, hours: 322 },
    ],
    quarter: [
      { label: "Mar", revenue: 142.4, hours: 980 },
      { label: "Apr", revenue: 158.6, hours: 1064 },
      { label: "May", revenue: 186.4, hours: 1284 },
    ],
    ytd: [
      { label: "Jan", revenue: 118.2, hours: 884 },
      { label: "Feb", revenue: 124.8, hours: 906 },
      { label: "Mar", revenue: 142.4, hours: 980 },
      { label: "Apr", revenue: 158.6, hours: 1064 },
      { label: "May", revenue: 186.4, hours: 1284 },
    ],
  },

  breakdown: [
    { id: "halsten",   initials: "HB", swatch: "var(--accent)", project: "Halsten rebrand",      client: "Halsten Bicycles", hours: "184", billable: "172", rate: "€140", revenue: "€24,080", margin: "38%", marginTone: "ok" },
    { id: "nordkraft", initials: "NK", swatch: "var(--ok)",     project: "Q3 campaign launch",   client: "Nordkraft",        hours: "246", billable: "238", rate: "€155", revenue: "€36,890", margin: "31%", marginTone: "ok" },
    { id: "maeve",     initials: "MC", swatch: "var(--warn)",   project: "Website refresh",      client: "Maeve & Co",       hours: "138", billable: "124", rate: "€130", revenue: "€16,120", margin: "22%", marginTone: "warn" },
    { id: "tetra",     initials: "TL", swatch: "var(--danger)", project: "Brand guidelines v2",  client: "Tetra Labs",       hours: "212", billable: "168", rate: "€120", revenue: "€20,160", margin: "9%",  marginTone: "danger" },
    { id: "lumen",     initials: "LH", swatch: "var(--ink-3)",  project: "App store assets",     client: "Lumen Health",     hours: "94",  billable: "88",  rate: "€135", revenue: "€11,880", margin: "26%", marginTone: "ok" },
    { id: "arvid",     initials: "AR", swatch: "var(--accent)", project: "Retainer — design ops",client: "Arvid & Sons",     hours: "168", billable: "168", rate: "€150", revenue: "€25,200", margin: "42%", marginTone: "ok" },
  ],

  topCustomers: [
    { id: "nord", initials: "NK", swatch: "var(--ok)",     name: "Nordkraft",        revenue: "€36,890", share: 100 },
    { id: "arv",  initials: "AR", swatch: "var(--accent)", name: "Arvid & Sons",     revenue: "€25,200", share: 68 },
    { id: "hal",  initials: "HB", swatch: "var(--accent)", name: "Halsten Bicycles", revenue: "€24,080", share: 65 },
    { id: "tet",  initials: "TL", swatch: "var(--danger)", name: "Tetra Labs",       revenue: "€20,160", share: 54 },
    { id: "mae",  initials: "MC", swatch: "var(--warn)",   name: "Maeve & Co",       revenue: "€16,120", share: 43 },
  ],

  recentInvoices: [
    { id: "i1", number: "INV-0248", client: "Nordkraft",        amount: "€12,400", status: { tone: "ok",     label: "Paid"    }, age: "2d ago"  },
    { id: "i2", number: "INV-0247", client: "Halsten Bicycles", amount: "€8,400",  status: { tone: "ok",     label: "Paid"    }, age: "4d ago"  },
    { id: "i3", number: "INV-0246", client: "Maeve & Co",       amount: "€5,200",  status: { tone: "warn",   label: "Sent"    }, age: "9d ago"  },
    { id: "i4", number: "INV-0245", client: "Tetra Labs",       amount: "€7,800",  status: { tone: "danger", label: "Overdue" }, age: "34d ago" },
    { id: "i5", number: "INV-0244", client: "Lumen Health",     amount: "€4,950",  status: { tone: "hold",   label: "Draft"   }, age: "—"       },
  ],
};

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

// ──────────────────────────────────────────────────────────────────────────
// Time / Customers / Team fixtures (namespaced to avoid merge collisions)
// ──────────────────────────────────────────────────────────────────────────

export type TimeProjectRow = {
  id: string;
  name: string;
  client: string;
  swatch: string;
  initials: string;
  /** 7 numbers: Mon..Sun hours (0 = empty/subtle) */
  hours: number[];
};

export type TimeView = {
  weekLabel: string;
  weekNumber: number;
  weekRange: string;
  totals: {
    tracked: string;
    billable: string;
    nonBillable: string;
    overtime: string;
  };
  rows: TimeProjectRow[];
};

export const timeFixtures: { my: TimeView; team: TimeView } = {
  my: {
    weekLabel: "W22",
    weekNumber: 22,
    weekRange: "May 26 – Jun 1",
    totals: { tracked: "38.5", billable: "31.0", nonBillable: "7.5", overtime: "0.0" },
    rows: [
      { id: "halsten",   name: "Halsten rebrand",      client: "Halsten Bicycles", swatch: "var(--accent)", initials: "HB", hours: [2.5, 3.0, 4.0, 2.0, 1.5, 0, 0] },
      { id: "nordkraft", name: "Q3 campaign launch",   client: "Nordkraft",        swatch: "var(--ok)",     initials: "NK", hours: [3.0, 2.0, 2.5, 4.0, 3.5, 0, 0] },
      { id: "maeve",     name: "Website refresh",      client: "Maeve & Co",       swatch: "var(--warn)",   initials: "MC", hours: [1.0, 1.5, 0,   2.0, 1.5, 0, 0] },
      { id: "internal",  name: "Internal · Ops",       client: "Dönmez Studio",    swatch: "var(--ink-3)",  initials: "OP", hours: [1.0, 0.5, 1.0, 0.5, 0,   0, 0] },
    ],
  },
  team: {
    weekLabel: "W22",
    weekNumber: 22,
    weekRange: "May 26 – Jun 1",
    totals: { tracked: "284.0", billable: "231.5", nonBillable: "52.5", overtime: "12.5" },
    rows: [
      { id: "halsten",   name: "Halsten rebrand",     client: "Halsten Bicycles", swatch: "var(--accent)", initials: "HB", hours: [12, 14, 16, 13, 9,  0, 0] },
      { id: "nordkraft", name: "Q3 campaign launch",  client: "Nordkraft",        swatch: "var(--ok)",     initials: "NK", hours: [18, 22, 24, 26, 28, 4, 2] },
      { id: "maeve",     name: "Website refresh",     client: "Maeve & Co",       swatch: "var(--warn)",   initials: "MC", hours: [6,  8,  7,  9,  8,  0, 0] },
      { id: "tetra",     name: "Brand guidelines v2", client: "Tetra Labs",       swatch: "var(--danger)", initials: "TL", hours: [4,  6,  8,  6,  5,  0, 0] },
      { id: "internal",  name: "Internal · Ops",      client: "Dönmez Studio",    swatch: "var(--ink-3)",  initials: "OP", hours: [3,  4,  5,  3,  4,  0, 0] },
    ],
  },
};

// Customers ─────────────────────────────────────────────────────────────────

export type CustomerStatus = "active" | "lead" | "churned";

export type CustomerRow = {
  id: string;
  name: string;
  initials: string;
  swatch: string;
  industry: string;
  status: CustomerStatus;
  openProjects: number;
  mrr: string;
  totalRevenue: string;
  health: { tone: PillTone; label: string };
  lastContact: string;
};

export const customerFixtures: CustomerRow[] = [
  { id: "halsten",   name: "Halsten Bicycles",  initials: "HB", swatch: "var(--accent)", industry: "Consumer goods", status: "active",  openProjects: 2, mrr: "€4,200", totalRevenue: "€86,400",  health: { tone: "ok",      label: "Healthy"    }, lastContact: "2d ago"   },
  { id: "nordkraft", name: "Nordkraft",         initials: "NK", swatch: "var(--ok)",     industry: "Energy",         status: "active",  openProjects: 3, mrr: "€6,000", totalRevenue: "€142,800", health: { tone: "warn",    label: "At risk"    }, lastContact: "5d ago"   },
  { id: "maeve",     name: "Maeve & Co",        initials: "MC", swatch: "var(--warn)",   industry: "Hospitality",    status: "active",  openProjects: 1, mrr: "€2,400", totalRevenue: "€38,200",  health: { tone: "ok",      label: "Healthy"    }, lastContact: "1d ago"   },
  { id: "tetra",     name: "Tetra Labs",        initials: "TL", swatch: "var(--danger)", industry: "Biotech",        status: "active",  openProjects: 1, mrr: "€3,000", totalRevenue: "€61,500",  health: { tone: "danger",  label: "Overdue"    }, lastContact: "3w ago"   },
  { id: "lumen",     name: "Lumen Health",      initials: "LH", swatch: "var(--ink-3)",  industry: "Healthcare",     status: "lead",    openProjects: 0, mrr: "—",      totalRevenue: "€0",       health: { tone: "neutral", label: "New"        }, lastContact: "6d ago"   },
  { id: "borea",     name: "Borea Outdoor",     initials: "BO", swatch: "var(--accent)", industry: "Apparel",        status: "lead",    openProjects: 0, mrr: "—",      totalRevenue: "€0",       health: { tone: "accent",  label: "Qualifying" }, lastContact: "yesterday"},
  { id: "kalmar",    name: "Kalmar Logistics",  initials: "KL", swatch: "var(--ink-3)",  industry: "Logistics",      status: "churned", openProjects: 0, mrr: "€0",     totalRevenue: "€24,300",  health: { tone: "hold",    label: "Churned"    }, lastContact: "4mo ago"  },
];

// Team ──────────────────────────────────────────────────────────────────────

export type TeamMember = {
  id: string;
  name: string;
  initials: string;
  swatch: string;
  role: string;
  capacity: number;
  hoursThisWeek: string;
  activeProjects: string[];
};

export const teamFixtures: TeamMember[] = [
  { id: "kaan",   name: "Kaan Dönmez",      initials: "KD", swatch: "var(--accent)", role: "Founder · Strategy", capacity: 72, hoursThisWeek: "29.0", activeProjects: ["Halsten rebrand", "Nordkraft Q3"] },
  { id: "elin",   name: "Elin Sjögren",     initials: "EL", swatch: "var(--ok)",     role: "Senior Designer",    capacity: 92, hoursThisWeek: "36.5", activeProjects: ["Halsten rebrand", "Maeve & Co", "Tetra v2"] },
  { id: "jonas",  name: "Jonas Müller",     initials: "JM", swatch: "var(--warn)",   role: "Design Lead",        capacity: 88, hoursThisWeek: "35.0", activeProjects: ["Halsten rebrand", "Nordkraft Q3"] },
  { id: "sofia",  name: "Sofia Reyes",      initials: "SR", swatch: "var(--danger)", role: "Brand Designer",     capacity: 65, hoursThisWeek: "26.0", activeProjects: ["Tetra v2"] },
  { id: "marek",  name: "Marek Novak",      initials: "MN", swatch: "var(--accent)", role: "Engineer",           capacity: 80, hoursThisWeek: "32.0", activeProjects: ["Maeve & Co", "App store assets"] },
  { id: "isabel", name: "Isabel Roque",     initials: "IR", swatch: "var(--ink-3)",  role: "Producer",           capacity: 55, hoursThisWeek: "22.0", activeProjects: ["Nordkraft Q3"] },
  { id: "tomas",  name: "Tomas Lindqvist",  initials: "TL", swatch: "var(--ok)",     role: "Motion Designer",    capacity: 95, hoursThisWeek: "38.0", activeProjects: ["Nordkraft Q3", "Halsten rebrand"] },
  { id: "amelie", name: "Amélie Charron",   initials: "AC", swatch: "var(--warn)",   role: "Copywriter",         capacity: 48, hoursThisWeek: "19.0", activeProjects: ["Maeve & Co"] },
];
