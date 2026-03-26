import { describe, it, expect } from "vitest";
import {
  flattenOrgDayTotals,
  computeKpis,
  buildDailyTrends,
  aggregateFeatures,
  aggregateIdes,
  aggregateLanguages,
  aggregatePullRequests,
  summarizeUsers,
  getUserDailyTrends,
} from "@/lib/transformers";
import type { OrgMetricsRecord, OrgDayTotals, UserMetricsRecord } from "@/lib/types";

function makeDayTotals(overrides: Partial<OrgDayTotals> = {}): OrgDayTotals {
  return {
    day: "2026-03-01",
    organization_id: "1",
    daily_active_users: 10,
    weekly_active_users: 15,
    monthly_active_users: 20,
    monthly_active_agent_users: 3,
    monthly_active_chat_users: 8,
    user_initiated_interaction_count: 50,
    code_generation_activity_count: 100,
    code_acceptance_activity_count: 80,
    loc_suggested_to_add_sum: 500,
    loc_suggested_to_delete_sum: 0,
    loc_added_sum: 350,
    loc_deleted_sum: 0,
    totals_by_ide: [
      {
        ide: "vscode",
        code_generation_activity_count: 80,
        code_acceptance_activity_count: 60,
        loc_suggested_to_add_sum: 400,
        loc_suggested_to_delete_sum: 0,
        loc_added_sum: 280,
        loc_deleted_sum: 0,
        user_initiated_interaction_count: 40,
      },
    ],
    totals_by_feature: [
      {
        feature: "code_completion",
        code_generation_activity_count: 100,
        code_acceptance_activity_count: 80,
        loc_suggested_to_add_sum: 500,
        loc_suggested_to_delete_sum: 0,
        loc_added_sum: 350,
        loc_deleted_sum: 0,
        user_initiated_interaction_count: 0,
      },
    ],
    totals_by_language_feature: [
      {
        language: "typescript",
        feature: "code_completion",
        code_generation_activity_count: 60,
        code_acceptance_activity_count: 50,
        loc_suggested_to_add_sum: 300,
        loc_suggested_to_delete_sum: 0,
        loc_added_sum: 200,
        loc_deleted_sum: 0,
      },
    ],
    totals_by_model_feature: [],
    totals_by_language_model: [],
    ...overrides,
  };
}

function makeOrgRecord(dayTotals: OrgDayTotals[]): OrgMetricsRecord {
  return {
    organization_id: "1",
    report_start_day: "2026-03-01",
    report_end_day: "2026-03-28",
    day_totals: dayTotals,
  };
}

describe("flattenOrgDayTotals", () => {
  it("flattens and sorts by date", () => {
    const records = [
      makeOrgRecord([
        makeDayTotals({ day: "2026-03-02" }),
        makeDayTotals({ day: "2026-03-01" }),
      ]),
    ];
    const result = flattenOrgDayTotals(records);
    expect(result).toHaveLength(2);
    expect(result[0].day).toBe("2026-03-01");
    expect(result[1].day).toBe("2026-03-02");
  });
});

describe("computeKpis", () => {
  it("returns zero KPIs for empty input", () => {
    const kpis = computeKpis([]);
    expect(kpis.totalActiveUsers).toBe(0);
    expect(kpis.acceptanceRate).toBe(0);
  });

  it("computes acceptance rate correctly", () => {
    const days = [makeDayTotals({ loc_suggested_to_add_sum: 1000, loc_added_sum: 700 })];
    const kpis = computeKpis(days);
    expect(kpis.acceptanceRate).toBe(70);
    expect(kpis.locAdded).toBe(700);
    expect(kpis.locSuggested).toBe(1000);
  });

  it("uses latest day for active user counts", () => {
    const days = [
      makeDayTotals({ day: "2026-03-01", daily_active_users: 5 }),
      makeDayTotals({ day: "2026-03-02", daily_active_users: 12 }),
    ];
    const kpis = computeKpis(days);
    expect(kpis.totalActiveUsers).toBe(12);
  });
});

describe("buildDailyTrends", () => {
  it("builds trend entries from day totals", () => {
    const days = [makeDayTotals({ day: "2026-03-01", daily_active_users: 10 })];
    const trends = buildDailyTrends(days);
    expect(trends).toHaveLength(1);
    expect(trends[0].date).toBe("2026-03-01");
    expect(trends[0].dailyActiveUsers).toBe(10);
  });

  it("computes per-day acceptance rate", () => {
    const days = [
      makeDayTotals({ loc_suggested_to_add_sum: 200, loc_added_sum: 150 }),
    ];
    const trends = buildDailyTrends(days);
    expect(trends[0].acceptanceRate).toBe(75);
  });
});

describe("aggregateFeatures", () => {
  it("aggregates features across days", () => {
    const days = [
      makeDayTotals(),
      makeDayTotals(),
    ];
    const features = aggregateFeatures(days);
    expect(features).toHaveLength(1);
    expect(features[0].feature).toBe("code_completion");
    expect(features[0].locAdded).toBe(700);
  });
});

describe("aggregateIdes", () => {
  it("aggregates IDE usage", () => {
    const days = [makeDayTotals()];
    const ides = aggregateIdes(days);
    expect(ides).toHaveLength(1);
    expect(ides[0].ide).toBe("vscode");
    expect(ides[0].locAdded).toBe(280);
  });
});

describe("aggregateLanguages", () => {
  it("aggregates language usage", () => {
    const days = [makeDayTotals()];
    const langs = aggregateLanguages(days);
    expect(langs).toHaveLength(1);
    expect(langs[0].language).toBe("typescript");
  });
});

describe("aggregatePullRequests", () => {
  it("returns zeros when no PR data", () => {
    const days = [makeDayTotals()];
    const prs = aggregatePullRequests(days);
    expect(prs.total_created).toBe(0);
  });

  it("aggregates PR metrics across days", () => {
    const days = [
      makeDayTotals({
        pull_requests: {
          total_created: 5,
          total_reviewed: 3,
          total_merged: 2,
          median_minutes_to_merge: 30,
          total_suggestions: 10,
          total_applied_suggestions: 5,
          total_created_by_copilot: 1,
          total_reviewed_by_copilot: 2,
          total_merged_created_by_copilot: 1,
          median_minutes_to_merge_copilot_authored: 15,
          total_copilot_suggestions: 4,
          total_copilot_applied_suggestions: 2,
        },
      }),
    ];
    const prs = aggregatePullRequests(days);
    expect(prs.total_created).toBe(5);
    expect(prs.total_created_by_copilot).toBe(1);
  });
});

describe("summarizeUsers", () => {
  function makeUserRecord(overrides: Partial<UserMetricsRecord> = {}): UserMetricsRecord {
    return {
      day: "2026-03-01",
      enterprise_id: "1",
      user_id: 1,
      user_login: "testuser",
      user_initiated_interaction_count: 10,
      code_generation_activity_count: 20,
      code_acceptance_activity_count: 15,
      loc_suggested_to_add_sum: 100,
      loc_suggested_to_delete_sum: 0,
      loc_added_sum: 70,
      loc_deleted_sum: 0,
      used_agent: true,
      used_chat: false,
      used_cli: false,
      totals_by_ide: [
        {
          ide: "vscode",
          code_generation_activity_count: 20,
          code_acceptance_activity_count: 15,
          loc_suggested_to_add_sum: 100,
          loc_suggested_to_delete_sum: 0,
          loc_added_sum: 70,
          loc_deleted_sum: 0,
          user_initiated_interaction_count: 10,
        },
      ],
      totals_by_feature: [],
      totals_by_language_feature: [],
      totals_by_model_feature: [],
      totals_by_language_model: [],
      ...overrides,
    };
  }

  it("groups records by user and computes summary", () => {
    const records = [
      makeUserRecord({ day: "2026-03-01", loc_added_sum: 50 }),
      makeUserRecord({ day: "2026-03-02", loc_added_sum: 30 }),
    ];
    const summaries = summarizeUsers(records);
    expect(summaries).toHaveLength(1);
    expect(summaries[0].userLogin).toBe("testuser");
    expect(summaries[0].daysActive).toBe(2);
    expect(summaries[0].totalLocAdded).toBe(80);
    expect(summaries[0].topIde).toBe("vscode");
  });

  it("handles multiple users", () => {
    const records = [
      makeUserRecord({ user_login: "alice", loc_added_sum: 100 }),
      makeUserRecord({ user_login: "bob", loc_added_sum: 200 }),
    ];
    const summaries = summarizeUsers(records);
    expect(summaries).toHaveLength(2);
    // Sorted by locAdded desc
    expect(summaries[0].userLogin).toBe("bob");
  });
});

describe("getUserDailyTrends", () => {
  it("filters and sorts by login", () => {
    const records: UserMetricsRecord[] = [
      {
        day: "2026-03-02",
        enterprise_id: "1",
        user_id: 1,
        user_login: "alice",
        user_initiated_interaction_count: 5,
        code_generation_activity_count: 10,
        code_acceptance_activity_count: 8,
        loc_suggested_to_add_sum: 50,
        loc_suggested_to_delete_sum: 0,
        loc_added_sum: 30,
        loc_deleted_sum: 0,
        used_agent: false,
        used_chat: false,
        used_cli: false,
        totals_by_ide: [],
        totals_by_feature: [],
        totals_by_language_feature: [],
        totals_by_model_feature: [],
        totals_by_language_model: [],
      },
      {
        day: "2026-03-01",
        enterprise_id: "1",
        user_id: 1,
        user_login: "alice",
        user_initiated_interaction_count: 3,
        code_generation_activity_count: 5,
        code_acceptance_activity_count: 4,
        loc_suggested_to_add_sum: 40,
        loc_suggested_to_delete_sum: 0,
        loc_added_sum: 25,
        loc_deleted_sum: 0,
        used_agent: false,
        used_chat: false,
        used_cli: false,
        totals_by_ide: [],
        totals_by_feature: [],
        totals_by_language_feature: [],
        totals_by_model_feature: [],
        totals_by_language_model: [],
      },
      {
        day: "2026-03-01",
        enterprise_id: "1",
        user_id: 2,
        user_login: "bob",
        user_initiated_interaction_count: 1,
        code_generation_activity_count: 2,
        code_acceptance_activity_count: 1,
        loc_suggested_to_add_sum: 10,
        loc_suggested_to_delete_sum: 0,
        loc_added_sum: 5,
        loc_deleted_sum: 0,
        used_agent: false,
        used_chat: false,
        used_cli: false,
        totals_by_ide: [],
        totals_by_feature: [],
        totals_by_language_feature: [],
        totals_by_model_feature: [],
        totals_by_language_model: [],
      },
    ];
    const trends = getUserDailyTrends(records, "alice");
    expect(trends).toHaveLength(2);
    expect(trends[0].date).toBe("2026-03-01"); // Sorted
    expect(trends[1].date).toBe("2026-03-02");
  });
});
