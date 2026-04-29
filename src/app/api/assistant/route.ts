import { answerWithClaude } from "@/lib/claude-assistant";
import { answerQuestion, getCaseById } from "@/lib/services";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { question?: string; caseSlug?: string | null };
  const question = body.question?.trim() ?? "";
  const caseSlug = body.caseSlug?.trim() ?? "";
  const currentCase = caseSlug ? getCaseById(caseSlug) : undefined;

  if (!question) {
    return NextResponse.json({ error: "Question is required." }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    const fallbackQuery = currentCase
      ? `${question}\n\nContext case: ${currentCase.title}. ${currentCase.quickSummary}`
      : question;
    const fallback = answerQuestion(fallbackQuery);
    return NextResponse.json({
      ...fallback,
      answer: `${fallback.answer}\n\n${currentCase ? `Context used: ${currentCase.title} (${currentCase.court}, ${currentCase.year}).\n\n` : ""}Note: Claude is not configured, so this response is from the basic local assistant.\n\nThis analysis is for educational purposes and does not constitute legal advice.`,
    });
  }

  try {
    const result = await answerWithClaude(question, currentCase);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Claude assistant error:", error);
    return NextResponse.json(
      {
        error:
          "Claude is temporarily unavailable. You can retry in a moment, or continue using the basic local assistant if no API key is configured.",
      },
      { status: 502 },
    );
  }
}
