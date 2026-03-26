"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { DailyTrend } from "@/lib/types";

interface CodeCompletionsChartProps {
  data: DailyTrend[];
}

export default function CodeCompletionsChart({ data }: CodeCompletionsChartProps) {
  if (data.length === 0) return <p className="text-sm text-gray-400">No data available</p>;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11 }}
          tickFormatter={(v) => new Date(v).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          labelFormatter={(v) => new Date(v as string).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        />
        <Legend />
        <Area type="monotone" dataKey="locSuggested" name="LoC Suggested" stroke="#94a3b8" fill="#e2e8f0" strokeWidth={2} />
        <Area type="monotone" dataKey="locAdded" name="LoC Accepted" stroke="#22c55e" fill="#bbf7d0" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
