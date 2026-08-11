"use client";

import { useEffect, useMemo, useState } from "react";
import { DateTime } from "luxon";
import { buildOverlapTimeline, type TimezoneUser } from "@/lib/timezone";
import { accentTheme } from "@/lib/colors";

export default function TimezoneOverlapBar({
  userA,
  userB,
  accentA,
  accentB,
  nameA,
  nameB,
}: {
  userA: TimezoneUser;
  userB: TimezoneUser;
  accentA: string;
  accentB: string;
  nameA: string;
  nameB: string;
}) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const timeline = useMemo(() => buildOverlapTimeline(userA, userB, DateTime.utc()), [userA, userB]);
  const overlapCount = timeline.filter((s) => s.overlap).length;
  const themeA = accentTheme(accentA);
  const themeB = accentTheme(accentB);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${themeA.dot}`} /> {nameA} awake
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${themeB.dot}`} /> {nameB} awake
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-moss-500" /> Good call window
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[720px] gap-0.5">
          {timeline.map((slot) => {
            let bg = "bg-amber-100/50";
            if (slot.overlap) bg = "bg-moss-400";
            else if (slot.awakeA) bg = `${themeA.dot} opacity-60`;
            else if (slot.awakeB) bg = `${themeB.dot} opacity-60`;

            return (
              <div key={slot.utc} className="flex flex-1 flex-col items-center gap-1" title={`${nameA}: ${slot.hourA} · ${nameB}: ${slot.hourB}`}>
                <div className={`h-12 w-full rounded-sm ${bg}`} />
                <span className="text-[9px] leading-none text-ink-soft">{slot.hourA.replace(" ", "")}</span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-sm text-ink-soft">
        {overlapCount > 0
          ? `${overlapCount} hour${overlapCount === 1 ? "" : "s"} of likely overlap in the next day.`
          : "No overlap found in the next 24 hours — one of you may need to stay up a little later or wake up a little earlier."}
      </p>
    </div>
  );
}
