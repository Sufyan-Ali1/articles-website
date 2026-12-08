import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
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
