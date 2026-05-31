"use client";

import * as React from "react";

export type Column<R> = {
  key: string;
  header: React.ReactNode;
  align?: "left" | "right" | "center";
  type?: "text" | "number";
  width?: number | string;
  render: (row: R, index: number) => React.ReactNode;
  sortable?: boolean;
  sortAccessor?: (row: R) => number | string;
};

type Props<R> = {
  columns: Column<R>[];
  rows: R[];
  onRowClick?: (row: R, index: number) => void;
  rowKey?: (row: R, index: number) => string;
  empty?: React.ReactNode;
};

export function DataTable<R>({ columns, rows, onRowClick, rowKey, empty }: Props<R>) {
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" } | null>(null);

  const sorted = React.useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortAccessor) return rows;
    const out = [...rows].sort((a, b) => {
      const av = col.sortAccessor!(a);
      const bv = col.sortAccessor!(b);
      if (av < bv) return sort.dir === "asc" ? -1 : 1;
      if (av > bv) return sort.dir === "asc" ? 1 : -1;
      return 0;
    });
    return out;
  }, [rows, sort, columns]);

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius-card)",
        boxShadow: "var(--shadow)",
        overflow: "hidden",
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {columns.map((col) => {
              const isSorted = sort?.key === col.key;
              return (
                <th
                  key={col.key}
                  onClick={
                    col.sortable
                      ? () =>
                          setSort((s) =>
                            s?.key === col.key
                              ? { key: col.key, dir: s.dir === "asc" ? "desc" : "asc" }
                              : { key: col.key, dir: "asc" },
                          )
                      : undefined
                  }
                  style={{
                    textAlign: col.align ?? "left",
                    padding: "10px 14px",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--ink-3)",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    background: "var(--bg-2)",
                    borderBottom: "1px solid var(--line)",
                    cursor: col.sortable ? "pointer" : "default",
                    width: col.width,
                    userSelect: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  {col.header}
                  {isSorted ? (sort!.dir === "asc" ? " ↑" : " ↓") : null}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{
                  padding: "24px 14px",
                  textAlign: "center",
                  color: "var(--ink-3)",
                  fontSize: 13,
                }}
              >
                {empty ?? "No rows"}
              </td>
            </tr>
          ) : (
            sorted.map((row, i) => (
              <Row
                key={rowKey ? rowKey(row, i) : i}
                row={row}
                index={i}
                columns={columns}
                onRowClick={onRowClick}
                isLast={i === sorted.length - 1}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function Row<R>({
  row,
  index,
  columns,
  onRowClick,
  isLast,
}: {
  row: R;
  index: number;
  columns: Column<R>[];
  onRowClick?: (row: R, index: number) => void;
  isLast: boolean;
}) {
  const [hover, setHover] = React.useState(false);
  return (
    <tr
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onRowClick ? () => onRowClick(row, index) : undefined}
      style={{
        cursor: onRowClick ? "pointer" : "default",
        background: hover ? "var(--bg-2)" : "transparent",
      }}
    >
      {columns.map((col) => {
        const isNumber = col.type === "number" || col.align === "right";
        return (
          <td
            key={col.key}
            style={{
              padding: "10px 14px",
              fontSize: 13,
              borderBottom: isLast ? "none" : "1px solid var(--line)",
              textAlign: col.align ?? (isNumber ? "right" : "left"),
              fontFamily: isNumber ? "var(--font-mono)" : undefined,
              fontWeight: isNumber ? 500 : undefined,
              color: "var(--ink)",
              verticalAlign: "middle",
            }}
          >
            {col.render(row, index)}
          </td>
        );
      })}
    </tr>
  );
}
