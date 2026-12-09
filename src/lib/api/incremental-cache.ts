import type { IncrementalCache } from "@opennextjs/aws/types/overrides.js";
import r2 from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

// Bound the age of both layers. Data used to generate HTML is at most 60s old;
// HTML lives at most another 240s, preserving the 300s public freshness budget
// even when background regeneration fails. Do not add an unpurged regional cache.
const boundedIncrementalCache: IncrementalCache = {
  name: r2.name,
  async get(...args) {
    const entry = await r2.get(...args);
    if (!entry?.value) return null;
    if ("meta" in entry.value && (entry.value.meta?.status ?? 200) >= 400)
      return null;
    const maxAge =
      args[1] === "fetch"
        ? 60
        : "type" in entry.value && ["app", "page"].includes(entry.value.type)
          ? 240
          : Infinity;
    if (Date.now() - (entry.lastModified ?? 0) >= maxAge * 1000) return null;
    return entry;
  },
  async set(...args) {
    const value = args[1];
    if ("meta" in value && (value.meta?.status ?? 200) >= 400) return;
    await r2.set(...args);
  },
  delete: (...args) => r2.delete(...args),
};

export default boundedIncrementalCache;
