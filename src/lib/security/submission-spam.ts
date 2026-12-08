import "server-only";
import { createHash } from "node:crypto";
import { trustedVisitorIp } from "./visitor-ip";

type RateLimiter = {
  limit: (input: { key: string }) => Promise<{ success: boolean }>;
};

// The required field is present in every first-party form. Reject malformed,
// filled, or omitted traps here, before the backend can store a submission.
export function validSubmissionHoneypot(
  endpoint: string,
  body: Record<string, unknown>,
) {
  const field = endpoint === "contact-messages" ? "bot-field" : "website";
  return Object.hasOwn(body, field) && body[field] === "";
}

export async function submissionRateLimit(
  headers: Headers,
): Promise<"allowed" | "limited" | "unavailable"> {
  // This binding is installed by wrangler.jsonc, not a process-local counter.
  // Other hosts retain server honeypots and the backend's own rate limits.
  if (process.env.DEPLOYMENT_PLATFORM !== "cloudflare") return "allowed";
  const ip = trustedVisitorIp(headers);
  if (!ip) return "unavailable";
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const limiter = (
      env as unknown as { PUBLIC_FORM_RATE_LIMITER?: RateLimiter }
    ).PUBLIC_FORM_RATE_LIMITER;
    if (!limiter) return "unavailable";
    // Normalize IPv6 spellings; retain only a hash in the rate-limit key.
    const normalized = ip.includes(":")
      ? new URL(`http://[${ip}]`).hostname
      : ip;
    const key = createHash("sha256").update(normalized).digest("hex");
    const { success } = await limiter.limit({ key: `public-forms:v1:${key}` });
    return success ? "allowed" : "limited";
  } catch {
    // A missing or broken production binding must not silently bypass limits.
    return "unavailable";
  }
}
