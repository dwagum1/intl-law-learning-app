"use client";

import { FormEvent, useState } from "react";
import { AssistantAnswer } from "@/lib/types";

export default function AssistantPage() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AssistantAnswer | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const body = (await response.json()) as AssistantAnswer;
    setResult(body);
    setLoading(false);
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-8">
      <h1 className="text-3xl font-bold text-pink-800">Claude Chat</h1>
      <p className="text-sm text-pink-700">
        Chat freely with Claude about international law and related topics.
      </p>
      <form onSubmit={submit} className="card p-4">
        <textarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          className="min-h-24 w-full rounded-md border border-pink-300 p-3 text-sm outline-none"
          placeholder="Ask about a case, doctrine, or legal principle..."
        />
        <button
          type="submit"
          className="mt-3 rounded-md bg-pink-600 px-4 py-2 font-semibold text-white"
          disabled={loading}
        >
          {loading ? "Thinking..." : "Ask Assistant"}
        </button>
      </form>
      {result && (
        <section className="card p-4">
          <p className="font-semibold text-pink-800">Confidence: {result.confidence}</p>
          <p className="mt-2 text-sm">{result.answer}</p>
          <h2 className="mt-4 font-semibold text-pink-800">Sources</h2>
          <ul className="mt-2 grid gap-2 text-sm">
            {result.sources.length === 0 && <li>No linked sources for this free chat response.</li>}
            {result.sources.map((source) => (
              <li key={source.caseId ?? source.sourceId ?? source.title} className="rounded-md border border-pink-200 p-2">
                {source.title}
                {(source.court || source.year) && (
                  <span>
                    {" "}
                    ({source.court ?? "Source"}, {source.year ?? "n.d."})
                  </span>
                )}
                {source.url && (
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="ml-2 underline">
                    Source
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
