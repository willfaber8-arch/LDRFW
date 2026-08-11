"use client";

import { useEffect, useState } from "react";
import { getCountdownBreakdown, countdownMilestoneMessage } from "@/lib/milestones";

export default function CountdownDisplay({
  reunionDate,
  size = "large",
}: {
  reunionDate: string; // ISO date
  size?: "large" | "compact";
}) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    // Avoid a server/client mismatch flash — render nothing until mounted.
    return <div className="h-24 animate-pulse rounded-xl2 bg-amber-100/60" />;
  }

  const target = new Date(reunionDate);
  const { days, hours, minutes, isPast } = getCountdownBreakdown(target, now);

  if (isPast) {
    return (
      <div className="text-center">
        <p className="font-serif text-3xl font-medium text-ember-600 sm:text-4xl">You&apos;re together. 🎉</p>
        <p className="mt-1 text-sm text-ink-soft">This date has already passed — update it when you set a new one.</p>
      </div>
    );
  }

  const units = [
    { value: days, label: days === 1 ? "day" : "days" },
    { value: hours, label: hours === 1 ? "hour" : "hours" },
    { value: minutes, label: minutes === 1 ? "min" : "min" },
  ];

  if (size === "compact") {
    return (
      <div className="flex items-baseline gap-3">
        {units.map((u) => (
          <span key={u.label} className="flex items-baseline gap-1">
            <span className="font-mono text-2xl font-semibold text-ember-600">{u.value}</span>
            <span className="text-xs text-ink-soft">{u.label}</span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="flex items-end justify-center gap-4 sm:gap-8">
        {units.map((u) => (
          <div key={u.label} className="flex flex-col items-center">
            <span className="font-mono text-5xl font-semibold tabular-nums text-ember-600 sm:text-6xl">
              {String(u.value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-xs uppercase tracking-wide text-ink-soft">{u.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 font-serif text-lg text-ink-soft">{countdownMilestoneMessage(days)}</p>
    </div>
  );
}
