"use client";
import { useEffect } from "react";

// Registers the service worker (public/sw.js) so the app can be installed and open offline.
// It only runs in the real (production) build, so it does not confuse local development.
export default function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error) => console.error("Service worker failed:", error));
    }
  }, []);

  return null;
}
