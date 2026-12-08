import { afterEach, expect, it, vi } from "vitest";
import { publishedToolPaths, toolsCatalog } from "@/lib/tools/catalog";
import { googleTagsAllowed } from "@/components/analytics/google-tags";
import { trackQREvent } from "@/tools/utility-tools/qr-code-generate/analytics";

afterEach(() => vi.unstubAllGlobals());
it("uses only published, unique, canonical tool paths in the existing sitemap", () => {
  expect(publishedToolPaths()).toEqual(["/tools/qr-code-generator"]);
  expect(
    publishedToolPaths({
      ...toolsCatalog,
      tools: [
        ...toolsCatalog.tools,
        {
          ...toolsCatalog.tools[6],
          id: "future",
          status: "available",
          href: "/tools/future-tool",
        },
        {
          ...toolsCatalog.tools[6],
          id: "duplicate",
          status: "available",
          href: "/tools/qr-code-generator",
        },
        {
          ...toolsCatalog.tools[6],
          id: "query",
          status: "available",
          href: "/tools/qr-code-generator?content=private",
        },
      ],
    }),
  ).toEqual(["/tools/qr-code-generator", "/tools/future-tool"]);
});
it("keeps Google tags away from tool routes, private URLs, local and Worker origins", () => {
  for (const url of [
    "https://askandexplore.com/tools/qr-code-generator",
    "https://askandexplore.com/%74ools/qr-code-generator",
    "https://askandexplore.com/articles/guide?private=value",
    "https://askandexplore.com/#private",
    "http://localhost:3000/",
    "https://site.workers.dev/",
  ])
    expect(googleTagsAllowed(new URL(url))).toBe(false);
  expect(
    googleTagsAllowed(new URL("https://askandexplore.com/articles/guide")),
  ).toBe(true);
});
it("does not send QR telemetry when disabled, on local origins, or with DNT", async () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  vi.stubGlobal(
    "location",
    new URL("https://askandexplore.com/tools/qr-code-generator"),
  );
  trackQREvent({ action: "opened" });
  vi.stubGlobal(
    "location",
    new URL("http://localhost:3000/tools/qr-code-generator"),
  );
  trackQREvent({ action: "opened" }, true);
  vi.stubGlobal(
    "location",
    new URL("https://askandexplore.com/tools/qr-code-generator"),
  );
  vi.stubGlobal("navigator", { doNotTrack: "1" });
  trackQREvent({ action: "opened" }, true);
  await Promise.resolve();
  expect(send).not.toHaveBeenCalled();
});
