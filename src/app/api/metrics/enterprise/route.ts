import { NextRequest, NextResponse } from "next/server";
import { getEnterpriseMetricsForDay, getEnterpriseMetrics28Day } from "@/lib/github-api";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const day = searchParams.get("day");
    const records = day
      ? await getEnterpriseMetricsForDay(day)
      : await getEnterpriseMetrics28Day();

    return NextResponse.json({ records });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
