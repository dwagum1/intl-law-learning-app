import { searchCases } from "@/lib/services";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const topic = request.nextUrl.searchParams.get("topic") ?? undefined;
  const court = request.nextUrl.searchParams.get("court") ?? undefined;
  const results = searchCases(q, topic, court);
  return NextResponse.json({ results });
}
