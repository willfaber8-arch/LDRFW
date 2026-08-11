"use client";

import { useEffect, useState } from "react";

type PromptState = {
  dateKey: string;
  prompt: string;
  myAnswer: string | null;
  partnerAnswer: string | null;
  partnerHasAnswered: boolean;
  streak: number;
};

export default function DailyPrompt() {
  const [state, setState] = useState<PromptState | null>(null);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/prompt");
    if (res.ok) setState(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/prompt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: draft }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error || "Couldn't save that.");
      setSubmitting(false);
      return;
    }
    setDraft("");
    setSubmitting(false);
    await load();
  }

  if (!state) {
    return <div className="card h-40 animate-pulse px-6 py-6" />;
  }

  return (
    <div className="card px-6 py-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg text-ink">Today&apos;s question</h2>
        {state.streak > 0 && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-amber-800">
            🔥 {state.streak} day{state.streak === 1 ? "" : "s"}
          </span>
        )}
      </div>
      <p className="mt-2 font-serif text-base text-ink">{state.prompt}</p>

      {state.myAnswer === null ? (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          <textarea
            className="input min-h-[80px] resize-y"
            placeholder="Your answer stays hidden until you both answer…"
            value={draft}
            maxLength={2000}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex items-center gap-3">
            <button className="btn-primary" type="submit" disabled={submitting || !draft.trim()}>
              {submitting ? "Saving…" : "Answer"}
            </button>
            {error && <span className="text-sm text-ember-600">{error}</span>}
          </div>
        </form>
      ) : state.partnerAnswer === null ? (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
          <p className="text-sm text-ink-soft">Your answer:</p>
          <p className="mt-1 text-ink">{state.myAnswer}</p>
          <p className="mt-3 text-sm text-ink-soft">
            {state.partnerHasAnswered ? "Revealing…" : "Waiting on your partner to answer too."}
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
            <p className="text-xs text-ink-soft">You</p>
            <p className="mt-1 text-ink">{state.myAnswer}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-white/60 px-4 py-3">
            <p className="text-xs text-ink-soft">Them</p>
            <p className="mt-1 text-ink">{state.partnerAnswer}</p>
          </div>
        </div>
      )}
    </div>
  );
}
