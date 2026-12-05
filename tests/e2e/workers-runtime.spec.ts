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
