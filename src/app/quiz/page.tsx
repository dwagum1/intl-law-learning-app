"use client";

import { QuizQuestion } from "@/lib/types";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

type QuizCaseMeta = {
  title: string;
  court: string;
  year: number;
  slug: string;
};

type QuizApiResponse = {
  questions: QuizQuestion[];
  case: QuizCaseMeta;
};

type StoredQuizAttempt = {
  submitted: boolean;
  answers: Record<string, string>;
};

function getAttemptStorageKey(caseId: string, caseSlug?: string): string {
  const normalizedId = caseId.trim();
  if (normalizedId) {
    return `intl-law-quiz-attempt:case:${(caseSlug ?? normalizedId).toLowerCase()}`;
  }
  return `intl-law-quiz-attempt:daily:${new Date().toISOString().slice(0, 10)}`;
}

function QuizContent({ caseId }: { caseId: string }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [caseMeta, setCaseMeta] = useState<QuizCaseMeta | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const url = caseId.trim() ? `/api/quiz?caseId=${encodeURIComponent(caseId)}` : "/api/quiz";
    fetch(url)
      .then((response) => response.json())
      .then((data: QuizApiResponse) => {
        if (!cancelled) {
          setQuestions(data.questions);
          setCaseMeta(data.case);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [caseId]);

  useEffect(() => {
    if (questions.length === 0) {
      return;
    }

    const key = getAttemptStorageKey(caseId, caseMeta?.slug);
    const rawAttempt = localStorage.getItem(key);
    if (!rawAttempt) {
      return;
    }

    try {
      const parsed: StoredQuizAttempt = JSON.parse(rawAttempt);
      if (!parsed || typeof parsed !== "object" || !parsed.answers || typeof parsed.answers !== "object") {
        return;
      }

      const allowedQuestionIds = new Set(questions.map((question) => question.id));
      const restoredAnswers: Record<string, string> = {};
      Object.entries(parsed.answers).forEach(([questionId, value]) => {
        if (allowedQuestionIds.has(questionId) && typeof value === "string") {
          restoredAnswers[questionId] = value;
        }
      });

      setAnswers(restoredAnswers);
      setSubmitted(Boolean(parsed.submitted));
    } catch {
      // Ignore malformed stored attempts.
    }
  }, [caseId, caseMeta?.slug, questions]);

  const score = useMemo(
    () => questions.filter((q) => answers[q.id] && answers[q.id] === q.answer).length,
    [answers, questions],
  );

  function saveAttempt(nextSubmitted: boolean, nextAnswers: Record<string, string>) {
    const key = getAttemptStorageKey(caseId, caseMeta?.slug);
    const payload: StoredQuizAttempt = {
      submitted: nextSubmitted,
      answers: nextAnswers,
    };
    localStorage.setItem(key, JSON.stringify(payload));
  }

  function completeQuiz() {
    if (submitted) {
      return;
    }
    setSubmitted(true);
    saveAttempt(true, answers);
    const xp = score * 10;
    const currentXp = Number(localStorage.getItem("intl-law-xp") ?? "0");
    localStorage.setItem("intl-law-xp", String(currentXp + xp));
    localStorage.setItem("intl-law-last-complete", new Date().toISOString().slice(0, 10));

    if (caseMeta?.slug) {
      const rawFinished = localStorage.getItem("intl-law-finished-cases");
      const finishedCases: string[] = rawFinished ? JSON.parse(rawFinished) : [];
      if (!finishedCases.includes(caseMeta.slug)) {
        localStorage.setItem("intl-law-finished-cases", JSON.stringify([...finishedCases, caseMeta.slug]));
      }
    }
  }

  function retakeQuiz() {
    setAnswers({});
    setSubmitted(false);
    saveAttempt(false, {});
  }

  const isDaily = !caseId.trim();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-8">
      <div>
        <h1 className="text-3xl font-bold text-pink-800">{isDaily ? "Daily Quiz" : "Case quiz"}</h1>
        {caseMeta && (
          <p className="mt-2 text-sm text-pink-700">
            {isDaily ? "Today’s featured case: " : "You are quizzed on: "}
            <span className="font-semibold text-pink-800">{caseMeta.title}</span>
            {" · "}
            {caseMeta.court} · {caseMeta.year}
          </p>
        )}
      </div>
      {questions.map((question) => (
        <section key={question.id} className="card p-5">
          <h2 className="font-semibold text-pink-800">{question.prompt}</h2>
          <div className="mt-3 grid gap-2">
            {question.options.map((option) => {
              const chosenAnswer = answers[question.id];
              const isSelected = chosenAnswer === option;
              const isCorrectOption = option === question.answer;
              const isWrongSelected = submitted && isSelected && !isCorrectOption;
              const optionClass = submitted
                ? isCorrectOption
                  ? "border-green-500 bg-green-50"
                  : isWrongSelected
                    ? "border-red-400 bg-red-50"
                    : "border-pink-200"
                : "border-pink-200";

              return (
                <label key={option} className={`flex gap-2 rounded-md border p-2 text-sm ${optionClass}`}>
                  <input
                    type="radio"
                    name={question.id}
                    value={option}
                    checked={isSelected}
                    disabled={submitted}
                    onChange={() => {
                      const nextAnswers = { ...answers, [question.id]: option };
                      setAnswers(nextAnswers);
                      saveAttempt(false, nextAnswers);
                    }}
                  />
                  <span>
                    {option}
                    {submitted && isCorrectOption && <span className="ml-2 font-semibold text-green-700">(Correct)</span>}
                    {submitted && isWrongSelected && <span className="ml-2 font-semibold text-red-700">(Your answer)</span>}
                  </span>
                </label>
              );
            })}
          </div>
          {submitted && (
            <div className="mt-3 text-sm">
              {answers[question.id] && answers[question.id] !== question.answer && (
                <p className="font-semibold text-red-700">Correct answer: {question.answer}</p>
              )}
              <p>
                <span className="font-semibold text-pink-700">Explanation:</span> {question.explanation}
              </p>
            </div>
          )}
        </section>
      ))}
      <div className="flex flex-wrap gap-3">
        <button className="rounded-md bg-pink-600 px-4 py-2 font-semibold text-white" onClick={completeQuiz}>
          Submit Quiz
        </button>
        {submitted && (
          <button className="rounded-md border border-pink-300 px-4 py-2 font-semibold text-pink-700" onClick={retakeQuiz}>
            Retake quiz
          </button>
        )}
      </div>
      {submitted && <p className="text-lg font-semibold text-pink-800">Score: {score}/{questions.length}</p>}
    </main>
  );
}

function QuizWithParams() {
  const searchParams = useSearchParams();
  const caseId = searchParams.get("caseId") ?? "";
  return <QuizContent key={caseId} caseId={caseId} />;
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-8">
          <p className="text-pink-700">Loading quiz…</p>
        </main>
      }
    >
      <QuizWithParams />
    </Suspense>
  );
}
