"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS: Record<string, string> = {
  ok: "var(--ok-500)",
  warn: "var(--warn-500)",
  danger: "var(--danger-500)",
  info: "var(--accent-500)",
};

export function NutritionStatusChart({
  data,
}: {
  data: { label: string; total: number; level: "ok" | "warn" | "danger" | "info" }[];
}) {
  if (data.every((d) => d.total === 0)) {
    return <div className="flex h-48 items-center justify-center text-sm text-ink-300">Belum ada data pengukuran.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "var(--ink-500)" }} />
        <YAxis
          type="category"
          dataKey="label"
          width={140}
          tick={{ fontSize: 11, fill: "var(--ink-700)" }}
        />
        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }} />
        <Bar dataKey="total" radius={[0, 6, 6, 0]}>
          {data.map((d) => (
            <Cell key={d.label} fill={COLORS[d.level]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
