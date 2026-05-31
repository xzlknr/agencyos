import * as React from "react";

type Variant = "primary" | "secondary" | "ghost" | "icon";
type Size = "sm" | "md";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  kbd?: string;
};

const base: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  fontWeight: 500,
  fontSize: 13,
  borderRadius: "var(--radius)",
  border: "1px solid transparent",
  whiteSpace: "nowrap",
  transition: "background-color 120ms ease, border-color 120ms ease, color 120ms ease",
  lineHeight: 1,
};

const variantStyle: Record<Variant, React.CSSProperties> = {
  primary: {
    background: "var(--accent)",
    borderColor: "var(--accent)",
    color: "#fff",
    boxShadow: "var(--shadow-accent)",
  },
  secondary: {
    background: "var(--surface)",
    borderColor: "var(--line-hi)",
    color: "var(--ink)",
    boxShadow: "var(--shadow)",
  },
  ghost: {
    background: "transparent",
    borderColor: "transparent",
    color: "var(--ink-2)",
  },
  icon: {
    background: "var(--surface)",
    borderColor: "var(--line)",
    color: "var(--ink-2)",
    width: 30,
    height: 30,
    padding: 0,
  },
};

const sizeStyle: Record<Size, React.CSSProperties> = {
  sm: { height: 28, padding: "0 10px" },
  md: { height: 30, padding: "0 12px" },
};

export const Button = React.forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "secondary", size = "md", leftIcon, rightIcon, kbd, children, style, ...rest },
  ref,
) {
  const merged: React.CSSProperties = {
    ...base,
    ...variantStyle[variant],
    ...(variant === "icon" ? {} : sizeStyle[size]),
    ...style,
  };

  return (
    <button ref={ref} {...rest} style={merged}>
      {leftIcon ? <span style={{ display: "inline-flex" }}>{leftIcon}</span> : null}
      {children}
      {rightIcon ? <span style={{ display: "inline-flex" }}>{rightIcon}</span> : null}
      {kbd ? (
        <span
          style={{
            marginLeft: 4,
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            border: "1px solid var(--line)",
            borderRadius: 3,
            padding: "1px 5px",
            background: "var(--surface)",
            color: "var(--ink-3)",
          }}
        >
          {kbd}
        </span>
      ) : null}
    </button>
  );
});
