import { D1NextModeTagCache } from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

// Build IDs alone do not isolate two environments deploying the same artifact.
class EnvironmentTagCache extends D1NextModeTagCache {
  override getCacheKey(key: string) {
    return `${process.env.DEPLOYMENT_ENV || "preview"}/${super.getCacheKey(key)}`;
  }
}
const tagCache = new EnvironmentTagCache();
export default tagCache;
