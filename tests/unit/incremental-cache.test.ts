import { afterEach, describe, expect, it, vi } from "vitest";
const r2 = vi.hoisted(() => ({
  name: "cf-r2-incremental-cache",
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
}));
vi.mock(
  "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache",
  () => ({ default: r2 }),
);
import cache from "@/lib/api/incremental-cache";
afterEach(() => vi.clearAllMocks());
describe("bounded R2 cache", () => {
  it("returns misses and fresh entries unchanged", async () => {
    r2.get.mockResolvedValue(null);
    expect(await cache.get("missing")).toBeNull();
    const entry = { value: { type: "app" }, lastModified: Date.now() };
    r2.get.mockResolvedValue(entry);
    expect(await cache.get("page")).toBe(entry);
  });
  it("expires data before stale data can be baked into another HTML generation", async () => {
    r2.get.mockResolvedValue({
      value: { kind: "FETCH" },
      lastModified: Date.now() - 60001,
    });
    expect(await cache.get("data", "fetch")).toBeNull();
  });
  it("allows HTML SWR but stops serving HTML at its hard age limit", async () => {
    const entry = { value: { type: "app" }, lastModified: Date.now() - 61000 };
    r2.get.mockResolvedValue(entry);
    expect(await cache.get("page")).toBe(entry);
    r2.get.mockResolvedValue({ ...entry, lastModified: Date.now() - 240001 });
    expect(await cache.get("page")).toBeNull();
  });
  it("never reads or writes error HTML", async () => {
    const value = { type: "app" as const, meta: { status: 404 } };
    r2.get.mockResolvedValue({ value, lastModified: Date.now() });
    expect(await cache.get("missing")).toBeNull();
    await cache.set("missing", value);
    expect(r2.set).not.toHaveBeenCalled();
  });
  it("forwards successful writes and deletes to R2", async () => {
    const value = { type: "app" as const, html: "public" };
    await cache.set("page", value);
    await cache.delete("page");
    expect(r2.set).toHaveBeenCalledWith("page", value);
    expect(r2.delete).toHaveBeenCalledWith("page");
  });
});
