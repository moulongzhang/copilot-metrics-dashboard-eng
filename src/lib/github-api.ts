import { config, getHeaders } from "./config";
import { downloadAndParseNdjson } from "./ndjson-parser";
import { cache } from "./cache";
import type {
  ReportDownloadResponse,
  EnterpriseMetricsRecord,
  OrgMetricsRecord,
  UserMetricsRecord,
} from "./types";

async function fetchDownloadLinks(endpoint: string): Promise<ReportDownloadResponse> {
  const url = `${config.apiBaseUrl}${endpoint}`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`GitHub API error ${res.status}: ${res.statusText} - ${body}`);
  }
  return res.json() as Promise<ReportDownloadResponse>;
}

async function downloadAllNdjson<T>(links: string[]): Promise<T[]> {
  const results = await Promise.all(links.map((link) => downloadAndParseNdjson<T>(link)));
  return results.flat();
}

// ─── Organization Metrics ─────────────────────────────────────────────

export async function getOrgMetricsForDay(day: string): Promise<OrgMetricsRecord[]> {
  const cacheKey = `org-metrics-${config.orgName}-${day}`;
  const cached = cache.get<OrgMetricsRecord[]>(cacheKey);
  if (cached) return cached;

  const resp = await fetchDownloadLinks(
    `/orgs/${config.orgName}/copilot/metrics/reports/organization-1-day?day=${day}`
  );
  const records = await downloadAllNdjson<OrgMetricsRecord>(resp.download_links);
  cache.set(cacheKey, records, config.cacheTtlSeconds);
  return records;
}

export async function getOrgMetrics28Day(): Promise<OrgMetricsRecord[]> {
  const cacheKey = `org-metrics-28d-${config.orgName}`;
  const cached = cache.get<OrgMetricsRecord[]>(cacheKey);
  if (cached) return cached;

  const resp = await fetchDownloadLinks(
    `/orgs/${config.orgName}/copilot/metrics/reports/organization-28-day/latest`
  );
  const records = await downloadAllNdjson<OrgMetricsRecord>(resp.download_links);
  cache.set(cacheKey, records, config.cacheTtlSeconds);
  return records;
}

// ─── Enterprise Metrics ───────────────────────────────────────────────

export async function getEnterpriseMetricsForDay(day: string): Promise<EnterpriseMetricsRecord[]> {
  const cacheKey = `ent-metrics-${config.enterpriseSlug}-${day}`;
  const cached = cache.get<EnterpriseMetricsRecord[]>(cacheKey);
  if (cached) return cached;

  const resp = await fetchDownloadLinks(
    `/enterprises/${config.enterpriseSlug}/copilot/metrics/reports/enterprise-1-day?day=${day}`
  );
  const records = await downloadAllNdjson<EnterpriseMetricsRecord>(resp.download_links);
  cache.set(cacheKey, records, config.cacheTtlSeconds);
  return records;
}

export async function getEnterpriseMetrics28Day(): Promise<EnterpriseMetricsRecord[]> {
  const cacheKey = `ent-metrics-28d-${config.enterpriseSlug}`;
  const cached = cache.get<EnterpriseMetricsRecord[]>(cacheKey);
  if (cached) return cached;

  const resp = await fetchDownloadLinks(
    `/enterprises/${config.enterpriseSlug}/copilot/metrics/reports/enterprise-28-day/latest`
  );
  const records = await downloadAllNdjson<EnterpriseMetricsRecord>(resp.download_links);
  cache.set(cacheKey, records, config.cacheTtlSeconds);
  return records;
}

// ─── User-Level Metrics ───────────────────────────────────────────────

export async function getUserMetricsForDay(day: string): Promise<UserMetricsRecord[]> {
  const cacheKey = `user-metrics-${config.orgName}-${day}`;
  const cached = cache.get<UserMetricsRecord[]>(cacheKey);
  if (cached) return cached;

  const resp = await fetchDownloadLinks(
    `/orgs/${config.orgName}/copilot/metrics/reports/users-1-day?day=${day}`
  );
  const records = await downloadAllNdjson<UserMetricsRecord>(resp.download_links);
  cache.set(cacheKey, records, config.cacheTtlSeconds);
  return records;
}

export async function getUserMetrics28Day(): Promise<UserMetricsRecord[]> {
  const cacheKey = `user-metrics-28d-${config.orgName}`;
  const cached = cache.get<UserMetricsRecord[]>(cacheKey);
  if (cached) return cached;

  const resp = await fetchDownloadLinks(
    `/orgs/${config.orgName}/copilot/metrics/reports/users-28-day/latest`
  );
  const records = await downloadAllNdjson<UserMetricsRecord>(resp.download_links);
  cache.set(cacheKey, records, config.cacheTtlSeconds);
  return records;
}
