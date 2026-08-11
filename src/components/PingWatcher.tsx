"use client";

import { useEffect, useState } from "react";

type UnseenPing = {
  id: string;
  createdAt: string;
  sender: { name: string; accentColor: string };
};

/** Polls for an unseen "thinking of you" ping from your partner and shows a banner. */
export default function PingWatcher() {
  const [ping, setPing] = useState<UnseenPing | null>(null);
  const [dismissing, setDismissing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const res = await fetch("/api/ping");
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.latestUnseen) setPing(data.latestUnseen);
      } catch {
        // Network hiccup — just try again next interval.
      }
    }

    check();
    const id = setInterval(check, 20_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  async function dismiss() {
    setDismissing(true);
    await fetch("/api/ping/seen", { method: "POST" }).catch(() => {});
    setPing(null);
    setDismissing(false);
  }

  if (!ping) return null;

  return (
    <div className="fixed inset-x-0 top-24 z-30 flex justify-center px-4 sm:top-16">
      <div className="flex items-center gap-3 rounded-full border border-amber-300 bg-amber-100/95 px-5 py-2.5 shadow-soft backdrop-blur">
        <span className="text-lg" aria-hidden>
          💛
        </span>
        <span className="text-sm text-amber-900">
          <strong>{ping.sender.name.split(" ")[0]}</strong> is thinking of you.
        </span>
        <button
          onClick={dismiss}
          disabled={dismissing}
          type="button"
          className="rounded-full px-2 text-xs text-amber-800/70 hover:text-amber-900"
        >
          dismiss
        </button>
      </div>
    </div>
  );
}
