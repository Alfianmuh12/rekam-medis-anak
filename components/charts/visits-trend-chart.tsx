"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function VisitsTrendChart({ data }: { data: { label: string; total: number }[] }) {
  if (data.every((d) => d.total === 0)) {
    return <div className="flex h-48 items-center justify-center text-sm text-ink-300">Belum ada kunjungan.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--ink-500)" }} />
        <YAxis tick={{ fontSize: 11, fill: "var(--ink-500)" }} allowDecimals={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }} />
        <Bar dataKey="total" name="Kunjungan" fill="var(--brand-500)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
