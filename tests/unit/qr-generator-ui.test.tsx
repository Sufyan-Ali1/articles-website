import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { QRGenerator } from "@/components/tools/qr-code-generator/qr-generator";

const send = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", send);
  send.mockReset().mockResolvedValue({ ok: true, status: 204 });
});
afterEach(() => vi.unstubAllGlobals());

it("counts explicit generations, keeps content out of events, and disables stale downloads", async () => {
  render(<QRGenerator />);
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
  render(<QRGenerator />);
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
