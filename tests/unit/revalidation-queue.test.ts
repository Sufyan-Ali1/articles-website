import { afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ waitUntil: vi.fn(), send: vi.fn() }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => ({ ctx: { waitUntil: state.waitUntil } }),
}));
vi.mock("@opennextjs/cloudflare/overrides/queue/memory-queue", () => ({
  default: { send: state.send },
}));
import queue from "@/lib/api/revalidation-queue";

const message = {
  MessageDeduplicationId: "page-version",
  MessageGroupId: "page",
  MessageBody: {
    host: "site.test",
    url: "/",
    lastModified: 1,
    eTag: "version",
  },
};
afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("background ISR regeneration", () => {
  it("returns before the regeneration response while retaining it in waitUntil", async () => {
    let finish!: () => void;
    let regenerated = false;
    state.send.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = () => {
            regenerated = true;
            resolve();
          };
        }),
    );
    await queue.send(message);
    expect(regenerated).toBe(false);
    expect(state.send).toHaveBeenCalledWith(message);
    expect(state.waitUntil).toHaveBeenCalledOnce();
    finish();
    await state.waitUntil.mock.calls[0][0];
    expect(regenerated).toBe(true);
  });

  it("contains background failures without rejecting the stale HTML response", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    state.send.mockRejectedValue(new Error("private upstream details"));
    await expect(queue.send(message)).resolves.toBeUndefined();
    await expect(state.waitUntil.mock.calls[0][0]).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledWith("publication_isr_regeneration_failed");
  });
});
