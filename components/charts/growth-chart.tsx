"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

type Point = {
  visit_date: string;
  label: string;
  weight_kg: number | null;
  height_cm: number | null;
};

export function GrowthChart({ data }: { data: Point[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-ink-300">
        Belum ada data pemeriksaan fisik untuk ditampilkan.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--ink-500)" }} />
        <YAxis
          yAxisId="left"
          tick={{ fontSize: 11, fill: "var(--ink-500)" }}
          label={{ value: "kg", position: "insideTopLeft", fontSize: 11, fill: "var(--ink-500)" }}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 11, fill: "var(--ink-500)" }}
          label={{ value: "cm", position: "insideTopRight", fontSize: 11, fill: "var(--ink-500)" }}
        />
        <Tooltip
          contentStyle={{
            borderRadius: 12,
            border: "1px solid var(--border)",
            fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="weight_kg"
          name="Berat (kg)"
          stroke="var(--brand-500)"
          strokeWidth={2.5}
          dot={{ r: 3 }}
          connectNulls
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="height_cm"
          name="Tinggi (cm)"
          stroke="var(--accent-500)"
          strokeWidth={2.5}
          dot={{ r: 3 }}
          connectNulls
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
