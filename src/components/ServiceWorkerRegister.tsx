"use client";

import { useEffect } from "react";
import { registerServiceWorker } from "@/lib/push-client";

/** Silently registers the service worker on app load so push works once the user opts in. */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return null;
}
