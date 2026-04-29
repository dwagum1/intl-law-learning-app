import { getCaseById, listCases } from "@/lib/services";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const caseId = request.nextUrl.searchParams.get("id");
  if (caseId) {
    const match = getCaseById(caseId);
    if (!match) {
      return NextResponse.json({ error: "Case not found" }, { status: 404 });
    }
    return NextResponse.json(match);
  }

  return NextResponse.json({ cases: listCases() });
}
