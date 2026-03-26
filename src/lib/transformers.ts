import type {
  OrgMetricsRecord,
  OrgDayTotals,
  UserMetricsRecord,
  DashboardKpis,
  DailyTrend,
  FeatureBreakdown,
  IdeBreakdown,
  LanguageBreakdown,
  UserSummary,
  PullRequestMetrics,
} from "./types";

// ─── Org / Enterprise Aggregation ─────────────────────────────────────

/** Extract flat array of daily totals from org metrics records. */
export function flattenOrgDayTotals(records: OrgMetricsRecord[]): OrgDayTotals[] {
  return records.flatMap((r) => r.day_totals).sort((a, b) => a.day.localeCompare(b.day));
}

/** Compute KPIs from the most recent day's totals. */
export function computeKpis(days: OrgDayTotals[]): DashboardKpis {
  if (days.length === 0) {
    return {
      totalActiveUsers: 0,
      weeklyActiveUsers: 0,
      monthlyActiveUsers: 0,
      monthlyActiveAgentUsers: 0,
      monthlyActiveChatUsers: 0,
      locAdded: 0,
      locSuggested: 0,
      acceptanceRate: 0,
      codeGenerations: 0,
      codeAcceptances: 0,
      interactions: 0,
    };
  }
  const latest = days[days.length - 1];
  const totalLocSuggested = days.reduce((s, d) => s + d.loc_suggested_to_add_sum, 0);
  const totalLocAdded = days.reduce((s, d) => s + d.loc_added_sum, 0);
  const acceptanceRate = totalLocSuggested > 0 ? (totalLocAdded / totalLocSuggested) * 100 : 0;

  return {
    totalActiveUsers: latest.daily_active_users,
    weeklyActiveUsers: latest.weekly_active_users,
    monthlyActiveUsers: latest.monthly_active_users,
    monthlyActiveAgentUsers: latest.monthly_active_agent_users,
    monthlyActiveChatUsers: latest.monthly_active_chat_users,
    locAdded: totalLocAdded,
    locSuggested: totalLocSuggested,
    acceptanceRate: Math.round(acceptanceRate * 10) / 10,
    codeGenerations: days.reduce((s, d) => s + d.code_generation_activity_count, 0),
    codeAcceptances: days.reduce((s, d) => s + d.code_acceptance_activity_count, 0),
    interactions: days.reduce((s, d) => s + d.user_initiated_interaction_count, 0),
  };
}

/** Build daily trend data for charts. */
export function buildDailyTrends(days: OrgDayTotals[]): DailyTrend[] {
  return days.map((d) => ({
    date: d.day,
    dailyActiveUsers: d.daily_active_users,
    weeklyActiveUsers: d.weekly_active_users,
    locAdded: d.loc_added_sum,
    locSuggested: d.loc_suggested_to_add_sum,
    acceptanceRate:
      d.loc_suggested_to_add_sum > 0
        ? Math.round((d.loc_added_sum / d.loc_suggested_to_add_sum) * 1000) / 10
        : 0,
    interactions: d.user_initiated_interaction_count,
  }));
}

/** Aggregate feature breakdown across all days. */
export function aggregateFeatures(days: OrgDayTotals[]): FeatureBreakdown[] {
  const map = new Map<string, FeatureBreakdown>();
  for (const d of days) {
    for (const f of d.totals_by_feature) {
      const existing = map.get(f.feature) || {
        feature: f.feature,
        locAdded: 0,
        locSuggested: 0,
        generations: 0,
        acceptances: 0,
        interactions: 0,
      };
      existing.locAdded += f.loc_added_sum;
      existing.locSuggested += f.loc_suggested_to_add_sum;
      existing.generations += f.code_generation_activity_count;
      existing.acceptances += f.code_acceptance_activity_count;
      existing.interactions += f.user_initiated_interaction_count;
      map.set(f.feature, existing);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.locAdded - a.locAdded);
}

/** Aggregate IDE breakdown across all days. */
export function aggregateIdes(days: OrgDayTotals[]): IdeBreakdown[] {
  const map = new Map<string, IdeBreakdown>();
  for (const d of days) {
    for (const ide of d.totals_by_ide) {
      const existing = map.get(ide.ide) || { ide: ide.ide, locAdded: 0, generations: 0 };
      existing.locAdded += ide.loc_added_sum;
      existing.generations += ide.code_generation_activity_count;
      map.set(ide.ide, existing);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.locAdded - a.locAdded);
}

/** Aggregate language breakdown across all days. */
export function aggregateLanguages(days: OrgDayTotals[]): LanguageBreakdown[] {
  const map = new Map<string, LanguageBreakdown>();
  for (const d of days) {
    for (const lf of d.totals_by_language_feature) {
      const existing = map.get(lf.language) || {
        language: lf.language,
        locAdded: 0,
        locSuggested: 0,
        generations: 0,
      };
      existing.locAdded += lf.loc_added_sum;
      existing.locSuggested += lf.loc_suggested_to_add_sum;
      existing.generations += lf.code_generation_activity_count;
      map.set(lf.language, existing);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.locAdded - a.locAdded);
}

/** Aggregate pull request metrics across all days. */
export function aggregatePullRequests(days: OrgDayTotals[]): PullRequestMetrics {
  const result: PullRequestMetrics = {
    total_created: 0,
    total_reviewed: 0,
    total_merged: 0,
    median_minutes_to_merge: 0,
    total_suggestions: 0,
    total_applied_suggestions: 0,
    total_created_by_copilot: 0,
    total_reviewed_by_copilot: 0,
    total_merged_created_by_copilot: 0,
    median_minutes_to_merge_copilot_authored: 0,
    total_copilot_suggestions: 0,
    total_copilot_applied_suggestions: 0,
  };
  const mergeMinutes: number[] = [];
  const copilotMergeMinutes: number[] = [];
  for (const d of days) {
    if (!d.pull_requests) continue;
    const pr = d.pull_requests;
    result.total_created += pr.total_created;
    result.total_reviewed += pr.total_reviewed;
    result.total_merged += pr.total_merged;
    result.total_suggestions += pr.total_suggestions;
    result.total_applied_suggestions += pr.total_applied_suggestions;
    result.total_created_by_copilot += pr.total_created_by_copilot;
    result.total_reviewed_by_copilot += pr.total_reviewed_by_copilot;
    result.total_merged_created_by_copilot += pr.total_merged_created_by_copilot;
    result.total_copilot_suggestions += pr.total_copilot_suggestions;
    result.total_copilot_applied_suggestions += pr.total_copilot_applied_suggestions;
    if (pr.median_minutes_to_merge > 0) mergeMinutes.push(pr.median_minutes_to_merge);
    if (pr.median_minutes_to_merge_copilot_authored > 0)
      copilotMergeMinutes.push(pr.median_minutes_to_merge_copilot_authored);
  }
  if (mergeMinutes.length > 0) {
    mergeMinutes.sort((a, b) => a - b);
    result.median_minutes_to_merge = mergeMinutes[Math.floor(mergeMinutes.length / 2)];
  }
  if (copilotMergeMinutes.length > 0) {
    copilotMergeMinutes.sort((a, b) => a - b);
    result.median_minutes_to_merge_copilot_authored =
      copilotMergeMinutes[Math.floor(copilotMergeMinutes.length / 2)];
  }
  return result;
}

// ─── User Metrics Aggregation ─────────────────────────────────────────

/** Summarize user metrics across multiple days into a per-user summary. */
export function summarizeUsers(records: UserMetricsRecord[]): UserSummary[] {
  const map = new Map<string, { records: UserMetricsRecord[] }>();
  for (const r of records) {
    const existing = map.get(r.user_login) || { records: [] };
    existing.records.push(r);
    map.set(r.user_login, existing);
  }

  return Array.from(map.entries())
    .map(([login, { records: userRecords }]) => {
      const totalLocAdded = userRecords.reduce((s, r) => s + r.loc_added_sum, 0);
      const totalLocSuggested = userRecords.reduce((s, r) => s + r.loc_suggested_to_add_sum, 0);
      const acceptanceRate =
        totalLocSuggested > 0 ? Math.round((totalLocAdded / totalLocSuggested) * 1000) / 10 : 0;

      // Find top IDE by total LoC added
      const ideMap = new Map<string, number>();
      for (const r of userRecords) {
        for (const ide of r.totals_by_ide) {
          ideMap.set(ide.ide, (ideMap.get(ide.ide) || 0) + ide.loc_added_sum);
        }
      }
      const topIde =
        Array.from(ideMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || "unknown";

      return {
        userLogin: login,
        userId: userRecords[0].user_id,
        daysActive: userRecords.length,
        totalLocAdded,
        totalLocSuggested,
        acceptanceRate,
        totalInteractions: userRecords.reduce(
          (s, r) => s + r.user_initiated_interaction_count,
          0
        ),
        usedAgent: userRecords.some((r) => r.used_agent),
        usedChat: userRecords.some((r) => r.used_chat),
        usedCli: userRecords.some((r) => r.used_cli),
        topIde,
      };
    })
    .sort((a, b) => b.totalLocAdded - a.totalLocAdded);
}

/** Get daily trends for a specific user. */
export function getUserDailyTrends(
  records: UserMetricsRecord[],
  login: string
): DailyTrend[] {
  return records
    .filter((r) => r.user_login === login)
    .sort((a, b) => a.day.localeCompare(b.day))
    .map((r) => ({
      date: r.day,
      dailyActiveUsers: 1,
      weeklyActiveUsers: 1,
      locAdded: r.loc_added_sum,
      locSuggested: r.loc_suggested_to_add_sum,
      acceptanceRate:
        r.loc_suggested_to_add_sum > 0
          ? Math.round((r.loc_added_sum / r.loc_suggested_to_add_sum) * 1000) / 10
          : 0,
      interactions: r.user_initiated_interaction_count,
    }));
}
