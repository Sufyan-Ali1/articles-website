import { test, expect } from "@playwright/test";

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
      "ae-clarity-consent-v1",
      JSON.stringify({ version: 1, choice: "granted", at: Date.now() }),
    ),
  );
  await page.goto("/articles/plain-reader");
  await expect(page.locator("#article-content")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Clarity privacy settings" }),
  ).toHaveCount(0);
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
  await page.goto("https://askandexplore.com/articles/plain-reader");
  await expect(
    page.getByRole("button", { name: "Allow Clarity" }),
  ).toBeVisible();
  expect(tags).toBe(0);
  await expect(page.locator("body")).toHaveAttribute(
    "data-clarity-mask",
    "true",
  );
  await page.getByRole("button", { name: "Allow Clarity" }).click();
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
    page.getByRole("button", { name: "Clarity privacy settings" }),
  ).toBeVisible();
  expect(tags).toBe(1);
  await page.getByRole("button", { name: "Clarity privacy settings" }).click();
  await page.getByRole("button", { name: "Decline Clarity" }).click();
  await expect(
    page.getByRole("button", { name: "Clarity privacy settings" }),
  ).toBeVisible();
  await expect(page.locator("#microsoft-clarity")).toHaveCount(0);
  expect(tags).toBe(1);
  const choice = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ae-clarity-consent-v1") || "null"),
  );
  expect(choice.choice).toBe("denied");
});
