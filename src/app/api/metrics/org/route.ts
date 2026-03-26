import { NextRequest, NextResponse } from "next/server";
import { getOrgMetricsForDay, getOrgMetrics28Day } from "@/lib/github-api";
import { flattenOrgDayTotals, computeKpis, buildDailyTrends, aggregateFeatures, aggregateIdes, aggregateLanguages, aggregatePullRequests } from "@/lib/transformers";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const day = searchParams.get("day");
    const records = day ? await getOrgMetricsForDay(day) : await getOrgMetrics28Day();
    const days = flattenOrgDayTotals(records);

    return NextResponse.json({
      kpis: computeKpis(days),
      trends: buildDailyTrends(days),
      features: aggregateFeatures(days),
      ides: aggregateIdes(days),
      languages: aggregateLanguages(days),
      pullRequests: aggregatePullRequests(days),
      reportRange: records.length > 0
        ? { start: records[0].report_start_day, end: records[0].report_end_day }
        : null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
