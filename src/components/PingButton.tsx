"use client";

import { useState } from "react";

export default function PingButton() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function send() {
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/ping", { method: "POST" });
      if (res.ok) {
        setStatus("sent");
        setTimeout(() => setStatus("idle"), 2500);
      } else {
        setStatus("idle");
      }
    } catch {
      setStatus("idle");
    }
  }

  return (
    <button
      onClick={send}
      disabled={status === "sending"}
      type="button"
      title="Send a 'thinking of you' ping"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-white/60 text-base transition hover:bg-amber-50 disabled:opacity-60"
    >
      {status === "sent" ? "💛" : "🤍"}
    </button>
  );
}
