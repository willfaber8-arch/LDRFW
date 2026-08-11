"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { COMMON_TIMEZONES } from "@/lib/timezone";
import { ACCENT_OPTIONS, accentTheme } from "@/lib/colors";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function hourLabel(h: number) {
  const period = h < 12 ? "AM" : "PM";
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${period}`;
}

export default function ProfileForm({
  initialName,
  initialTimezone,
  initialAccentColor,
  initialAwakeStart,
  initialAwakeEnd,
}: {
  initialName: string;
  initialTimezone: string;
  initialAccentColor: string;
  initialAwakeStart: number;
  initialAwakeEnd: number;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [timezone, setTimezone] = useState(initialTimezone);
  const [accentColor, setAccentColor] = useState(initialAccentColor);
  const [awakeStart, setAwakeStart] = useState(initialAwakeStart);
  const [awakeEnd, setAwakeEnd] = useState(initialAwakeEnd);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const zoneOptions = Array.from(new Set([timezone, ...COMMON_TIMEZONES]));

  function detectTimezone() {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setTimezone(detected);
    } catch {
      // Intl not available — silently ignore, manual selection still works.
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, timezone, accentColor, awakeStart, awakeEnd }),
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
    <form onSubmit={submit} className="card flex flex-col gap-5 px-6 py-6">
      <div>
        <label className="label" htmlFor="name">
          Your name
        </label>
        <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
      </div>

      <div>
        <label className="label" htmlFor="timezone">
          Your time zone
        </label>
        <div className="flex gap-2">
          <select id="timezone" className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
            {zoneOptions.map((tz) => (
              <option key={tz} value={tz}>
                {tz.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <button type="button" onClick={detectTimezone} className="btn-secondary whitespace-nowrap">
            Use current
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-soft">Update this when you&apos;re traveling so times stay accurate.</p>
      </div>

      <div>
        <p className="label">Accent color</p>
        <div className="flex gap-2">
          {ACCENT_OPTIONS.map((opt) => {
            const theme = accentTheme(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAccentColor(opt.value)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  accentColor === opt.value ? "border-ink/40 bg-amber-50" : "border-amber-200 hover:bg-amber-50"
                }`}
              >
                <span className={`h-3 w-3 rounded-full ${theme.dot}`} />
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1 text-xs text-ink-soft">Used to tell your journal entries apart at a glance.</p>
      </div>

      <div>
        <p className="label">Usual awake hours</p>
        <div className="flex items-center gap-2">
          <select
            className="input"
            value={awakeStart}
            onChange={(e) => setAwakeStart(Number(e.target.value))}
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {hourLabel(h)}
              </option>
            ))}
          </select>
          <span className="text-ink-soft">to</span>
          <select className="input" value={awakeEnd} onChange={(e) => setAwakeEnd(Number(e.target.value))}>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {hourLabel(h)}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-1 text-xs text-ink-soft">Used by the call-window finder on the Time zones page.</p>
      </div>

      <div className="flex items-center gap-3">
        <button className="btn-primary" type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save changes"}
        </button>
        {saved && !isPending && <span className="text-sm text-moss-500">Saved.</span>}
        {error && <span className="text-sm text-ember-600">{error}</span>}
      </div>
    </form>
  );
}
