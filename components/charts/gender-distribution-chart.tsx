"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export function GenderDistributionChart({
  laki,
  perempuan,
}: {
  laki: number;
  perempuan: number;
}) {
  const data = [
    { name: "Laki-laki", value: laki, color: "var(--brand-500)" },
    { name: "Perempuan", value: perempuan, color: "var(--accent-500)" },
  ];

  if (laki + perempuan === 0) {
    return <div className="flex h-48 items-center justify-center text-sm text-ink-300">Belum ada data.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
