"use client";

import { useEffect, useState } from "react";
import { formatNowInZone, formatDateInZone, hourGapLabel } from "@/lib/timezone";
import { accentTheme } from "@/lib/colors";

type SnapshotUser = {
  id: string;
  name: string;
  timezone: string;
  accentColor: string;
};

export default function TimeZoneSnapshot({
  user,
  partner,
}: {
  user: SnapshotUser;
  partner: SnapshotUser | null;
}) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  if (!partner) {
    return (
      <p className="text-sm text-ink-soft">
        Waiting on your partner to join — once they sign up, you&apos;ll see both your clocks here.
      </p>
    );
  }

  const people = [user, partner];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {people.map((p) => {
          const theme = accentTheme(p.accentColor);
          return (
            <div key={p.id} className={`rounded-xl border border-amber-200/70 ${theme.chipBg} px-3 py-2.5`}>
              <p className={`text-xs font-medium ${theme.chipText}`}>{p.name.split(" ")[0]}</p>
              <p className="font-mono text-xl font-semibold text-ink">{formatNowInZone(p.timezone)}</p>
              <p className="text-[11px] text-ink-soft">{formatDateInZone(p.timezone)}</p>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-ink-soft">{hourGapLabel(user.timezone, partner.timezone)}</p>
    </div>
  );
}
