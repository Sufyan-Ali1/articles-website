import { afterEach, describe, expect, it, vi } from "vitest";
import { trustedVisitorIp } from "@/lib/security/visitor-ip";
import { deploymentEnvironment } from "@/lib/platform";
import imageLoader from "@/lib/cloudflare-image-loader";
afterEach(() => vi.unstubAllEnvs());
describe("Cloudflare boundaries", () => {
  it("defaults Cloudflare to preview even without a CONTEXT", () => {
    vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
    vi.stubEnv("DEPLOYMENT_ENV", "");
    expect(deploymentEnvironment()).toBe("preview");
  });
  it("only trusts platform IP headers on that platform", () => {
    const headers = new Headers({
      "cf-connecting-ip": "203.0.113.9",
      "x-visitor-ip": "1.1.1.1",
    });
    vi.stubEnv("DEPLOYMENT_PLATFORM", "");
    expect(trustedVisitorIp(headers)).toBeNull();
    vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
    expect(trustedVisitorIp(headers)).toBe("203.0.113.9");
    headers.set("cf-connecting-ip", "1.1.1.1, 2.2.2.2");
    expect(trustedVisitorIp(headers)).toBeNull();
  });
  it("transforms only publication-owned images", () => {
    expect(
      imageLoader({
        src: "https://res.cloudinary.com/k4ncios2/image/upload/v1/test.png",
        width: 640,
      }),
    ).toContain("/f_auto,q_75,c_limit,w_640/v1/");
    expect(
      imageLoader({ src: "/images/brand/article-fallback.webp", width: 640 }),
    ).toBe("/images/brand/article-fallback.webp");
  });
});

describe("indexing and analytics environment boundaries", () => {
  it("recognizes local and Worker alternate hosts without matching lookalikes", async () => {
    const { nonProductionHostname } = await import("@/lib/platform");
    for (const host of [
      "localhost",
      "sub.localhost",
      "127.0.0.1",
      "[::1]",
      "worker.account.workers.dev",
      "preview.worker.account.workers.dev.",
    ])
      expect(nonProductionHostname(host)).toBe(true);
    for (const host of [
      "askandexplore.com",
      "workers.dev.example.com",
      "localhost.example.com",
    ])
      expect(nonProductionHostname(host)).toBe(false);
  });
  it("enables analytics only with the exact production deployment and origin", async () => {
    const { productionAnalyticsEnabled } = await import("@/lib/platform");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DEPLOYMENT_PLATFORM", "cloudflare");
    vi.stubEnv("DEPLOYMENT_ENV", "production");
    vi.stubEnv("SITE_URL", "https://askandexplore.com");
    expect(productionAnalyticsEnabled()).toBe(true);
    vi.stubEnv("DEPLOYMENT_ENV", "preview");
    expect(productionAnalyticsEnabled()).toBe(false);
    vi.stubEnv("DEPLOYMENT_ENV", "production");
    vi.stubEnv("SITE_URL", "https://example.workers.dev");
    expect(productionAnalyticsEnabled()).toBe(false);
  });
});
