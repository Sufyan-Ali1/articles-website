import { describe, expect, it } from "vitest";
import { mapConcurrent } from "@/lib/utils/map-concurrent";
describe("bounded sitemap work", () => {
  it("preserves order and limits active work", async () => {
    let active = 0;
    let peak = 0;
    const output = await mapConcurrent([1, 2, 3, 4, 5], 2, async (value) => {
      peak = Math.max(peak, ++active);
      await Promise.resolve();
      active--;
      return value * 2;
    });
    expect(peak).toBe(2);
    expect(output).toEqual([2, 4, 6, 8, 10]);
  });
  it("propagates an upstream failure", async () => {
    await expect(
      mapConcurrent([1], 3, async () => {
        throw new Error("upstream");
      }),
    ).rejects.toThrow("upstream");
  });
});
