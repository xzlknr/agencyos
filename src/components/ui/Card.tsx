import * as React from "react";

type Props = React.HTMLAttributes<HTMLDivElement> & {
  title?: string;
  actions?: React.ReactNode;
  padding?: number | string;
};

export function Card({ title, actions, padding, children, style, ...rest }: Props) {
  return (
    <div
      {...rest}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius-card)",
        boxShadow: "var(--shadow)",
        padding: padding ?? "14px 16px",
        ...style,
      }}
    >
      {title || actions ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
            gap: 12,
          }}
        >
          {title ? <h3 style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</h3> : <span />}
          {actions}
        </div>
      ) : null}
      {children}
    </div>
  );
}
