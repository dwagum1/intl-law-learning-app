import { getDailyCase } from "@/lib/services";
import Link from "next/link";

export default function Home() {
  const daily = getDailyCase();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <section className="card p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-pink-600">Case You Should Know Today</p>
        <h1 className="mt-2 text-3xl font-bold text-pink-800">{daily.title}</h1>
        <p className="mt-2 text-sm text-pink-700">
          {daily.court} · {daily.year} · {daily.topics.join(", ")}
        </p>
        <p className="mt-4 text-base">{daily.quickSummary}</p>
        <div className="mt-4 flex gap-3">
          <Link href={`/cases/${daily.slug}`} className="rounded-md bg-pink-600 px-4 py-2 font-medium text-white">
            Open Case
          </Link>
          <Link href="/quiz" className="rounded-md border border-pink-400 px-4 py-2 font-medium text-pink-700">
            Daily Quiz
          </Link>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/search" className="card p-5">
          <h2 className="text-xl font-semibold text-pink-800">Search Cases</h2>
          <p className="mt-2 text-sm">Find cases by title, court, and doctrine keyword.</p>
        </Link>
        <Link href="/assistant" className="card p-5">
          <h2 className="text-xl font-semibold text-pink-800">AI Assistant</h2>
          <p className="mt-2 text-sm">Ask questions and get strict citation-grounded answers.</p>
        </Link>
        <Link href="/cases" className="card p-5">
          <h2 className="text-xl font-semibold text-pink-800">Case Library</h2>
          <p className="mt-2 text-sm">Browse the must-know international law case list.</p>
        </Link>
        <Link href="/progress" className="card p-5">
          <h2 className="text-xl font-semibold text-pink-800">Progress</h2>
          <p className="mt-2 text-sm">Track streaks, mastery, and completed learning sessions.</p>
        </Link>
      </section>
    </main>
  );
}
