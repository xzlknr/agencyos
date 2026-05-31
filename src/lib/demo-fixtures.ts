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
