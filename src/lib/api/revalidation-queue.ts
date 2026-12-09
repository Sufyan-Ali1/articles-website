import { getCloudflareContext } from "@opennextjs/cloudflare";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import type { Queue } from "@opennextjs/aws/types/overrides.js";

// The interceptor awaits send(). The stock memory queue waits for the entire
// self-reference request, so using it directly blocks a stale HTML response.
// Keep its deduplication, but let Workers own regeneration after the response.
const revalidationQueue: Queue = {
  name: "background-memory-queue",
  async send(message) {
    const { ctx } = getCloudflareContext();
    ctx.waitUntil(
      memoryQueue.send(message).catch(() => {
        console.error("publication_isr_regeneration_failed");
      }),
    );
  },
};

export default revalidationQueue;
