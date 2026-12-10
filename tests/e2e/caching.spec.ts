import { test, expect } from "@playwright/test";

const secret = "e2e-independent-revalidation-secret-over-32-chars";
const slug = "electric-car-question";
const event = {
  event: "article.update",
  entity_id: "00000000-0000-4000-8000-000000000001",
  article_id: "00000000-0000-4000-8000-000000000001",
  slugs: [slug],
  tags: ["articles", `article:${slug}`],
};

test("public ISR HTML is complete and alternate-host responses remain no-store", async ({
  request,
}) => {
  for (const path of [
    "/",
    "/categories",
    "/about",
    "/privacy",
    `/articles/${slug}`,
    "/articles/plain-reader",
  ]) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()["cache-control"], path).toContain("no-store");
      expect(response.headers()["x-nextjs-postponed"], path).toBeUndefined();
      expect(response.headers()["set-cookie"], path).toBeUndefined();
      const html = await response.text();
      // Third-party tags are enabled only after production browser-origin checks.
      expect(html).not.toMatch(
        /<script[^>]+src="https:\/\/pagead2\.googlesyndication\.com/,
      );
      expect(html).toContain('rel="canonical"');
      if (path.startsWith("/articles/"))
        expect(html).toContain('id="article-content"');
    }
  }
});

test("request-dependent pages and private endpoints stay uncacheable", async ({
  request,
}) => {
  for (const path of [
    "/articles?tag=practical",
    "/category/technology?page=2",
    "/search?search=electric",
    "/contact?reason=correction",
  ]) {
    const response = await request.get(path);
    expect(response.headers()["cache-control"], path).toMatch(/no-store/);
  }
  const response = await request.post("/api/revalidate", { data: event });
  expect(response.status()).toBe(401);
  expect(response.headers()["cache-control"]).toContain("no-store");
});

test("a backend webhook removes and republishes cached public content without rebuilding", async ({
  request,
}) => {
  const invalidate = async () => {
    const response = await request.post("/api/revalidate", {
      headers: { Authorization: `Bearer ${secret}` },
      data: event,
    });
    expect(response.status()).toBe(200);
  };
  try {
    await request.post("http://127.0.0.1:4100/__control", {
      data: { hide: slug },
    });
    await invalidate();
    expect((await request.get(`/articles/${slug}`)).status()).toBe(404);
    await expect
      .poll(async () => (await request.get("/")).text())
      .not.toContain(`data-home-story="${slug}"`);
    await expect
      .poll(async () => (await request.get("/sitemap.xml")).text())
      .not.toContain(`/articles/${slug}`);
  } finally {
    await request.post("http://127.0.0.1:4100/__control", {
      data: { show: slug },
    });
    await invalidate();
  }
  await expect
    .poll(async () => (await request.get("/")).text())
    .toContain(`data-home-story="${slug}"`);
  const article = await request.get(`/articles/${slug}`);
  expect(article.status()).toBe(200);
  expect(await article.text()).toContain('id="article-content"');
  await expect
    .poll(async () => (await request.get("/sitemap.xml")).text())
    .toContain(`/articles/${slug}`);
});

test("an edit invalidates article HTML and metadata together", async ({
  request,
}) => {
  const title = "A revised electric car question";
  const control = (value: string | null) =>
    request.post("http://127.0.0.1:4100/__control", {
      data: { title: { slug, value } },
    });
  const invalidate = () =>
    request.post("/api/revalidate", {
      headers: { Authorization: `Bearer ${secret}` },
      data: event,
    });
  try {
    await control(title);
    expect((await invalidate()).status()).toBe(200);
    await expect
      .poll(async () => (await request.get(`/articles/${slug}`)).text())
      .toContain(`<h1>${title}</h1>`);
    const html = await (await request.get(`/articles/${slug}`)).text();
    expect(html).toContain(`${title} — An Ask &amp; Explore perspective`);
    expect(html).toContain(
      `href="${process.env.WORKERS_TEST === "1" ? "https://askandexplore.com" : "https://ask-explore.test"}/articles/electric-car-question"`,
    );
  } finally {
    await control(null);
    await invalidate();
  }
});

test("time-based revalidation discovers backend edits without a webhook", async ({
  request,
}) => {
  test.setTimeout(180000);
  const title = "An edit discovered by timed revalidation";
  const control = (value: string | null) =>
    request.post("http://127.0.0.1:4100/__control", {
      data: { title: { slug, value } },
    });
  const invalidate = () =>
    request.post("/api/revalidate", {
      headers: { Authorization: `Bearer ${secret}` },
      data: event,
    });
  await invalidate();
  await request.get("/");
  const original = await (await request.get(`/articles/${slug}`)).text();
  expect(original).not.toContain(title);
  try {
    await control(title);
    // SWR may serve the previous HTML while the route/data entries refresh.
    await expect
      .poll(async () => (await request.get(`/articles/${slug}`)).text(), {
        timeout: 150000,
        intervals: [5000],
      })
      .toContain(`<h1>${title}</h1>`);
    if (process.env.WORKERS_TEST === "1") {
      // The first request past the TTL must not wait for slow regeneration.
      await request.post("http://127.0.0.1:4100/__control", {
        data: { apiDelayMs: 3000 },
      });
      const startedAt = Date.now();
      const stale = await request.get("/");
      expect(stale.status()).toBe(200);
      expect(stale.headers()["x-opennext-cache"]).toBe("STALE");
      expect(Date.now() - startedAt).toBeLessThan(1500);
    }
    for (const path of ["/", "/articles", "/category/automotive"]) {
      await expect
        .poll(async () => (await request.get(path)).text(), {
          timeout: 30000,
          intervals: [1000],
        })
        .toContain(title);
    }
  } finally {
    await request.post("http://127.0.0.1:4100/__control", {
      data: { apiDelayMs: 0 },
    });
    await control(null);
    await invalidate();
  }
});

test("warm HTML hits skip rendering and homepage backend reads", async ({
  request,
}) => {
  test.skip(process.env.WORKERS_TEST !== "1", "OpenNext cache interception");
  await request.get("/");
  const stats = async () =>
    await (
      await request.post("http://127.0.0.1:4100/__control", { data: {} })
    ).json();
  const before = await stats();
  for (let i = 0; i < 3; i++) {
    const response = await request.get("/");
    expect(response.headers()["x-opennext-cache"]).toBe("HIT");
    expect(response.headers()["set-cookie"]).toBeUndefined();
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  }
  expect((await stats()).apiReads).toEqual(before.apiReads);
  await request.get(`/articles/${slug}`);
  const reads = (await stats()).detailReads;
  const article = await request.get(`/articles/${slug}`);
  expect(article.headers()["x-opennext-cache"]).toBe("HIT");
  // One fresh proxy publication check remains; the page/data cache adds none.
  expect((await stats()).detailReads - reads).toBe(1);
});

test("draft and scheduled articles never become successful cached HTML", async ({
  request,
}) => {
  for (const path of ["/articles/draft-reader", "/articles/scheduled-reader"]) {
    for (let i = 0; i < 2; i++) {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
      expect(response.headers()["cache-control"]).toContain("no-store");
    }
  }
});

test("default archive HTML hits keep canonical URLs and filtered views stay dynamic", async ({
  request,
}) => {
  for (const path of ["/articles", "/category/technology"]) {
    await request.get(path);
    const response = await request.get(path);
    expect(
      response.status(),
      `${path} ${JSON.stringify(response.headers())}`,
    ).toBe(200);
    if (process.env.WORKERS_TEST === "1")
      expect(response.headers()["x-opennext-cache"]).toBe("HIT");
    const html = await response.text();
    expect(html).toContain(
      `href="${process.env.WORKERS_TEST === "1" ? "https://askandexplore.com" : "https://ask-explore.test"}${path}"`,
    );
    expect(html).not.toMatch(/rel="canonical" href="[^"]*cached-archive/);
    const defaults = await request.get(
      `${path}?search=&category=&article_type=&tag=&sort=-published_at&page=1&view=grid`,
    );
    expect(defaults.status()).toBe(200);
    if (process.env.WORKERS_TEST === "1")
      expect(defaults.headers()["x-opennext-cache"]).toBe("HIT");
    const defaultHtml = await defaults.text();
    expect(defaultHtml).not.toMatch(
      /href="(?:https?:\/\/[^/]+)?\/cached-archive/,
    );
    expect(defaultHtml).toContain(
      `rel="canonical" href="${process.env.WORKERS_TEST === "1" ? "https://askandexplore.com" : "https://ask-explore.test"}${path}"`,
    );
    const filtered = await request.get(`${path}?sort=title`);
    expect(filtered.status()).toBe(200);
    expect(filtered.headers()["cache-control"]).toContain("no-store");
    expect(filtered.headers()["x-opennext-cache"]).not.toBe("HIT");
  }
  for (const path of [
    "/cached-archive/articles",
    "/cached-archive/category/technology",
    "/%63ached-archive/articles",
  ]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});
