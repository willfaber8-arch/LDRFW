"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function CountdownEditor({
  reunionDate,
  relationshipStartDate,
  note,
}: {
  reunionDate: string | null;
  relationshipStartDate: string | null;
  note: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [reunion, setReunion] = useState(toDateInputValue(reunionDate));
  const [start, setStart] = useState(toDateInputValue(relationshipStartDate));
  const [noteValue, setNoteValue] = useState(note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await fetch("/api/relationship", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reunionDate: reunion ? new Date(`${reunion}T00:00:00`).toISOString() : null,
          relationshipStartDate: start ? new Date(`${start}T00:00:00`).toISOString() : null,
          note: noteValue,
        }),
      });
      if (!res.ok) {
        setError("Couldn't save that — try again.");
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-4 px-6 py-6">
      <div>
        <label className="label" htmlFor="reunion">
          Next reunion date
        </label>
        <input
          id="reunion"
          type="date"
          className="input"
          value={reunion}
          onChange={(e) => setReunion(e.target.value)}
        />
      </div>

      <div>
        <label className="label" htmlFor="start">
          Relationship start date <span className="font-normal text-ink-soft/70">(optional, for your &ldquo;days together&rdquo; count)</span>
        </label>
        <input
          id="start"
          type="date"
          className="input"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </div>

      <div>
        <label className="label" htmlFor="note">
          Note <span className="font-normal text-ink-soft/70">(optional — e.g. &ldquo;flights not booked yet&rdquo;)</span>
        </label>
        <input
          id="note"
          type="text"
          className="input"
          maxLength={200}
          value={noteValue}
          onChange={(e) => setNoteValue(e.target.value)}
          placeholder="Anything worth remembering about this plan"
        />
      </div>

      <div className="flex items-center gap-3">
        <button className="btn-primary" type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save"}
        </button>
        {saved && !isPending && <span className="text-sm text-moss-500">Saved.</span>}
        {error && <span className="text-sm text-ember-600">{error}</span>}
      </div>
    </form>
  );
}
