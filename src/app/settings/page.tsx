"use client";

import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Card from "@/components/ui/Card";

export default function SettingsPage() {
  const [cacheStats, setCacheStats] = useState<{ entries: number; keys: string[] } | null>(null);
  const [clearing, setClearing] = useState(false);

  async function fetchCacheStats() {
    try {
      const res = await fetch("/api/cache");
      setCacheStats(await res.json());
    } catch {
      // ignore
    }
  }

  async function clearCache() {
    setClearing(true);
    try {
      await fetch("/api/cache", { method: "DELETE" });
      await fetchCacheStats();
    } finally {
      setClearing(false);
    }
  }

  useEffect(() => {
    fetchCacheStats();
  }, []);

  return (
    <div>
      <Header title="Settings" subtitle="Dashboard configuration and cache management" />

      <div className="p-6 space-y-6 max-w-2xl">
        <Card title="Configuration">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Organization</span>
              <span className="font-mono text-gray-900">{process.env.NEXT_PUBLIC_ORG_NAME || "octodemo"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Enterprise Slug</span>
              <span className="font-mono text-gray-900">{process.env.NEXT_PUBLIC_ENTERPRISE_SLUG || "octodemo"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">API Version</span>
              <span className="font-mono text-gray-900">2026-03-10</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Token</span>
              <span className="font-mono text-gray-500">••••••••••• (configured via env)</span>
            </div>
          </div>
        </Card>

        <Card title="Cache Management">
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Cached entries</span>
              <span className="font-medium text-gray-900">{cacheStats?.entries ?? "—"}</span>
            </div>
            {cacheStats && cacheStats.keys.length > 0 && (
              <div className="text-xs text-gray-400 space-y-1">
                {cacheStats.keys.map((k) => (
                  <div key={k} className="font-mono">{k}</div>
                ))}
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <button
                onClick={fetchCacheStats}
                className="border border-gray-300 rounded-md px-3 py-1.5 text-sm hover:bg-gray-50"
              >
                ↻ Refresh
              </button>
              <button
                onClick={clearCache}
                disabled={clearing}
                className="bg-red-50 border border-red-200 text-red-700 rounded-md px-3 py-1.5 text-sm hover:bg-red-100 disabled:opacity-50"
              >
                {clearing ? "Clearing..." : "Clear Cache"}
              </button>
            </div>
          </div>
        </Card>

        <Card title="API Endpoints">
          <div className="space-y-2 text-xs font-mono text-gray-500">
            <div>GET /api/metrics/org — Organization aggregate metrics</div>
            <div>GET /api/metrics/org?day=YYYY-MM-DD — Single day org metrics</div>
            <div>GET /api/metrics/enterprise — Enterprise aggregate metrics</div>
            <div>GET /api/metrics/users — User-level metrics summary</div>
            <div>GET /api/metrics/users?login=USERNAME — Individual user metrics</div>
            <div>GET /api/cache — Cache stats</div>
            <div>DELETE /api/cache — Clear cache</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
