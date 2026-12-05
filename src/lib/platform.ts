// Explicit Cloudflare identity; preserve Netlify's existing CONTEXT contract.
export function deploymentEnvironment() {
  if (process.env.DEPLOYMENT_PLATFORM === "cloudflare")
    return process.env.DEPLOYMENT_ENV === "production"
      ? "production"
      : "preview";
  return process.env.CONTEXT || "local";
}
