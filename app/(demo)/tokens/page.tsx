/**
 * /tokens — Stripe-crisp design token board.
 * Renders every CSS variable from app/globals.css with side-by-side light/dark previews.
 */

const colorTokens = [
  ["--bg", "Page base"],
  ["--bg-2", "Subtle surface (table head, tracks)"],
  ["--surface", "Card / panel"],
  ["--line", "Default border"],
  ["--line-hi", "Strong border (buttons)"],
  ["--ink", "Primary text"],
  ["--ink-2", "Secondary text"],
  ["--ink-3", "Tertiary / placeholder"],
  ["--accent", "Brand action"],
  ["--accent-bg", "Soft accent surface"],
  ["--ok", "Success text"],
  ["--ok-bg", "Success surface"],
  ["--warn", "Warning text"],
  ["--warn-bg", "Warning surface"],
  ["--danger", "Danger text"],
  ["--danger-bg", "Danger surface"],
  ["--hold-bg", "On-hold surface"],
];

const fontSizes = [
  ["--fs-11", "11px"],
  ["--fs-12", "12px"],
  ["--fs-13", "13.5px (body)"],
  ["--fs-14", "14px"],
  ["--fs-20", "20px (h1)"],
  ["--fs-24", "24px (stat val)"],
];

const spacings = [
  ["--s-1", "4"],
  ["--s-2", "6"],
  ["--s-3", "8"],
  ["--s-4", "10"],
  ["--s-5", "12"],
  ["--s-6", "14"],
  ["--s-7", "16"],
  ["--s-8", "20"],
  ["--s-9", "24"],
  ["--s-10", "28"],
  ["--s-11", "32"],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ padding: "20px 28px", borderBottom: "1px solid var(--line)" }}>
      <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>{title}</h2>
      {children}
    </section>
  );
}

function ColorSwatch({ name, desc }: { name: string; desc: string }) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: 8,
        boxShadow: "var(--shadow)",
        overflow: "hidden",
      }}
    >
      <div style={{ height: 56, background: `var(${name})` }} />
      <div style={{ padding: "8px 10px" }}>
        <div className="mono" style={{ fontSize: 11, color: "var(--ink)" }}>{name}</div>
        <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}>{desc}</div>
      </div>
    </div>
  );
}

function Pane({ theme }: { theme: "light" | "dark" }) {
  return (
    <div
      data-theme={theme === "dark" ? "dark" : undefined}
      style={{
        background: "var(--bg-2)",
        color: "var(--ink)",
        minHeight: "100vh",
        flex: 1,
        minWidth: 0,
      }}
    >
      <header style={{ padding: "28px 28px 0" }}>
        <div style={{ fontSize: 11, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600 }}>
          {theme}
        </div>
        <h1 style={{ marginTop: 4 }}>Design tokens</h1>
        <p style={{ color: "var(--ink-3)", fontSize: 13, marginTop: 4, marginBottom: 20 }}>
          Stripe-crisp foundation · source: app/globals.css
        </p>
      </header>
      <Section title="Color">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
          {colorTokens.map(([n, d]) => <ColorSwatch key={n} name={n} desc={d} />)}
        </div>
      </Section>
      <Section title="Type scale">
        {fontSizes.map(([name, label]) => (
          <div key={name} style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 8 }}>
            <span className="mono" style={{ width: 80, color: "var(--ink-3)", fontSize: 11 }}>{name}</span>
            <span style={{ fontSize: `var(${name})`, color: "var(--ink)" }}>
              The quick brown fox — {label}
            </span>
          </div>
        ))}
      </Section>
      <Section title="Spacing (4px base)">
        {spacings.map(([name, val]) => (
          <div key={name} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <span className="mono" style={{ width: 80, color: "var(--ink-3)", fontSize: 11 }}>{name}</span>
            <span className="num" style={{ width: 32, color: "var(--ink-3)", fontSize: 11 }}>{val}px</span>
            <span style={{ display: "block", height: 12, width: `var(${name})`, background: "var(--accent)", borderRadius: 2 }} />
          </div>
        ))}
      </Section>
      <Section title="Radius & shadow">
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {[["--radius", "6 base"], ["--radius-card", "8 card"]].map(([n, l]) => (
            <div key={n} style={{
              width: 120, height: 80, background: "var(--surface)",
              border: "1px solid var(--line)", borderRadius: `var(${n})`,
              boxShadow: "var(--shadow)", display: "grid", placeItems: "center",
              fontSize: 11, color: "var(--ink-2)",
            }}>
              <div style={{ textAlign: "center" }}>
                <div className="mono">{n}</div>
                <div style={{ color: "var(--ink-3)" }}>{l}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Fonts">
        <div style={{ display: "grid", gap: 8 }}>
          <div>Inter — body 400/500/600/700</div>
          <div className="mono">JetBrains Mono — 500/600 — €48,210 INV-0241</div>
        </div>
      </Section>
    </div>
  );
}

export default function TokensPage() {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Pane theme="light" />
      <Pane theme="dark" />
    </div>
  );
}
