import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { handleQREvent } from "@/tools/utility-tools/qr-code-generate/analytics-server";
import { DEFAULT_SETTINGS } from "@/tools/utility-tools/qr-code-generate/config";
import { COOKIE, decodeSession } from "@/lib/analytics/session";

const secret = "qr-test-analytics-secret-at-least-32-characters";
const origin = "https://askandexplore.com";
const event = () => ({
  event_id: crypto.randomUUID(),
  tool: "qr-generator",
  action: "generated",
  operation_id: crypto.randomUUID(),
  qr_type: "wifi",
  settings: DEFAULT_SETTINGS,
});
function request(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`${origin}/api/tools/qr-code-generator/events`, {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}
const send = vi.fn();
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
  vi.stubEnv("DEPLOYMENT_ENV", "production");
  vi.stubEnv("SITE_URL", origin);
  vi.stubEnv("ANALYTICS_INGEST_SECRET", secret);
  vi.stubEnv("API_BASE_URL", "https://backend.example");
  vi.stubGlobal("fetch", send);
  send.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("QR analytics gateway", () => {
  it("adds server credentials and a signed session without forwarding browser credentials", async () => {
    const data = event();
    const response = await handleQREvent(
      request(data, {
        authorization: "Bearer browser-token",
        "x-api-key": "browser-key",
      }),
    );
    expect(response.status).toBe(204);
    expect(send.mock.calls[0][0]).toBe(
      "https://backend.example/api/v1/analytics/tool-events",
    );
    const options = send.mock.calls[0][1];
    expect(options.headers["X-Analytics-Key"]).toBe(secret);
    expect(options.headers["X-API-Key"]).not.toBe("browser-key");
    expect(options.headers.Authorization).toBeUndefined();
    expect(options.redirect).toBe("error");
    const body = JSON.parse(options.body);
    const cookie = response.cookies.get(COOKIE)?.value;
    expect(decodeSession(cookie, secret)?.id).toBe(body.session_id);
    expect(body.event_id).toBe(data.event_id);
    expect(body).not.toHaveProperty("password");
    send.mockClear();
    await handleQREvent(
      request(
        { ...data, event_id: crypto.randomUUID() },
        { cookie: `${COOKIE}=${cookie}` },
      ),
    );
    expect(JSON.parse(send.mock.calls[0][1].body).session_id).toBe(
      body.session_id,
    );
  });
  it("rejects cross-origin, oversized and private data without a backend call", async () => {
    expect(
      (await handleQREvent(request(event(), { origin: "https://other.test" })))
        .status,
    ).toBe(403);
    expect(
      (await handleQREvent(request({ ...event(), password: "secret" }))).status,
    ).toBe(400);
    expect(
      (await handleQREvent(request({ ...event(), payload: "x".repeat(5000) })))
        .status,
    ).toBe(400);
    expect(
      (await handleQREvent(request(event(), { "content-type": "text/plain" })))
        .status,
    ).toBe(415);
    expect(send).not.toHaveBeenCalled();
  });
  it("honors opt-out, tolerates disabled tracking, and fails safely when the backend is down", async () => {
    const optedOut = await handleQREvent(request(event(), { dnt: "1" }));
    expect(optedOut.status).toBe(204);
    expect(send).not.toHaveBeenCalled();
    vi.stubEnv("ANALYTICS_INGEST_SECRET", "");
    expect((await handleQREvent(request(event()))).status).toBe(204);
    expect(send).not.toHaveBeenCalled();
    vi.stubEnv("ANALYTICS_INGEST_SECRET", secret);
    send.mockRejectedValueOnce(new Error("private upstream error"));
    const response = await handleQREvent(request(event()));
    expect(response.status).toBe(503);
    expect(await response.text()).toBe("");
  });
});

it("does not forward events or set sessions on preview deployments", async () => {
  vi.stubEnv("DEPLOYMENT_ENV", "preview");
  const response = await handleQREvent(request(event()));
  expect(response.status).toBe(204);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(send).not.toHaveBeenCalled();
  expect(response.cookies.get(COOKIE)?.value).toBeFalsy();
});
