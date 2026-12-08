// Browser-only operations are called after hydration. No Workers or Node APIs.
export const CLARITY_CONSENT_KEY = "ae-cookie-consent-v2";
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60 * 1000;
export type ConsentChoice = "granted" | "denied";
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };
declare global {
  interface Window {
    clarity?: Clarity;
    __aeClarity?: { stopped: boolean };
  }
}

export type CookiePreferences = { analytics: boolean };

let storageFailed = false;

export function readCookiePreferences(): CookiePreferences | null {
  if (storageFailed) return null;
  try {
    const value = JSON.parse(
      localStorage.getItem(CLARITY_CONSENT_KEY) || "null",
    );
    return value?.version === 2 &&
      typeof value.analytics === "boolean" &&
      typeof value.at === "number" &&
      value.at <= Date.now() &&
      Date.now() - value.at < CONSENT_MAX_AGE
      ? { analytics: value.analytics }
      : null;
  } catch {
    return null;
  }
}

export function readConsent(): ConsentChoice | null {
  const preferences = readCookiePreferences();
  return preferences ? (preferences.analytics ? "granted" : "denied") : null;
}

export function saveCookiePreferences(preferences: CookiePreferences): boolean {
  try {
    localStorage.setItem(
      CLARITY_CONSENT_KEY,
      JSON.stringify({ version: 2, ...preferences, at: Date.now() }),
    );
    storageFailed = false;
    window.dispatchEvent(new Event("ae-clarity-consent"));
    return true;
  } catch {
    storageFailed = true;
    window.dispatchEvent(new Event("ae-clarity-consent"));
    stopClarity();
    return false;
  }
}

export function saveConsent(choice: ConsentChoice): boolean {
  return saveCookiePreferences({
    analytics: choice === "granted",
  });
}

export function subscribeConsent(listener: () => void) {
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

export function privateBrowser(): boolean {
  return (
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl === true
  );
}

export function clarityUrlAllowed(url: URL): boolean {
  let path: string;
  try {
    path = decodeURIComponent(url.pathname).toLowerCase();
  } catch {
    return false;
  }
  return (
    url.origin === "https://askandexplore.com" &&
    // Utility previews can encode private content in image attributes.
    !path.startsWith("/tools/") &&
    !path
      .split("/")
      .some((part) => /^(admin|admin-portal|portal)$/.test(part)) &&
    // DOM masking does not mask URLs. Do not record query strings or fragments.
    !url.search &&
    !url.hash
  );
}

function signal(choice: ConsentChoice) {
  window.clarity?.("consentv2", {
    analytics_Storage: choice,
    ad_Storage: "denied",
  });
}

export function stopClarity() {
  if (!window.__aeClarity || window.__aeClarity.stopped) return;
  window.__aeClarity.stopped = true;
  signal("denied");
  window.clarity?.("stop");
  document.getElementById("microsoft-clarity")?.remove();
  // Also remove cookies when withdrawal happens before the tag finishes loading.
  for (const name of ["_clck", "_clsk"]) {
    for (const domain of [
      "",
      "; domain=askandexplore.com",
      "; domain=.askandexplore.com",
    ]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}; Secure; SameSite=Lax`;
    }
  }
}

// Install before the tag so an excluded URL stops capture before Clarity's
// history listeners see it. Keep these guards for the lifetime of the document.
function guardNavigation() {
  for (const method of ["pushState", "replaceState"] as const) {
    const original = history[method];
    history[method] = function (data, unused, url) {
      if (
        url != null &&
        !clarityUrlAllowed(new URL(url.toString(), location.href))
      ) {
        stopClarity();
      }
      return original.call(this, data, unused, url);
    };
  }
  const check = () => {
    if (!clarityUrlAllowed(new URL(location.href))) stopClarity();
  };
  window.addEventListener("popstate", check);
  window.addEventListener("hashchange", check);
}

export function syncClarity(projectId: string, choice: ConsentChoice | null) {
  if (
    !projectId ||
    !/^[a-z0-9]+$/.test(projectId) ||
    choice !== "granted" ||
    privateBrowser() ||
    !clarityUrlAllowed(new URL(location.href))
  ) {
    stopClarity();
    return;
  }
  // Never reinitialize on navigation, remounts, StrictMode, or after withdrawal.
  // A new document can start a new session after consent is granted again.
  if (window.__aeClarity) return;
  window.__aeClarity = { stopped: false };
  guardNavigation();
  window.clarity =
    window.clarity ||
    Object.assign(
      (...args: unknown[]) => {
        window.clarity?.q?.push(args);
      },
      { q: [] as unknown[][] },
    );
  signal("granted");
  const script = document.createElement("script");
  script.id = "microsoft-clarity";
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${projectId}`;
  script.onload = () => {
    if (window.__aeClarity?.stopped) {
      signal("denied");
      window.clarity?.("stop");
    }
  };
  document.head.appendChild(script);
}
