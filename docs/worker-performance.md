# Worker CPU investigation and deployment verification

## Findings and changes

The root layout called `connection()`, excluding every page from prerendering.
R2 cached data only: even warm requests performed React rendering, serialization,
article HTML preparation/sanitization and multiple cache reads. Classification
helpers were called independently by desktop navigation, mobile navigation, the
footer and homepage. Equivalent article filter objects also had different cache
keys. Many non-article links retained Next's automatic viewport/hover prefetch.
These are confirmed execution paths; their individual CPU contributions were not
profiled against the production Worker.

The root now permits prerendering and uses 60-second ISR. Arbitrary published
article slugs generate HTML on first access. Unfiltered `/articles` and
`/category/:slug` requests rewrite to internal ISR pages rendering the existing
components and metadata with fixed empty search params. Filtered/paginated views
remain request-dependent; direct internal URLs return 404. Search, private APIs,
forms and host-aware sitemap/robots behavior remain dynamic. No Cache Components
or PPR migration was made.

Request-scoped React caches deduplicate collection and classification reads,
including metadata/body reads, using normalized primitive filter keys. No global
promise cache or per-isolate content cache was added. Popular homepage candidates
are reduced from 24 to 13: at most ten stories precede the three popular choices.
Guide-type selection and its backend queries remain intact. Links explicitly turn
off speculative prefetch while retaining Next client navigation.

OpenNext cache interception serves successful public HTML without loading the
page renderer on hits. It runs after proxy checks in the installed adapter.
D1 invalidation checks remain enabled on every hit. The installed 1.20.20 adapter
includes the encoded-path cache-interception fixes introduced in 1.20.2; tests
also exercise encoded direct internal URLs. No regional Cache API layer was added.
See [OpenNext caching](https://opennext.js.org/cloudflare/caching).

The configured queue previously defaulted to the dummy implementation. ISR now
uses OpenNext's memory queue and the existing self-reference service; it deduplicates
within an isolate, not globally. It requires no Durable Objects or new dependencies.

## Freshness and status handling

Cloudflare data entries become blocking misses at 60 seconds. Public HTML can use
SWR after 60 seconds, but becomes a blocking miss at 240 seconds, bounding the
combined data/HTML stale window to approximately the existing 300-second budget
(excluding in-flight requests and build-to-deploy delay). Non-content static route
assets, including the Open Graph image, do not receive this HTML expiry policy.
The stock interceptor otherwise permits indefinitely stale content while queue
regeneration fails; changing `expireTime` only changes CDN headers and does not
fix that internal cache behavior.

The bounded adapter retains the native R2 cache name so OpenNext preview/deploy
can populate build assets. Errors and missing-page HTML are rejected on cache
reads and writes. Homepage content fetch failures and shared navigation failures
fail regeneration rather than persisting unavailable navigation/content. Successful
validated data alone enters the public data cache; the existing 300-second hard
fallback remains for other platforms. Build and deploy promptly in the same job;
never publish an old artifact as fresh content.

Authenticated backend webhooks still immediately expire tags with `{ expire: 0 }`.
They now invalidate the root layout as well, covering shared navigation and all
ISR archive rewrite targets, including author/classification changes. This broad
invalidation deliberately favors correctness over a narrower cache footprint.
A cache hit still uses D1 to detect invalidation. Existing published pages in an
open browser are not forcibly refreshed.

Proxy validation intentionally retains fresh backend checks for article publication,
category visibility and archive pagination. It now checks `published_at` on article
200s, protecting cached HTML from a backend returning a draft/scheduled article.
It avoids pagination checks on unrelated preview paths and avoids importing Zod
and the full API schemas just to inspect boolean visibility and integer totals.
Invalid slugs are rejected before fetching. Outages do not become false 404s.
There is still one fresh article backend request on warm HTML hits; removing it
would weaken withdrawal protection when a webhook is missed. A small backend
publication-status endpoint could reduce its payload if the backend later adds one.

## Environment isolation

Default configuration is production; `--env preview` selects the separately named
preview Worker. R2 prefixes are `incremental-cache-production` and
`incremental-cache-preview`; D1 keys include deployment environment plus build ID.
Public data keys also include the API origin and deployment environment. The same
artifact cannot collide in D1 merely because its build ID matches. The existing
physical R2 and D1 resources are shared by configuration, with separate namespaces;
separate physical resources can be provisioned independently if desired.

Build-time environment and Wrangler runtime identity must agree; the wrapper fails
on contradictions. Secrets are not inherited into a named Wrangler environment:
configure preview API credentials and the revalidation secret separately. Each
Worker's `WORKER_SELF_REFERENCE` must point to itself. Host-specific noindex/no-store
headers are applied by proxy after selecting a response, not stored in shared HTML.

## Local verification

Run:

```sh
npm run typecheck
npm run lint
npm test
npm run test:workers
npm run check:rendering
WORKERS_TEST_ENV=preview npm run test:workers -- --grep 'previews deny|warm HTML|default archive|missing articles'
```

The Workers suite builds production Next/OpenNext artifacts and uses local workerd,
R2, D1, a mock backend and browser tests. Cache tests cover HITs, cold arbitrary
slugs, warm homepage reads with no backend requests, one article publication check
on a warm hit, webhook edits, withdraw/republish, timed revalidation, 404/drafts/
scheduled content, filtered routes, private endpoints and preview indexing. Unit
tests cover bounded expiry, error exclusion and environment namespace isolation.
The rendering manifest check asserts that public pages are prerendered while
query-dependent routes remain dynamic.

No production CPU timings have been collected by this change. Local response/test
elapsed time is not Cloudflare CPU time. The previously reported 695/171/150/101 ms
values remain the only production measurements supplied. OpenNext still emits its
existing warning that Node middleware support is experimental. Cold page generation,
cache misses and genuinely dynamic search/filter requests may still exceed 10 ms;
a successful local build or HIT is not proof of Free-plan CPU compliance.

## Deployment verification

1. Confirm resource bindings, configure secrets separately, and build/deploy the
   preview environment from the same commit:
   `npm run cf:build -- --env preview`, then
   `npx opennextjs-cloudflare deploy --env preview`.
   Use the OpenNext deploy command to populate R2 and initialize D1, rather than a
   bare Wrangler deploy that only uploads the Worker. Deploying is not part of
   this local change.
2. Check repeated HTML GET/HEAD requests for `/`, `/articles`, a category and an
   article, plus RSC client navigation. Expect warm `x-opennext-cache: HIT`, complete
   HTML/canonicals, no Set-Cookie, preview noindex, and dynamic filtered/search
   responses. Check invalid slugs, out-of-range pages, draft/scheduled/withdrawn
   articles and direct/encoded `/cached-archive/...` URLs return real 404s.
3. Deliver an authenticated publish/edit/unpublish webhook to preview. Verify title,
   metadata, homepage, directory, archives and sitemap update together. Repeat an
   edit without a webhook and allow the 60-second refresh. Verify an invalidation
   in preview does not affect the production namespace. Simulate a backend outage
   and verify HTML stops serving once its 240-second hard age is reached.
4. Compare CPU distributions for the same paths and request types against the old
   deployment: first request after deployment/isolate start, cold content miss,
   warm HIT, stale regeneration and post-webhook misses. Record p50/p95/max,
   error outcomes and invocation counts. Use invocation CPU time in
   [Workers Logs](https://developers.cloudflare.com/changelog/post/2025-04-09-workers-timing/),
   separating it from wall time and from background self-reference invocations.
   Confirm no CPU-limit errors under representative traffic before routing production.
5. Build production using `npm run cf:build` and deploy using
   `npx opennextjs-cloudflare deploy`. Keep build/runtime identity and cache prefixes
   paired. Keep HTML out of broad Cloudflare “Cache Everything” rules: an external
   CDN cache without webhook purging could bypass D1 and visibility checks. Verify
   consent, analytics, QR privacy, forms and security headers on the real domain.
