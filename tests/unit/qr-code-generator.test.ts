import { describe, expect, it } from "vitest";
import {
  EMPTY_VALUES,
  DEFAULT_SETTINGS,
} from "@/tools/utility-tools/qr-code-generate/config";
import {
  encodeQR,
  escapeVCard,
} from "@/tools/utility-tools/qr-code-generate/encode";
import { generateQR } from "@/tools/utility-tools/qr-code-generate/generate";
import { qrEventSchema } from "@/tools/utility-tools/qr-code-generate/events-schema";
import { contrastRatio } from "@/tools/utility-tools/qr-code-generate/settings";
import type { QRType } from "@/tools/utility-tools/qr-code-generate/types";

const values = {
  ...EMPTY_VALUES,
  url: "example.com/a?x=1&y=2",
  text: "Hello 🌍\nsecond line",
  ssid: 'Cafe;"Guest\\Network',
  password: 'pa;ss:w"ord\\',
  hidden: true,
  firstName: "Jane",
  lastName: "Smith, Jr.",
  organization: "A;B",
  email: "hello@example.com",
  subject: "Hello & welcome",
  message: "One & two\nthree?",
  phone: "+1 (202) 555-0123",
};

describe("QR payloads", () => {
  it.each<[QRType, string]>([
    ["url", "https://example.com/a?x=1&y=2"],
    ["text", values.text],
    ["phone", "tel:+12025550123"],
    ["sms", "sms:+12025550123?body=One%20%26%20two%0Athree%3F"],
    ["whatsapp", "https://wa.me/12025550123?text=One%20%26%20two%0Athree%3F"],
    [
      "email",
      "mailto:hello%40example.com?subject=Hello%20%26%20welcome&body=One%20%26%20two%0Athree%3F",
    ],
  ])("encodes %s", (type, expected) =>
    expect(encodeQR(type, values)).toBe(expected),
  );
  it("escapes Wi-Fi delimiters and preserves password whitespace", () => {
    expect(encodeQR("wifi", values)).toBe(
      'WIFI:T:WPA;S:Cafe\\;\\"Guest\\\\Network;P:pa\\;ss\\:w\\"ord\\\\;H:true;;',
    );
    expect(
      encodeQR("wifi", { ...values, password: " spaced password " }),
    ).toContain("P: spaced password ;");
    expect(encodeQR("wifi", { ...values, security: "nopass" })).not.toContain(
      "P:",
    );
  });
  it("creates a vCard with escaped structured values and no injectable lines", () => {
    const card = encodeQR("contact", values);
    expect(card).toContain(
      "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Smith\\, Jr.;Jane;;;",
    );
    expect(card).toContain("ORG:A\\;B");
    expect(card.endsWith("END:VCARD")).toBe(true);
    expect(escapeVCard("A\\B\nC;D,E")).toBe("A\\\\B\\nC\\;D\\,E");
    expect(() =>
      encodeQR("contact", {
        ...values,
        firstName: "Jane\nURL:https://evil.test",
      }),
    ).toThrow();
  });
  it.each([
    () => encodeQR("url", { ...values, url: "javascript:alert(1)" }),
    () => encodeQR("url", { ...values, url: "https://user:pass@example.com" }),
    () => encodeQR("phone", { ...values, phone: "2025550123" }),
    () =>
      encodeQR("email", {
        ...values,
        email: "a@example.com?bcc=x@example.com",
      }),
    () =>
      encodeQR("email", {
        ...values,
        subject: "hello\r\nBcc:evil@example.com",
      }),
    () => encodeQR("wifi", { ...values, password: "short" }),
    () => encodeQR("wifi", { ...values, ssid: "😀".repeat(9) }),
    () => encodeQR("text", { ...values, text: "😀".repeat(800) }),
    () => encodeQR("text", EMPTY_VALUES),
  ])("rejects unsafe, invalid or oversized input", (attempt) =>
    expect(attempt).toThrow(),
  );
});

describe("QR rendering safeguards", () => {
  it("produces a standalone scalable SVG with safe integer module coordinates", () => {
    const qr = generateQR("https://example.com", DEFAULT_SETTINGS);
    expect(qr.svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(qr.svg).toContain('width="1024"');
    expect(qr.moduleCount).toBeGreaterThan(20);
    expect(qr.previewUrl).toMatch(/^data:image\/svg\+xml/);
    expect(qr.svg).not.toContain("https://example.com");
  });
  it("blocks invalid colors, low contrast, inversion, unsafe margins and tiny exports", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
    for (const patch of [
      { foreground: "#ffffff" },
      { foreground: "red" },
      { foreground: "#ffffff", background: "#000000" },
      { margin: 3 },
      { size: 128 },
    ]) {
      expect(() =>
        generateQR("a".repeat(300), { ...DEFAULT_SETTINGS, ...patch }),
      ).toThrow();
    }
  });
  it("forces H for logos and refuses externally referenced or active logo content", () => {
    const qr = generateQR("hello", DEFAULT_SETTINGS, {
      dataUrl: "data:image/png;base64,aGVsbG8=",
      width: 10,
      height: 10,
    });
    expect(qr.settings.error_correction).toBe("H");
    expect(qr.settings.has_logo).toBe(true);
    expect(() =>
      generateQR("hello", DEFAULT_SETTINGS, {
        dataUrl: "https://evil.test/logo.svg",
        width: 10,
        height: 10,
      }),
    ).toThrow();
  });
});

describe("QR analytics privacy", () => {
  const event = {
    event_id: crypto.randomUUID(),
    tool: "qr-generator",
    action: "generated",
    operation_id: crypto.randomUUID(),
    qr_type: "wifi",
    settings: DEFAULT_SETTINGS,
  };
  it("accepts only the backend metadata contract", () => {
    expect(qrEventSchema.safeParse(event).success).toBe(true);
    for (const field of [
      "password",
      "ssid",
      "url",
      "text",
      "payload",
      "logo",
      "session_id",
    ])
      expect(
        qrEventSchema.safeParse({ ...event, [field]: "private" }).success,
      ).toBe(false);
    expect(
      qrEventSchema.safeParse({
        ...event,
        settings: { ...DEFAULT_SETTINGS, filename: "secret.png" },
      }).success,
    ).toBe(false);
    expect(
      qrEventSchema.safeParse({ ...event, action: "download_clicked" }).success,
    ).toBe(false);
    expect(
      qrEventSchema.safeParse({
        ...event,
        action: "failed",
        error_code: "raw exception",
      }).success,
    ).toBe(false);
  });
});

describe("QR frames and built-in logos", () => {
  it("renders all frame styles without changing export dimensions", async () => {
    const { FRAME_STYLES, DEFAULT_DESIGN, frameLayout } =
      await import("@/tools/utility-tools/qr-code-generate/frames");
    for (const { id } of FRAME_STYLES) {
      const design = { ...DEFAULT_DESIGN, frame: id };
      const qr = generateQR(
        "https://example.com",
        { ...DEFAULT_SETTINGS, size: 512 },
        null,
        design,
      );
      expect(qr.svg).toContain('width="512" height="512"');
      expect(qr.design.frame).toBe(id);
      const box = frameLayout(512, design);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.size).toBeLessThanOrEqual(512);
      expect(box.y + box.size).toBeLessThanOrEqual(512);
      if (id !== "none") expect(box.size).toBeLessThan(512);
    }
  });
  it("escapes caption markup and validates frame settings", async () => {
    const { DEFAULT_DESIGN } =
      await import("@/tools/utility-tools/qr-code-generate/frames");
    const design = {
      ...DEFAULT_DESIGN,
      frame: "label-bottom" as const,
      frame_text: '<svg onload="x">&',
    };
    const qr = generateQR("hello", DEFAULT_SETTINGS, null, design);
    expect(qr.svg).toContain("&lt;svg onload=&quot;x&quot;&gt;&amp;");
    expect(qr.svg).not.toContain('<svg onload="x">');
    expect(() =>
      generateQR("hello", DEFAULT_SETTINGS, null, {
        ...design,
        frame_color: "red",
      }),
    ).toThrow();
    expect(() =>
      generateQR("hello", DEFAULT_SETTINGS, null, {
        ...design,
        frame_text: "a".repeat(25),
      }),
    ).toThrow();
    expect(() =>
      generateQR("hello", DEFAULT_SETTINGS, null, {
        ...design,
        frame_text: "a\nb",
      }),
    ).toThrow();
  });
  it("bundles every preset as a vector logo and forces high recovery", async () => {
    const { BUILTIN_LOGOS } =
      await import("@/tools/utility-tools/qr-code-generate/builtin-logos");
    for (const logo of BUILTIN_LOGOS) {
      const qr = generateQR("https://example.com", DEFAULT_SETTINGS, {
        builtin: logo.id,
        width: 24,
        height: 24,
      });
      expect(qr.settings.has_logo).toBe(true);
      expect(qr.settings.error_correction).toBe("H");
      expect(qr.svg).toContain(logo.path);
      expect(qr.svg).not.toContain("<image");
    }
  });
});
