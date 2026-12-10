import { test, expect } from "@playwright/test";

test("cached contact HTML preserves browser correction prefill without storing query values", async ({
  page,
  request,
}) => {
  const article = "https://askandexplore.com/articles/electric-car-question";
  const path = `/contact?reason=correction&article=${encodeURIComponent(article)}`;
  await request.get(path);
  const response = await request.get(path);
  expect(response.status()).toBe(200);
  expect(response.headers()["x-opennext-cache"]).toBe("HIT");
  const html = await response.text();
  expect(html).toContain('id="contact-form"');
  expect(html).not.toContain(`value="${article}"`);
  await page.goto(path);
  await expect(
    page.getByRole("radio", { name: /Suggest a correction/ }),
  ).toBeChecked();
  await expect(page.getByRole("textbox", { name: /Article link/ })).toHaveValue(
    article,
  );
  await page.goto(
    "/contact?reason=correction&article=https://attacker.test/articles/story",
  );
  await expect(page.getByRole("textbox", { name: /Article link/ })).toHaveValue(
    "",
  );
});

test("Open Graph image renders in the deployed runtime", async ({
  request,
}) => {
  const response = await request.get("/opengraph-image");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
  expect((await response.body()).subarray(0, 8).toString("hex")).toBe(
    "89504e470d0a1a0a",
  );
});

test("concurrent cold and warm SSR responses include article content and metadata", async ({
  request,
}) => {
  for (let round = 0; round < 3; round++) {
    const responses = await Promise.all(
      Array.from({ length: 8 }, () => request.get("/articles/plain-reader")),
    );
    for (const response of responses) {
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('id="article-content"');
      expect(html).toContain("application/ld+json");
      expect(html).toContain('rel="canonical"');
      expect(response.headers()["cache-control"]).toContain("no-store");
    }
  }
});

test("missing articles finish with a real 404", async ({ request }) => {
  const responses = await Promise.all(
    Array.from({ length: 8 }, () => request.get("/articles/no-such-article")),
  );
  for (const response of responses) expect(response.status()).toBe(404);
});

test("navigation, prefetch and reload complete without losing article content", async ({
  page,
}) => {
  await page.goto("/articles/plain-reader");
  await expect(page.locator("#article-content")).toBeVisible();
  await page.reload();
  await expect(page.locator("#article-content")).toBeVisible();
  await page.goto("/articles/electric-car-question");
  await expect(page.locator("#article-content")).toBeVisible();
});

test("Cloudflare previews deny indexing and keep production canonicals", async ({
  request,
}) => {
  test.skip(
    process.env.WORKERS_TEST_ENV !== "preview",
    "Run with WORKERS_TEST_ENV=preview",
  );
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
  const html = await (await request.get("/articles/plain-reader")).text();
  expect(html).toMatch(/name="robots" content="noindex/);
  expect(html).toContain(
    'href="https://askandexplore.com/articles/plain-reader"',
  );
});

test("Clarity stays off on local Worker origins even with stored consent", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("clarity.ms")) requests.push(request.url());
  });
  await page.addInitScript(() =>
    localStorage.setItem(
      "ae-cookie-consent-v2",
      JSON.stringify({
        version: 2,
        analytics: true,

        at: Date.now(),
      }),
    ),
  );
  await page.goto("/articles/plain-reader");
  await expect(page.locator("#article-content")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Cookie settings" }),
  ).toBeVisible();
  expect(await page.locator("#microsoft-clarity").count()).toBe(0);
  expect(requests).toEqual([]);
});

test("production Clarity requires consent, loads once across navigation, and unloads on withdrawal", async ({
  page,
  baseURL,
}) => {
  test.skip(
    process.env.WORKERS_TEST_ENV === "preview",
    "Production-only consent UI",
  );
  let tags = 0;
  // Serve the local Worker under the real origin without contacting production.
  await page.route("https://askandexplore.com/**", async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: `${baseURL}${url.pathname}${url.search}`,
    });
    await route.fulfill({ response });
  });
  await page.route("https://www.clarity.ms/**", async (route) => {
    tags++;
    await route.fulfill({
      contentType: "application/javascript",
      body: `
      window.__clarityCalls = window.clarity.q.slice();
      window.clarity = function() { window.__clarityCalls.push(Array.from(arguments)); };
    `,
    });
  });
  // Existing Google tags are unrelated to this test; keep this run entirely local.
  await page.route(
    /https:\/\/.*(googletagmanager|googlesyndication|doubleclick|google-analytics)\.com\//,
    (route) => route.abort(),
  );
  // This test exercises consent, not ingestion. A beacon canceled by the
  // withdrawal reload must not race the asynchronous local forwarding route.
  await page.route("https://askandexplore.com/api/analytics/visit", (route) =>
    route.fulfill({ status: 202, contentType: "application/json", body: "{}" }),
  );
  await page.goto("https://askandexplore.com/articles/plain-reader");
  await expect(page.getByRole("button", { name: "Accept all" })).toBeVisible();
  expect(tags).toBe(0);
  await expect(page.locator("body")).toHaveAttribute(
    "data-clarity-mask",
    "true",
  );
  await page.getByRole("button", { name: "Accept all" }).click();
  await expect.poll(() => tags).toBe(1);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __clarityCalls: unknown[] }).__clarityCalls,
      ),
    )
    .toEqual([
      ["consentv2", { analytics_Storage: "granted", ad_Storage: "denied" }],
    ]);
  await page.getByRole("link", { name: "All Articles", exact: true }).click();
  await expect(page).toHaveURL("https://askandexplore.com/articles");
  await expect(
    page.getByRole("button", { name: "Cookie settings" }),
  ).toBeVisible();
  expect(tags).toBe(1);
  await page.getByRole("button", { name: "Cookie settings" }).click();
  await page.getByRole("checkbox", { name: /^Analytics/ }).uncheck();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(
    page.getByRole("button", { name: "Cookie settings" }),
  ).toBeVisible();
  await expect(page.locator("#microsoft-clarity")).toHaveCount(0);
  expect(tags).toBe(1);
  const choice = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ae-cookie-consent-v2") || "null"),
  );
  expect(choice.analytics).toBe(false);
  // Finish intercepted traffic before Playwright closes this browser context.
  await page.unrouteAll({ behavior: "wait" });
});

test("QR route renders complete crawlable HTML, canonical and sitemap on Workers", async ({
  request,
}) => {
  const response = await request.get(
    "/tools/qr-code-generator?text=do-not-prefill",
  );
  expect(response.status()).toBe(200);
  if (["127.0.0.1", "localhost"].includes(new URL(response.url()).hostname))
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  const html = await response.text();
  expect(html).toContain(
    'href="https://askandexplore.com/tools/qr-code-generator"',
  );
  for (const id of [
    "qr-how",
    "qr-benefits",
    "qr-types",
    "qr-uses",
    "qr-tips",
    "qr-comparison",
    "qr-faq",
  ])
    expect(html).toContain(`id="${id}-heading"`);
  expect(html).toContain(
    "Static QR codes created with Ask &amp; Explore do not have a built-in expiration date.",
  );
  expect(html).toContain("What size should I download for printing?");
  expect(html).toContain('href="/tools"');
  expect(html).not.toContain('value="do-not-prefill"');
  expect(html).not.toContain("pagead2.googlesyndication.com/pagead/js");
  if (process.env.WORKERS_TEST_ENV === "preview") {
    expect(html).toMatch(/name="robots" content="noindex/);
    expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
      "<loc>",
    );
  } else {
    expect(html).toMatch(/name="robots" content="index, follow/);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("<loc>https://askandexplore.com/tools</loc>");
    expect(sitemap).toContain(
      "<loc>https://askandexplore.com/tools/qr-code-generator</loc>",
    );
    expect(sitemap).not.toContain("/tools/image-compressor");
  }
  const asset = html.match(/src="([^" ]*\/_next\/static\/[^" ]+\.js)"/);
  expect(asset).not.toBeNull();
  const staticResponse = await request.get(asset![1]);
  expect(staticResponse.status()).toBe(200);
  expect(staticResponse.headers()["cache-control"]).toContain("immutable");
  expect(staticResponse.headers()["x-robots-tag"] ?? "").not.toContain(
    "noindex",
  );
});

test("QR production origin keeps Clarity and Google tags off without losing private-safe tool events", async ({
  page,
  baseURL,
}) => {
  test.skip(
    process.env.WORKERS_TEST_ENV === "preview",
    "Production event gate",
  );
  const thirdParty: string[] = [],
    events: unknown[] = [];
  await page.route("https://askandexplore.com/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/tools/qr-code-generator/events") {
      events.push(route.request().postDataJSON());
      return route.fulfill({ status: 204 });
    }
    const response = await route.fetch({
      url: `${baseURL}${url.pathname}${url.search}`,
    });
    await route.fulfill({ response });
  });
  await page.route(
    /https:\/\/.*(googletagmanager|googlesyndication|doubleclick|google-analytics|clarity)\.(com|ms)\//,
    (route) => {
      thirdParty.push(route.request().url());
      return route.fulfill({ contentType: "application/javascript", body: "" });
    },
  );
  await page.addInitScript(() =>
    localStorage.setItem(
      "ae-cookie-consent-v2",
      JSON.stringify({
        version: 2,
        analytics: true,

        at: Date.now(),
      }),
    ),
  );
  await page.goto("https://askandexplore.com/tools/qr-code-generator");
  await expect(page.locator("main h1")).toBeVisible();
  await page
    .locator("#qr-url")
    .fill("https://example.com/WORKER_PRIVATE_SENTINEL");
  await page
    .getByRole("button", { name: "Generate QR Code", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Download PNG", exact: true }),
  ).toBeEnabled();
  await expect
    .poll(() =>
      events.some(
        (event) => (event as { action: string }).action === "generated",
      ),
    )
    .toBe(true);
  await expect(
    page.locator('aside[aria-labelledby="qr-preview-heading"]'),
  ).toHaveAttribute("data-clarity-mask", "true");
  expect(JSON.stringify(events)).not.toContain("WORKER_PRIVATE_SENTINEL");
  expect(thirdParty).toEqual([]);
  expect(await page.locator("#microsoft-clarity").count()).toBe(0);
});

test("production Google tag initializes once and is disabled before entering a QR route", async ({
  page,
  baseURL,
}) => {
  test.skip(process.env.WORKERS_TEST_ENV === "preview", "Production-only tags");
  let loads = 0;
  await page.route("https://askandexplore.com/**", async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: `${baseURL}${url.pathname}${url.search}`,
    });
    await route.fulfill({ response });
  });
  await page.route("https://www.googletagmanager.com/**", (route) => {
    loads++;
    return route.fulfill({ contentType: "application/javascript", body: "" });
  });
  await page.route(/googlesyndication|clarity\.ms/, (route) =>
    route.fulfill({ contentType: "application/javascript", body: "" }),
  );
  await page.goto("https://askandexplore.com/about");
  // Analytics requires consent; a new browser context has none.
  await page.getByRole("button", { name: "Accept all", exact: true }).click();
  await expect.poll(() => loads).toBe(1);
  const configs = () =>
    page.evaluate(
      () =>
        (
          (window as Window & { dataLayer?: unknown[][] }).dataLayer ?? []
        ).filter((entry) => entry[0] === "config").length,
    );
  await expect.poll(configs).toBe(1);
  await page
    .locator(".site-header")
    .getByRole("link", { name: "Tools", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Use QR Code Generator", exact: true })
    .click();
  await expect(page.locator("main h1")).toHaveText("Free QR Code Generator");
  expect(
    await page.evaluate(
      () =>
        (window as Window & { "ga-disable-G-RPSXX10VMF"?: boolean })[
          "ga-disable-G-RPSXX10VMF"
        ],
    ),
  ).toBe(true);
  expect(loads).toBe(1);
  expect(await configs()).toBe(1);
});

test("public navigation does not issue speculative prefetch requests", async ({
  page,
}) => {
  const prefetches: string[] = [];
  page.on("request", (request) => {
    if (
      request.headers()["next-router-prefetch"] ||
      request.headers()["next-router-segment-prefetch"]
    )
      prefetches.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  await page
    .locator(".site-header")
    .getByRole("link", { name: "Articles", exact: true })
    .hover();
  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  // Exercise both viewport and hover triggers after hydration has settled.
  await page.waitForTimeout(500);
  expect(prefetches).toEqual([]);
});

test("CSP permits the configured Cloudflare beacon and Google Sodar while rejecting unrelated scripts", async ({
  page,
  request,
}) => {
  const response = await request.get("/");
  const csp = response.headers()["content-security-policy"];
  expect(csp).toBeTruthy();
  await page.route("https://csp-check.test/", (route) =>
    route.fulfill({
      contentType: "text/html",
      headers: { "Content-Security-Policy": csp },
      body: `<!doctype html><html><body>
      <script src="https://static.cloudflareinsights.com/beacon.min.js/version"></script>
      <script src="https://ep2.adtrafficquality.google/sodar/sodar2.js"></script>
      <script src="https://unapproved.example/blocked.js"></script>
    </body></html>`,
    }),
  );
  await page.route("https://static.cloudflareinsights.com/**", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.__cloudflareAllowed = true; fetch("https://cloudflareinsights.com/cdn-cgi/rum", { method: "POST", mode: "no-cors", body: "test" }).then(() => { window.__beaconAllowed = true; });`,
    }),
  );
  await page.route("https://cloudflareinsights.com/cdn-cgi/rum", (route) =>
    route.fulfill({ status: 204 }),
  );
  await page.route(
    "https://ep2.adtrafficquality.google/sodar/sodar2.js",
    (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: "window.__sodarAllowed = true;",
      }),
  );
  let unapprovedRequests = 0;
  await page.route("https://unapproved.example/**", (route) => {
    unapprovedRequests++;
    return route.fulfill({
      contentType: "application/javascript",
      body: "window.__unapprovedRan = true;",
    });
  });
  await page.goto("https://csp-check.test/");
  await expect
    .poll(() =>
      page.evaluate(() => {
        const state = window as Window & {
          __cloudflareAllowed?: boolean;
          __sodarAllowed?: boolean;
          __beaconAllowed?: boolean;
        };
        return Boolean(
          state.__cloudflareAllowed &&
          state.__sodarAllowed &&
          state.__beaconAllowed,
        );
      }),
    )
    .toBe(true);
  expect(unapprovedRequests).toBe(0);
  expect(
    await page.evaluate(
      () => (window as Window & { __unapprovedRan?: boolean }).__unapprovedRan,
    ),
  ).toBeUndefined();
  await page.unrouteAll({ behavior: "wait" });
});
