// Explicit Cloudflare identity; preserve Netlify's existing CONTEXT contract.
export function deploymentEnvironment() {
  if (process.env.DEPLOYMENT_PLATFORM === "cloudflare")
    return process.env.DEPLOYMENT_ENV === "production"
      ? "production"
      : "preview";
  return process.env.CONTEXT || "local";
}

// A production-configured Worker can also be reached through workers.dev.
export function nonProductionHostname(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host === "workers.dev" ||
    host.endsWith(".workers.dev")
  );
}

export function productionAnalyticsEnabled() {
  return (
    process.env.NODE_ENV === "production" &&
    deploymentEnvironment() === "production" &&
    process.env.SITE_URL === "https://askandexplore.com"
  );
}
