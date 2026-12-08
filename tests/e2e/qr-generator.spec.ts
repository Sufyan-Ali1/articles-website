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
    page.getByRole("heading", { name: "Free QR Code Generator", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Customize", exact: true }).click();
  await page.locator("#qr-advanced > summary").click();
  await page.locator("#qr-size").selectOption("512");
  await page.getByRole("tab", { name: "Content", exact: true }).click();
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
  await page.getByRole("tab", { name: "Customize", exact: true }).click();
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
  await page.getByRole("tab", { name: "Customize", exact: true }).click();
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

test("keeps card heights equal and prevents layout shifts between QR types and tabs", async ({
  page,
}) => {
  const measure = () =>
    page.evaluate(() => {
      const rect = (selector: string) => {
        const box = document.querySelector(selector)!.getBoundingClientRect();
        return { width: box.width, height: box.height, top: box.top + scrollY };
      };
      return {
        editor: rect("#qr-editor"),
        preview: rect('aside[aria-labelledby="qr-preview-heading"]'),
        generate: rect('button[form="qr-editor"]'),
        help: rect('section[aria-labelledby="qr-how-heading"]'),
      };
    });
  for (const width of [1332, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width < 390 ? 640 : 900 });
    await page.getByRole("tab", { name: "Content", exact: true }).click();
    const baseline = await measure();
    if (width > 850) {
      expect(baseline.editor.width).toBeGreaterThan(baseline.preview.width);
    } else {
      expect(
        Math.abs(baseline.editor.width - baseline.preview.width),
      ).toBeLessThan(1);
    }
    expect(
      Math.abs(baseline.editor.height - baseline.preview.height),
    ).toBeLessThan(1);
    const unchanged = async () => {
      const current = await measure();
      for (const key of ["editor", "preview", "generate", "help"] as const) {
        for (const dimension of ["width", "height", "top"] as const) {
          expect(
            Math.abs(current[key][dimension] - baseline[key][dimension]),
            `${width}px: ${key}.${dimension}`,
          ).toBeLessThan(1);
        }
      }
    };
    for (const name of [
      "Website",
      "Text",
      "Wi-Fi",
      "Contact",
      "Email",
      "Phone",
      "SMS",
      "WhatsApp",
    ]) {
      await page.getByRole("button", { name, exact: true }).click();
      await unchanged();
    }
    await page.getByRole("button", { name: "Contact", exact: true }).click();
    await expect(
      page.locator("#qr-panel-content > div").last(),
    ).toHaveJSProperty("scrollTop", 0);
    expect(
      await page
        .locator("#qr-panel-content > div")
        .last()
        .evaluate((el) => el.scrollHeight > el.clientHeight),
    ).toBe(true);
    await page.locator("#qr-address").scrollIntoViewIfNeeded();
    await unchanged();
    await page.getByRole("tab", { name: "Customize", exact: true }).click();
    await unchanged();
    const advanced = page.locator("#qr-advanced");
    if (!(await advanced.evaluate((el) => (el as HTMLDetailsElement).open)))
      await advanced.locator("summary").click();
    await page.locator("#qr-margin").scrollIntoViewIfNeeded();
    await unchanged();
    await page
      .getByRole("button", { name: "Generate QR Code", exact: true })
      .click();
    await expect(page.locator("#qr-error")).toBeVisible();
    await unchanged();
  }
});

test("scrolls the page over the QR preview without moving its contents", async ({
  page,
}) => {
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
  const preview = page.locator('aside[aria-labelledby="qr-preview-heading"]');
  const body = preview.locator(":scope > div").nth(1);
  const areas = [
    body,
    body.locator(":scope > p").first(),
    body.locator(":scope > div").last(),
  ];
  for (const area of areas) {
    await preview.scrollIntoViewIfNeeded();
    await area.hover();
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 180);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(before);
    expect(await body.evaluate((el) => el.scrollTop)).toBe(0);
    expect(await area.evaluate((el) => el.scrollTop)).toBe(0);
  }
  for (const [width, height] of [
    [1332, 900],
    [1024, 720],
    [768, 900],
    [390, 844],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    const layout = await preview.evaluate((el) => {
      const inner = el.children[1] as HTMLElement;
      const canvas =
        inner.children[0].firstElementChild!.getBoundingClientRect();
      const help = inner.children[1] as HTMLElement;
      const status = inner.children[2] as HTMLElement;
      return {
        overflowing: inner.scrollHeight > inner.clientHeight + 1,
        square: Math.abs(canvas.width - canvas.height) < 1,
        scrollModes: [el, inner, help, status].map(
          (node) => getComputedStyle(node).overflowY,
        ),
      };
    });
    expect(layout.overflowing, `Preview fits at ${width}px`).toBe(false);
    expect(layout.square).toBe(true);
    expect(layout.scrollModes.every((mode) => mode === "clip")).toBe(true);
  }
});

const frameExamples = [
  { label: "No frame", logo: "WhatsApp", caption: false },
  { label: "Outline frame", logo: "Facebook", caption: false },
  { label: "Rounded frame", logo: "Instagram", caption: false },
  { label: "Corners frame", logo: "YouTube", caption: false },
  { label: "Label below frame", logo: "Wi-Fi", caption: true },
  { label: "Label above frame", logo: "X", caption: true },
];
for (const example of frameExamples) {
  test(`exports a readable ${example.label} with a built-in ${example.logo} logo`, async ({
    page,
  }) => {
    const events: unknown[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith("/api/tools/qr-code-generator/events"))
        events.push(request.postDataJSON());
    });
    await page.locator("#qr-url").fill("https://example.com/branded");
    await page.getByRole("tab", { name: "Customize", exact: true }).click();
    const editor = page.locator("#qr-editor");
    const preview = page.locator('aside[aria-labelledby="qr-preview-heading"]');
    const initialHeights = await Promise.all([
      editor.evaluate((el) => el.getBoundingClientRect().height),
      preview.evaluate((el) => el.getBoundingClientRect().height),
    ]);
    await page
      .getByRole("button", { name: example.label, exact: true })
      .click();
    if (example.caption) await page.locator("#qr-frame-text").fill("SCAN & GO");
    await page
      .getByRole("button", { name: `Use ${example.logo} logo`, exact: true })
      .click();
    await expect(
      page.getByRole("button", {
        name: `Use ${example.logo} logo`,
        exact: true,
      }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#qr-correction")).toHaveValue("H");
    await generate(page);
    expect(await decodeDownload(page)).toBe("https://example.com/branded");
    const waiting = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "Download SVG", exact: true })
      .click();
    const svg = await readFile((await (await waiting).path())!, "utf8");
    expect(svg).toContain('<g transform="translate(');
    expect(svg).not.toContain("<image");
    if (example.caption) expect(svg).toContain("SCAN &amp; GO");
    expect(JSON.stringify(events)).not.toContain("SCAN & GO");
    expect(
      await editor.evaluate((el) => el.getBoundingClientRect().height),
    ).toBe(initialHeights[0]);
    expect(
      await preview.evaluate((el) => el.getBoundingClientRect().height),
    ).toBe(initialHeights[1]);
    await page
      .getByRole("button", { name: "Reset appearance", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "No frame", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "No center logo", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "Download PNG", exact: true }),
    ).toBeDisabled();
  });
}

test("shows the frame and logo galleries with matching branded downloads", async ({
  page,
}, testInfo) => {
  await page.locator("#qr-url").fill("https://example.com");
  await page.getByRole("tab", { name: "Customize", exact: true }).click();
  await page
    .getByRole("button", { name: "Label below frame", exact: true })
    .click();
  await page.locator("#qr-frame-text").fill("SCAN ME");
  await page
    .getByRole("button", { name: "Use WhatsApp logo", exact: true })
    .click();
  await generate(page);
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG", exact: true }).click();
  await (await waiting).saveAs(testInfo.outputPath("framed-qr.png"));
  await page
    .getByRole("button", { name: "Label below frame", exact: true })
    .scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
  });
  await page.screenshot({
    path: testInfo.outputPath("frame-options.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Use WhatsApp logo", exact: true })
    .scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: testInfo.outputPath("logo-options.png"),
    fullPage: true,
  });
});

test("keeps color pickers within the mobile viewport and supports hex, swatches, and keyboard dismissal", async ({
  page,
}, testInfo) => {
  await page.getByRole("tab", { name: "Customize", exact: true }).click();
  for (const width of [320, 390, 768, 1332]) {
    await page.setViewportSize({ width, height: 740 });
    for (const label of ["foreground", "background"]) {
      const trigger = page.getByRole("button", {
        name: `Choose ${label} color`,
        exact: true,
      });
      await trigger.click();
      const dialog = page.getByRole("dialog", {
        name: `${label === "foreground" ? "Foreground" : "Background"} color`,
      });
      await expect(dialog).toBeVisible();
      const bounds = await dialog.boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
      expect(bounds!.y).toBeGreaterThanOrEqual(0);
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(740);
      await dialog
        .getByRole("button", { name: "Choose #0865CC", exact: true })
        .click();
      await expect(page.locator(`#qr-${label}`)).toHaveValue("#0865CC");
      await dialog.getByRole("textbox").fill("#0b1630");
      await expect(page.locator(`#qr-${label}`)).toHaveValue("#0B1630");
      await dialog.getByRole("slider", { name: "Hue", exact: true }).focus();
      await page.keyboard.press("ArrowRight");
      if (width === 390 && label === "background")
        await page.screenshot({
          path: testInfo.outputPath("mobile-color-picker.png"),
        });
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(trigger).toBeFocused();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
  }
  await page.locator("#qr-foreground").fill("invalid");
  await page.locator("#qr-foreground").blur();
  await expect(page.locator("#qr-foreground")).toHaveValue(/#[0-9A-F]{6}/);
  await page
    .getByRole("button", { name: "Reset appearance", exact: true })
    .click();
  await expect(page.locator("#qr-foreground")).toHaveValue("#000000");
  await expect(page.locator("#qr-background")).toHaveValue("#FFFFFF");
});
