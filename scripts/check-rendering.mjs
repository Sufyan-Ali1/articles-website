import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const manifest = JSON.parse(
  await readFile(".next/prerender-manifest.json", "utf8"),
);
for (const path of [
  "/",
  "/categories",
  "/articles",
  "/search",
  "/sitemap.xml",
]) {
  assert(
    !manifest.routes[path],
    `${path}: must render per request to enforce data freshness`,
  );
}
console.log(
  "Public content uses request-time rendering; verify complete HTML with the E2E suite.",
);
