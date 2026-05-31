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
