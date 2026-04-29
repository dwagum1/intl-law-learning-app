import { searchCases } from "@/lib/services";

interface SearchProps {
  searchParams: Promise<{
    q?: string;
    topic?: string;
    court?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchProps) {
  const params = await searchParams;
  const q = params.q ?? "";
  const topic = params.topic ?? "";
  const court = params.court ?? "";
  const results = searchCases(q, topic || undefined, court || undefined);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-6 py-8">
      <h1 className="text-3xl font-bold text-pink-800">Search Cases</h1>
      <form className="card grid gap-3 p-4 md:grid-cols-4">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search case title or doctrine"
          className="rounded-md border border-pink-300 px-3 py-2 text-sm outline-none"
        />
        <input
          type="text"
          name="topic"
          defaultValue={topic}
          placeholder="Topic (e.g. Use of Force)"
          className="rounded-md border border-pink-300 px-3 py-2 text-sm outline-none"
        />
        <input
          type="text"
          name="court"
          defaultValue={court}
          placeholder="Court (e.g. ICJ)"
          className="rounded-md border border-pink-300 px-3 py-2 text-sm outline-none"
        />
        <button className="rounded-md bg-pink-600 px-3 py-2 font-medium text-white" type="submit">
          Search
        </button>
      </form>
      <p className="text-sm text-pink-700">{results.length} results</p>
      <div className="grid gap-3">
        {results.map((entry) => (
          <a key={entry.id} href={`/cases/${entry.slug}`} className="card p-4">
            <h2 className="font-semibold text-pink-800">{entry.title}</h2>
            <p className="text-sm">{entry.quickSummary}</p>
          </a>
        ))}
      </div>
    </main>
  );
}
