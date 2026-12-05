# Homepage SEO implementation — November 5, 2026

## Resolved

- Set the requested exact homepage title and description using the server Metadata API; Open Graph and Twitter use the same copy.
- Set an absolute homepage title to avoid brand duplication through title templates.
- Preserve the exact root canonical and Open Graph URL with a trailing slash. Next.js 16 normalizes root URLs when metadataBase is present; a homepage-only null override retains absolute URLs without changing other routes.
- Added visible brand wording to the single H1: “Ask & Explore / Practical Guides. / Clear Answers.” Updated the short introduction to explain the site's coverage.
- Extended the existing WebSite schema with alternateName “Ask and Explore” and a publisher reference. Added one Organization with the existing brand name, website URL, and public logo. No invented business details. The existing editorial-team entity remains separate.

## Files changed by this task

| File                                 | Change                                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| src/app/page.tsx                     | Homepage metadata overrides and Organization script                                             |
| src/lib/content/site-copy.ts         | Requested homepage title and description                                                        |
| src/lib/seo/structured-data.ts       | Linked WebSite and Organization entities                                                        |
| src/components/home/home-content.tsx | Branded H1 and introduction; preserved pre-existing author-link edits                           |
| tests/e2e/seo.spec.ts                | Raw response checks for browser/Googlebot metadata, one canonical/H1, article links and schemas |
| tests/e2e/home.spec.ts               | Updated headline assertion                                                                      |
| tests/e2e/categories.spec.ts         | Corrected stale expectations to match three active root categories in the existing fixture      |
| HOMEPAGE_SEO_FIXES.md                | Findings, validation and owner actions                                                          |

Other pre-existing tracked changes and untracked SEO/editorial-team work were preserved. No backend API, database, article record, editorial title, description, or category assignment was changed by this task.

## Verified without production-code changes

- The live homepage returned HTTP 200, index/follow, server-generated metadata, and article/category content in the complete HTML response, including with Googlebot's user agent. Streaming content is server rendered, not client-fetched SEO copy.
- All 27 internal URLs linked by the audited live homepage returned HTTP 200.
- robots.txt permits public crawling, blocks /api/, and advertises the canonical sitemap. Search noindex remains crawlable so robots can read it.
- XML sitemap was accessible and contained 27 canonical URLs during the live audit. Existing sitemap logic follows API pages, deduplicates URLs, excludes empty category/tag archives, and retains genuine modification dates.
- HTTP and www URLs redirect permanently to HTTPS/non-www. HTTP www uses two redirects; no redirect loop was found. Hosting owns this behavior; no duplicate application redirects were added.
- Category cards already obtain totals from the matching archive API rather than backend classification counts. Failed requests remain unknown, not zero. No frontend count defect was reproduced.
- Preview noindex behavior and utility-page restrictions were preserved.
- Existing responsive imagery, heading hierarchy, navigation and homepage sections were retained. No measured defect warranted changing image accessibility behavior or claiming Core Web Vitals improvements.

## Validation

- Lint, TypeScript/Next route type generation, 118 unit tests, targeted formatting and git diff checks passed.
- Production build passed through the Playwright web-server workflow. Targeted desktop/mobile Playwright suite: 54 passed, 2 skipped (device-specific navigation cases), no failures.
- Raw response tests verify exactly one title, description, canonical and each expected social tag; index/follow; one H1; article links; valid JSON-LD with a linked publisher; and existing article schema behavior.
- Responsive checks include 320, 390, 834 and 1440 pixel widths plus rotation. Mobile screenshot visually inspected; branding, typography, intro and feature image fit the existing layout.

## Deployment and Google Search Console actions

These code changes are local; the production site requires deployment before Google can see them.

1. Deploy using the existing hosting workflow with SITE_URL=https://askandexplore.com and production CONTEXT. Recheck the live homepage, robots.txt and sitemap after deployment.
2. In the verified Search Console property, submit https://askandexplore.com/sitemap.xml under Sitemaps; confirm a successful fetch and review discovered URLs.
3. Inspect https://askandexplore.com/, run Test live URL, confirm crawl/index eligibility and rendered content, then request indexing. Compare user-declared and Google-selected canonical after recrawling.
4. Inspect a populated category and representative article. Review Page Indexing exclusions, Crawl Stats failures, Manual Actions and Security Issues. Do not remove intentional search/filter/empty-archive exclusions merely to increase indexed counts.
5. In Search results performance, filter queries with case-insensitive regex `(?i)ask\s*(and|&)\s*explore`, then filter the homepage. Compare equivalent 28-day periods after recrawling for impressions, clicks, CTR and average position. Check each brand spelling individually when traffic is low.
6. Monitor Search Console Core Web Vitals when enough field data exists. No field performance improvement is claimed from these changes.

Search Console access, Google-selected canonicals and actual indexing status were not available to this task. Schema checks here validate generated structure and entity consistency; no external Google validation submission was performed. Google controls rankings and displayed site names; no placement guarantee is made.

References: [Google site names](https://developers.google.com/search/docs/appearance/site-names), [Organization schema](https://developers.google.com/search/docs/appearance/structured-data/organization), [recrawling](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
