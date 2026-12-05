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
