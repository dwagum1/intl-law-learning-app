"use client";

import { listCases } from "@/lib/services";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export default function FinishedPage() {
  const cases = listCases();
  const [finishedCaseSlugs, setFinishedCaseSlugs] = useState<string[]>([]);

  useEffect(() => {
    const rawFinished = localStorage.getItem("intl-law-finished-cases");
    if (!rawFinished) {
      setFinishedCaseSlugs([]);
      return;
    }
    try {
      const parsed = JSON.parse(rawFinished);
      if (Array.isArray(parsed)) {
        setFinishedCaseSlugs(parsed.filter((value): value is string => typeof value === "string"));
      } else {
        setFinishedCaseSlugs([]);
      }
    } catch {
      setFinishedCaseSlugs([]);
    }
  }, []);

  const finishedSlugSet = useMemo(() => new Set(finishedCaseSlugs), [finishedCaseSlugs]);
  const finishedCases = useMemo(() => cases.filter((entry) => finishedSlugSet.has(entry.slug)), [cases, finishedSlugSet]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-6 py-8">
      <h1 className="text-3xl font-bold text-pink-800">Finished Cases</h1>
      <p className="text-sm text-pink-700">Cases you completed by finishing their quizzes: {finishedCases.length}</p>

      {finishedCases.length === 0 ? (
        <div className="card p-4">
          <p className="text-sm text-pink-700">No finished cases yet. Complete a case quiz to add one here.</p>
          <Link
            href="/cases"
            className="mt-3 inline-block text-sm font-semibold text-pink-700 underline decoration-pink-300 underline-offset-2"
          >
            Browse cases
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {finishedCases.map((entry) => (
            <div key={entry.id} className="card p-4">
              <Link href={`/cases/${entry.slug}`} className="block">
                <h2 className="text-lg font-semibold text-pink-800">{entry.title}</h2>
                <p className="text-sm text-pink-700">
                  {entry.court} · {entry.year} · {entry.topics.join(", ")}
                </p>
                <p className="mt-2 text-sm">{entry.quickSummary}</p>
              </Link>
              <Link
                href={`/quiz?caseId=${encodeURIComponent(entry.slug)}`}
                className="mt-3 inline-block text-sm font-semibold text-pink-700 underline decoration-pink-300 underline-offset-2"
              >
                Review quiz
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
