"use client";

import { FormEvent, useState } from "react";
import { AssistantAnswer } from "@/lib/types";
import { usePathname } from "next/navigation";

type ChatTurn = {
  question: string;
  answer?: AssistantAnswer;
  error?: string;
};

export default function ClaudeChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const currentCaseSlug = pathname.startsWith("/cases/") ? decodeURIComponent(pathname.replace("/cases/", "").split("/")[0]) : null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || loading) {
      return;
    }

    setLoading(true);
    setQuestion("");
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: prompt, caseSlug: currentCaseSlug }),
      });
      const body = (await response.json()) as AssistantAnswer & { error?: string };
      if (!response.ok) {
        setHistory((prev) => [{ question: prompt, error: body.error ?? "Assistant error." }, ...prev]);
      } else {
        setHistory((prev) => [{ question: prompt, answer: body }, ...prev]);
      }
    } catch {
      setHistory((prev) => [{ question: prompt, error: "Network error. Please retry." }, ...prev]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <section className="w-[min(92vw,26rem)] rounded-xl border border-pink-300 bg-white shadow-xl">
          <header className="flex items-center justify-between border-b border-pink-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-pink-800">Claude International Law Assistant</h2>
            <button className="text-xs font-medium text-pink-700" onClick={() => setOpen(false)}>
              Close
            </button>
          </header>
          <div className="max-h-80 space-y-3 overflow-y-auto p-4">
            {history.length === 0 && (
              <p className="text-sm text-pink-700">
                Ask about international law cases, treaties, and doctrine. Responses are neutral, educational, and not legal advice.
              </p>
            )}
            {currentCaseSlug && (
              <p className="rounded-md bg-pink-50 p-2 text-xs text-pink-700">
                Case context detected: <span className="font-semibold">{currentCaseSlug}</span>
              </p>
            )}
            {history.map((turn, index) => (
              <article key={`${turn.question}-${index}`} className="rounded-md border border-pink-200 p-3">
                <p className="text-xs font-semibold uppercase text-pink-700">You</p>
                <p className="mt-1 text-sm">{turn.question}</p>
                {turn.error ? (
                  <p className="mt-2 text-sm text-rose-700">{turn.error}</p>
                ) : (
                  turn.answer && (
                    <>
                      <p className="mt-2 text-xs font-semibold uppercase text-pink-700">Assistant</p>
                      <p className="mt-1 text-sm whitespace-pre-line">{turn.answer.answer}</p>
                    </>
                  )
                )}
              </article>
            ))}
          </div>
          <form onSubmit={onSubmit} className="border-t border-pink-200 p-3">
            <textarea
              className="min-h-20 w-full rounded-md border border-pink-300 p-2 text-sm outline-none"
              placeholder="Ask about a case, treaty, or international law issue..."
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-md bg-pink-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-70"
            >
              {loading ? "Thinking..." : "Send"}
            </button>
          </form>
        </section>
      )}
      <button
        onClick={() => setOpen((value) => !value)}
        className="h-14 w-14 rounded-full bg-pink-600 text-2xl text-white shadow-lg"
        aria-label="Open Claude assistant"
        title="Open Claude assistant"
      >
        ?
      </button>
    </div>
  );
}
