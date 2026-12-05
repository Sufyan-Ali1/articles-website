import { isIP } from "node:net";

export function trustedVisitorIp(headers: Headers): string | null {
  // Platform identity is server configuration, never an incoming header. On
  // Cloudflare, do not route untrusted same-zone Workers through this ingress.
  const value =
    process.env.DEPLOYMENT_PLATFORM === "cloudflare"
      ? headers.get("cf-connecting-ip")
      : process.env.VERCEL === "1"
        ? headers.get("x-vercel-forwarded-for")
        : process.env.NETLIFY === "true"
          ? headers.get("x-nf-client-connection-ip")
          : null;
  return value && isIP(value.trim()) ? value.trim() : null;
}
