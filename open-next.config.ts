import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import boundedIncrementalCache from "./src/lib/api/incremental-cache";
import revalidationQueue from "./src/lib/api/revalidation-queue";
import d1NextTagCache from "./src/lib/api/tag-cache";

// Interception runs after proxy checks and only serves SSG/ISR routes.
// Keep D1 checks on every hit; no regional/CDN cache that could miss a webhook.
export default defineCloudflareConfig({
  incrementalCache: boundedIncrementalCache,
  queue: revalidationQueue,
  tagCache: d1NextTagCache,
  enableCacheInterception: true,
});
