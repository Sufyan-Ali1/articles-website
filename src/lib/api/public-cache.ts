import "server-only";
import { unstable_cache } from "next/cache";

export const PUBLIC_REVALIDATE_SECONDS = 60;
export const PUBLIC_MAX_AGE_SECONDS = 300;

// Only validated public values enter this cache. Never cache promises globally,
// credentials, request headers, errors, or missing content.
export async function publicData<T>(
  key: string[],
  tags: string[],
  load: () => Promise<T>,
): Promise<T> {
  const read = unstable_cache(
    async () => ({ value: await load(), generatedAt: Date.now() }),
    [
      "public-data-v2",
      process.env.DEPLOYMENT_ENV || "",
      process.env.API_BASE_URL || "",
      ...key,
    ],
    { revalidate: PUBLIC_REVALIDATE_SECONDS, tags },
  );
  const entry = await read();
  // Next may retain stale entries after failed background revalidation. A TTL
  // alone is not a hard expiry. Fail visibly if this blocking refresh fails.
  if (Date.now() - entry.generatedAt >= PUBLIC_MAX_AGE_SECONDS * 1000)
    return load();
  return entry.value;
}
