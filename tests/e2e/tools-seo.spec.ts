import { test, expect } from "@playwright/test";
import { toolsPageCopy } from "../../src/lib/content/tools-copy";

test("tools directory has complete initial HTML, metadata and a published-only schema", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto(`${baseURL}/tools?search=unused-query`);
  expect(response!.status()).toBe(200);
  await expect(page).toHaveTitle(toolsPageCopy.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://ask-explore.test/tools",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    toolsPageCopy.description,
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    toolsPageCopy.ogTitle,
  );
  await expect(page.locator("h1")).toHaveText(
    "Free Online Toolsfor everyday tasks.",
  );
  await expect(page.locator("#tool-results article")).toHaveCount(1);
  await expect(
    page.locator('#tool-results a[href="/tools/qr-code-generator"]'),
  ).toHaveCount(1);
  await expect(
    page.locator('section[aria-labelledby="tools-faq-heading"] details'),
  ).toHaveCount(4);
  await expect(page.locator("#tools-how-heading")).toHaveCount(1);
  const schema = JSON.parse(
    (await page.locator("#tools-directory-schema").textContent()) ?? "{}",
  );
  const nodes = schema["@graph"] as {
    "@type": string;
    "@id": string;
    numberOfItems?: number;
    itemListElement?: { item: { url: string } }[];
    mainEntity?: { "@id": string };
  }[];
  expect(new Set(nodes.map((node) => node["@id"])).size).toBe(nodes.length);
  const collection = nodes.find((node) => node["@type"] === "CollectionPage")!;
  const list = nodes.find((node) => node["@type"] === "ItemList")!;
  expect(collection.mainEntity!["@id"]).toBe(list["@id"]);
  expect(list.numberOfItems).toBe(1);
  expect(list.itemListElement!.map((item) => item.item.url)).toEqual([
    "https://ask-explore.test/tools/qr-code-generator",
  ]);
  expect(JSON.stringify(schema)).not.toContain("image-compressor");
  expect(nodes.some((node) => node["@type"] === "BreadcrumbList")).toBe(true);
  await context.close();
});

test("published tools stay discoverable through search on mobile, tablet and desktop", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/tools");
  await expect(page.locator("main h1")).toContainText("Free Online Tools");
  const search = page.getByRole("searchbox", { name: "Find a tool" });
  await search.fill("wifi");
  await expect(page.locator("#tool-results article")).toHaveCount(1);
  await search.fill("unpublished-tool-name");
  await expect(
    page.getByRole("heading", { name: "No tools found" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Show all tools", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Image Tools", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "URL Shortener", exact: true }),
  ).toHaveCount(0);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      `${width}px`,
    ).toBe(false);
    await expect(
      page.getByRole("link", { name: "Use QR Code Generator", exact: true }),
    ).toBeVisible();
    if (width === 390 || width === 1280)
      await page.screenshot({
        path: testInfo.outputPath(`tools-${width}.png`),
        fullPage: true,
      });
  }
  await page
    .getByRole("link", { name: "Use QR Code Generator", exact: true })
    .click();
  await expect(page).toHaveURL(/\/tools\/qr-code-generator$/);
  await expect(page.locator("main h1")).toHaveText("Free QR Code Generator");
  expect(errors).toEqual([]);
});
