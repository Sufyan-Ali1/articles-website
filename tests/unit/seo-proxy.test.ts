import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

beforeEach(() => vi.stubEnv("API_BASE_URL", "https://api.test"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("pre-stream HTTP status checks", () => {
  it("returns 404 only when the backend confirms missing content", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("missing", { status: 404 })),
    );
    const result = await proxy(
      new NextRequest("https://site.test/articles/missing-story"),
    );
    expect(result.status).toBe(404);
    expect(result.headers.get("x-robots-tag")).toBe("noindex");
    expect(result.headers.get("x-middleware-rewrite")).toBe(
      "https://site.test/__missing-content",
    );
  });

  it("never turns an outage or failed preflight into a false missing-page response", async () => {
    for (const timeout of [false, true]) {
      vi.stubGlobal(
        "fetch",
        vi.fn(() =>
          timeout
            ? Promise.reject(new Error("timeout"))
            : Promise.resolve(new Response("unavailable", { status: 503 })),
        ),
      );
      const result = await proxy(
        new NextRequest("https://site.test/articles/existing-story"),
      );
      expect(result.headers.get("x-middleware-next")).toBe("1");
      expect(result.headers.has("x-middleware-rewrite")).toBe(false);
    }
  });

  it("uses result totals to distinguish valid and empty pagination", async () => {
    const fetch = vi.fn<(input: string) => Promise<Response>>(() =>
      Promise.resolve(
        Response.json({
          meta: { page: 1, page_size: 1, total: 15, pages: 15 },
        }),
      ),
    );
    vi.stubGlobal("fetch", fetch);
    expect(
      (
        await proxy(new NextRequest("https://site.test/articles?page=2"))
      ).headers.get("x-middleware-next"),
    ).toBe("1");
    expect(
      (await proxy(new NextRequest("https://site.test/articles?page=3")))
        .status,
    ).toBe(404);
    const upstream = new URL(fetch.mock.calls[0][0]);
    expect(upstream.searchParams.get("page_size")).toBe("1");
    expect(upstream.searchParams.get("page")).toBe("1");
  });
});

describe("alternate host indexing guards", () => {
  it("denies indexing without backend calls on localhost and workers.dev", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    for (const host of ["localhost:3000", "worker.account.workers.dev"]) {
      const result = await proxy(
        new NextRequest(`https://${host}/tools/qr-code-generator`),
      );
      expect(result.headers.get("x-robots-tag")).toContain("noindex");
      expect(result.headers.get("cache-control")).toContain("no-store");
    }
    expect(fetch).not.toHaveBeenCalled();
  });
  it("preserves production indexing and existing confirmed 404s", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 404 })),
    );
    expect(
      (
        await proxy(
          new NextRequest("https://askandexplore.com/tools/qr-code-generator"),
        )
      ).headers.get("x-robots-tag"),
    ).toBeNull();
    const result = await proxy(
      new NextRequest(
        "https://worker.account.workers.dev/articles/missing-story",
      ),
    );
    expect(result.status).toBe(404);
    expect(result.headers.get("x-robots-tag")).toContain("noindex");
  });
});

describe("proxy work boundaries", () => {
  it("does not inspect pagination on unrelated preview routes", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const response = await proxy(
      new NextRequest("https://worker.account.workers.dev/about?page=500"),
    );
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rejects malformed slugs without contacting the backend", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(
      (await proxy(new NextRequest("https://site.test/articles/UPPERCASE")))
        .status,
    ).toBe(404);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rejects draft and scheduled content even if the API returns 200", async () => {
    for (const published_at of [null, "2999-01-01T00:00:00Z"]) {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(Response.json({ data: { published_at } })),
      );
      expect(
        (await proxy(new NextRequest("https://site.test/articles/a-story")))
          .status,
      ).toBe(404);
    }
  });
  it("ignores invalid pagination totals rather than making false 404s", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ meta: { total: -1 } })),
    );
    expect(
      (
        await proxy(new NextRequest("https://site.test/articles?page=2"))
      ).headers.get("x-middleware-next"),
    ).toBe("1");
  });
});

describe("public archive HTML rewrites", () => {
  it("reuses default HTML for empty form fields and retains the RSC marker", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(Response.json({ data: { is_active: true } })),
      ),
    );
    for (const path of ["/articles", "/category/technology"]) {
      const response = await proxy(
        new NextRequest(
          `https://site.test${path}?search=&category=&article_type=&tag=&sort=-published_at&page=1&view=grid&_rsc=abc`,
        ),
      );
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        `https://site.test/cached-archive${path}?_rsc=abc`,
      );
    }
  });
  it("does not share default HTML with selections or unknown query values", async () => {
    for (const query of [
      "search=private",
      "tag=practical",
      "topics=all",
      "topics=technology",
      "view=list",
      "token=private",
      "search=&search=story",
      "sort=title",
    ]) {
      const response = await proxy(
        new NextRequest(`https://site.test/articles?${query}`),
      );
      expect(response.headers.get("x-middleware-next"), query).toBe("1");
    }
  });
  it("caches default archives while keeping filters dynamic", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(Response.json({ data: { is_active: true } })),
      ),
    );
    for (const path of ["/articles", "/category/technology"]) {
      const response = await proxy(new NextRequest(`https://site.test${path}`));
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        `https://site.test/cached-archive${path}`,
      );
      const filtered = await proxy(
        new NextRequest(`https://site.test${path}?sort=title`),
      );
      expect(filtered.headers.get("x-middleware-next")).toBe("1");
    }
  });
  it("blocks direct internal routes before any backend call", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(
      (
        await proxy(
          new NextRequest("https://site.test/cached-archive/articles"),
        )
      ).status,
    ).toBe(404);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps alternate host noindex and no-store on rewritten archives", async () => {
    const response = await proxy(
      new NextRequest("https://worker.account.workers.dev/articles"),
    );
    expect(response.headers.get("x-middleware-rewrite")).toContain(
      "/cached-archive/articles",
    );
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
});

describe("internal archive regeneration", () => {
  it("accepts only authenticated HEAD regeneration requests", async () => {
    vi.stubEnv("NEXT_PREVIEW_MODE_ID", "build-only-prerender-token");
    const url = "https://site.test/cached-archive/articles";
    const headers = { "x-prerender-revalidate": "build-only-prerender-token" };
    expect(
      (
        await proxy(new NextRequest(url, { method: "HEAD", headers }))
      ).headers.get("x-middleware-next"),
    ).toBe("1");
    expect((await proxy(new NextRequest(url, { headers }))).status).toBe(404);
    expect(
      (
        await proxy(
          new NextRequest(url, {
            method: "HEAD",
            headers: { "x-prerender-revalidate": "wrong" },
          }),
        )
      ).status,
    ).toBe(404);
  });
});
