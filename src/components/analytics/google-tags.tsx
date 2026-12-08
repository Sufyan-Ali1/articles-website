"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Script from "next/script";
import { privateBrowser } from "@/lib/analytics/clarity-browser";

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
  return googleTagsAllowed(new URL(location.href));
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
        setDisabled(!googleTagsAllowed(new URL(url.toString(), location.href)));
      const result = originals[method].call(history, data, unused, url);
      listener();
      return result;
    };
    history[method] = guards[method];
  }
  const check = () => {
    setDisabled(!snapshot());
    listener();
  };
  window.addEventListener("popstate", check);
  window.addEventListener("hashchange", check);
  check();
  return () => {
    for (const method of ["pushState", "replaceState"] as const)
      if (history[method] === guards[method])
        history[method] = originals[method];
    window.removeEventListener("popstate", check);
    window.removeEventListener("hashchange", check);
  };
}

export function GoogleTags({ enabled }: { enabled: boolean }) {
  const allowed = useSyncExternalStore(subscribe, snapshot, () => false);
  const configured = useRef(false);
  useEffect(() => {
    setDisabled(!enabled || !allowed);
  }, [enabled, allowed]);
  if (!enabled || !allowed) return null;
  return (
    <>
      <Script
        id="google-analytics"
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
        onReady={() => {
          if (!snapshot() || configured.current) return;
          configured.current = true;
          const google = window as GoogleWindow;
          google.dataLayer ??= [];
          google.gtag ??= (...args: unknown[]) => {
            google.dataLayer!.push(args);
          };
          google.gtag("js", new Date());
          // Keep the existing property’s page-view behavior; do not introduce
          // a second manual SPA page-view stream.
          google.gtag("config", measurementId);
        }}
      />
      <Script
        id="google-ads"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2063885021384445"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
    </>
  );
}
