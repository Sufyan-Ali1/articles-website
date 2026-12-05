# Automatic SEO and publisher fixes — November 5, 2026

## Findings and root cause

This repository contains the Next.js public frontend and API response contracts, not the blog database, admin application, or a detailed SEO inspection view. The actual API field is `meta_title`, not `seo_title`; no new database field or alias was invented.

Article metadata already ran on the server but lacked image preview directives, used an unconditional large Twitter card, and passed excerpts through without cleaning HTML. The JSON-LD rendering path passed backend schema through, with an existing special-case helper for editorial-team authors. Neither guaranteed a complete publisher for every article or created a fallback for ordinary authors with null schema.

A live sample (`/articles/what-is-jev-ai`) already contained a BlogPosting inside `@graph` with publisher `{ "@type": "Organization", "name": "Ask & Explore" }`, but no publisher URL/logo. Thus the live markup was incomplete, not universally absent. The external detailed view's “Publisher Missing” detection cannot be diagnosed or changed without its source; it may inspect only top-level schema or stored backend fields. The public rendered JSON-LD is now normalized for both graph and top-level article schemas.

## Automatic field generation

| Field                                              | Behavior                                                                                                                                                                                                              |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Robots                                             | Index/follow only when deployment is indexable and the route permits indexing; noindex/follow otherwise. Indexable pages include max-image-preview:large. Existing search/filter/empty-archive restrictions remain.   |
| Article title / OG title / Twitter title           | Nonblank existing meta_title, falling back to article title. Existing title template behavior remains.                                                                                                                |
| Description / OG description / Twitter description | Nonblank meta_description, then sanitized, entity-decoded, whitespace-normalized excerpt, then “Read {title} at Ask & Explore.”                                                                                       |
| Article OG image                                   | Featured image resolved to an absolute HTTPS URL. Invalid, HTTP, credential-bearing, local/IP, and SVG URLs are rejected. No unverified HTTP-to-HTTPS upgrade.                                                        |
| Twitter card                                       | summary_large_image with an accepted image; summary otherwise. Non-article pages retain the existing 1200×630 public share image.                                                                                     |
| OG type                                            | article on article detail pages; website on Home, Categories, Articles listing and About.                                                                                                                             |
| OG URL                                             | Same absolute URL as the existing metadata canonical; article path remains /articles/{slug}.                                                                                                                          |
| Language                                           | Existing root html lang=en retained; generated article/page JSON-LD also declares inLanguage=en.                                                                                                                      |
| Publisher                                          | Organization with stable @id={site origin}/#organization, name Ask & Explore, URL from configured site origin, and actual public logo /images/brand/ae-mark.svg. Production origin remains https://askandexplore.com. |

No external network checks run during metadata rendering. URL suitability is checked locally; remote availability can still change. A sampled production featured PNG returned HTTP 200 (1672×941), and the existing SVG organization logo returned HTTP 200 over HTTPS.

## Schema and draft handling

- Existing primary Article/BlogPosting/NewsArticle nodes are enriched without mutating backend data. Generic Article nodes become BlogPosting; explicit NewsArticle remains NewsArticle. Graphs and type arrays are supported.
- Publisher is complete inline with the same organization @id used by the homepage, so inspection tools do not need to dereference another page to display it. No extra primary article is appended when one already exists.
- Missing article schema gets a BlogPosting using real title, canonical URL, available author, excerpt, timestamps and suitable featured image. Unknown author details are omitted. Existing editorial-team author handling remains distinct from publisher.
- Categories directory, category/tag archives and article listing receive CollectionPage schema; About receives AboutPage schema, each with the same publisher. Homepage retains its existing linked WebSite and Organization.
- The public detail loader rejects null/invalid/future publication times rather than rendering draft content. Draft/scheduled fixtures return no article body or BlogPosting and contain noindex. If called independently with an unpublished record, the reusable metadata generator also returns noindex/follow.
- The API contract has no admin status or per-article indexing flag. The upstream public API remains responsible for excluding drafts that might have historical publication dates. No undocumented flags or database columns were added.

## Files changed in this task

- src/lib/seo/article.ts — reusable article metadata, excerpt cleaning and publisher/schema normalization.
- src/lib/seo/metadata.ts — shared robots directives, social image validation and Twitter-card selection.
- src/lib/seo/structured-data.ts — shared publisher and non-article page schema factory; publisher URL uses configured origin.
- src/lib/utils/article-publication.ts — shared publication-time predicate.
- src/lib/api/client.ts — public detail publication guard.
- src/app/articles/[slug]/page.tsx — use shared article metadata and schema generation.
- src/app/about/page.tsx, src/app/articles/page.tsx, src/app/categories/page.tsx — server-generated page schemas.
- src/components/articles/archive/classification-archive.tsx — category/tag collection schema from the resolved classification.
- tests/unit/article-seo.test.ts — optional fields, unsafe/missing images, publication state, graph normalization, author/publisher separation.
- tests/e2e/mock-api.mjs — optional-field and unpublished test fixtures only; no actual backend changes.
- tests/e2e/seo.spec.ts — rendered metadata/schema, multi-page, fallback and draft checks.
- tests/e2e/editorial-team.spec.ts — updated robots assertion for the added preview directive.
- BLOG_SEO_FIXES.md — this report.

Existing homepage work, editorial-team work and other pre-existing workspace changes were preserved. Article content and database/admin fields were not edited. No dependencies were added.

## Validation and remaining actions

Lint, type checking and 123 unit tests passed. The production build passed, and all 26 targeted desktop/mobile browser tests passed. Tests parse actual generated JSON-LD and verify publisher identity, public logo URL, author separation, metadata fallbacks, robots, canonical/OG consistency, English language, and unchanged page rendering/navigation.

Local checks do not constitute a Google Rich Results Test or Schema.org Validator service result. After deployment, validate the updated live article URLs with Google's Rich Results Test and Schema.org Validator; inspect both a normal article and a fallback article. Google currently has no required Article properties; publisher completeness is useful entity information rather than proof of rich-result eligibility.

Deployment is still required. If the detailed SEO view still says “Publisher Missing” after inspecting the updated live HTML, its own code must traverse @graph/arrays and read the article.publisher object (or resolve its @id). If it reads only stored backend schema, it must use the rendered/generated schema or share this normalization policy; that application is not present here.

References: [Google Article guidance](https://developers.google.com/search/docs/appearance/structured-data/article), [Organization guidance](https://developers.google.com/search/docs/appearance/structured-data/organization), [robots directives](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag).

## Backend keyword integration follow-up

Inspected the separate Blogs_Backend project read-only: `docs/ARTICLE_KEYWORDS.md`, Pydantic response models, public article endpoints, keyword tests and OpenAPI contract. Both `primary_keywords` and `secondary_keywords` are string arrays returned by public list/detail endpoints. Backend storage is independent of the stored JSON-LD schema.

The frontend's Zod article objects previously did not declare these fields, so they discarded them during validation. Both summary and detail schemas now retain them, validating the documented maximum of 100 keywords per list and 1–300 characters per term. The fields remain optional in the frontend during rolling deployments so older API responses do not break existing pages.

Rendered primary article JSON-LD now uses the Schema.org `keywords` property: primary terms first, then secondary terms, trimmed and deduplicated case-insensitively while preserving the first spelling. Separate source arrays are not modified. This applies to existing top-level/graph article schemas and generated fallback BlogPosting schemas. Explicit empty lists clear stale schema keywords. When both fields are absent from a legacy response, existing schema keywords are preserved. Related/unrelated article entities in the same graph are left unchanged.

No meta-keywords tags were reintroduced. Existing backend-managed titles, excerpts, descriptions, body text, tags and category assignments remain unchanged. Keywords are descriptive structured data; their order is not a Google ranking-weight setting and no ranking improvement is guaranteed. Reference: [Schema.org keywords](https://schema.org/keywords).

Files updated for this integration: `src/lib/api/schemas.ts`, `src/lib/seo/article.ts`, `tests/unit/article-seo.test.ts`, `tests/e2e/mock-api.mjs`, `tests/e2e/seo.spec.ts`, and this report. No backend source, database records or migration state were modified.

Deployment: ensure the backend's existing migration `0007_article_keywords` has been applied using its documented deployment process before deploying the updated backend. The frontend tolerates the older API during rollout. Backend schema migration was inspected but not executed here.

Integration validation passed: lint, type checking, all 126 unit tests, production build, and 18 desktop/mobile SEO and reader tests (4 desktop-only cases skipped on mobile). Coverage includes populated and empty keyword arrays, missing legacy fields, malformed field types, duplicate terms, stale schema replacement/clearing, graph preservation, and rendered publisher/keyword data without meta-keywords tags.
