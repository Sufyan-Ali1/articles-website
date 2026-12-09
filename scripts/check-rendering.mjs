import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const manifest = JSON.parse(
  await readFile(".next/prerender-manifest.json", "utf8"),
);
for (const path of [
  "/",
  "/categories",
  "/about",
  "/privacy",
  "/cached-archive/articles",
]) {
  assert(manifest.routes[path], `${path}: public HTML must be prerendered`);
  assert.equal(manifest.routes[path].initialRevalidateSeconds, 60);
}
for (const path of ["/articles", "/search", "/category/[slug]"]) {
  assert(
    !manifest.routes[path],
    `${path}: query-dependent content must stay dynamic`,
  );
}
assert.equal(manifest.dynamicRoutes["/articles/[slug]"].fallback, null);
assert.equal(
  manifest.dynamicRoutes["/cached-archive/category/[slug]"].fallback,
  null,
);
console.log("Public HTML uses ISR; query-dependent archives stay dynamic.");
