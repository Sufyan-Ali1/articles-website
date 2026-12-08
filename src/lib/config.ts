import publication from "./publication.json";
import { productionClarityProjectId } from "./analytics/clarity-config";
import { backendCredentialsReady } from "@/lib/api/backend-auth";
import "server-only";
import {
  deploymentEnvironment,
  nonProductionHostname,
  productionAnalyticsEnabled,
} from "./platform";
import {
  configuredApiUrl,
  exactImageHosts,
  safeHttpUrl,
} from "@/lib/security/urls";

const configuredSite = safeHttpUrl(
  process.env.SITE_URL || "http://localhost:3000",
);
if (
  !configuredSite ||
  new URL(configuredSite).search ||
  new URL(configuredSite).hash
)
  throw new Error(
    "SITE_URL must be an HTTP(S) URL without credentials, query parameters, or fragments.",
  );

export const site = {
  name: "Ask & Explore",
  description: publication.description,
  url: configuredSite.replace(/\/$/, ""),
  email: process.env.CONTACT_EMAIL || "",
};
export const isIndexable =
  Boolean(process.env.SITE_URL?.startsWith("https://")) &&
  !nonProductionHostname(new URL(site.url).hostname) &&
  ["local", "production"].includes(deploymentEnvironment());
export const analyticsEnabled = productionAnalyticsEnabled();
export const imageHosts = exactImageHosts(process.env.IMAGE_REMOTE_HOSTS);
export const formsApiUrl =
  configuredApiUrl(process.env.API_BASE_URL) && backendCredentialsReady()
    ? "/"
    : "";

export const clarityProjectId = productionClarityProjectId({
  production: process.env.NODE_ENV === "production",
  environment: deploymentEnvironment(),
  siteUrl: site.url,
  projectId: process.env.CLARITY_PROJECT_ID,
});

if (
  deploymentEnvironment() === "production" &&
  site.url !== publication.origin
) {
  throw new Error("Production SITE_URL must match publication.origin");
}
