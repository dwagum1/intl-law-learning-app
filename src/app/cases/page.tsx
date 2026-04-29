"use client";

import { listCases } from "@/lib/services";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export default function CasesPage() {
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
  const activeCases = useMemo(() => cases.filter((entry) => !finishedSlugSet.has(entry.slug)), [cases, finishedSlugSet]);
  const finishedCases = useMemo(() => cases.filter((entry) => finishedSlugSet.has(entry.slug)), [cases, finishedSlugSet]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-6 py-8">
      <h1 className="text-3xl font-bold text-pink-800">Must-Know International Law Cases</h1>
      <p className="text-sm text-pink-700">
        Curated corpus: {cases.length} cases · {activeCases.length} remaining · {finishedCases.length} finished
      </p>
      <div className="grid gap-3">
        {activeCases.map((entry) => (
          <div key={entry.id} className="card p-4 transition hover:border-pink-500">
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
              Take quiz for this case
            </Link>
          </div>
        ))}
      </div>
      <section className="mt-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold text-pink-800">Finished</h2>
        {finishedCases.length === 0 ? (
          <p className="text-sm text-pink-700">No finished cases yet. Complete a case quiz to add one here.</p>
        ) : (
          <div className="grid gap-3">
            {finishedCases.map((entry) => (
              <div key={entry.id} className="card p-4">
                <Link href={`/cases/${entry.slug}`} className="block">
                  <h3 className="text-lg font-semibold text-pink-800">{entry.title}</h3>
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
      </section>
    </main>
  );
}
