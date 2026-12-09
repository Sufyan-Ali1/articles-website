# Ask & Explore

A Next.js 16 / React 19 website connected to a FastAPI publishing backend. Use Node 22.12 or newer. Hosting is set up for Netlify.

## Start locally

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Set the backend details in `.env.local`, then open http://localhost:3000. A missing backend shows an error message, not demo articles. Builds can run without a live backend.

The app uses TypeScript, Tailwind, Radix, React Hook Form and Zod. Fonts are stored locally. Builds use webpack. Cache Components and partial prefetching are enabled.

## Pages

| Page                                          | What it does                                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `/`                                           | Shows featured, recent and popular articles, topic links and signup forms.                                           |
| `/articles`                                   | Lists articles with title search, filters, sorting, grid/list views and pages.                                       |
| `/articles/[slug]`                            | Shows the article, author, dates, image, contents, related articles and sharing tools.                               |
| `/categories`, `/category/[slug]`             | Show topics and their articles. Backend descriptions are used when present.                                          |
| `/tag/[slug]`, `/tags/[slug]`                 | Redirect to `/articles?tag=[slug]`. There are no separate tag pages.                                                 |
| `/tools`                                      | Shows the tools directory with search and category filters. The QR generator is available; other tools are disabled. |
| `/search`                                     | Searches article titles. Search pages are excluded from indexing.                                                    |
| `/request-article`, `/contact`                | Accept topic requests and messages.                                                                                  |
| `/about`, `/privacy`, `/terms`, `/disclaimer` | Explain the publication, policies and disclosures.                                                                   |

The article sidebars have equal widths and scroll separately on desktop. Below 1200px, related articles move below the article. Below 900px, contents use an expandable panel. Bookmarks stay in the reader's browser.

Related articles must share an active tag, or share meaningful title words within an active category. Duplicates and the current article are removed. The panel can show fewer than five results.

## Settings

Set these on the website server. Keep secrets out of `NEXT_PUBLIC_*`, browser code and Git.

| Setting                      | Value needed                                                                                    |
| ---------------------------- | ----------------------------------------------------------------------------------------------- |
| `API_BASE_URL`               | Backend base URL, without `/api/v1`. Use HTTPS in production.                                   |
| `API_USER`, `API_KEY`        | Match the backend credentials. The key needs at least 32 characters.                            |
| `SITE_URL`                   | `https://askandexplore.com` in production.                                                      |
| `NEXTJS_REVALIDATION_SECRET` | Separate secret of at least 32 characters; match the backend.                                   |
| `ANALYTICS_INGEST_SECRET`    | Match the backend traffic secret, at least 32 characters. Leave empty to disable tracking.      |
| `IMAGE_REMOTE_HOSTS`         | Optional extra exact HTTPS image hostnames, separated by commas.                                |
| `CONTACT_EMAIL`              | Optional real public email address. Leave empty to hide it.                                     |
| `CLARITY_PROJECT_ID`         | Optional public project ID `zpqb2bo6f9`. Empty disables Clarity. Read at runtime on the server. |

The built-in image rule allows the publication's Cloudinary account at `res.cloudinary.com/k4ncios2/image/upload/`. Other optimized image hosts must be approved explicitly.

### Microsoft Clarity

Clarity requires `NODE_ENV=production`, `SITE_URL=https://askandexplore.com`, and an explicitly production deployment: Cloudflare `DEPLOYMENT_PLATFORM=cloudflare` with `DEPLOYMENT_ENV=production`, or Netlify `CONTEXT=production`. Set the ID in Worker vars (already included in `wrangler.jsonc`) or Netlify environment settings. Cloudflare build settings should use the same deployment identity as Worker vars. Preview is the default for Cloudflare builds. No browser environment variables, backend calls, dependencies, or database changes are needed.

The browser additionally requires the exact HTTPS origin `https://askandexplore.com`. Localhost, preview hosts, `workers.dev`, subdomains (including the admin portal), and path segments named `admin`, `admin-portal`, or `portal` are excluded. URLs containing a query string or fragment are excluded because DOM masking does not mask URLs. Do not put personal information in public URL paths or HTML attributes. Navigation into an excluded URL stops the recorder before `pushState`/`replaceState`; back/forward and fragment changes also stop it. It stays off for that document after stopping. Ordinary public client navigation reuses one script and Clarity's built-in SPA tracking.

The site-owned cookie banner offers **Accept all** and **Customize** for analytics only (Clarity and Google Analytics). To decline analytics, leave Analytics off in Customize and save preferences. There is no Advertising switch. AdSense loads independently of this banner on eligible production public pages, subject to the existing route and browser privacy restrictions. The banner never grants or revokes advertising consent; configure any required advertising consent flow in **AdSense → Privacy & messaging**. This repository cannot configure or verify the AdSense dashboard, and loading its tag does not guarantee ad delivery.

Versioned analytics preferences are stored in `ae-cookie-consent-v2` for 180 days and sync across tabs. Existing v2 analytics choices are retained; any old advertising field is ignored. After saving, the banner closes completely. **Cookie settings** in the footer reopens preferences; no floating settings button remains. The banner also renders locally for preview, while existing production and private-route restrictions still prevent third-party tracking. Missing, expired, malformed, unavailable storage, Do Not Track, and Global Privacy Control keep analytics off. Withdrawal stops Clarity, disables Google Analytics, clears related first-party cookies, and reloads when needed to unload third-party code. Microsoft advertising storage is always denied. First-party traffic measurement retains its separate behavior.

The previous Clarity wording was rendered by this repository, not injected by Microsoft; this component replaces it. Clarity receives decisions through `consentv2`, so no additional Clarity banner is installed. External dashboard consent messages (for example Google AdSense Privacy & messaging) are managed separately. This custom banner is not a Google-certified CMP; keep any required certified advertising consent flow configured in AdSense.

The root body uses `data-clarity-mask="true"`, covering page text, forms, validation messages, and dynamically rendered content. No custom identity, email, form payload, or search event is sent to Clarity. In the Clarity dashboard for `zpqb2bo6f9`, enable **Consent Mode** for all visitors and choose **Strict** under **Settings → Masking** as defense in depth. Dashboard settings cannot be applied from this repository. Verify production with a fresh browser: saving Analytics off should cause no Clarity or Google Analytics tag requests; Accept all should load one Clarity tag and report `analytics_Storage: granted`, `ad_Storage: denied`; withdrawal should unload tracking. Check recordings for masked content.

References: [Microsoft Consent V2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2), [masking](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-masking), and [CSP](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-csp).

## Backend and forms

| Data                      | Backend route under `/api/v1`                     |
| ------------------------- | ------------------------------------------------- |
| Articles and title search | `GET /articles`, `GET /articles/{slug}`           |
| Categories                | `GET /categories`, `GET /categories/{slug}`       |
| Tags                      | `GET /tags`, `GET /tags/{slug}`                   |
| Article types             | `GET /article-types`, `GET /article-types/{slug}` |
| Topic requests            | `POST /article-requests`                          |
| Contact messages          | `POST /contact-messages`                          |
| Subscriptions             | `POST /subscriptions`                             |

Successful responses use `{data}` or `{data, meta}`. Errors use `{error}`. The server adds `X-API-User` and `X-API-Key`; the browser never receives these credentials.

Filters are `search`, `category`, `tag`, `article_type`, `sort` and `page`. There are 12 articles per page. Sort values are `-published_at`, `published_at`, `-view_count` and `title`. Category filters match direct membership. Unknown fields are ignored.

The search page also accepts `topics` as comma-separated topic keys (or repeated parameters): `technology`, `automotive`, `buying-guides`, `lifestyle`, `digital-safety`, and `travel`. Selections match any selected topic; `topics=all` removes the topic restriction. Buying Guides matches its category or article type. The website applies this filter before pagination using the API's existing collection limits; `topics` is not sent to the backend API. Search text, sort order, and other filters remain in effect.

Forms send requests through the website's `/api/v1/...` gateway. It allows only the three submission routes, checks the request origin, limits body size and removes browser credentials. It forwards only the configured platform's trusted visitor-IP header (Cloudflare, Netlify or Vercel).

A form shows success only after the expected HTTP 202 response. Errors keep the entered text. HTTP 429 starts a retry countdown. All three forms have a required honeypot checked by the website server before forwarding. Missing, non-string, or filled traps are rejected with HTTP 422. The newsletter trap is removed before sending the email-only subscription payload to the backend. Contact and topic forms also retain their browser maths check as a usability-level deterrent, not a server-verified CAPTCHA.

On Cloudflare, `PUBLIC_FORM_RATE_LIMITER` in `wrangler.jsonc` limits attempts to approximately five per trusted visitor IP per 60 seconds across all three form endpoints. Counts are managed by Cloudflare, not Worker process memory. Keys contain a SHA-256 hash of the normalized platform-provided IP, never an email or form content. Rejected requests get HTTP 429 and `Retry-After: 60`. Missing trusted IPs, missing bindings, or limiter failures return HTTP 503 without sending data upstream. Deploy with the checked-in Wrangler configuration to activate the binding; namespace `48732001` is reserved for these public forms in this account. Cloudflare's limits are approximate and per location, not a strict global quota. Netlify/other hosts still enforce the server honeypots and require their own edge or backend rate limits. Keep backend validation and rate limits in place as defense in depth; this change does not configure or verify that separate service.

Forms use FastAPI, not Netlify Forms. There is no `CONTACT_FORM_ENABLED` setting. Signup capture and email delivery are separate: a saved email does not prove that an email was sent. Real production saving and delivery need an approved end-to-end check.

## SEO, images and fresh content

- Article content, metadata, image descriptions and article schema come from the backend. Article schema is safely escaped; it is not rebuilt by the frontend. Breadcrumb markup is also present.
- The homepage has WebSite markup. Metadata includes canonical URLs, social cards and real article dates.
- Search and filter pages use `noindex`. Robots allows search crawling so Google can read that rule. API routes stay blocked.
- The sitemap contains standard pages, published articles and nonempty active categories. It excludes tags, empty categories, searches, filters and private routes.
- Invalid archive pages and confirmed missing articles/categories receive 404 checks before streaming. Temporary backend errors must not be treated as deleted content.
- Approved images use responsive WebP sizes. Hero space is reserved; body images load lazily. Editorial image frames show the complete 16:9 image. Body images keep their own shape.
- Public pages and articles use 60-second ISR. Unfiltered article/category archives rewrite internally to the same UI with fixed filters so their HTML can also use ISR. Query-dependent archives, search, and the host-aware sitemap stay dynamic. Cloudflare serves HTML directly from bounded R2 entries and checks D1 invalidations on hits. See [Worker performance and deployment verification](docs/worker-performance.md).
- Publish/update/unpublish webhooks clear affected caches and current/old article paths. Already open browser pages do not automatically remove withdrawn content. The backend has no durable webhook retry queue.

Configure the backend webhook with `NEXTJS_REVALIDATION_ENABLED=true`, `NEXTJS_REVALIDATION_URL=https://askandexplore.com/api/revalidate` and the matching secret. It sends a bearer-authenticated JSON event with `event`, `entity_id`, optional `article_id`, `slugs` and `tags`.

The webhook checks identity, events and tags, and limits its body to 16 KiB. Long slug tags use `article-slug-sha256:<digest>`. Cache tags expire immediately. Upstream JSON is limited to 8 MiB per response; collection reads stop at 1,000 pages, 100,000 records or 32 MiB total. The sitemap must be split before it exceeds 50,000 URLs. Failures do not produce a partial successful sitemap.

Reading time uses full article text at 220 words per minute. Cards omit it because summaries lack the needed data. Sponsored notices use actual `rel="sponsored"` links. Backend view counts are not unique visitors.

To rebuild brand icons, run `node scripts/generate-brand-assets.mjs`. An optional source image path also rebuilds the article fallback image.

## Deploy on Netlify

1. Use the repository's `netlify.toml`: Node 22, `npm run build`, `.next` output and `@netlify/plugin-nextjs`.
2. Add the production settings above. Rebuild after changing build settings, image hosts, public contact details or canonical settings.
3. Run `npm run check:config`. Apply any required backend migrations and configure trusted proxies and exact allowed browser origins where needed.
4. Deploy. Check articles, forms, images, metadata, sitemap, robots and publish/unpublish webhooks.
5. Check public contact and policy text against the real business practices. Preview deployments must stay `noindex`.

**Netlify default 404 after a successful build:** check the deploy log for the Next.js adapter and server functions. Remove `NETLIFY_NEXT_PLUGIN_SKIP` if set, enable the runtime, clear the build cache and redeploy. Uploading `.next` without the adapter is not enough.

## Deploy on Cloudflare Workers

In Cloudflare's repository build settings use:

- **Build command:** `npm run cf:build`
- **Deploy command:** `npx opennextjs-cloudflare deploy`
- **Root directory:** the directory containing this `package.json`.

`npm run build` is the Netlify/Node build. It does not create the compiled
OpenNext configuration or `.open-next/worker.js`. Using it for Cloudflare causes
“Could not find compiled Open Next config”. Do not commit generated `.open-next`
output; build it in the same job that deploys it.

Before remote deployment, replace the placeholder D1 ID and confirm the Worker
name, self-reference service and R2 bucket in `wrangler.jsonc`. These resources
have not been provisioned by this migration. R2 has a free allowance but can
incur charges: approve resources/billing before creating them. No Cloudflare
Images service or Durable Object queue is required; the existing self-reference service handles ISR regeneration with per-isolate deduplication.
Publication-owned responsive images reuse the existing Cloudinary provider;
other images are delivered directly on Cloudflare. Netlify optimization is unchanged.

Set `API_BASE_URL`, `API_USER`, `API_KEY`, `NEXTJS_REVALIDATION_SECRET`, and optional
`ANALYTICS_INGEST_SECRET` securely for both the build where needed and Worker runtime.
Never put secrets in Wrangler `vars`. Keep the `fetch_redirect_error` flag:
the application deliberately rejects upstream redirects to protect credentials.

The default Wrangler environment is **production**, matching the existing Worker vars.
For preview, build and deploy with `--env preview`; the named preview Worker denies
indexing and retains production canonicals. The build wrapper reads the selected
Wrangler identity and rejects contradictory `DEPLOYMENT_ENV` settings. Production
and preview use distinct R2 prefixes, D1 tag namespaces and self-reference services,
even though the checked-in resource bindings share the existing R2 bucket and D1
DB. Resource names containing “preview” do not determine the environment. Configure
separate preview secrets and point backend webhooks at each environment that must
receive updates. Do not migrate DNS until deployed-Worker SEO, publishing and
security tests pass.

Run `npm run test:workers` for isolated local workerd integration tests. It uses
only test credentials and local R2/D1. The suite includes a real 60-second refresh
test, so it intentionally takes more than one minute. Local emulation does not
establish free-plan CPU suitability or production readiness. Check current
[Workers limits](https://developers.cloudflare.com/workers/platform/limits/),
including 10 ms CPU, 128 MB memory, 50 subrequests and 100,000 requests/day on Free.
Keep Netlify live until the actual deployed Worker passes verification; rollback
by restoring its domain route and verifying the publishing webhook destination.

## Checks

```sh
npm run check:config
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests use a separate test API on port 4100 and a production build on port 3100. Keep both ports free. Fixtures never become production content. Reports are in `playwright-report/`; failed screenshots and traces are in `test-results/`.

Local tests do not prove production delivery, Google indexing or real-user speed. See [implementation](IMPLEMENTATION.md), [SEO issues](SEO_AUDIT_REPORT.md), [owner actions](SEO_OWNER_ACTIONS.md), [security](docs/security-audit.md) and [content plan](docs/seo/content-strategy.md).

## Tools directory

Tool and category entries live in `src/lib/tools/catalog.ts`. The directory renders
reusable components and generates filters/search from that catalog. See
[adding tools and categories](docs/tools-directory.md) for the data contract and
how to enable a tool once its route is implemented.

## QR code generator

`/tools/qr-code-generator` supports URL, text, Wi-Fi, contact, email, phone, SMS
and WhatsApp codes with color, size, border, error correction and logo controls.
Preview and PNG/SVG exports run locally. QR logic and backend calls live in
`src/tools/utility-tools/qr-code-generate/`, separate from UI components. See its
[implementation and deployment guide](src/tools/utility-tools/qr-code-generate/README.md).
