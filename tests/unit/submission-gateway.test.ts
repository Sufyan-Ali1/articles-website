import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/v1/[...path]/route";
const cloudflare = vi.hoisted(() => ({ context: vi.fn(), limit: vi.fn() }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: cloudflare.context,
}));
const key = "test-only-api-key-over-32-characters-long";
const send = vi.fn();
beforeEach(() => {
  vi.stubEnv("DEPLOYMENT_PLATFORM", "");
  vi.stubEnv("API_BASE_URL", "https://api.test");
  vi.stubEnv("API_USER", "test-website");
  vi.stubEnv("API_KEY", key);
  vi.stubGlobal("fetch", send);
  send.mockReset();
  cloudflare.limit.mockReset();
  cloudflare.context.mockReset();
  cloudflare.context.mockResolvedValue({
    env: { PUBLIC_FORM_RATE_LIMITER: { limit: cloudflare.limit } },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
function request(
  origin = "https://site.test",
  body: object = { email: "reader@example.com", website: "" },
) {
  return new NextRequest("https://site.test/api/v1/subscriptions", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
      "X-API-Key": "browser-forgery",
      Cookie: "private-cookie=1",
      Authorization: "Bearer browser-token",
      "X-Visitor-IP": "203.0.113.99",
    },
    body: JSON.stringify(body),
  });
}
const context = { params: Promise.resolve({ path: ["subscriptions"] }) };
it("adds server credentials and never forwards browser cookies or credentials", async () => {
  send.mockResolvedValue(
    Response.json({ data: { message: "Thank you" } }, { status: 202 }),
  );
  const response = await POST(request(), context);
  expect(response.status).toBe(202);
  const [url, options] = send.mock.calls[0];
  expect(url).toBe("https://api.test/api/v1/subscriptions");
  expect(options.headers["X-API-User"]).toBe("test-website");
  expect(options.headers["X-API-Key"]).toBe(key);
  expect(options.headers).not.toHaveProperty("Cookie");
  expect(options.headers).not.toHaveProperty("Authorization");
  expect(options.headers).not.toHaveProperty("X-Visitor-IP");
  expect(await response.text()).not.toContain(key);
});
it("blocks unknown targets and cross-origin callers", async () => {
  expect(
    (
      await POST(request(), {
        params: Promise.resolve({ path: ["admin", "users"] }),
      })
    ).status,
  ).toBe(404);
  expect((await POST(request("https://evil.test"), context)).status).toBe(403);
  expect(send).not.toHaveBeenCalled();
});
it("fails closed when credentials are absent", async () => {
  vi.stubEnv("API_KEY", "");
  expect((await POST(request(), context)).status).toBe(503);
  expect(send).not.toHaveBeenCalled();
});
it("preserves validation fields but strips raw backend diagnostics", async () => {
  send.mockResolvedValue(
    Response.json(
      {
        error: {
          message: key,
          details: [
            { location: ["body", "email"], type: "value_error", input: key },
          ],
        },
      },
      { status: 422 },
    ),
  );
  const response = await POST(request(), context);
  expect(response.status).toBe(422);
  const body = await response.text();
  expect(body).toContain('"email"');
  expect(body).not.toContain(key);
});
it("preserves rate limit delays", async () => {
  send.mockResolvedValue(
    new Response(null, { status: 429, headers: { "Retry-After": "120" } }),
  );
  const response = await POST(request(), context);
  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("120");
});
it("only forwards the platform's verified IP header", async () => {
  vi.stubEnv("VERCEL", "1");
  send.mockResolvedValue(
    Response.json({ data: { message: "ok" } }, { status: 202 }),
  );
  const req = request();
  req.headers.set("x-vercel-forwarded-for", "203.0.113.8");
  await POST(req, context);
  expect(send.mock.calls[0][1].headers["X-Visitor-IP"]).toBe("203.0.113.8");
});

it.each(["contact-messages", "article-requests", "subscriptions"])(
  "rejects spam traps for %s on the server, including direct API calls",
  async (endpoint) => {
    const field = endpoint === "contact-messages" ? "bot-field" : "website";
    for (const value of [undefined, "spam.example", " ", 0, null, [], {}]) {
      const response = await POST(
        request("https://site.test", { [field]: value }),
        {
          params: Promise.resolve({ path: [endpoint] }),
        },
      );
      expect(response.status).toBe(422);
    }
    expect(send).not.toHaveBeenCalled();
  },
);

it("forwards a legitimate subscription without the gateway-only trap", async () => {
  send.mockResolvedValue(
    Response.json({ data: { message: "ok" } }, { status: 202 }),
  );
  expect((await POST(request(), context)).status).toBe(202);
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
    email: "reader@example.com",
  });
});

it("limits attempts across all public forms before contacting the backend", async () => {
  vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
  cloudflare.limit
    .mockResolvedValueOnce({ success: true })
    .mockResolvedValue({ success: false });
  send.mockResolvedValue(
    Response.json({ data: { message: "ok" } }, { status: 202 }),
  );
  const first = request();
  first.headers.set("cf-connecting-ip", "203.0.113.8");
  expect((await POST(first, context)).status).toBe(202);
  for (const endpoint of [
    "contact-messages",
    "article-requests",
    "subscriptions",
  ]) {
    const next = request();
    next.headers.set("cf-connecting-ip", "203.0.113.8");
    next.headers.set("X-Visitor-IP", "203.0.113.99");
    const response = await POST(next, {
      params: Promise.resolve({ path: [endpoint] }),
    });
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  }
  expect(send).toHaveBeenCalledTimes(1);
  const keys = cloudflare.limit.mock.calls.map(([input]) => input.key);
  expect(new Set(keys).size).toBe(1);
  expect(keys[0]).not.toContain("203.0.113");
});

it("cannot bypass Cloudflare limits using a forged visitor-IP header", async () => {
  vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
  expect((await POST(request(), context)).status).toBe(503);
  expect(send).not.toHaveBeenCalled();
  expect(cloudflare.limit).not.toHaveBeenCalled();
});

it.each(["missing", "error"])(
  "fails closed when the Cloudflare limiter is %s",
  async (mode) => {
    vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
    if (mode === "missing") cloudflare.context.mockResolvedValue({ env: {} });
    else cloudflare.limit.mockRejectedValue(new Error("unavailable"));
    const req = request();
    req.headers.set("cf-connecting-ip", "203.0.113.8");
    expect((await POST(req, context)).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  },
);

it("normalizes IPv6 addresses before applying the visitor limit", async () => {
  vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
  cloudflare.limit.mockResolvedValue({ success: false });
  for (const ip of ["2001:db8::1", "2001:0db8:0:0:0:0:0:1"]) {
    const req = request();
    req.headers.set("cf-connecting-ip", ip);
    expect((await POST(req, context)).status).toBe(429);
  }
  expect(cloudflare.limit.mock.calls[0][0].key).toBe(
    cloudflare.limit.mock.calls[1][0].key,
  );
});

it.each(["contact-messages", "article-requests"])(
  "allows legitimate %s requests with an empty trap",
  async (endpoint) => {
    const body =
      endpoint === "contact-messages"
        ? {
            name: "Reader",
            email: "reader@example.com",
            reason: "general",
            article_url: "",
            message: "A question",
            "bot-field": "",
          }
        : { topic: "An article idea", website: "" };
    send.mockResolvedValue(
      Response.json({ data: { message: "ok" } }, { status: 202 }),
    );
    const response = await POST(request("https://site.test", body), {
      params: Promise.resolve({ path: [endpoint] }),
    });
    expect(response.status).toBe(202);
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual(body);
  },
);
