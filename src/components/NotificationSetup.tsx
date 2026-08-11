"use client";

import { useEffect, useState } from "react";
import { getExistingSubscription, subscribeToPush, unsubscribeFromPush } from "@/lib/push-client";

export default function NotificationSetup() {
  const [subscribed, setSubscribed] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
      setSupported(false);
      setSubscribed(false);
      return;
    }
    getExistingSubscription().then((sub) => setSubscribed(Boolean(sub)));
  }, []);

  async function enable() {
    setBusy(true);
    setError(null);
    const result = await subscribeToPush();
    if (result.ok) {
      setSubscribed(true);
    } else {
      setError(result.error || "Something went wrong.");
    }
    setBusy(false);
  }

  async function disable() {
    setBusy(true);
    await unsubscribeFromPush();
    setSubscribed(false);
    setBusy(false);
  }

  if (!supported) {
    return <p className="text-sm text-ink-soft">Notifications aren&apos;t supported in this browser.</p>;
  }

  if (subscribed === null) {
    return <p className="text-sm text-ink-soft">Checking notification status…</p>;
  }

  return (
    <div>
      {subscribed ? (
        <div className="flex items-center gap-3">
          <span className="text-sm text-moss-500">Notifications are on for this device.</span>
          <button onClick={disable} disabled={busy} type="button" className="btn-ghost">
            Turn off
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <button onClick={enable} disabled={busy} type="button" className="btn-secondary">
            {busy ? "Enabling…" : "Enable notifications"}
          </button>
          <span className="text-xs text-ink-soft">Pings, milestones, and gentle reminders — on this device only.</span>
        </div>
      )}
      {error && <p className="mt-2 text-sm text-ember-600">{error}</p>}
    </div>
  );
}
