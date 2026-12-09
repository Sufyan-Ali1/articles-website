import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import boundedIncrementalCache from "./src/lib/api/incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import d1NextTagCache from "./src/lib/api/tag-cache";

// Interception runs after proxy checks and only serves SSG/ISR routes.
// Keep D1 checks on every hit; no regional/CDN cache that could miss a webhook.
export default defineCloudflareConfig({
  incrementalCache: boundedIncrementalCache,
  queue: memoryQueue,
  tagCache: d1NextTagCache,
  enableCacheInterception: true,
});
