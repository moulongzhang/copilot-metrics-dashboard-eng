"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { PullRequestMetrics } from "@/lib/types";

interface PullRequestsChartProps {
  data: PullRequestMetrics;
}

export default function PullRequestsChart({ data }: PullRequestsChartProps) {
  const chartData = [
    { label: "Created", total: data.total_created, copilot: data.total_created_by_copilot },
    { label: "Reviewed", total: data.total_reviewed, copilot: data.total_reviewed_by_copilot },
    { label: "Merged", total: data.total_merged, copilot: data.total_merged_created_by_copilot },
    { label: "Suggestions", total: data.total_suggestions, copilot: data.total_copilot_suggestions },
    { label: "Applied", total: data.total_applied_suggestions, copilot: data.total_copilot_applied_suggestions },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="total" name="Total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="copilot" name="By Copilot" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
