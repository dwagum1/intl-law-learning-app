"use client";

import { useState } from "react";

function getStreak(lastComplete: string | null): number {
  if (!lastComplete) {
    return 0;
  }
  const today = new Date();
  const target = new Date(lastComplete);
  const delta = Math.floor((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
  if (delta === 0) {
    return 1;
  }
  if (delta === 1) {
    return 2;
  }
  return 0;
}

export default function ProgressPage() {
  const [xp] = useState(() => {
    if (typeof window === "undefined") {
      return 0;
    }
    return Number(localStorage.getItem("intl-law-xp") ?? "0");
  });
  const [lastComplete] = useState<string | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }
    return localStorage.getItem("intl-law-last-complete");
  });

  const streak = getStreak(lastComplete);
  const level = Math.floor(xp / 100) + 1;
  const completedCases = Math.floor(xp / 30);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-8">
      <h1 className="text-3xl font-bold text-pink-800">Learning Progress</h1>
      <section className="grid gap-3 md:grid-cols-3">
        <article className="card p-4">
          <p className="text-sm text-pink-700">XP</p>
          <p className="text-2xl font-bold text-pink-800">{xp}</p>
        </article>
        <article className="card p-4">
          <p className="text-sm text-pink-700">Level</p>
          <p className="text-2xl font-bold text-pink-800">{level}</p>
        </article>
        <article className="card p-4">
          <p className="text-sm text-pink-700">Streak</p>
          <p className="text-2xl font-bold text-pink-800">{streak} day(s)</p>
        </article>
      </section>
      <section className="card p-5">
        <h2 className="text-xl font-semibold text-pink-800">Mastery Snapshot</h2>
        <p className="mt-2 text-sm">
          Estimated completed cases: {completedCases}. Keep finishing daily quizzes to improve weak topics and maintain momentum.
        </p>
      </section>
    </main>
  );
}
