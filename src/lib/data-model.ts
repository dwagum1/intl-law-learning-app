export interface UserRecord {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface UserProgressRecord {
  userId: string;
  caseId: string;
  status: "new" | "in-progress" | "mastered";
  lastReviewedAt: string;
  masteryScore: number;
}

export interface DailyCaseRecord {
  date: string;
  caseId: string;
  promptText: string;
  quizSetId: string;
}

export interface QuizAttemptRecord {
  userId: string;
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  attemptedAt: string;
}

export interface AiAnswerLogRecord {
  userId: string;
  query: string;
  answer: string;
  sourcesUsed: string[];
  confidence: "high" | "medium" | "low";
  createdAt: string;
}
