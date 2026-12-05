# Remaining component and schema work

Original review: 27 October 2026. Status notes updated from the 4 November follow-up. Completed fixes have been removed. This is not a new live test; production deployment is not verified. See [issue IDs](SEO_AUDIT_REPORT.md).

## Remaining technical checks and recommendations

| Area / file                           | Remaining work                                                                                            | Status                                                                     |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `desktop-navigation.tsx`              | Consider a direct category-directory link and separate menu toggle, or keep accessible links in the HTML. | Low-priority recommendation (SEO-015).                                     |
| Hosting redirects                     | Redirect HTTP www directly to the main HTTPS domain, keeping path/query.                                  | Low-priority recommendation (SEO-016); recheck current hosting behavior.   |
| Home and About copy                   | Compare topic promises with the current article catalogue before editing.                                 | Needs review (SEO-017).                                                    |
| Streamed article/category content     | Check visibility without JavaScript and Google's rendered page.                                           | Needs current verification (SEO-018); no Google indexing block was proven. |
| API client and archive error handling | Measure backend delays and test temporary failures before changing caches or error responses.             | Risks R-01/02, not confirmed production failures.                          |
| Desktop/mobile interaction            | Check keyboard use, zoom, tables, labels and errors.                                                      | No full accessibility audit was completed.                                 |
| Contact/topic/newsletter forms        | Test a real approved submission and confirm storage and any expected email.                               | Needs Manual Verification; no current failure confirmed.                   |
| Fonts and JavaScript                  | Measure unused preloads and expensive code before changing them.                                          | Investigation only, not a confirmed speed defect.                          |
| Sitemap scale                         | Monitor API failures and split before 50,000 URLs.                                                        | Future risk, not a current sitemap failure.                                |

## Article schema: backend only

**Issue:** Copied CMS schema contains wrong domains, identities and an extra wrong breadcrumb trail.

**Solution:** Correct the backend `article.schema`. Keep `safeJsonLd` escaping. The frontend must not replace or rewrite the received article schema.

| Article                             | Checked problem / action                                                                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `ai-in-everyday-life`               | Correct placeholder domain/publisher/profile, author conflict and wrong CMS breadcrumb.                                                      |
| `chatgpt-vs-gemini-vs-claude`       | Same corrections as everyday AI.                                                                                                             |
| `best-ai-video-generators-2026`     | November checks found placeholder domain/author; correct in CMS.                                                                             |
| `what-is-jev-ai` and other articles | Add truthful recommended author, dates and representative image where missing. Missing recommended fields alone do not prove invalid schema. |

Use real article URLs under `/articles/`, real images and approved author/publisher facts. Stable entity IDs can use fragments such as `#article`; do not invent public profile routes or social accounts. Dates must reflect real publication and meaningful updates.

Multiple script blocks or breadcrumb trails are allowed when accurate. The existing frontend trail and a category-based visible trail are not automatically invalid just because their steps differ. The confirmed error is the extra wrong-domain CMS trail.

## Optional markup and features

| Page or feature                            | Rule                                                                                                                                     |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Homepage                                   | Organization markup is optional and needs approved facts.                                                                                |
| Useful category/archive                    | Optional WebPage/CollectionPage/ItemList using actual visible articles. No separate tag pages.                                           |
| Article                                    | Article/BlogPosting should match visible facts. No invented author, date or image.                                                       |
| Real author profile                        | Person/ProfilePage only if a real identifying profile is published. An About section may be enough.                                      |
| About/contact/policies                     | Optional suitable page markup. Never invent contact details or a service offer.                                                          |
| Search, missing pages and API routes       | Keep correct directives/status. Do not describe missing content as a real article.                                                       |
| FAQs                                       | Keep useful visible answers. Do not promise FAQ rich results; see the [Google update log](https://developers.google.com/search/updates). |
| Products, ratings, local business or video | Do not add these types without the real supporting business/content. Mentioning prices does not justify Offer or review stars.           |

Optional author bios, methods blocks, reading paths and change notes need real facts. No extra carousel, generic SEO text, author directory or video player is required just to make pages larger.

## Check after release

1. Parse all schema, including nested nodes. Find placeholders and conflicting names/URLs.
2. Compare title, author, dates, image and breadcrumbs with the visible page. Open referenced URLs.
3. Use Schema Validator and Google's Rich Results Test; save actual results. Valid JSON alone proves only syntax.
4. Check full response HTML, browser output and Search Console's rendered page. A Googlebot user-agent request is not proof of Google's indexed result.
5. Check any new changes on Netlify and preserve safe image rules and unpublish behavior.

Sources: [Article guidance](https://developers.google.com/search/docs/appearance/structured-data/article), [breadcrumbs](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb), [schema policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).
