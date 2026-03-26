import { NextRequest, NextResponse } from "next/server";
import { getUserMetricsForDay, getUserMetrics28Day } from "@/lib/github-api";
import { summarizeUsers, getUserDailyTrends } from "@/lib/transformers";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const day = searchParams.get("day");
    const login = searchParams.get("login");

    const records = day ? await getUserMetricsForDay(day) : await getUserMetrics28Day();

    if (login) {
      const userRecords = records.filter((r) => r.user_login === login);
      return NextResponse.json({
        user: login,
        records: userRecords,
        trends: getUserDailyTrends(records, login),
        summary: summarizeUsers(userRecords)[0] || null,
      });
    }

    return NextResponse.json({
      users: summarizeUsers(records),
      totalRecords: records.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
