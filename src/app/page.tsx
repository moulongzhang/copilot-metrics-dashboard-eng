"use client";

import { useState } from "react";
import Header from "@/components/layout/Header";
import KpiCard from "@/components/dashboard/KpiCard";
import Card from "@/components/ui/Card";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import ErrorMessage from "@/components/ui/ErrorMessage";
import ActiveUsersChart from "@/components/charts/ActiveUsersChart";
import CodeCompletionsChart from "@/components/charts/CodeCompletionsChart";
import FeatureBreakdownChart from "@/components/charts/FeatureBreakdownChart";
import IdeDistributionChart from "@/components/charts/IdeDistributionChart";
import LanguageBreakdownChart from "@/components/charts/LanguageBreakdownChart";
import PullRequestsChart from "@/components/charts/PullRequestsChart";
import { useOrgMetrics } from "@/hooks/useMetrics";

export default function DashboardPage() {
  const [mode, setMode] = useState<"28d" | "custom">("28d");
  const [day, setDay] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split("T")[0];
  });

  const queryDay = mode === "custom" ? day : undefined;
  const { data, error, isLoading, mutate } = useOrgMetrics(queryDay);

  return (
    <div>
      <Header
        title="Organization Overview"
        subtitle="Copilot usage metrics for octodemo"
        actions={
          <div className="flex items-center gap-2">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as "28d" | "custom")}
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm"
            >
              <option value="28d">Last 28 days</option>
              <option value="custom">Specific day</option>
            </select>
            {mode === "custom" && (
              <input
                type="date"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1.5 text-sm"
              />
            )}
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
        {isLoading && <LoadingSpinner text="Fetching metrics from GitHub..." />}
        {error && <ErrorMessage message={error.message} onRetry={() => mutate()} />}
        {data && !data.error && (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <KpiCard title="Daily Active Users" value={data.kpis.totalActiveUsers} icon="👤" />
              <KpiCard title="Weekly Active" value={data.kpis.weeklyActiveUsers} icon="📅" />
              <KpiCard title="Monthly Active" value={data.kpis.monthlyActiveUsers} icon="📊" />
              <KpiCard title="LoC Added" value={data.kpis.locAdded} icon="✅" />
              <KpiCard title="LoC Suggested" value={data.kpis.locSuggested} icon="💡" />
              <KpiCard title="Acceptance Rate" value={`${data.kpis.acceptanceRate}%`} icon="🎯" />
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard title="Code Generations" value={data.kpis.codeGenerations} icon="⚡" />
              <KpiCard title="Code Acceptances" value={data.kpis.codeAcceptances} icon="✓" />
              <KpiCard title="Interactions" value={data.kpis.interactions} icon="💬" />
              <KpiCard
                title="Agent Users"
                value={data.kpis.monthlyActiveAgentUsers}
                subtitle={`Chat users: ${data.kpis.monthlyActiveChatUsers}`}
                icon="🤖"
              />
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card title="Active Users Over Time">
                <ActiveUsersChart data={data.trends} />
              </Card>
              <Card title="Lines of Code: Suggested vs Accepted">
                <CodeCompletionsChart data={data.trends} />
              </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card title="Feature Breakdown">
                <FeatureBreakdownChart data={data.features} />
              </Card>
              <Card title="IDE Distribution">
                <IdeDistributionChart data={data.ides} />
              </Card>
              <Card title="Top Languages">
                <LanguageBreakdownChart data={data.languages} />
              </Card>
            </div>

            {/* Pull Requests */}
            {data.pullRequests && data.pullRequests.total_created > 0 && (
              <Card title="Pull Request Activity">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {data.pullRequests.median_minutes_to_merge > 0
                        ? `${Math.round(data.pullRequests.median_minutes_to_merge)} min`
                        : "—"}
                    </div>
                    <div className="text-xs text-gray-500">Median Time to Merge</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {data.pullRequests.total_created_by_copilot}
                    </div>
                    <div className="text-xs text-gray-500">PRs Created by Copilot</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {data.pullRequests.total_reviewed_by_copilot}
                    </div>
                    <div className="text-xs text-gray-500">PRs Reviewed by Copilot</div>
                  </div>
                </div>
                <PullRequestsChart data={data.pullRequests} />
              </Card>
            )}

            {/* Report Range */}
            {data.reportRange && (
              <p className="text-xs text-gray-400 text-center">
                Data range: {data.reportRange.start} → {data.reportRange.end}
              </p>
            )}
          </>
        )}
        {data?.error && <ErrorMessage message={data.error} onRetry={() => mutate()} />}
      </div>
    </div>
  );
}
