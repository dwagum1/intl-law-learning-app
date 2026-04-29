import Anthropic from "@anthropic-ai/sdk";
import { LEGAL_ASSISTANT_POLICY } from "@/lib/legal-assistant-policy";
import { AssistantAnswer } from "@/lib/types";
import { IntlLawCase } from "@/lib/types";

function getAnthropicClient() {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return null;
  }
  return new Anthropic({ apiKey: key });
}

export async function answerWithClaude(
  question: string,
  currentCase?: Pick<IntlLawCase, "title" | "court" | "year" | "quickSummary" | "inDepthSummary">,
): Promise<AssistantAnswer> {
  const anthropic = getAnthropicClient();
  if (!anthropic) {
    throw new Error("Missing ANTHROPIC_API_KEY");
  }

  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";
  const contextualPrompt = currentCase
    ? `User is currently viewing this case:\n- ${currentCase.title} (${currentCase.court}, ${currentCase.year})\n- Quick summary: ${currentCase.quickSummary}\n- In-depth summary excerpt: ${currentCase.inDepthSummary.slice(0, 1200)}\n\nUser question:\n${question}`
    : question;

  const completion = await anthropic.messages.create({
    model,
    max_tokens: 800,
    system: LEGAL_ASSISTANT_POLICY,
    messages: [{ role: "user", content: contextualPrompt }],
  });

  const text = completion.content
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n")
    .trim();

  return {
    answer: text || "I could not generate a response. Please try rephrasing your question.",
    confidence: "medium",
    sources: [],
  };
}
