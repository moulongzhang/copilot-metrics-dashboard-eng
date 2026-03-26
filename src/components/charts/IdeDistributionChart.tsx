"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { IdeBreakdown } from "@/lib/types";

const COLORS = ["#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#10b981", "#ec4899", "#6366f1"];

interface IdeDistributionChartProps {
  data: IdeBreakdown[];
}

export default function IdeDistributionChart({ data }: IdeDistributionChartProps) {
  if (data.length === 0) return <p className="text-sm text-gray-400">No data available</p>;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="locAdded"
          nameKey="ide"
          cx="50%"
          cy="50%"
          outerRadius={100}
          innerRadius={50}
          label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
          labelLine={false}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => Number(value).toLocaleString()} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
