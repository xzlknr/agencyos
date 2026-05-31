"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = {
  href: string;
  label: string;
  icon: string;
  badge?: number;
};

type Section = {
  label?: string;
  items: Item[];
};

const sections: Section[] = [
  {
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "◇" },
      { href: "/projects", label: "Projects", icon: "▤", badge: 12 },
      { href: "/tickets", label: "Tickets", icon: "◰", badge: 38 },
      { href: "/time", label: "Time", icon: "◷" },
      { href: "/reports", label: "Reports", icon: "▦" },
    ],
  },
  {
    label: "CRM",
    items: [
      { href: "/customers", label: "Customers", icon: "◐", badge: 47 },
      { href: "/team", label: "Team", icon: "◉", badge: 8 },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/settings/workspace", label: "Workspace", icon: "⚙" },
      { href: "/settings/integrations", label: "Integrations", icon: "⎋" },
    ],
  },
];

export function SidebarNav() {
  const pathname = usePathname() ?? "";

  return (
    <aside
      style={{
        background: "var(--surface)",
        borderRight: "1px solid var(--line)",
        padding: "16px 10px",
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
      }}
    >
      {/* Brand */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "6px 8px 16px",
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            background: "var(--accent)",
            display: "grid",
            placeItems: "center",
            color: "#fff",
            fontWeight: 700,
            fontSize: 12,
          }}
        >
          A
        </div>
        <div style={{ fontWeight: 700, fontSize: 14.5, color: "var(--ink)" }}>AgencyOS</div>
      </div>

      {/* Account switcher */}
      <div
        style={{
          background: "var(--bg-2)",
          border: "1px solid var(--line)",
          borderRadius: 6,
          padding: "8px 10px",
          margin: "4px 4px 12px",
          fontSize: 12,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 5,
            background: "var(--accent)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontWeight: 600,
            fontSize: 11,
          }}
        >
          KD
        </div>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
          <b style={{ fontWeight: 600, color: "var(--ink)" }}>Dönmez Studio</b>
          <span style={{ color: "var(--ink-3)", fontSize: 11 }}>Pro · 8 seats</span>
        </div>
        <span style={{ marginLeft: "auto", color: "var(--ink-3)" }}>⌄</span>
      </div>

      {sections.map((section, idx) => (
        <div key={idx}>
          {section.label ? (
            <div
              style={{
                color: "var(--ink-3)",
                fontSize: 11,
                padding: "12px 10px 4px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {section.label}
            </div>
          ) : null}
          {section.items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "6px 10px",
                  color: active ? "var(--accent)" : "var(--ink-2)",
                  background: active ? "var(--accent-bg)" : "transparent",
                  borderRadius: 5,
                  fontSize: 13.5,
                  fontWeight: 500,
                  margin: "1px 0",
                }}
              >
                <span style={{ width: 16, opacity: 0.85, fontSize: 14 }}>{item.icon}</span>
                {item.label}
                {typeof item.badge === "number" ? (
                  <span
                    className="num"
                    style={{
                      marginLeft: "auto",
                      fontSize: 11,
                      color: active ? "var(--accent)" : "var(--ink-3)",
                      background: active ? "var(--surface)" : "var(--bg-2)",
                      padding: "1px 6px",
                      borderRadius: 9,
                      fontWeight: 600,
                    }}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
