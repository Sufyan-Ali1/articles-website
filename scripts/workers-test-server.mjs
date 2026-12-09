import { mkdir, writeFile, readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import ts from "typescript";

// Entirely local resources and test-only credentials. Never load .env.local.
const config = ts.parseConfigFileTextToJson(
  "wrangler.jsonc",
  await readFile("wrangler.jsonc", "utf8"),
).config;
config.main = path.resolve(".open-next/worker.js");
config.assets.directory = path.resolve(".open-next/assets");
config.vars = {
  ...config.vars,
  DEPLOYMENT_ENV: process.env.WORKERS_TEST_ENV || "production",
  NEXT_INC_CACHE_R2_PREFIX: `incremental-cache-${process.env.WORKERS_TEST_ENV || "production"}`,
  API_BASE_URL: "http://127.0.0.1:4100",
  API_USER: "e2e-website",
  API_KEY: "e2e-only-api-key-over-32-characters-long",
  SITE_URL: "https://askandexplore.com",
  NEXTJS_REVALIDATION_SECRET:
    "e2e-independent-revalidation-secret-over-32-chars",
};
await mkdir(".wrangler", { recursive: true });
const filename = ".wrangler/test.json";
await writeFile(filename, JSON.stringify(config));
const env = { ...process.env, ...config.vars, NEXT_TELEMETRY_DISABLED: "1" };
let child;
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    child?.kill(signal);
  });
async function run(args) {
  const code = await new Promise((resolve, reject) => {
    child = spawn(process.execPath, ["scripts/cloudflare.mjs", ...args], {
      env,
      stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
  if (code) process.exit(code);
}
if (process.env.WORKERS_SKIP_BUILD !== "1")
  await run(["build", "--config", filename]);
await run([
  "preview",
  "--config",
  filename,
  "--port",
  "3200",
  "--ip",
  "127.0.0.1",
]);
