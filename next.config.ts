import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security/headers";
import { articleImagePattern, exactImageHosts } from "./src/lib/security/urls";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Preserve the rewrite origin: Next otherwise rewrites loopback hosts to
  // localhost, which OpenNext interprets as an external request in preview.
  skipProxyUrlNormalize: true,
  images: {
    ...(process.env.DEPLOYMENT_PLATFORM === "cloudflare"
      ? {
          loader: "custom" as const,
          loaderFile: "./src/lib/cloudflare-image-loader.ts",
        }
      : {}),
    formats: ["image/webp"],
    maximumRedirects: 0,
    dangerouslyAllowLocalIP: false,
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'none'; script-src 'none'; sandbox;",
    remotePatterns: [
      articleImagePattern,
      ...exactImageHosts(process.env.IMAGE_REMOTE_HOSTS).map((hostname) => ({
        protocol: "https" as const,
        hostname,
        pathname: "/**",
      })),
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders({
          production: process.env.NODE_ENV === "production",
          apiUrl: process.env.API_BASE_URL,
          siteUrl: process.env.SITE_URL,
        }),
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/tags/:slug",
        destination: "/articles?tag=:slug",
        permanent: true,
      },
      {
        source: "/tag/:slug",
        destination: "/articles?tag=:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
