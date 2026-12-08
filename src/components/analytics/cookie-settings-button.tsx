"use client";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("ae-open-cookie-settings"))}
    >
      Cookie settings
    </button>
  );
}
