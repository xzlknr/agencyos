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
