import { NextResponse } from "next/server";
import { cache } from "@/lib/cache";

export async function GET() {
  return NextResponse.json(cache.stats());
}

export async function DELETE() {
  cache.clear();
  return NextResponse.json({ message: "Cache cleared" });
}
