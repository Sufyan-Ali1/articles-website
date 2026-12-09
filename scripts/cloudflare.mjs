import { readFileSync } from "node:fs";
import ts from "typescript";
import { spawnSync } from "node:child_process";

// Match the selected Wrangler runtime identity at build time. Inlined metadata,
// analytics and preview restrictions must never be built for a different environment.
const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index >= 0
    ? args[index + 1]
    : args.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1);
};
const filename = option("--config") || "wrangler.jsonc";
const parsed = ts.parseConfigFileTextToJson(
  filename,
  readFileSync(filename, "utf8"),
);
if (parsed.error) throw new Error("Invalid Wrangler configuration");
const environment = option("--env");
const vars = environment
  ? parsed.config.env?.[environment]?.vars
  : parsed.config.vars;
const identity = vars?.DEPLOYMENT_ENV;
if (
  !identity ||
  (process.env.DEPLOYMENT_ENV && process.env.DEPLOYMENT_ENV !== identity)
)
  throw new Error(
    "Build DEPLOYMENT_ENV must match the selected Wrangler vars.DEPLOYMENT_ENV",
  );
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
      DEPLOYMENT_ENV: identity,
    },
  },
);
if (result.error) throw result.error;
process.exit(result.status ?? 1);
