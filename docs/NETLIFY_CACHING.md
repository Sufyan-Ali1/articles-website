# Netlify caching audit and validation

Public HTML required request-time work because Cache Components was combined with explicit dynamic boundaries and cache lifetimes too short to prerender. The fix keeps Cache Components and Partial Prefetching, removes unnecessary `connection()` calls, and caches validated public article data and rendering. No global `force-static`, response Cache-Control override, deployment, or DNS change is involved.

## Confirmed causes and audited paths

| Path                                                                                                                                                                  | Finding and action                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next.config.ts`                                                                                                                                                      | `cacheComponents: true` and `partialPrefetching: true` enable partial rendering. Retained; these flags alone do not require per-request HTML. Security headers and image protections retained.                                                                                                                                                                                          |
| `src/app/layout.tsx`                                                                                                                                                  | Includes Header and Footer on every page. No nonce, cookies, or request headers. AdSense, Analytics, metadata base, and client traffic tracking retained.                                                                                                                                                                                                                               |
| `src/components/layout/header.tsx`, `footer.tsx`                                                                                                                      | CategoryLinks/FooterTopics called `connection()` and forced dynamic holes globally. Removed these calls; data already comes from public caches. Copyright remains cached.                                                                                                                                                                                                               |
| `src/components/home/home-content.tsx`                                                                                                                                | `connection()` prevented homepage content from prerendering. Removed.                                                                                                                                                                                                                                                                                                                   |
| `src/lib/api/client.ts`                                                                                                                                               | Existing public caches used `stale: 0, revalidate: 60, expire: 120`. Installed Next documentation excludes stale <30 seconds and expire <300 seconds from prerenders. Changed to 300/60/300. Detail reads had only React per-render deduplication and an uncached HTTP fetch. Added a validated public article cache, slug/ID/collection tags, and safe known-miss handling.            |
| `src/app/articles/[slug]/page.tsx`                                                                                                                                    | Removed `connection()`. Prerenders the latest 24 summaries (or fewer if the backend has fewer). Unknown slugs remain supported on demand. Scoped `ensureStatic = 'navigation'` requires complete static output; it validates rather than suppresses dynamic API access. Cached rendering/metadata boundaries include the time-dependent publication checks in `src/lib/seo/article.ts`. |
| `src/components/categories/categories-content.tsx`                                                                                                                    | Removed directory's unnecessary dynamic boundary.                                                                                                                                                                                                                                                                                                                                       |
| `src/components/about/about-topics.tsx`, `src/app/authors/editorial-team/page.tsx`                                                                                    | Removed public-data dynamic boundaries.                                                                                                                                                                                                                                                                                                                                                 |
| `src/app/articles/page.tsx`, `src/app/category/[slug]/page.tsx`, `src/app/search/page.tsx`                                                                            | Await server `searchParams` for pagination, filters, canonical/noindex decisions, and query-specific content. Remain dynamic. Converting these to static HTML would require changing filtering/routing behavior; public API data remains cached where it already was.                                                                                                                   |
| `src/components/articles/archive/archive-content.tsx`, `src/components/categories/category-archive.tsx`, `src/components/articles/archive/classification-archive.tsx` | Query-dependent archive rendering retained. Legacy listing/classification components also retain dynamic behavior.                                                                                                                                                                                                                                                                      |
| `src/proxy.ts`                                                                                                                                                        | Uncached GET/HEAD existence and pagination checks remain deliberately: they return real 404s before streaming and protect SEO during unpublishing. No nonce function. Successful checks do not set Cache-Control or cookies. They still consume edge work and backend reads even when HTML is reusable.                                                                                 |
| `src/app/sitemap.ts`                                                                                                                                                  | Sitemap-only request-time workaround: the installed Netlify cache handler calls `Date.now()` during warm reads, causing static metadata-route regeneration to return 500. Canonical origin and tagged public data caches remain intact. See the sitemap regression section below.                                                                                                       |
| `src/app/robots.ts`, `src/lib/seo/*`, `public/ads.txt`                                                                                                                | Indexability/canonical/schema logic and static files retained. No Search Console verification token is embedded in source; any DNS or platform-owned verification remains outside these changes.                                                                                                                                                                                        |
| `src/app/contact/page.tsx`, `src/components/contact/contact-form-area.tsx`                                                                                            | Query-specific correction prefill remains dynamic.                                                                                                                                                                                                                                                                                                                                      |
| `src/app/api/revalidate/route.ts`                                                                                                                                     | Authenticated POST webhook retains strict validation, immediate tag expiration, and path invalidation, including both old/new slugs and sitemap. New caches inherit these tags.                                                                                                                                                                                                         |
| `src/app/api/v1/[...path]/route.ts`, `src/app/api/analytics/visit/route.ts`, `src/app/r/[code]/route.ts`, `src/lib/api/public-submissions.ts`                         | Submissions, session analytics, and tracking redirects retain uncached fetches and private/no-store responses where set. No authenticated page route exists in this repository; future personalized routes must remain outside public cache boundaries.                                                                                                                                 |
| `netlify.toml`                                                                                                                                                        | Correct `.next` publish directory, build command, Node 22 and skew protection; no cache overrides. Retained.                                                                                                                                                                                                                                                                            |
| `@netlify/plugin-nextjs`                                                                                                                                              | Locked installation 5.16.4. Supports prerendered route storage, ISR cache controls and tag purging; its use-cache handler stores entries in instance memory, while full-route caching uses Netlify storage/CDN. No assumption that data entries survive cold starts.                                                                                                                    |

The raw backend fetch stays `no-store`: caching happens around schema-validated public results. Visitor cookies, Authorization, and request headers are never forwarded into those cached reads; only server-owned backend credentials are used. Draft and future-dated details remain rejected. Backend public listing endpoints must continue to enforce publication visibility.

## Revalidation policy

Public data/HTML caches use `stale: 300`, `revalidate: 60`, `expire: 300`. The 300-second values satisfy Next's prerender thresholds. Healthy active traffic starts refreshing after 60 seconds; stale output can be served while background regeneration runs. Local HTML advertises `s-maxage=60, stale-while-revalidate=240`. Expiry is not a publishing SLA: requests trigger regeneration, nested caches and CDN propagation can add latency, and outages can preserve stale content. Existing browser router entries can remain for five minutes; already-open documents do not update themselves.

Use the existing authenticated backend webhook for prompt publish/edit/unpublish/delete/slug-change visibility. It invalidates articles, classifications, affected paths, and sitemap. Configure the same independent `NEXTJS_REVALIDATION_SECRET` in backend and frontend, and deliver both slugs for a rename. Time-based regeneration remains the fallback if delivery fails. A new slug does not need a rebuild. Unpublishing at the CDN must rely on successful webhook purging or TTL expiration; the proxy alone cannot purge an already cached HTML response.

## Adapter and CDN expectations

[Netlify documents ISR, Cache Components and path/tag invalidation support](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/). Installed adapter code in `dist/build/content/prerendered.js` packages prerenders; `dist/run/headers.js` translates Next's TTL into Netlify CDN headers. `npm run check:netlify-cache` exercises that installed transformation and verifies private responses stay uncacheable. This does not simulate the hosted CDN, its purge propagation, or account configuration. Netlify CLI packaging and actual deployed hits must still be verified in an authorized deployment workflow; no deployment was performed here.

Netlify may show browser `Cache-Control: public, max-age=0, must-revalidate` and still cache HTML through its CDN-specific header. Inspect `Cache-Status`, Age, and function logs. A first request, stale regeneration, or a cold region may invoke a function. Repeated fresh HTML requests should produce a Netlify hit. `cf-cache-status: DYNAMIC` alone is not evidence that Netlify's cache missed; it describes the outer Cloudflare layer. Do not add Cloudflare cache-everything rules or force CDN caching to mask a private response.

## Security and AdSense

CSP, HSTS, frame protection, sanitizer, backend authentication, origin validation, payload limits, and image restrictions are preserved. The existing CSP permits the AdSense loader at `pagead2.googlesyndication.com` and Google syndication/DoubleClick script, connection, and frame resources. Tests check these directives and the publisher ID remains in public HTML. No static/shared nonce is introduced.

[Google's supported AdSense CSP integration uses a fresh nonce and strict CSP](https://support.google.com/adsense/answer/16283098?hl=en), because its resource domains can change. The retained host allowlist cannot guarantee every future ad auction resource. Live ad serving and CSP console violations must be checked on the authorized deployed site. A fully supported strict nonce integration would need a separate design compatible with HTML caching; introducing per-request nonces now would restore the original dynamic-rendering problem. No CSP protection is relaxed to hide this limitation.

Next 16.4.3 also emitted a security advisory during the build. A production dependency audit identified advisories fixed after 16.4.4, including cache-related issues. Next and its matching ESLint config are updated to 16.4.6. These advisories are dependency findings, not evidence of exploitation of this site's configuration.

## Validation commands

Use Node 22.12 or later, production API credentials, canonical `SITE_URL`, and the independent webhook secret. `npm run check:config` checks configuration without printing secrets. Builds now read the backend during prerendering; API connectivity, backend credentials, and published content are required. Do not build production against the fixture API.

```sh
npm ci
npm run check:config
npm test
npm run lint
npm run typecheck
npm run build
npm run check:rendering
npm run check:netlify-cache
npm run check:netlify-sitemap
npm audit --omit=dev
npx playwright test tests/e2e/caching.spec.ts tests/e2e/seo.spec.ts tests/e2e/security.spec.ts tests/e2e/hydration.spec.ts tests/e2e/reader.spec.ts tests/e2e/categories.spec.ts tests/e2e/contact.spec.ts tests/e2e/subscriptions.spec.ts --project=chromium
```

Playwright's configured servers build against the isolated fixture backend. Stop any existing Next server with different environment settings first; its configuration permits reusing an already-running server. `check:rendering` requires at least one published article and verifies the actual prerender manifest (`compute: static`, 60-second revalidation, 300-second expiry), as well as preservation of query-dependent routes and the sitemap-only dynamic workaround. With PPR enabled, `renderingMode: PARTIALLY_STATIC` alone does not mean a route still requires compute; inspect `compute` and production HTTP responses.

For a deployed site, use the same URL repeatedly, cookie-free GET requests, no random query strings, no cache-busting request headers, and no RSC/prefetch headers:

```sh
SITE='https://askandexplore.com'
ARTICLE_SLUG='replace-with-a-published-slug'
for path in / "/articles/$ARTICLE_SLUG" /categories /sitemap.xml; do
  for attempt in 1 2 3; do
    curl -sS -D - -o /dev/null "$SITE$path"
  done
done
curl -sS -D - -o /dev/null "$SITE/search?search=technology"
curl -sS -D - -o /dev/null "$SITE/articles/definitely-not-a-published-slug"
curl -sS "$SITE/robots.txt"
curl -sS "$SITE/ads.txt"
```

Expect public HTML 200, no postponed marker, no session cookie and a Netlify cache hit on repeat requests while fresh. The sitemap is an explicit exception: expect HTTP 200 XML on every request, without a positive shared-cache TTL. Query-specific pages remain private/no-store; missing content stays 404/noindex. If fresh public responses still bypass, retain response headers and `x-nf-request-id`, verify the adapter version in Netlify build logs and any account header/edge overrides, and check the direct Netlify deployment domain as well as the custom domain. Report an adapter/platform blocker if hits or purge behavior fail; do not override private Cache-Control.

Publish a new test article through the normal backend, edit its title/SEO fields, rename it, and unpublish it. Verify HTML, canonical, JSON-LD, category links, sitemap inclusion/exclusion, old-slug behavior, and webhook responses. Repeat without webhook delivery to measure timed regeneration. Verify Search Console URL inspection and live AdSense rendering/CSP console output on the canonical domain. These external services were not changed by this patch.

## Measuring compute before and after

Capture equal traffic windows before and after an authorized deployment, with deployment ID, UTC start/end, region, HTML request count, bot traffic and paths. Export Netlify function invocations, total execution duration/compute, errors, and latency percentiles from the same account metrics views; collect Edge Function counts/duration separately. Identify the adapter server function by its deployed name in build logs. Record webhook, analytics and submission invocations separately from HTML/ISR when logs permit.

Compare invocations per 1,000 HTML requests and total compute per 1,000 HTML requests, alongside hit ratio from repeated requests/logs. Do not infer total compute savings from curl timing alone. Include warm-up misses and regeneration frequency consistently. TrafficTracker still sends a dynamic visit POST per navigation (and may retry once), and the proxy retains backend preflight checks: neither is eliminated by HTML caching. Query archives/search and the OpenGraph image handler also still execute dynamically. No before/after account metrics are available in this workspace, so no percentage reduction is claimed.

## Local validation results

The initial Next 16.4.6 cache-fix build used the isolated fixture backend and confirmed nine fixed public routes and all 15 fixture article routes had static compute, with 60-second revalidation and 300-second expiry. The later sitemap regression fix keeps eight fixed public HTML routes static and moves only the sitemap back to request-time execution. The unknown `/articles/plain-reader` fixture generates cacheable complete HTML on demand. A repeated homepage GET returns `x-nextjs-cache: HIT` and `s-maxage=60, stale-while-revalidate=240`, without a postponed marker or session cookie. These are local Next cache results, not hosted Netlify hits.

All 138 unit tests pass, as do lint, typecheck, the manifest check and installed adapter header assertions. All 28 focused production browser tests pass. The suite covers cacheability, private responses, webhook removal/republishing, article HTML/metadata edits, timed regeneration without a webhook, SEO/schema/canonicals, missing pages, security, hydration, reader behavior, categories, contact and subscriptions. The timed update test observed a backend edit in approximately one minute. Homepage unit expectations were updated to match the existing section label and descriptive copy; production copy was not changed.

The final dependency audit reports seven moderate findings in development tooling (`minimatch` and dependent TypeScript ESLint packages), with no remaining production dependency findings. Those unrelated tooling upgrades are outside this fix.

## Modified files

- `package.json`, `package-lock.json`: validation scripts and Next/ESLint config security patch.
- `src/lib/api/client.ts`: public cache lifetimes, validated article cache and invalidation tags.
- `src/app/articles/[slug]/page.tsx`: article prerendering, on-demand static validation, cached metadata and body.
- `src/app/authors/editorial-team/page.tsx`: remove public-content dynamic boundaries.
- `src/app/sitemap.ts`: preserve cached public data and apply the sitemap-only request-time adapter workaround.
- `src/components/about/about-topics.tsx`: allow public topic prerendering.
- `src/components/categories/categories-content.tsx`: allow category directory prerendering.
- `src/components/home/home-content.tsx`: allow homepage content prerendering.
- `src/components/layout/header.tsx`, `src/components/layout/footer.tsx`: remove global dynamic holes.
- `scripts/check-rendering.mjs`: validate production route classifications and TTLs.
- `scripts/check-netlify-cache.mjs`: exercise installed adapter cache header handling.
- `scripts/check-netlify-sitemap.mjs`: production-build cold/warm sitemap checks using the installed Netlify cache handler with remote tag storage isolated.
- `tests/e2e/caching.spec.ts`: public/private HTML, new slugs, webhook lifecycle, edits and timed regeneration.
- `tests/e2e/mock-api.mjs`: isolated mutable titles for edit/revalidation tests.
- `tests/unit/api.test.ts`: article cache tags/lifetime and path validation.
- `tests/unit/security.test.ts`: existing AdSense CSP permissions and absence of a nonce.
- `tests/unit/home-content.test.tsx`: align stale copy assertions with current homepage.
- `docs/NETLIFY_CACHING.md`: audit, policy, limitations, validation and compute measurement.

Pre-existing untracked SEO reports and notes were left untouched.

## Sitemap regeneration regression

On 23 November 2026 the live sitemap returned HTTP 500 with `DYNAMIC_SERVER_USAGE`: it could not render statically because it used `Date.now()`. The backend itself returned HTTP 200 and valid schemas for 39 articles, seven categories, and all seven category count queries. A local production build generated the expected 56 URLs successfully, so successful build output alone did not cover the failing runtime path.

The installed `@netlify/plugin-nextjs` 5.16.4 implementation in `dist/run/handlers/use-cache-handler.js` calls `Date.now()` when computing the TTL of a warm entry. Next calls this handler from the metadata route's static-regeneration context. That clock read aborts static regeneration. The adapter's 5.16.8 package was inspected and retains the same clock access; no adapter upgrade or dependency-source patch was applied.

The failure was reproduced locally using the actual installed cache handler: the first sitemap GET returned 200, then subsequent regeneration returned 500 with the same digest after local invalidation. Only remote Netlify tag storage was mocked, so the diagnostic did not modify hosted cache state. This confirmed an adapter/runtime integration failure rather than an invalid article date in the sitemap.

The narrow workaround restores `await connection()` only in `src/app/sitemap.ts`. The sitemap runs on request, while its existing schema-validated, tagged public data caches retain their 60-second revalidation policy. No Cache-Control override, global rendering flag, nonce, security relaxation, or dependency patch is involved. Next's generated metadata-route header can remain `public, max-age=0, must-revalidate`; this does not grant a positive shared-cache TTL. The sitemap now incurs a function invocation per request. Static sitemap/ISR support remains blocked by the adapter clock behavior and should be restored only after this regression passes without the workaround.

`npm run check:netlify-sitemap` runs three cold/warm requests through the installed cache handler against a production build, asserts HTTP 200 XML, and rejects a positive shared-cache TTL. It isolates remote Netlify tag storage, uses an ephemeral local port, and reads the configured backend without writing to it. Run after `npm run build` with the same indexable SITE_URL and backend credentials. This supplements the browser tests that previously exercised only Next's default cache handler.

The follow-up production build against the real backend keeps eight fixed public HTML routes and 24 article prerenders static, with 60-second revalidation and five-minute expiry; `/sitemap.xml` is dynamic. All 138 unit tests, lint, typecheck, route classification, and adapter header checks pass. No production deployment or DNS change was performed.
