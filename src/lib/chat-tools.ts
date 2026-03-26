import { defineTool } from "@github/copilot-sdk";
import type { Tool } from "@github/copilot-sdk";
import { z } from "zod/v4";
import {
  getOrgMetrics28Day,
  getOrgMetricsForDay,
  getUserMetrics28Day,
  getUserMetricsForDay,
} from "@/lib/github-api";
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

const periodSchema = z.object({
  period: z.enum(["28d", "day"]).optional(),
  day: z.string().optional(),
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createChatTools(): Tool<any>[] {
  return [
    defineTool("get_org_metrics", {
      description:
        "Get organization-level Copilot usage metrics. Returns KPIs (active users, LoC added/suggested, acceptance rate), daily trends, feature breakdown, IDE distribution, language breakdown, and pull request stats.",
      parameters: periodSchema,
      handler: async (args) => {
        const records =
          args.period === "day" && args.day
            ? await getOrgMetricsForDay(args.day)
            : await getOrgMetrics28Day();
        const days = flattenOrgDayTotals(records);
        return {
          kpis: computeKpis(days),
          trends: buildDailyTrends(days),
          features: aggregateFeatures(days),
          ides: aggregateIdes(days),
          languages: aggregateLanguages(days),
          pullRequests: aggregatePullRequests(days),
        };
      },
      skipPermission: true,
    }),

    defineTool("get_user_list", {
      description:
        "Get a summary of all users' Copilot usage metrics. Returns each user's login, days active, LoC added/suggested, acceptance rate, interactions, and whether they use agent/chat/CLI.",
      parameters: periodSchema,
      handler: async (args) => {
        const records =
          args.period === "day" && args.day
            ? await getUserMetricsForDay(args.day)
            : await getUserMetrics28Day();
        return { users: summarizeUsers(records) };
      },
      skipPermission: true,
    }),

    defineTool("get_user_detail", {
      description:
        "Get detailed Copilot usage metrics for a specific user. Returns their summary stats and daily activity trends.",
      parameters: z.object({
        login: z.string(),
        period: z.enum(["28d", "day"]).optional(),
        day: z.string().optional(),
      }),
      handler: async (args) => {
        const records =
          args.period === "day" && args.day
            ? await getUserMetricsForDay(args.day)
            : await getUserMetrics28Day();
        const allSummaries = summarizeUsers(records);
        const summary = allSummaries.find((u) => u.userLogin === args.login);
        const trends = getUserDailyTrends(records, args.login);
        const userRecords = records.filter((r) => r.user_login === args.login);
        return { summary: summary ?? null, trends, records: userRecords };
      },
      skipPermission: true,
    }),
  ];
}
