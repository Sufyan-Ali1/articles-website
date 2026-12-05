import { defineConfig } from "@playwright/test";

process.env.WORKERS_TEST = "1";
const external = process.env.WORKERS_BASE_URL;
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: external
    ? ["workers-runtime.spec.ts"]
    : ["workers-runtime.spec.ts", "caching.spec.ts"],
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 45000,
  expect: { timeout: 15000 },
  use: {
    baseURL: external || "http://127.0.0.1:3200",
    trace: "retain-on-failure",
  },
  webServer: external
    ? undefined
    : [
        {
          command: "node tests/e2e/mock-api.mjs",
          url: "http://127.0.0.1:4100/health",
          reuseExistingServer: process.env.WORKERS_REUSE_LOCAL === "1",
        },
        {
          command: "node scripts/workers-test-server.mjs",
          url: "http://127.0.0.1:3200",
          timeout: 240000,
          reuseExistingServer: process.env.WORKERS_REUSE_LOCAL === "1",
        },
      ],
});
