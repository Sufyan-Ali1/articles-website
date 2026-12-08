import { test, expect } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const resolveModule = createRequire(`${process.cwd()}/package.json`);
const path = "/tools/qr-code-generator";
test.beforeEach(async ({ page }) => {
  await page.route(
    /googlesyndication|googletagmanager|google-analytics|clarity\.ms/,
    (route) => route.abort(),
  );
  await page.route("**/api/tools/qr-code-generator/events", (route) =>
    route.fulfill({ status: 204 }),
  );
});

test("QR content and canonical links exist without JavaScript, including parameter variants", async ({
  browser,
  request,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto(
    `${baseURL}${path}?foreground=ff0000&text=must-not-prefill`,
  );
  expect(response!.status()).toBe(200);
  expect(response!.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `https://ask-explore.test${path}`,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /index, follow/,
  );
  await expect(page.locator("h1")).toHaveCount(1);
  for (const id of [
    "qr-how",
    "qr-benefits",
    "qr-types",
    "qr-uses",
    "qr-tips",
    "qr-comparison",
    "qr-faq",
  ]) {
    await expect(page.locator(`#${id}-heading`)).toHaveCount(1);
  }
  await expect(
    page.locator('section[aria-labelledby="qr-faq-heading"] details'),
  ).toHaveCount(10);
  await expect(
    page.locator('section[aria-labelledby="qr-faq-heading"] details').first(),
  ).toHaveAttribute("open", "");
  await expect(
    page
      .locator('section[aria-labelledby="qr-faq-heading"] details')
      .last()
      .locator("p")
      .last(),
  ).toContainText("printed materials in bulk");
  await expect(page.locator("#qr-url")).toHaveValue("");
  await expect(
    page.locator('nav[aria-label="Breadcrumb"] a[href="/tools"]'),
  ).toHaveCount(1);
  const tools = await request.get("/tools");
  expect(await tools.text()).toContain(`href="${path}"`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>https://ask-explore.test${path}</loc>`);
  expect(sitemap).toContain("<loc>https://ask-explore.test/tools</loc>");
  expect(sitemap).not.toContain("/tools/image-compressor");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).not.toContain("Disallow: /tools");
  await context.close();
});

test("QR accessibility across content, customization, validation, and color dialog", async ({
  page,
}, testInfo) => {
  await page.goto(path);
  await expect(page.locator("main h1")).toBeVisible();
  await page.addScriptTag({
    content: await readFile(
      resolveModule.resolve("axe-core/axe.min.js"),
      "utf8",
    ),
  });
  const checks: unknown[] = [];
  const scan = async (state: string) => {
    const result = await page.evaluate(async () => {
      const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
      const result = await axe.run(document.querySelector("main")!, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      });
      return result.violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        nodes: nodes.map(({ target, failureSummary }) => ({
          target,
          failureSummary,
        })),
      }));
    });
    checks.push({ state, violations: result });
    return result;
  };
  const violations = [...(await scan("content"))];
  await page.getByRole("tab", { name: "Customize", exact: true }).click();
  violations.push(...(await scan("customize")));
  await page
    .getByRole("button", { name: "Use WhatsApp logo", exact: true })
    .scrollIntoViewIfNeeded();
  violations.push(...(await scan("logo-gallery")));
  await page.locator("#qr-advanced > summary").click();
  await page.locator("#qr-margin").scrollIntoViewIfNeeded();
  violations.push(...(await scan("advanced-settings")));
  await page
    .getByRole("button", { name: "Choose background color", exact: true })
    .click();
  const dialogResult = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
    const result = await axe.run(document.querySelector('[role="dialog"]')!, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    });
    return result.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      nodes: nodes.map(({ target, failureSummary }) => ({
        target,
        failureSummary,
      })),
    }));
  });
  checks.push({ state: "color-dialog", violations: dialogResult });
  violations.push(...dialogResult);
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Generate QR Code", exact: true })
    .click();
  await expect(page.locator("#qr-error")).toBeVisible();
  violations.push(...(await scan("validation")));
  await page.locator("#qr-url").fill("https://example.com");
  await page
    .getByRole("button", { name: "Generate QR Code", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Download PNG", exact: true }),
  ).toBeEnabled();
  violations.push(...(await scan("generated-preview")));
  await writeFile(
    testInfo.outputPath("accessibility.json"),
    JSON.stringify(checks, null, 2),
  );
  await testInfo.attach("accessibility-audit.json", {
    body: JSON.stringify(checks, null, 2),
    contentType: "application/json",
  });
  expect(violations).toEqual([]);
});

test("QR laboratory performance and private input network diagnostics", async ({
  page,
  browserName,
}, testInfo) => {
  test.skip(browserName !== "chromium", "Chromium performance observers");
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0, longestInteraction: 0, longTasks: 0 };
    Object.assign(window, { __qrMetrics: metrics });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & {
          hadRecentInput: boolean;
          value: number;
        };
        if (!shift.hadRecentInput) metrics.cls += shift.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const interaction = entry as PerformanceEntry & {
          interactionId: number;
        };
        if (interaction.interactionId)
          metrics.longestInteraction = Math.max(
            metrics.longestInteraction,
            entry.duration,
          );
      }
    }).observe({
      type: "event",
      buffered: true,
      durationThreshold: 16,
    } as PerformanceObserverInit);
    new PerformanceObserver((list) => {
      metrics.longTasks += list.getEntries().length;
    }).observe({ type: "longtask", buffered: true });
  });
  const errors: string[] = [],
    requests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (request) =>
    requests.push(`${request.url()} ${request.postData() ?? ""}`),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(path);
  await expect(
    page.getByRole("heading", { name: "Free QR Code Generator", exact: true }),
  ).toBeVisible();
  // Observe a settled page before first interaction; these are lab diagnostics, not field CWV.
  await page.waitForTimeout(1500);
  await page
    .locator("#qr-url")
    .fill("https://example.com/PRIVATE_QR_AUDIT_SENTINEL");
  expect(
    await page
      .locator("#qr-editor")
      .evaluate((form) =>
        Array.from(new FormData(form as HTMLFormElement).entries()),
      ),
  ).toEqual([]);
  await page
    .getByRole("button", { name: "Generate QR Code", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Download PNG", exact: true }),
  ).toBeEnabled();
  await page.getByRole("tab", { name: "Customize", exact: true }).click();
  await page
    .getByRole("button", { name: "Use WhatsApp logo", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Generate QR Code", exact: true })
    .click();
  await page.waitForTimeout(300);
  const metrics = await page.evaluate(() => ({
    ...(window as unknown as { __qrMetrics: object }).__qrMetrics,
    resources: performance
      .getEntriesByType("resource")
      .filter((entry) => entry.name.includes("/_next/static/"))
      .map((entry) => {
        const resource = entry as PerformanceResourceTiming;
        return {
          url: new URL(entry.name).pathname,
          bytes: resource.encodedBodySize,
          duration: resource.duration,
        };
      }),
    overflow: document.documentElement.scrollWidth > innerWidth,
  }));
  await writeFile(
    testInfo.outputPath("performance.json"),
    JSON.stringify(metrics, null, 2),
  );
  await testInfo.attach("performance-lab.json", {
    body: JSON.stringify(
      {
        environment:
          "Local production Next.js, Chromium, 390x844, CPU 4x, no network throttle, third-party tags blocked; NOT real-user CWV or a measured INP percentile",
        metrics,
        errors,
        requests,
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
  expect(errors).toEqual([]);
  expect(requests.join("\n")).not.toContain("PRIVATE_QR_AUDIT_SENTINEL");
  expect(page.url()).not.toContain("PRIVATE_QR_AUDIT_SENTINEL");
  expect(metrics.overflow).toBe(false);
});
