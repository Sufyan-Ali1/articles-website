import { StrictMode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CookieSettingsButton } from "@/components/analytics/cookie-settings-button";
import { ClarityConsent as ConsentBanner } from "@/components/analytics/clarity-consent";
import { productionClarityProjectId } from "@/lib/analytics/clarity-config";
import {
  CLARITY_CONSENT_KEY,
  CONSENT_MAX_AGE,
  clarityUrlAllowed,
  readConsent,
  saveConsent,
  syncClarity,
} from "@/lib/analytics/clarity-browser";
function ClarityConsent({ projectId }: { projectId: string }) {
  return (
    <>
      <ConsentBanner projectId={projectId} />
      <CookieSettingsButton />
    </>
  );
}
const route = vi.hoisted(() => ({ path: "/articles/example" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));
const pushState = history.pushState;
const replaceState = history.replaceState;
const projectId = "zpqb2bo6f9";
const production = {
  production: true,
  environment: "production",
  siteUrl: "https://askandexplore.com",
  projectId,
};
beforeEach(() => {
  localStorage.clear();
  route.path = "/articles/example";
  vi.stubGlobal(
    "location",
    Object.assign(new URL("https://askandexplore.com/articles/example"), {
      reload: vi.fn(),
    }),
  );
  vi.spyOn(history, "pushState").mockImplementation(() => {});
  vi.spyOn(history, "replaceState").mockImplementation(() => {});
});
afterEach(() => {
  document.getElementById("microsoft-clarity")?.remove();
  delete window.clarity;
  delete window.__aeClarity;
  history.pushState = pushState;
  history.replaceState = replaceState;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("production boundaries", () => {
  it("requires explicit production configuration and a valid project ID", () => {
    expect(productionClarityProjectId(production)).toBe(projectId);
    for (const override of [
      { production: false },
      { environment: "local" },
      { environment: "preview" },
      { environment: "deploy-preview" },
      { siteUrl: "https://preview.workers.dev" },
      { projectId: undefined },
      { projectId: "../bad" },
    ])
      expect(productionClarityProjectId({ ...production, ...override })).toBe(
        "",
      );
  });
  it.each([
    "http://localhost:3000",
    "http://askandexplore.com",
    "https://preview.workers.dev",
    "https://preview.askandexplore.com",
    "https://admin.askandexplore.com",
    "https://askandexplore.com:444",
    "https://askandexplore.com/admin",
    "https://askandexplore.com/ADMIN/users",
    "https://askandexplore.com/%61dmin",
    "https://askandexplore.com/admin-portal",
    "https://askandexplore.com/tools/qr-code-generator",
    "https://askandexplore.com/portal/login",
    "https://askandexplore.com/search?q=private",
    "https://askandexplore.com/#email",
  ])("does not load on %s even with saved consent", (url) => {
    vi.stubGlobal("location", new URL(url));
    expect(clarityUrlAllowed(new URL(url))).toBe(false);
    syncClarity(projectId, "granted");
    expect(window.clarity).toBeUndefined();
    expect(document.querySelector("script[src*='clarity.ms']")).toBeNull();
  });
});

it("fails closed for invalid, future, expired and blocked storage", () => {
  for (const value of [
    "broken",
    "{}",
    JSON.stringify({
      version: 2,
      analytics: true,

      at: Date.now() + 10000,
    }),
    JSON.stringify({
      version: 2,
      analytics: true,

      at: Date.now() - CONSENT_MAX_AGE - 1,
    }),
  ]) {
    localStorage.setItem(CLARITY_CONSENT_KEY, value);
    expect(readConsent()).toBeNull();
  }
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(readConsent()).toBeNull();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(saveConsent("granted")).toBe(false);
});

it("loads nothing before acceptance or after decline", () => {
  render(<ClarityConsent projectId={projectId} />);
  expect(screen.getByRole("button", { name: "Accept all" })).toBeVisible();
  expect(window.clarity).toBeUndefined();
  expect(
    screen.queryByRole("button", { name: "Reject" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Customize" }));
  expect(
    screen.getByRole("checkbox", { name: /^Analytics/ }),
  ).not.toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
  expect(readConsent()).toBe("denied");
  expect(window.clarity).toBeUndefined();
  expect(
    screen.queryByRole("complementary", { name: "Cookie consent" }),
  ).not.toBeInTheDocument();
});

it("queues Consent V2 before loading once across StrictMode, remounts and navigation", () => {
  saveConsent("granted");
  const view = render(
    <StrictMode>
      <ClarityConsent projectId={projectId} />
    </StrictMode>,
  );
  expect(window.clarity?.q).toEqual([
    ["consentv2", { analytics_Storage: "granted", ad_Storage: "denied" }],
  ]);
  expect(document.querySelectorAll("#microsoft-clarity")).toHaveLength(1);
  route.path = "/articles/another";
  view.rerender(
    <StrictMode>
      <ClarityConsent projectId={projectId} />
    </StrictMode>,
  );
  view.unmount();
  render(<ClarityConsent projectId={projectId} />);
  expect(document.querySelectorAll("#microsoft-clarity")).toHaveLength(1);
  expect(window.clarity?.q).toHaveLength(1);
});

it("withdraws consent, stops the tag, clears cookies and unloads the recorder", () => {
  saveConsent("granted");
  render(<ClarityConsent projectId={projectId} />);
  const clarity = vi.fn();
  window.clarity = clarity;
  document.cookie = "_clck=test; path=/";
  fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
  fireEvent.click(screen.getByRole("checkbox", { name: /^Analytics/ }));
  fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
  expect(clarity).toHaveBeenCalledWith("consentv2", {
    analytics_Storage: "denied",
    ad_Storage: "denied",
  });
  expect(clarity).toHaveBeenCalledWith("stop");
  expect(document.cookie).not.toContain("_clck=");
  expect(document.getElementById("microsoft-clarity")).toBeNull();
  expect(location.reload).toHaveBeenCalledOnce();
});

it("honors cross-tab withdrawal and pending tag completion without restarting", () => {
  saveConsent("granted");
  render(<ClarityConsent projectId={projectId} />);
  const script = document.getElementById("microsoft-clarity")!;
  const clarity = vi.fn();
  window.clarity = clarity;
  act(() => {
    localStorage.removeItem(CLARITY_CONSENT_KEY);
    window.dispatchEvent(new StorageEvent("storage"));
  });
  expect(clarity).toHaveBeenCalledWith("stop");
  fireEvent.load(script);
  expect(clarity).toHaveBeenLastCalledWith("stop");
  syncClarity(projectId, "granted");
  expect(document.getElementById("microsoft-clarity")).toBeNull();
});

it("stops before history enters an admin or query URL", () => {
  syncClarity(projectId, "granted");
  const clarity = vi.fn();
  window.clarity = clarity;
  history.pushState({}, "", "/admin/users");
  expect(window.__aeClarity?.stopped).toBe(true);
  expect(clarity).toHaveBeenLastCalledWith("stop");
});

it.each(["dnt", "gpc"])("respects %s even with saved acceptance", (signal) => {
  if (signal === "dnt")
    Object.defineProperty(navigator, "doNotTrack", {
      value: "1",
      configurable: true,
    });
  else
    Object.defineProperty(navigator, "globalPrivacyControl", {
      value: true,
      configurable: true,
    });
  syncClarity(projectId, "granted");
  expect(window.clarity).toBeUndefined();
  if (signal === "gpc")
    Reflect.deleteProperty(navigator, "globalPrivacyControl");
  else Reflect.deleteProperty(navigator, "doNotTrack");
});

it("saves analytics disabled without presenting an advertising choice", () => {
  render(<ClarityConsent projectId={projectId} />);
  fireEvent.click(screen.getByRole("button", { name: "Customize" }));
  expect(
    screen.getByRole("heading", { name: "Cookie preferences" }),
  ).toHaveFocus();
  expect(
    screen.getByRole("checkbox", { name: /^Analytics/ }),
  ).not.toBeChecked();
  expect(
    screen.queryByRole("checkbox", { name: /^Advertising/ }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
  expect(readConsent()).toBe("denied");
  expect(window.clarity).toBeUndefined();
  expect(JSON.parse(localStorage.getItem(CLARITY_CONSENT_KEY)!)).toMatchObject({
    analytics: false,
  });
  fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
  expect(
    screen.getByRole("checkbox", { name: /^Analytics/ }),
  ).not.toBeChecked();
});

it("previews the banner locally without enabling Clarity", () => {
  vi.stubGlobal("location", new URL("http://localhost:3000"));
  render(<ClarityConsent projectId="" />);
  fireEvent.click(screen.getByRole("button", { name: "Accept all" }));
  expect(window.clarity).toBeUndefined();
  expect(
    screen.queryByRole("complementary", { name: "Cookie consent" }),
  ).not.toBeInTheDocument();
});

it("requests new consent for an old Clarity-only preference", () => {
  localStorage.setItem(
    "ae-clarity-consent-v1",
    JSON.stringify({ version: 1, choice: "granted", at: Date.now() }),
  );
  render(<ClarityConsent projectId={projectId} />);
  expect(screen.getByRole("button", { name: "Customize" })).toBeVisible();
  expect(window.clarity).toBeUndefined();
});
