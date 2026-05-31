import { SidebarNav } from "@/src/components/layout/sidebar-nav";
import { TopBar } from "@/src/components/layout/top-bar";

type Props = {
  children: React.ReactNode;
  primaryCta?: React.ReactNode;
};

export function AppShell({ children, primaryCta }: Props) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "232px 1fr",
        minHeight: "100vh",
        background: "var(--bg-2)",
      }}
    >
      <SidebarNav />
      <div style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
        <TopBar primaryCta={primaryCta} />
        <main style={{ flex: 1, minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
}
