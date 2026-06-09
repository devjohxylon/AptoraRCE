"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface RetentionPoint {
  date: string;
  new: number;
  returning: number;
}

const tooltipStyle = {
  background: "hsl(20 14% 11%)",
  border: "1px solid hsl(24 12% 20%)",
  borderRadius: 12,
  color: "hsl(30 20% 92%)",
  fontSize: 12,
};

export function RetentionChart({ data, height = 260 }: { data: RetentionPoint[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(24 12% 20%)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: "hsl(30 8% 62%)", fontSize: 11 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fill: "hsl(30 8% 62%)", fontSize: 11 }} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(24 12% 16% / 0.5)" }} />
        <Legend wrapperStyle={{ fontSize: 12, color: "hsl(30 8% 62%)" }} />
        <Bar dataKey="returning" stackId="a" fill="#4ade80" radius={[0, 0, 0, 0]} name="Returning" />
        <Bar dataKey="new" stackId="a" fill="#bd6435" radius={[4, 4, 0, 0]} name="New" />
      </BarChart>
    </ResponsiveContainer>
  );
}
