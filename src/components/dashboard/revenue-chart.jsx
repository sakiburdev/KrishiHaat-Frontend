"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBDT } from "@/lib/format";

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const tick = { fill: "var(--muted-foreground)", fontSize: 12 };
const short = (value) =>
  value >= 100000
    ? `${(value / 100000).toFixed(1)}L`
    : value >= 1000
      ? `${Math.round(value / 1000)}k`
      : value;

export function RevenueChart({ data }) {
  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Revenue by crop category"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="category"
            tickLine={false}
            axisLine={false}
            tick={tick}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tick={tick}
            tickFormatter={short}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              color: "var(--card-foreground)",
            }}
            formatter={(value) => [formatBDT(value), "Revenue"]}
          />
          <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
            {data.map((row, index) => (
              <Cell key={row.category} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
