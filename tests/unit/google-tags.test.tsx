import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { saveCookiePreferences } from "@/lib/analytics/clarity-browser";
import { GoogleTags } from "@/components/analytics/google-tags";

const scripts = vi.hoisted(() => ({
  ready: undefined as undefined | (() => void),
}));
vi.mock("next/script", () => ({
  default: ({ id, onReady }: { id: string; onReady?: () => void }) => {
    if (id === "google-analytics") scripts.ready = onReady;
    return <span data-testid={id} />;
  },
}));
const originalPush = history.pushState;
const originalReplace = history.replaceState;
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    "location",
    new URL("https://askandexplore.com/articles/guide"),
  );
  history.pushState = vi.fn();
  history.replaceState = vi.fn();
  scripts.ready = undefined;
});
afterEach(() => {
  cleanup();
  history.pushState = originalPush;
  history.replaceState = originalReplace;
  delete (window as Window & { dataLayer?: unknown[] }).dataLayer;
  delete (window as Window & { gtag?: unknown }).gtag;
  delete (window as Window & { "ga-disable-G-RPSXX10VMF"?: boolean })[
    "ga-disable-G-RPSXX10VMF"
  ];
  vi.unstubAllGlobals();
});
it("does not initialize Google tags in previews or on private tool routes", () => {
  const { rerender } = render(<GoogleTags enabled={false} />);
  expect(screen.queryByTestId("google-analytics")).not.toBeInTheDocument();
  vi.stubGlobal(
    "location",
    new URL("https://askandexplore.com/tools/qr-code-generator"),
  );
  rerender(<GoogleTags enabled />);
  expect(screen.queryByTestId("google-analytics")).not.toBeInTheDocument();
  expect(screen.queryByTestId("google-ads")).not.toBeInTheDocument();
});
it("initializes once and disables an existing tag before navigation into the QR tool", () => {
  saveCookiePreferences({ analytics: true });
  render(<GoogleTags enabled />);
  expect(screen.getByTestId("google-analytics")).toBeInTheDocument();
  act(() => scripts.ready?.());
  const google = window as unknown as Window & {
    dataLayer: unknown[][];
    "ga-disable-G-RPSXX10VMF": boolean;
  };
  expect(
    google.dataLayer.filter((entry) => entry[0] === "config"),
  ).toHaveLength(1);
  vi.stubGlobal(
    "location",
    new URL("https://askandexplore.com/tools/qr-code-generator"),
  );
  act(() => history.pushState(null, "", "/tools/qr-code-generator"));
  expect(google["ga-disable-G-RPSXX10VMF"]).toBe(true);
  expect(screen.queryByTestId("google-analytics")).not.toBeInTheDocument();
  vi.stubGlobal(
    "location",
    new URL("https://askandexplore.com/articles/guide"),
  );
  act(() => history.pushState(null, "", "/articles/guide"));
  act(() => scripts.ready?.());
  expect(google["ga-disable-G-RPSXX10VMF"]).toBe(false);
  expect(
    google.dataLayer.filter((entry) => entry[0] === "config"),
  ).toHaveLength(1);
});

it("loads AdSense independently while blocking analytics before a choice and after rejection", () => {
  render(<GoogleTags enabled />);
  expect(screen.queryByTestId("google-analytics")).not.toBeInTheDocument();
  expect(screen.getByTestId("google-ads")).toBeInTheDocument();
  act(() => {
    saveCookiePreferences({ analytics: false });
  });
  expect(screen.queryByTestId("google-analytics")).not.toBeInTheDocument();
  expect(screen.getByTestId("google-ads")).toBeInTheDocument();
});

it.each([true, false])(
  "analytics choice %s does not gate AdSense or grant advertising consent",
  (analytics) => {
    render(<GoogleTags enabled />);
    act(() => {
      saveCookiePreferences({ analytics });
    });
    act(() => scripts.ready?.());
    expect(!!screen.queryByTestId("google-analytics")).toBe(analytics);
    expect(screen.getByTestId("google-ads")).toBeInTheDocument();
    const calls =
      (window as Window & { dataLayer?: unknown[][] }).dataLayer || [];
    for (const call of calls.filter((entry) => entry[0] === "consent")) {
      expect(call[2]).not.toHaveProperty("ad_storage");
      expect(call[2]).not.toHaveProperty("ad_personalization");
      expect(call[2]).not.toHaveProperty("ad_user_data");
    }
  },
);

it("disables and unloads Google analytics after cross-tab withdrawal", () => {
  const reload = vi.fn();
  vi.stubGlobal(
    "location",
    Object.assign(new URL("https://askandexplore.com/articles/guide"), {
      reload,
    }),
  );
  saveCookiePreferences({ analytics: true });
  render(<GoogleTags enabled />);
  act(() => scripts.ready?.());
  document.cookie = "_ga=test; path=/";
  act(() => {
    localStorage.clear();
    window.dispatchEvent(new StorageEvent("storage"));
  });
  expect(screen.queryByTestId("google-analytics")).not.toBeInTheDocument();
  expect(
    (window as Window & { "ga-disable-G-RPSXX10VMF"?: boolean })[
      "ga-disable-G-RPSXX10VMF"
    ],
  ).toBe(true);
  expect(document.cookie).not.toContain("_ga=");
  expect(reload).toHaveBeenCalledOnce();
});
