"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Badge from "@/components/ui/Badge";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useUserMetrics } from "@/hooks/useMetrics";
import type { UserSummary } from "@/lib/types";

type SortField = "userLogin" | "daysActive" | "totalLocAdded" | "acceptanceRate" | "totalInteractions";
type SortDir = "asc" | "desc";

export default function UsersPage() {
  const [mode, setMode] = useState<"28d" | "custom">("28d");
  const [day, setDay] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split("T")[0];
  });
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("totalLocAdded");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const queryDay = mode === "custom" ? day : undefined;
  const { data, error, isLoading, mutate } = useUserMetrics(queryDay);

  const users: UserSummary[] = data?.users ?? [];

  const filteredAndSorted = useMemo(() => {
    let result = users.filter(
      (u) => u.userLogin.toLowerCase().includes(search.toLowerCase())
    );
    result.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
    return result;
  }, [users, search, sortField, sortDir]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  function sortIndicator(field: SortField) {
    if (sortField !== field) return "";
    return sortDir === "asc" ? " ↑" : " ↓";
  }

  function exportCsv() {
    const headers = [
      "Username", "Days Active", "LoC Added", "LoC Suggested",
      "Acceptance Rate", "Interactions", "Agent", "Chat", "CLI", "Top IDE"
    ];
    const rows = filteredAndSorted.map((u) => [
      u.userLogin, u.daysActive, u.totalLocAdded, u.totalLocSuggested,
      u.acceptanceRate, u.totalInteractions,
      u.usedAgent ? "Yes" : "No", u.usedChat ? "Yes" : "No",
      u.usedCli ? "Yes" : "No", u.topIde,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `copilot-users-${mode === "custom" ? day : "28d"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <Header
        title="User Metrics"
        subtitle={`${users.length} users across octodemo`}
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
              onClick={exportCsv}
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              📥 CSV
            </button>
            <button
              onClick={() => mutate()}
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              ↻
            </button>
          </div>
        }
      />

      <div className="p-6">
        {isLoading && <LoadingSpinner text="Fetching user metrics..." />}
        {error && <ErrorMessage message={error.message} onRetry={() => mutate()} />}
        {data?.error && <ErrorMessage message={data.error} onRetry={() => mutate()} />}

        {!isLoading && !error && !data?.error && (
          <>
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search by username..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full max-w-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th
                        className="px-4 py-3 text-left font-medium text-gray-600 cursor-pointer hover:text-gray-900"
                        onClick={() => toggleSort("userLogin")}
                      >
                        Username{sortIndicator("userLogin")}
                      </th>
                      <th
                        className="px-4 py-3 text-right font-medium text-gray-600 cursor-pointer hover:text-gray-900"
                        onClick={() => toggleSort("daysActive")}
                      >
                        Days Active{sortIndicator("daysActive")}
                      </th>
                      <th
                        className="px-4 py-3 text-right font-medium text-gray-600 cursor-pointer hover:text-gray-900"
                        onClick={() => toggleSort("totalLocAdded")}
                      >
                        LoC Added{sortIndicator("totalLocAdded")}
                      </th>
                      <th className="px-4 py-3 text-right font-medium text-gray-600">LoC Suggested</th>
                      <th
                        className="px-4 py-3 text-right font-medium text-gray-600 cursor-pointer hover:text-gray-900"
                        onClick={() => toggleSort("acceptanceRate")}
                      >
                        Accept %{sortIndicator("acceptanceRate")}
                      </th>
                      <th
                        className="px-4 py-3 text-right font-medium text-gray-600 cursor-pointer hover:text-gray-900"
                        onClick={() => toggleSort("totalInteractions")}
                      >
                        Interactions{sortIndicator("totalInteractions")}
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600">Features</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600">Top IDE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredAndSorted.map((u) => (
                      <tr key={u.userLogin} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <Link
                            href={`/users/${u.userLogin}`}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            {u.userLogin}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-right text-gray-700">{u.daysActive}</td>
                        <td className="px-4 py-3 text-right font-medium text-gray-900">
                          {u.totalLocAdded.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-500">
                          {u.totalLocSuggested.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-700">{u.acceptanceRate}%</td>
                        <td className="px-4 py-3 text-right text-gray-700">
                          {u.totalInteractions.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex gap-1 justify-center">
                            {u.usedAgent && <Badge variant="info">Agent</Badge>}
                            {u.usedChat && <Badge variant="success">Chat</Badge>}
                            {u.usedCli && <Badge variant="warning">CLI</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{u.topIde}</td>
                      </tr>
                    ))}
                    {filteredAndSorted.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                          {search ? "No users match your search" : "No user data available"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-4">
              Showing {filteredAndSorted.length} of {users.length} users
            </p>
          </>
        )}
      </div>
    </div>
  );
}
