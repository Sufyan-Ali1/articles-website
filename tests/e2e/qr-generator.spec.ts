import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import jsQR from "jsqr";

test.beforeEach(async ({ page }) => {
  await page.route(
    /googlesyndication|googletagmanager|google-analytics|clarity\.ms/,
    (route) => route.abort(),
  );
  await page.route("**/api/tools/qr-code-generator/events", (route) =>
    route.fulfill({ status: 204 }),
  );
  await page.goto("/tools/qr-code-generator");
  await expect(
    page.getByRole("heading", { name: "A small code. So many possibilities." }),
  ).toBeVisible();
  await page.locator("#qr-size").selectOption("512");
});
async function generate(page: Page) {
  await page
    .getByRole("button", { name: "Generate QR Code", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Download PNG", exact: true }),
  ).toBeEnabled();
}
async function decodeDownload(page: Page) {
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG", exact: true }).click();
  const download = await waiting;
  const buffer = await readFile((await download.path())!);
  const pixels = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    return {
      width: canvas.width,
      height: canvas.height,
      data: Array.from(
        context.getImageData(0, 0, canvas.width, canvas.height).data,
      ),
    };
  }, buffer.toString("base64"));
  expect(pixels.width).toBe(512);
  const decoded = jsQR(
    new Uint8ClampedArray(pixels.data),
    pixels.width,
    pixels.height,
  );
  expect(
    decoded,
    "The downloaded PNG must decode with an independent reader",
  ).not.toBeNull();
  return decoded!.data;
}
const cases = [
  {
    type: "Website",
    fields: { url: "https://example.com/qr?hello=world" },
    expected: "https://example.com/qr?hello=world",
  },
  {
    type: "Text",
    fields: { text: "Hello 🌍\nA real QR code." },
    expected: "Hello 🌍\nA real QR code.",
  },
  {
    type: "Wi-Fi",
    fields: { ssid: "Cafe;Guest", password: "p@ss;word123" },
    expected: "WIFI:T:WPA;S:Cafe\\;Guest;P:p@ss\\;word123;H:false;;",
  },
  {
    type: "Contact",
    fields: {
      firstName: "Jane",
      lastName: "Smith",
      contactEmail: "jane@example.com",
    },
    expected:
      "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Smith;Jane;;;\r\nFN:Jane Smith\r\nEMAIL:jane@example.com\r\nEND:VCARD",
  },
  {
    type: "Email",
    fields: {
      email: "hello@example.com",
      subject: "Hello & welcome",
      message: "A message",
    },
    expected:
      "mailto:hello%40example.com?subject=Hello%20%26%20welcome&body=A%20message",
  },
  {
    type: "Phone",
    fields: { phone: "+1 202 555 0123" },
    expected: "tel:+12025550123",
  },
  {
    type: "SMS",
    fields: { phone: "+1 202 555 0123", message: "Hello & welcome" },
    expected: "sms:+12025550123?body=Hello%20%26%20welcome",
  },
  {
    type: "WhatsApp",
    fields: { phone: "+1 202 555 0123", message: "Hello & welcome" },
    expected: "https://wa.me/12025550123?text=Hello%20%26%20welcome",
  },
];
for (const example of cases) {
  test(`downloads a readable ${example.type} QR`, async ({ page }) => {
    const events: unknown[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith("/api/tools/qr-code-generator/events"))
        events.push(request.postDataJSON());
    });
    await page.getByRole("button", { name: example.type, exact: true }).click();
    for (const [field, value] of Object.entries(example.fields))
      await page.locator(`#qr-${field}`).fill(value!);
    await generate(page);
    expect(await decodeDownload(page)).toBe(example.expected);
    const metadata = JSON.stringify(events);
    for (const value of Object.values(example.fields))
      expect(metadata).not.toContain(value);
  });
}

test("exports SVG, blocks stale and low-contrast results, and resets", async ({
  page,
}) => {
  const download = page.getByRole("button", {
    name: "Download SVG",
    exact: true,
  });
  await expect(download).toBeDisabled();
  await page.locator("#qr-url").fill("https://example.com");
  await generate(page);
  const waiting = page.waitForEvent("download");
  await download.click();
  const file = await waiting;
  expect(file.suggestedFilename()).toBe("ask-explore-qr.svg");
  expect(await readFile((await file.path())!, "utf8")).toContain(
    '<svg xmlns="http://www.w3.org/2000/svg"',
  );
  await page.locator("#qr-url").fill("https://example.com/changed");
  await expect(download).toBeDisabled();
  await page.locator("#qr-foreground").fill("#ffffff");
  await page
    .getByRole("button", { name: "Generate QR Code", exact: true })
    .click();
  await expect(page.locator("#qr-error")).toContainText("stronger contrast");
  await expect(download).toBeDisabled();
  await page
    .getByRole("button", { name: "Reset appearance", exact: true })
    .click();
  await generate(page);
  await page.getByRole("button", { name: "Clear all", exact: true }).click();
  await expect(page.locator("#qr-url")).toHaveValue("");
  await expect(download).toBeDisabled();
});

test("normalizes a logo, increases correction and exports a readable code", async ({
  page,
}) => {
  await page.locator("#qr-url").fill("https://example.com/logo");
  const logo = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 100;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#0864e8";
    ctx.fillRect(0, 0, 100, 100);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 60px Arial";
    ctx.fillText("A", 28, 70);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.locator("#qr-logo").setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: Buffer.from(logo, "base64"),
  });
  await expect(
    page.getByRole("button", { name: "Remove logo", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#qr-correction")).toHaveValue("H");
  await expect(page.locator("#qr-correction")).toBeDisabled();
  await generate(page);
  expect(await decodeDownload(page)).toBe("https://example.com/logo");
  await page.locator("#qr-logo").setInputFiles({
    name: "invalid.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from("<svg/>"),
  });
  await expect(page.locator("#qr-error")).toContainText("PNG, JPEG, or WebP");
});

test("keeps the tool aligned and usable on narrow and wide screens", async ({
  page,
}) => {
  for (const width of [390, 768, 1024, 1332]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.evaluate(() => {
      const header = document
        .querySelector(".header-inner")!
        .getBoundingClientRect();
      const breadcrumb = document
        .querySelector('main nav[aria-label="Breadcrumb"]')!
        .getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        delta: Math.abs(header.left - breadcrumb.left),
      };
    });
    expect(layout.overflow).toBe(false);
    expect(layout.delta).toBeLessThan(1);
  }
});
