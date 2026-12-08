import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { QRGenerator } from "@/components/tools/qr-code-generator/qr-generator";

const send = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", send);
  vi.stubGlobal(
    "location",
    new URL("https://askandexplore.com/tools/qr-code-generator"),
  );
  send.mockReset().mockResolvedValue({ ok: true, status: 204 });
});
afterEach(() => vi.unstubAllGlobals());

it("counts explicit generations, keeps content out of events, and disables stale downloads", async () => {
  render(<QRGenerator analyticsEnabled />);
  const download = screen.getByRole("button", { name: "Download PNG" });
  expect(download).toBeDisabled();
  fireEvent.change(screen.getByRole("textbox", { name: "Website address" }), {
    target: { value: "https://private.example/my-secret" },
  });
  await screen.findByRole("img", { name: "Your generated QR code" });
  await waitFor(() => expect(send).toHaveBeenCalled());
  expect(
    send.mock.calls.map((call) => JSON.parse(call[1].body).action),
  ).not.toContain("generated");
  fireEvent.click(screen.getByRole("button", { name: "Generate QR Code" }));
  expect(download).toBeEnabled();
  await waitFor(() =>
    expect(
      send.mock.calls.some(
        (call) => JSON.parse(call[1].body).action === "generated",
      ),
    ).toBe(true),
  );
  expect(JSON.stringify(send.mock.calls)).not.toContain("private.example");
  fireEvent.change(screen.getByRole("textbox", { name: "Website address" }), {
    target: { value: "https://example.com/new" },
  });
  expect(download).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
  expect(screen.getByRole("textbox", { name: "Website address" })).toHaveValue(
    "",
  );
});

it("generates an email QR from its separate fields", async () => {
  render(<QRGenerator analyticsEnabled />);
  fireEvent.click(screen.getByRole("button", { name: "Email" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Recipient email" }), {
    target: { value: "hello@example.com" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Subject" }), {
    target: { value: "Hello & welcome" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Email message" }), {
    target: { value: "A message" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Generate QR Code" }));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Download PNG" })).toBeEnabled();
  await waitFor(() =>
    expect(
      send.mock.calls.some(
        (call) => JSON.parse(call[1].body).qr_type === "email",
      ),
    ).toBe(true),
  );
});

it("preserves content across tabs, supports keyboard navigation and groups advanced settings", async () => {
  render(<QRGenerator analyticsEnabled />);
  const content = screen.getByRole("tab", { name: "Content" });
  const customize = screen.getByRole("tab", { name: "Customize" });
  fireEvent.change(screen.getByRole("textbox", { name: "Website address" }), {
    target: { value: "https://example.com/kept" },
  });
  fireEvent.keyDown(content, { key: "ArrowRight" });
  expect(customize).toHaveFocus();
  expect(customize).toHaveAttribute("aria-selected", "true");
  expect(
    screen.queryByRole("textbox", { name: "Website address" }),
  ).not.toBeInTheDocument();
  expect(document.getElementById("qr-advanced")).not.toHaveAttribute("open");
  fireEvent.keyDown(customize, { key: "Home" });
  expect(content).toHaveFocus();
  expect(screen.getByRole("textbox", { name: "Website address" })).toHaveValue(
    "https://example.com/kept",
  );
  fireEvent.click(screen.getByRole("button", { name: "Generate QR Code" }));
  expect(screen.getByRole("button", { name: "Download PNG" })).toBeEnabled();
  await waitFor(() =>
    expect(
      send.mock.calls.some(
        (call) => JSON.parse(call[1].body).action === "generated",
      ),
    ).toBe(true),
  );
});

it("returns to Content when a generation from Customize has missing input", async () => {
  render(<QRGenerator analyticsEnabled />);
  fireEvent.click(screen.getByRole("tab", { name: "Customize" }));
  fireEvent.click(screen.getByRole("button", { name: "Generate QR Code" }));
  expect(screen.getByRole("tab", { name: "Content" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(screen.getByRole("alert")).toHaveTextContent("website address");
  expect(
    screen.getByRole("textbox", { name: "Website address" }),
  ).toBeVisible();
  await waitFor(() =>
    expect(
      send.mock.calls.some(
        (call) => JSON.parse(call[1].body).action === "failed",
      ),
    ).toBe(true),
  );
});

it("applies local frames and preset logos, excludes captions from analytics, and resets both", async () => {
  render(<QRGenerator analyticsEnabled />);
  fireEvent.change(screen.getByRole("textbox", { name: "Website address" }), {
    target: { value: "https://example.com" },
  });
  fireEvent.click(screen.getByRole("tab", { name: "Customize" }));
  fireEvent.click(screen.getByRole("button", { name: "Label below frame" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Frame caption" }), {
    target: { value: "PRIVATE CAPTION" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Use WhatsApp logo" }));
  expect(
    screen.getByRole("button", { name: "Use WhatsApp logo" }),
  ).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Generate QR Code" }));
  expect(screen.getByRole("button", { name: "Download PNG" })).toBeEnabled();
  const image = screen.getByRole("img", { name: "Your generated QR code" });
  expect(decodeURIComponent(image.getAttribute("src")!)).toContain(
    "PRIVATE CAPTION",
  );
  await waitFor(() =>
    expect(
      send.mock.calls.some(
        (call) => JSON.parse(call[1].body).action === "generated",
      ),
    ).toBe(true),
  );
  expect(JSON.stringify(send.mock.calls)).not.toContain("PRIVATE CAPTION");
  const generated = send.mock.calls
    .map((call) => JSON.parse(call[1].body))
    .find((event) => event.action === "generated");
  expect(generated.settings.has_logo).toBe(true);
  expect(generated.settings.error_correction).toBe("H");
  fireEvent.click(screen.getByRole("button", { name: "Outline frame" }));
  expect(screen.getByRole("button", { name: "Download PNG" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Reset appearance" }));
  expect(screen.getByRole("button", { name: "No frame" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    screen.getByRole("button", { name: "No center logo" }),
  ).toHaveAttribute("aria-pressed", "true");
});

it("never serializes QR contents in a native form submission", () => {
  render(<QRGenerator />);
  for (const type of [
    "Website",
    "Text",
    "Wi-Fi",
    "Contact",
    "Email",
    "Phone",
    "SMS",
    "WhatsApp",
  ]) {
    fireEvent.click(screen.getByRole("button", { name: type }));
    const form = document.querySelector<HTMLFormElement>("#qr-editor")!;
    for (const field of form.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement
    >(
      'input:not([type="file"]):not([type="checkbox"]):not([type="range"]), textarea',
    )) {
      fireEvent.change(field, {
        target: { value: "PRIVATE_NATIVE_SUBMISSION_SENTINEL" },
      });
    }
    expect(Array.from(new FormData(form).entries()), type).toEqual([]);
  }
});
