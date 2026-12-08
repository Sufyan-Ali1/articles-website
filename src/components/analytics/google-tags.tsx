"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Script from "next/script";
import {
  privateBrowser,
  readCookiePreferences,
  subscribeConsent,
} from "@/lib/analytics/clarity-browser";

const measurementId = "G-RPSXX10VMF";
const disableKey = `ga-disable-${measurementId}`;
type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [disableKey]?: boolean;
};

export function googleTagsAllowed(url: URL) {
  let path: string;
  try {
    path = decodeURIComponent(url.pathname).toLowerCase();
  } catch {
    return false;
  }
  return (
    url.origin === "https://askandexplore.com" &&
    !path.startsWith("/tools/") &&
    !url.search &&
    !url.hash &&
    !privateBrowser()
  );
}
function snapshot() {
  if (!googleTagsAllowed(new URL(location.href))) return 0;
  const preferences = readCookiePreferences();
  return (preferences?.analytics ? 1 : 0) | 2;
}
function setDisabled(disabled: boolean) {
  (window as GoogleWindow)[disableKey] = disabled;
}
function subscribe(listener: () => void) {
  // Disable before history listeners belonging to an already-loaded Google tag
  // can observe a private utility route. Clarity has its own equivalent guard.
  const originals = {
    pushState: history.pushState,
    replaceState: history.replaceState,
  };
  const guards = {} as typeof originals;
  for (const method of ["pushState", "replaceState"] as const) {
    guards[method] = function (data, unused, url) {
      if (url != null)
        setDisabled(
          !googleTagsAllowed(new URL(url.toString(), location.href)) ||
            !readCookiePreferences()?.analytics,
        );
      const result = originals[method].call(history, data, unused, url);
      listener();
      return result;
    };
    history[method] = guards[method];
  }
  const check = () => {
    setDisabled(!(snapshot() & 1));
    listener();
  };
  window.addEventListener("popstate", check);
  window.addEventListener("hashchange", check);
  let previous = readCookiePreferences();
  const unsubscribeConsent = subscribeConsent(() => {
    const next = readCookiePreferences();
    const withdrew = previous?.analytics && !next?.analytics;
    previous = next;
    check();
    if (withdrew) {
      (window as GoogleWindow).gtag?.("consent", "update", {
        analytics_storage: next?.analytics ? "granted" : "denied",
      });
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.split("=")[0].trim();
        if (!next?.analytics && /^(_ga|_gid|_gat)(_|$)/.test(name)) {
          for (const domain of [
            "",
            "; domain=askandexplore.com",
            "; domain=.askandexplore.com",
          ])
            document.cookie = `${name}=; Max-Age=0; path=/${domain}; Secure; SameSite=Lax`;
        }
      }
      // Removing a Script component cannot unload third-party JavaScript.
      if ((window as GoogleWindow).gtag) window.location.reload();
    }
  });
  check();
  return () => {
    unsubscribeConsent();
    for (const method of ["pushState", "replaceState"] as const)
      if (history[method] === guards[method])
        history[method] = originals[method];
    window.removeEventListener("popstate", check);
    window.removeEventListener("hashchange", check);
  };
}

export function GoogleTags({ enabled }: { enabled: boolean }) {
  const allowed = useSyncExternalStore(subscribe, snapshot, () => 0);
  const configured = useRef(false);
  useEffect(() => {
    setDisabled(!enabled || !(allowed & 1));
    (window as GoogleWindow).gtag?.("consent", "update", {
      analytics_storage: enabled && allowed & 1 ? "granted" : "denied",
    });
  }, [enabled, allowed]);
  if (!enabled || !allowed) return null;
  return (
    <>
      {!!(allowed & 1) && (
        <Script
          id="google-analytics"
          src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
          strategy="afterInteractive"
          onReady={() => {
            if (!(snapshot() & 1) || configured.current) return;
            configured.current = true;
            const google = window as GoogleWindow;
            google.dataLayer ??= [];
            google.gtag ??= (...args: unknown[]) => {
              google.dataLayer!.push(args);
            };
            google.gtag("consent", "default", {
              analytics_storage: "granted",
            });
            google.gtag("js", new Date());
            // Keep the existing property’s page-view behavior; do not introduce
            // a second manual SPA page-view stream.
            google.gtag("config", measurementId);
          }}
        />
      )}
      {/* AdSense manages advertising consent separately from this analytics banner. */}
      {!!(allowed & 2) && (
        <Script
          id="google-ads"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2063885021384445"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
