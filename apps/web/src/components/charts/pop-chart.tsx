"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface PopPoint {
  label: string;
  players: number;
}

export function PopChart({ data, height = 240 }: { data: PopPoint[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="popFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7CFF6B" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#7CFF6B" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(24 12% 20%)" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "hsl(30 8% 62%)", fontSize: 11 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fill: "hsl(30 8% 62%)", fontSize: 11 }} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            background: "hsl(20 14% 11%)",
            border: "1px solid hsl(24 12% 20%)",
            borderRadius: 12,
            color: "hsl(30 20% 92%)",
            fontSize: 12,
          }}
          labelStyle={{ color: "hsl(30 8% 62%)" }}
        />
        <Area
          type="monotone"
          dataKey="players"
          stroke="#7CFF6B"
          strokeWidth={2}
          fill="url(#popFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
