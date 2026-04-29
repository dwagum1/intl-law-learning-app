export type CaseTopic =
  | "Sources"
  | "State Responsibility"
  | "Jurisdiction"
  | "Use of Force"
  | "Human Rights"
  | "Humanitarian Law"
  | "Law of the Sea"
  | "Treaty Law"
  | "Immunities"
  | "International Criminal Law";

export type LearningStatus = "new" | "in-progress" | "mastered";

export interface IntlLawCase {
  id: string;
  slug: string;
  verified?: boolean;
  verificationStatus?: string;
  title: string;
  court: string;
  year: number;
  jurisdiction: string;
  topics: CaseTopic[];
  facts: string;
  issues: string;
  holding: string;
  rule: string;
  reasoning: string;
  significance: string;
  quickSummary: string;
  /** About one page: fuller narrative than quickSummary for engaged readers. */
  inDepthSummary: string;
  deepSummary: string;
  citations: string[];
  relatedCaseIds: string[];
}

export interface QuizQuestion {
  id: string;
  caseId: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface AssistantAnswer {
  answer: string;
  confidence: "high" | "medium" | "low";
  sources: Array<{
    caseId?: string;
    sourceId?: string;
    title: string;
    court?: string;
    year?: number;
    sourceType?: "case" | "official-document";
    url?: string;
  }>;
}
