import { afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("next/cache", () => ({ unstable_cache: () => state.read }));
import { publicData } from "@/lib/api/public-cache";
afterEach(() => vi.restoreAllMocks());
describe("hard public-data expiry", () => {
  it("serves a value within the stale budget without another upstream read", async () => {
    state.read.mockResolvedValue({
      value: "cached",
      generatedAt: Date.now() - 299000,
    });
    const load = vi.fn();
    expect(await publicData(["test"], ["articles"], load)).toBe("cached");
    expect(load).not.toHaveBeenCalled();
  });
  it("blocks on a fresh read at the maximum age", async () => {
    state.read.mockResolvedValue({
      value: "old",
      generatedAt: Date.now() - 300001,
    });
    expect(await publicData(["test"], [], async () => "fresh")).toBe("fresh");
  });
  it("never returns expired content when refreshing fails", async () => {
    state.read.mockResolvedValue({ value: "old", generatedAt: 0 });
    await expect(
      publicData(["test"], [], async () => {
        throw new Error("offline");
      }),
    ).rejects.toThrow("offline");
  });
});
