"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  privateBrowser,
  readConsent,
  readCookiePreferences,
  saveCookiePreferences,
  subscribeConsent,
  syncClarity,
  type CookiePreferences,
} from "@/lib/analytics/clarity-browser";
import styles from "./clarity-consent.module.css";

function snapshot() {
  const preferences = readCookiePreferences();
  return preferences ? `${preferences.analytics}` : "unknown";
}

export function ClarityConsent({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const status = useSyncExternalStore(
    subscribeConsent,
    snapshot,
    () => "loading",
  );
  const [open, setOpen] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    analytics: false,
  });
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const settings = useRef<HTMLElement | null>(null);
  useEffect(() => {
    syncClarity(projectId, readConsent());
  }, [projectId, status, pathname]);
  const wasVisible = useRef(false);
  useEffect(() => {
    if (open) heading.current?.focus();
    else if (wasVisible.current && status !== "unknown" && status !== "loading")
      settings.current?.focus();
    wasVisible.current = open || status === "unknown";
  }, [open, status]);

  const choose = (choice: CookiePreferences) => {
    const saved = saveCookiePreferences(
      privateBrowser() ? { analytics: false } : choice,
    );
    setError(!saved);
    if (saved) {
      setOpen(false);
      settings.current?.focus();
      // Fully unload the recorder on withdrawal; restart only in a fresh document.
      if (window.__aeClarity) {
        syncClarity(projectId, readConsent());
        if (window.__aeClarity.stopped) window.location.reload();
      }
    }
  };
  useEffect(() => {
    const reopen = () => {
      settings.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setPreferences(
        privateBrowser()
          ? { analytics: false }
          : readCookiePreferences() || { analytics: false },
      );
      setError(false);
      setOpen(true);
    };
    window.addEventListener("ae-open-cookie-settings", reopen);
    return () => window.removeEventListener("ae-open-cookie-settings", reopen);
  }, []);
  const customize = () => {
    setPreferences(
      privateBrowser()
        ? { analytics: false }
        : readCookiePreferences() || { analytics: false },
    );
    setError(false);
    setOpen(true);
  };
  if (status === "loading" || (!open && status !== "unknown")) return null;
  return (
    <aside
      className={styles.container}
      aria-label="Cookie consent"
      data-clarity-mask="true"
    >
      {open || status === "unknown" ? (
        <section
          className={styles.panel}
          aria-labelledby="cookie-consent-title"
        >
          <span className={styles.eyebrow}>YOUR PRIVACY, YOUR CHOICE</span>
          <h2 id="cookie-consent-title" ref={heading} tabIndex={-1}>
            {open ? "Cookie preferences" : "Make yourself at home"}
          </h2>
          <p>
            We use essential storage to keep this site working. With your
            permission, Google Analytics and Microsoft Clarity help us
            understand how this site is used. Accept all or customize your
            analytics choice. To decline analytics cookies, leave Analytics off
            and save your preferences. Advertising preferences are managed
            separately by Google AdSense.{" "}
            <Link prefetch={false} href="/privacy">
              Privacy policy
            </Link>
          </p>
          {open && (
            <div className={styles.preferences}>
              <div className={styles.category}>
                <div>
                  <strong>Essential</strong>
                  <p>
                    Site features, security, and remembering your cookie
                    choices.
                  </p>
                </div>
                <span className={styles.badge}>Always on</span>
              </div>
              <label className={styles.category}>
                <div>
                  <strong>Analytics</strong>
                  <p>
                    Google Analytics and Microsoft Clarity heatmaps and masked
                    session recordings.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.analytics}
                  disabled={privateBrowser()}
                  onChange={(event) =>
                    setPreferences({
                      ...preferences,
                      analytics: event.target.checked,
                    })
                  }
                />
              </label>
            </div>
          )}
          {privateBrowser() && (
            <p>Your browser’s privacy signal keeps analytics off.</p>
          )}
          <div className={styles.actions}>
            <button type="button" onClick={() => choose({ analytics: true })}>
              Accept all
            </button>
            {open ? (
              <button type="button" onClick={() => choose(preferences)}>
                Save preferences
              </button>
            ) : (
              <button type="button" onClick={customize}>
                Customize
              </button>
            )}
            {open && status !== "unknown" && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  settings.current?.focus();
                }}
              >
                Cancel
              </button>
            )}
          </div>
          {error && (
            <p role="alert">
              Your choice could not be saved. Enable browser storage to save a
              preference.
            </p>
          )}
        </section>
      ) : null}
    </aside>
  );
}
