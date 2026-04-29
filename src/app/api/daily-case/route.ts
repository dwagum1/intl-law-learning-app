import { getDailyCase } from "@/lib/services";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ?? undefined;
  const todayCase = getDailyCase(date);
  return NextResponse.json({ case: todayCase });
}
