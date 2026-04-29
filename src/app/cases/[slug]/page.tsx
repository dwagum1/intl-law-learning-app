import { getCaseById } from "@/lib/services";
import Link from "next/link";
import { notFound } from "next/navigation";

interface CaseDetailProps {
  params: Promise<{ slug: string }>;
}

export default async function CaseDetailPage({ params }: CaseDetailProps) {
  const { slug } = await params;
  const entry = getCaseById(slug);

  if (!entry) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-6 py-8">
      <section className="card p-6">
        <h1 className="text-3xl font-bold text-pink-800">{entry.title}</h1>
        <p className="mt-2 text-sm text-pink-700">
          {entry.court} · {entry.year} · {entry.jurisdiction}
        </p>
        <div className="mt-4 rounded-md bg-pink-50 p-4 text-sm leading-6 whitespace-pre-line">{entry.quickSummary}</div>

        <details className="mt-5 rounded-md border border-pink-200 bg-white">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-pink-700">
            Show in-depth summary (about one page)
          </summary>
          <div className="border-t border-pink-200 px-4 py-6 md:px-6 md:py-7">
            <h2 className="text-xl font-semibold text-pink-800 md:text-2xl">In-depth summary</h2>
            <p className="mt-4 max-w-prose text-lg leading-8 text-stone-900 whitespace-pre-line md:text-xl md:leading-9">
              {entry.inDepthSummary}
            </p>
          </div>
        </details>

        <details className="mt-4 rounded-md border border-pink-200 bg-white">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-pink-700">
            Show further analysis
          </summary>
          <div className="border-t border-pink-200 px-4 py-5 md:px-5">
            <h2 className="text-lg font-semibold text-pink-800 md:text-xl">Further analysis</h2>
            <p className="mt-3 max-w-prose text-base leading-7 text-stone-800 whitespace-pre-line md:text-lg md:leading-8">
              {entry.deepSummary}
            </p>
          </div>
        </details>
      </section>

      <section className="card p-6">
        <h3 className="font-semibold text-pink-800">Facts</h3>
        <p className="mt-1 text-sm">{entry.facts}</p>
        <h3 className="mt-4 font-semibold text-pink-800">Issues</h3>
        <p className="mt-1 text-sm">{entry.issues}</p>
        <h3 className="mt-4 font-semibold text-pink-800">Holding</h3>
        <p className="mt-1 text-sm">{entry.holding}</p>
        <h3 className="mt-4 font-semibold text-pink-800">Rule</h3>
        <p className="mt-1 text-sm">{entry.rule}</p>
        <h3 className="mt-4 font-semibold text-pink-800">Reasoning</h3>
        <p className="mt-1 text-sm">{entry.reasoning}</p>
        <h3 className="mt-4 font-semibold text-pink-800">Why It Matters</h3>
        <p className="mt-1 text-sm">{entry.significance}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/quiz?caseId=${encodeURIComponent(entry.slug)}`}
            className="rounded-md bg-pink-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Take quiz for this case
          </Link>
        </div>
      </section>
    </main>
  );
}
