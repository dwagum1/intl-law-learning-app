import { intlLawCases } from "@/lib/case-data";
import { AssistantAnswer, IntlLawCase, QuizQuestion } from "@/lib/types";

export function listCases(): IntlLawCase[] {
  return intlLawCases;
}

export function getCaseById(id: string): IntlLawCase | undefined {
  return intlLawCases.find((entry) => entry.id === id || entry.slug === id);
}

export function searchCases(query: string, topic?: string, court?: string): IntlLawCase[] {
  const normalized = query.trim().toLowerCase();
  return intlLawCases.filter((entry) => {
    const queryMatch =
      normalized.length === 0 ||
      entry.title.toLowerCase().includes(normalized) ||
      entry.quickSummary.toLowerCase().includes(normalized) ||
      entry.inDepthSummary.toLowerCase().includes(normalized) ||
      entry.topics.join(" ").toLowerCase().includes(normalized);
    const topicMatch = !topic || entry.topics.includes(topic as IntlLawCase["topics"][number]);
    const courtMatch = !court || entry.court.toLowerCase().includes(court.toLowerCase());
    return queryMatch && topicMatch && courtMatch;
  });
}

export function getDailyCase(isoDate?: string): IntlLawCase {
  const date = isoDate ?? new Date().toISOString().slice(0, 10);
  const hash = [...date].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return intlLawCases[hash % intlLawCases.length];
}

export function generateQuiz(caseId: string): QuizQuestion[] {
  const selected = getCaseById(caseId) ?? getDailyCase();
  const distractorCases = intlLawCases
    .filter((entry) => entry.id !== selected.id)
    .slice(0, 12);

  const uniqueValues = (values: string[]) => [...new Set(values)];
  const takeFirstDistinct = (values: string[], count: number, exclude?: string) =>
    uniqueValues(values.filter((value) => value !== exclude)).slice(0, count);

  const titleDistractors = takeFirstDistinct(
    distractorCases.map((entry) => entry.title),
    3,
    selected.title,
  );
  const courtDistractors = takeFirstDistinct(
    distractorCases.map((entry) => entry.court),
    3,
    selected.court,
  );
  const jurisdictionDistractors = takeFirstDistinct(
    distractorCases.map((entry) => entry.jurisdiction),
    3,
    selected.jurisdiction,
  );
  const citationDistractors = takeFirstDistinct(
    distractorCases.flatMap((entry) => entry.citations),
    3,
    selected.citations[0] ?? "",
  );
  const yearDistractors = takeFirstDistinct(
    distractorCases.map((entry) => String(entry.year)),
    3,
    String(selected.year),
  );

  const fallbackTopicOptions = ["Trade", "Investment", "Arbitration", "Tax", "Customs"];
  const topicDistractors = takeFirstDistinct(
    [...distractorCases.flatMap((entry) => entry.topics), ...fallbackTopicOptions],
    3,
    selected.topics[0] ?? "",
  );
  const primaryCitation = selected.citations[0] ?? "No citation listed";
  const primaryTopic = selected.topics[0] ?? selected.topics.join(" + ");
  const relatedCase = selected.relatedCaseIds
    .map((id) => getCaseById(id))
    .find((entry): entry is IntlLawCase => Boolean(entry));
  const relatedTitleAnswer = relatedCase?.title ?? selected.title;
  const relatedTitleDistractors = takeFirstDistinct(
    titleDistractors,
    3,
    relatedTitleAnswer,
  );

  return [
    {
      id: `${selected.id}-holding`,
      caseId: selected.id,
      prompt: `Which statement best reflects the holding in ${selected.title}?`,
      options: [selected.holding, ...titleDistractors.map((title) => `Holding from ${title}`)].slice(0, 4),
      answer: selected.holding,
      explanation: "The best answer is the exact holding line from the curated case record.",
      difficulty: "medium",
    },
    {
      id: `${selected.id}-topic`,
      caseId: selected.id,
      prompt: `Which topic pairing is associated with ${selected.title}?`,
      options: [selected.topics.join(" + "), "Trade + Investment", "Private International Law + Arbitration", "Tax + Customs"],
      answer: selected.topics.join(" + "),
      explanation: "Topics are pulled from the case metadata used for search and mastery tracking.",
      difficulty: "easy",
    },
    {
      id: `${selected.id}-rule`,
      caseId: selected.id,
      prompt: "What is the most exam-relevant rule takeaway?",
      options: [
        selected.rule,
        "Domestic constitutional supremacy overrides international obligations in all cases.",
        "Only treaty text matters; context and practice never matter.",
        "Customary law is invalid without unanimous state practice.",
      ],
      answer: selected.rule,
      explanation: "Rule statements are intentionally short to support rapid active recall.",
      difficulty: "hard",
    },
    {
      id: `${selected.id}-court`,
      caseId: selected.id,
      prompt: `Which court decided ${selected.title}?`,
      options: [selected.court, ...courtDistractors].slice(0, 4),
      answer: selected.court,
      explanation: "Court/source attribution is core for exam-style recall.",
      difficulty: "easy",
    },
    {
      id: `${selected.id}-year`,
      caseId: selected.id,
      prompt: `In which year was ${selected.title} decided?`,
      options: [String(selected.year), ...yearDistractors].slice(0, 4),
      answer: String(selected.year),
      explanation: "Year recall helps place doctrine development chronologically.",
      difficulty: "easy",
    },
    {
      id: `${selected.id}-jurisdiction`,
      caseId: selected.id,
      prompt: `What is the jurisdiction category for ${selected.title}?`,
      options: [selected.jurisdiction, ...jurisdictionDistractors].slice(0, 4),
      answer: selected.jurisdiction,
      explanation: "Jurisdiction labels are taken from the case metadata.",
      difficulty: "medium",
    },
    {
      id: `${selected.id}-facts`,
      caseId: selected.id,
      prompt: "Which line best matches the facts of this case?",
      options: [
        selected.facts,
        "A dispute solely over private contractual interpretation with no public international law dimension.",
        "A domestic tax appeal with no treaty, custom, or jurisdiction issue raised.",
        "A purely procedural filing where no substantive legal issue was considered.",
      ],
      answer: selected.facts,
      explanation: "The correct option reproduces the stored facts summary for the selected case.",
      difficulty: "medium",
    },
    {
      id: `${selected.id}-issues`,
      caseId: selected.id,
      prompt: "Which option best states the central legal issue?",
      options: [
        selected.issues,
        "Whether domestic political convenience alone determines compliance with international law.",
        "Whether all customary rules require unanimous state consent in writing.",
        "Whether treaties can never be interpreted using context or subsequent practice.",
      ],
      answer: selected.issues,
      explanation: "Issue statements are taken from the curated issue field.",
      difficulty: "hard",
    },
    {
      id: `${selected.id}-citation`,
      caseId: selected.id,
      prompt: `Which citation is associated with ${selected.title}?`,
      options: [primaryCitation, ...citationDistractors].filter(Boolean).slice(0, 4),
      answer: primaryCitation,
      explanation: "Citation matching reinforces source identification in revision.",
      difficulty: "hard",
    },
    {
      id: `${selected.id}-related`,
      caseId: selected.id,
      prompt: `Which case is listed as related to ${selected.title}?`,
      options: [relatedTitleAnswer, ...relatedTitleDistractors].slice(0, 4),
      answer: relatedTitleAnswer,
      explanation: "Related cases come from the selected case's cross-reference metadata.",
      difficulty: "medium",
    },
    {
      id: `${selected.id}-topic-single`,
      caseId: selected.id,
      prompt: `Which individual topic tag appears on ${selected.title}?`,
      options: [primaryTopic, ...topicDistractors].slice(0, 4),
      answer: primaryTopic,
      explanation: "Topic tags are the same taxonomy used throughout filters and study tracking.",
      difficulty: "easy",
    },
  ];
}

export function retrieveCasesForAssistant(question: string, limit = 3): IntlLawCase[] {
  const normalized = question.toLowerCase();
  return intlLawCases
    .map((entry) => {
      const score =
        Number(entry.title.toLowerCase().includes(normalized)) * 3 +
        Number(entry.quickSummary.toLowerCase().includes(normalized)) * 2 +
        Number(entry.inDepthSummary.toLowerCase().includes(normalized)) * 2 +
        Number(entry.topics.join(" ").toLowerCase().includes(normalized));
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.entry);
}

export function answerQuestion(question: string): AssistantAnswer {
  const hits = retrieveCasesForAssistant(question, 3);
  if (hits.length === 0) {
    return {
      answer:
        "Not enough verified material in current corpus to answer this accurately. Try searching by case title, court, or doctrine keyword.",
      confidence: "low",
      sources: [],
    };
  }

  const primary = hits[0];
  return {
    answer: `${primary.title} (${primary.court}, ${primary.year}) is the best match. Quick rule: ${primary.rule} Holding: ${primary.holding} Significance: ${primary.significance}`,
    confidence: hits.length > 1 ? "high" : "medium",
    sources: hits.map((entry) => ({
      caseId: entry.id,
      title: entry.title,
      court: entry.court,
      year: entry.year,
      sourceType: "case",
    })),
  };
}
