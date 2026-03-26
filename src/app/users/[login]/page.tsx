"use client";

import { use } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import KpiCard from "@/components/dashboard/KpiCard";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import ErrorMessage from "@/components/ui/ErrorMessage";
import CodeCompletionsChart from "@/components/charts/CodeCompletionsChart";
import { useUserDetail } from "@/hooks/useMetrics";

export default function UserDetailPage({ params }: { params: Promise<{ login: string }> }) {
  const { login } = use(params);
  const { data, error, isLoading, mutate } = useUserDetail(login);

  return (
    <div>
      <Header
        title={login}
        subtitle="Individual Copilot usage metrics"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/users"
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              ← Back to Users
            </Link>
            <button
              onClick={() => mutate()}
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              ↻ Refresh
            </button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {isLoading && <LoadingSpinner text={`Loading metrics for ${login}...`} />}
        {error && <ErrorMessage message={error.message} onRetry={() => mutate()} />}

        {data && data.summary && (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <KpiCard title="Days Active" value={data.summary.daysActive} icon="📅" />
              <KpiCard title="LoC Added" value={data.summary.totalLocAdded} icon="✅" />
              <KpiCard title="LoC Suggested" value={data.summary.totalLocSuggested} icon="💡" />
              <KpiCard title="Acceptance Rate" value={`${data.summary.acceptanceRate}%`} icon="🎯" />
              <KpiCard title="Interactions" value={data.summary.totalInteractions} icon="💬" />
              <KpiCard title="Top IDE" value={data.summary.topIde} icon="🖥️" />
            </div>

            {/* Feature badges */}
            <div className="flex gap-2 items-center">
              <span className="text-sm text-gray-500">Features used:</span>
              {data.summary.usedAgent && <Badge variant="info">Agent</Badge>}
              {data.summary.usedChat && <Badge variant="success">Chat</Badge>}
              {data.summary.usedCli && <Badge variant="warning">CLI</Badge>}
              {!data.summary.usedAgent && !data.summary.usedChat && !data.summary.usedCli && (
                <span className="text-sm text-gray-400">Code completions only</span>
              )}
            </div>

            {/* Activity timeline */}
            <Card title="Activity Over Time">
              {data.trends && data.trends.length > 0 ? (
                <CodeCompletionsChart data={data.trends} />
              ) : (
                <p className="text-sm text-gray-400">No trend data available</p>
              )}
            </Card>

            {/* Raw records */}
            {data.records && data.records.length > 0 && (
              <Card title="Daily Records">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium text-gray-600">Date</th>
                        <th className="px-3 py-2 text-right font-medium text-gray-600">LoC Added</th>
                        <th className="px-3 py-2 text-right font-medium text-gray-600">LoC Suggested</th>
                        <th className="px-3 py-2 text-right font-medium text-gray-600">Interactions</th>
                        <th className="px-3 py-2 text-right font-medium text-gray-600">Generations</th>
                        <th className="px-3 py-2 text-right font-medium text-gray-600">Acceptances</th>
                        <th className="px-3 py-2 text-center font-medium text-gray-600">Agent</th>
                        <th className="px-3 py-2 text-center font-medium text-gray-600">Chat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {data.records
                        .sort((a: { day: string }, b: { day: string }) => b.day.localeCompare(a.day))
                        .map((r: {
                          day: string;
                          loc_added_sum: number;
                          loc_suggested_to_add_sum: number;
                          user_initiated_interaction_count: number;
                          code_generation_activity_count: number;
                          code_acceptance_activity_count: number;
                          used_agent: boolean;
                          used_chat: boolean;
                        }) => (
                          <tr key={r.day} className="hover:bg-gray-50">
                            <td className="px-3 py-2 text-gray-700">{r.day}</td>
                            <td className="px-3 py-2 text-right font-medium">{r.loc_added_sum.toLocaleString()}</td>
                            <td className="px-3 py-2 text-right text-gray-500">{r.loc_suggested_to_add_sum.toLocaleString()}</td>
                            <td className="px-3 py-2 text-right">{r.user_initiated_interaction_count}</td>
                            <td className="px-3 py-2 text-right">{r.code_generation_activity_count}</td>
                            <td className="px-3 py-2 text-right">{r.code_acceptance_activity_count}</td>
                            <td className="px-3 py-2 text-center">{r.used_agent ? "✓" : "—"}</td>
                            <td className="px-3 py-2 text-center">{r.used_chat ? "✓" : "—"}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        )}

        {data && !data.summary && !isLoading && (
          <div className="text-center py-12">
            <p className="text-gray-500">No metrics found for user <strong>{login}</strong></p>
            <Link href="/users" className="text-blue-600 hover:text-blue-800 text-sm mt-2 inline-block">
              ← Back to Users
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
