"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { FeatureBreakdown } from "@/lib/types";

const featureLabels: Record<string, string> = {
  code_completion: "Code Completion",
  chat_panel: "Chat Panel",
  inline_chat: "Inline Chat",
  agent_edit: "Agent/Edit",
};

interface FeatureBreakdownChartProps {
  data: FeatureBreakdown[];
}

export default function FeatureBreakdownChart({ data }: FeatureBreakdownChartProps) {
  if (data.length === 0) return <p className="text-sm text-gray-400">No data available</p>;

  const formatted = data.map((d) => ({
    ...d,
    feature: featureLabels[d.feature] || d.feature,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={formatted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="feature" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="locAdded" name="LoC Added" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="locSuggested" name="LoC Suggested" fill="#93c5fd" radius={[4, 4, 0, 0]} />
        <Bar dataKey="interactions" name="Interactions" fill="#f59e0b" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
