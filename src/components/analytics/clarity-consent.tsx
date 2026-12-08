"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  clarityUrlAllowed,
  privateBrowser,
  readConsent,
  saveConsent,
  syncClarity,
  type ConsentChoice,
} from "@/lib/analytics/clarity-browser";
import styles from "./clarity-consent.module.css";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("ae-clarity-consent", listener);
  window.addEventListener("focus", listener);
  const timer = window.setInterval(listener, 60_000);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("ae-clarity-consent", listener);
    window.removeEventListener("focus", listener);
    window.clearInterval(timer);
  };
}
function snapshot() {
  if (!clarityUrlAllowed(new URL(location.href)) || privateBrowser())
    return "disabled";
  return readConsent() || "unknown";
}

export function ClarityConsent({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const status = useSyncExternalStore(subscribe, snapshot, () => "disabled");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    syncClarity(projectId, status === "granted" ? "granted" : "denied");
  }, [projectId, status, pathname]);

  if (!projectId || status === "disabled") return null;
  const choose = (choice: ConsentChoice) => {
    const saved = saveConsent(choice);
    setError(!saved);
    if (saved) {
      setOpen(false);
      // Fully unload the recorder on withdrawal; restart only in a fresh document.
      if (window.__aeClarity) {
        syncClarity(projectId, choice);
        if (window.__aeClarity.stopped) window.location.reload();
      }
    }
  };
  return (
    <aside
      className={styles.container}
      aria-label="Clarity privacy choices"
      data-clarity-mask="true"
    >
      {open || status === "unknown" ? (
        <section
          className={styles.panel}
          aria-label="Optional session analytics"
        >
          <h2>Help improve Ask &amp; Explore</h2>
          <p>
            May we use Microsoft Clarity cookies, heatmaps and session
            recordings to understand how you use this site? Page content is
            masked and Microsoft advertising consent stays off. This optional
            choice applies to Clarity only.{" "}
            <Link href="/privacy">Privacy policy</Link>
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => choose("denied")}>
              Decline Clarity
            </button>
            <button type="button" onClick={() => choose("granted")}>
              Allow Clarity
            </button>
            {status !== "unknown" && (
              <button type="button" onClick={() => setOpen(false)}>
                Close
              </button>
            )}
          </div>
          {error && (
            <p role="alert">
              Your choice could not be saved. Clarity remains off. Enable
              browser storage to save a preference.
            </p>
          )}
        </section>
      ) : (
        <button
          className={styles.settings}
          type="button"
          onClick={() => setOpen(true)}
        >
          Clarity privacy settings
        </button>
      )}
    </aside>
  );
}
