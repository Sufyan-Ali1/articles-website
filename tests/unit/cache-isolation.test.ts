import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import ts from "typescript";
vi.mock("@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache", () => ({
  D1NextModeTagCache: class {
    getCacheKey(key: string) {
      return `same-build/${key}`;
    }
  },
}));
import tags from "@/lib/api/tag-cache";
afterEach(() => vi.unstubAllEnvs());
describe("deployment cache isolation", () => {
  it("keeps D1 invalidations separate even with the same build ID", () => {
    vi.stubEnv("DEPLOYMENT_ENV", "production");
    const production = tags.getCacheKey("articles");
    vi.stubEnv("DEPLOYMENT_ENV", "preview");
    expect(tags.getCacheKey("articles")).not.toBe(production);
    expect(production).toBe("production/same-build/articles");
  });
  it("uses different R2 prefixes and self references in each Wrangler environment", () => {
    const config = ts.parseConfigFileTextToJson(
      "wrangler.jsonc",
      readFileSync("wrangler.jsonc", "utf8"),
    ).config;
    expect(config.vars.NEXT_INC_CACHE_R2_PREFIX).not.toBe(
      config.env.preview.vars.NEXT_INC_CACHE_R2_PREFIX,
    );
    expect(config.services[0].service).not.toBe(
      config.env.preview.services[0].service,
    );
    expect(config.vars.DEPLOYMENT_ENV).toBe("production");
    expect(config.env.preview.vars.DEPLOYMENT_ENV).toBe("preview");
  });
});
