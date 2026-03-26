"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { LanguageBreakdown } from "@/lib/types";

interface LanguageBreakdownChartProps {
  data: LanguageBreakdown[];
  limit?: number;
}

export default function LanguageBreakdownChart({ data, limit = 10 }: LanguageBreakdownChartProps) {
  if (data.length === 0) return <p className="text-sm text-gray-400">No data available</p>;

  const topLanguages = data.slice(0, limit);

  return (
    <ResponsiveContainer width="100%" height={Math.max(200, topLanguages.length * 35)}>
      <BarChart data={topLanguages} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis dataKey="language" type="category" tick={{ fontSize: 11 }} width={55} />
        <Tooltip formatter={(value) => Number(value).toLocaleString()} />
        <Bar dataKey="locAdded" name="LoC Added" fill="#3b82f6" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
