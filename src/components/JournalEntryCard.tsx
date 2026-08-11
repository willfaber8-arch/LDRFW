"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DateTime } from "luxon";
import { accentTheme, MOOD_TAGS } from "@/lib/colors";

export type JournalEntryWithRelations = {
  id: string;
  content: string;
  moodTag: string | null;
  createdAt: Date | string;
  author: { id: string; name: string; accentColor: string };
  reactions: { id: string; type: string; user: { id: string; name: string } }[];
};

const DELETE_GRACE_PERIOD_MS = 15 * 60 * 1000;

export default function JournalEntryCard({
  entry,
  currentUserId,
  compact = false,
}: {
  entry: JournalEntryWithRelations;
  currentUserId: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const theme = accentTheme(entry.author.accentColor);
  const createdAt = useMemo(
    () => (typeof entry.createdAt === "string" ? DateTime.fromISO(entry.createdAt) : DateTime.fromJSDate(entry.createdAt)),
    [entry.createdAt]
  );
  const isOwn = entry.author.id === currentUserId;
  const withinGracePeriod = Date.now() - createdAt.toMillis() < DELETE_GRACE_PERIOD_MS;
  const heartCount = entry.reactions.filter((r) => r.type === "heart").length;
  const iReacted = entry.reactions.some((r) => r.type === "heart" && r.user.id === currentUserId);
  const mood = MOOD_TAGS.find((m) => m.value === entry.moodTag);

  function toggleReaction() {
    startTransition(async () => {
      setError(null);
      const res = await fetch(`/api/journal/${entry.id}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "heart" }),
      });
      if (!res.ok) {
        setError("Couldn't save that reaction.");
        return;
      }
      router.refresh();
    });
  }

  function deleteEntry() {
    if (!confirm("Delete this entry? This can't be undone.")) return;
    startTransition(async () => {
      setError(null);
      const res = await fetch(`/api/journal/${entry.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || "Couldn't delete that entry.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <article className={`card ${compact ? "px-4 py-3" : "px-5 py-4"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${theme.dot}`} aria-hidden />
          <span className="text-sm font-medium text-ink">{entry.author.name.split(" ")[0]}</span>
          <span className="text-xs text-ink-soft">·</span>
          <span className="text-xs text-ink-soft" title={createdAt.toFormat("cccc, LLLL d 'at' h:mm a")}>
            {createdAt.toRelative()}
          </span>
          {mood && (
            <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
              {mood.emoji} {mood.label}
            </span>
          )}
        </div>
        {isOwn && withinGracePeriod && !compact && (
          <button
            onClick={deleteEntry}
            disabled={isPending}
            className="text-xs text-ink-soft underline decoration-dotted hover:text-ember-600"
            type="button"
          >
            Delete
          </button>
        )}
      </div>

      <p className={`mt-2 whitespace-pre-wrap text-ink ${compact ? "line-clamp-3 text-sm" : ""}`}>{entry.content}</p>

      {!compact && (
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={toggleReaction}
            disabled={isPending}
            type="button"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition ${
              iReacted
                ? "border-ember-300 bg-ember-500/10 text-ember-600"
                : "border-amber-200 text-ink-soft hover:bg-amber-50"
            }`}
          >
            <span aria-hidden>{iReacted ? "♥" : "♡"}</span>
            <span>{heartCount > 0 ? heartCount : "React"}</span>
          </button>
          {error && <span className="text-xs text-ember-600">{error}</span>}
        </div>
      )}
    </article>
  );
}
