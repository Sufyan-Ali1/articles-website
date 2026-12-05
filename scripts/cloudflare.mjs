import { spawnSync } from "node:child_process";

// Build-only platform identity keeps Netlify's ordinary build unaffected.
const result = spawnSync(
  process.execPath,
  [
    "node_modules/@opennextjs/cloudflare/dist/cli/index.js",
    ...process.argv.slice(2),
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      DEPLOYMENT_PLATFORM: "cloudflare",
      DEPLOYMENT_ENV: process.env.DEPLOYMENT_ENV || "preview",
    },
  },
);
if (result.error) throw result.error;
process.exit(result.status ?? 1);
