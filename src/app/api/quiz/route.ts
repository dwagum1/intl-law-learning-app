import { generateQuiz, getCaseById, getDailyCase } from "@/lib/services";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const caseId = request.nextUrl.searchParams.get("caseId") ?? "";
  const questions = generateQuiz(caseId);
  const resolvedCase = caseId.trim() ? (getCaseById(caseId) ?? getDailyCase()) : getDailyCase();
  return NextResponse.json({
    questions,
    case: {
      title: resolvedCase.title,
      court: resolvedCase.court,
      year: resolvedCase.year,
      slug: resolvedCase.slug,
    },
  });
}
