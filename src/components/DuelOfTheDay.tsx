"use client";

import { useEffect, useState } from "react";

type Question = { index: number; text: string; options: string[]; type: "trivia" | "match" };
type Result = {
  index: number;
  myAnswerIndex: number;
  partnerAnswerIndex: number;
  correctIndex: number | null;
  matched: boolean;
  point: boolean;
};
type DuelState = {
  dateKey: string;
  questions: Question[];
  myAnswers: Record<number, string>;
  iAmComplete: boolean;
  partnerComplete: boolean;
  results: Result[] | null;
  score: { points: number; total: number } | null;
};

export default function DuelOfTheDay() {
  const [state, setState] = useState<DuelState | null>(null);
  const [submittingIndex, setSubmittingIndex] = useState<number | null>(null);

  async function load() {
    const res = await fetch("/api/duel");
    if (res.ok) setState(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function answer(questionIndex: number, answerIndex: number) {
    setSubmittingIndex(questionIndex);
    await fetch("/api/duel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionIndex, answerIndex }),
    });
    setSubmittingIndex(null);
    await load();
  }

  if (!state) {
    return <div className="card h-40 animate-pulse px-6 py-6" />;
  }

  return (
    <div className="card px-6 py-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg text-ink">Duel of the Day</h2>
        {state.score && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-amber-800">
            {state.score.points}/{state.score.total} matched
          </span>
        )}
      </div>
      <p className="mt-0.5 text-sm text-ink-soft">A mix of trivia and &quot;would you pick the same thing&quot;.</p>

      <div className="mt-4 flex flex-col gap-4">
        {state.questions.map((q) => {
          const myAnswer = state.myAnswers[q.index];
          const result = state.results?.find((r) => r.index === q.index);

          return (
            <div key={q.index} className="rounded-xl border border-amber-200 bg-white/50 px-4 py-3">
              <p className="text-sm text-ink">{q.text}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {q.options.map((opt, i) => {
                  const isMine = myAnswer !== undefined && Number(myAnswer) === i;
                  const isCorrect = result && result.correctIndex === i;
                  const isPartners = result && result.partnerAnswerIndex === i;

                  let extra = "border-amber-200 text-ink-soft hover:bg-amber-50";
                  if (result) {
                    if (q.type === "trivia" && isCorrect) extra = "border-moss-400 bg-moss-100 text-moss-600";
                    else if (isMine) extra = "border-amber-300 bg-amber-100 text-amber-800";
                  } else if (isMine) {
                    extra = "border-ember-300 bg-ember-500/10 text-ember-600";
                  }

                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={myAnswer !== undefined || submittingIndex === q.index}
                      onClick={() => answer(q.index, i)}
                      className={`rounded-full border px-3 py-1 text-xs transition ${extra}`}
                    >
                      {opt}
                      {result && isPartners && !isMine ? " · them" : ""}
                    </button>
                  );
                })}
              </div>
              {myAnswer !== undefined && !result && (
                <p className="mt-2 text-xs text-ink-soft">
                  {state.partnerComplete ? "Revealing…" : "Waiting on your partner to finish."}
                </p>
              )}
              {result && (
                <p className="mt-2 text-xs text-ink-soft">
                  {q.type === "trivia"
                    ? result.point
                      ? "You got it right ✨"
                      : "Not quite — correct answer highlighted."
                    : result.matched
                      ? "You matched! 🎉"
                      : "Different picks this time."}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
