"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MOOD_TAGS } from "@/lib/colors";

export default function JournalComposer() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, moodTag: mood }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || "Couldn't post that — try again.");
        return;
      }
      setContent("");
      setMood(null);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-3 px-5 py-4">
      <textarea
        className="input min-h-[96px] resize-y"
        placeholder="What's today been like? Anything you want to remember, or just want them to know…"
        value={content}
        maxLength={5000}
        onChange={(e) => setContent(e.target.value)}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        {MOOD_TAGS.map((tag) => (
          <button
            key={tag.value}
            type="button"
            onClick={() => setMood(mood === tag.value ? null : tag.value)}
            className={`rounded-full border px-2.5 py-1 text-xs transition ${
              mood === tag.value
                ? "border-ember-300 bg-ember-500/10 text-ember-600"
                : "border-amber-200 text-ink-soft hover:bg-amber-50"
            }`}
          >
            {tag.emoji} {tag.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-soft">
          Entries are shared with your partner and can&apos;t be edited — you can delete within 15 minutes.
        </p>
        <button className="btn-primary" type="submit" disabled={isPending || !content.trim()}>
          {isPending ? "Posting…" : "Post entry"}
        </button>
      </div>
      {error && <p className="text-sm text-ember-600">{error}</p>}
    </form>
  );
}
