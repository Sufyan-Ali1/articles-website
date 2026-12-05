# Remaining SEO work

Original audit: 27 October 2026. Follow-up checks: 4 November 2026. Website: https://askandexplore.com.

This file lists only unfinished work and checks. It is not a new live audit. Completed code fixes have been removed; their production deployment has not been verified. **Confirmed** means evidence was found. **Not Reproduced** means the claimed problem was not found. **Needs Manual Verification** means more access or testing is needed. No critical crawling or indexing blocker was confirmed.

## What was checked

The October audit found 3 articles, 6 categories and 18 sitemap URLs. It checked all 18 pages, 6 extra test URLs, mobile views and 4 desktop/no-JavaScript templates. It checked 122 destinations: 31 initial, 79 first-party and 12 external requests.

The November follow-up reviewed all 17 Excel sheets and found 10 articles, 7 category pages and 23 tags. The live sitemap then had 49 URLs. All 10 public articles were linked and in the sitemap. These are dated counts, not the expected sitemap after deployment.

## Remaining issues and recommendations

### SEO-001 — Wrong article schema · High · Confirmed, backend work remains

**Issue:** Everyday AI and the assistant comparison had placeholder domains, publisher/profile details and conflicting author names. November checks also found placeholders in the AI-video article.

**Solution:** Correct the `schema` field in the backend using approved facts. Keep the frontend's backend schema output and safe escaping. Missing recommended dates/images/author fields on other articles are improvements, not automatically invalid markup.

### SEO-002 — Wrong extra breadcrumbs · Medium · Confirmed, backend work remains

**Issue:** Everyday AI and the assistant comparison included an extra CMS breadcrumb trail on the wrong domain.

**Solution:** Correct or remove the wrong backend trail. Keep only real URLs and accurate paths. Multiple truthful trails are allowed.

### SEO-008 — Missing hero image descriptions · Medium · CMS work remains

**Issue:** Everyday AI, assistant comparison and AI-video heroes had empty `featured_image_alt` values.

**Solution:** Add accurate descriptions of the actual images in the backend. The frontend already displays that field.

### SEO-009 — Missing useful links inside article text · Medium · Editorial work remains

**Issue:** The original three article bodies lacked contextual links to other site articles. Related panels already provided links.

**Solution:** Add relevant links where they help the reader. Do not add forced links or replace normal article links with tracking shortlinks.

### SEO-010 — Limited author information · Medium · Owner decision remains

**Issue:** Bylines were plain names; readers could not find detailed author information. Actual identities were not independently verified.

**Solution:** Approve truthful bios and linked About sections or profiles if useful. Extend the backend author fields only when needed. Never invent experience or credentials.

### SEO-011 — Comparison evidence unclear · Medium · Editorial work remains

**Issue:** The assistant comparison had prompts and a scoring method but no published matching test outputs.

**Solution:** Clearly label it as research, or perform and publish a fair comparison with real inputs, versions, dates and results.

### SEO-012 — Too many small headings · Low · Editorial recommendation

**Issue:** Repeated short H4/H5 sections made the assistant and everyday-AI outlines harder to scan. The comparison had 104 headings.

**Solution:** Keep meaningful headings; turn repeated prompt/limitation labels into simple callouts. H4/H5 tags are not inherently wrong.

### SEO-013 — Repeated openings and title · Low · Editorial recommendation

**Issue:** Some excerpts repeated the opening paragraph. Jev repeated its title at the start of the body.

**Solution:** Shorten repeated excerpts and remove the extra body title in the CMS. Keep the HTML safety rules.

### SEO-015 — Desktop category links needed a click · Low · Recommendation remains

**Issue:** Dropdown links were added only after opening the desktop menu. The category directory and footer still provided navigation.

**Solution:** Consider a direct `/categories` link with a separate menu toggle, or keep accessible links in the page HTML. Test keyboard controls.

### SEO-016 — Extra redirect for HTTP www · Low · Hosting recommendation

**Issue:** `http://www.askandexplore.com` took two redirects to the HTTPS main domain. No loop was found.

**Solution:** If supported by hosting, redirect directly to `https://askandexplore.com` in one step, keeping the path and query.

### SEO-017 — Site promises exceeded its old article range · Medium · Needs review

**Issue:** October home/About copy promoted laptop, car and travel topics while only three AI articles were published.

**Solution:** Match prominent topic claims to available useful articles. The site had ten articles in November, so the old mismatch needs a fresh content review before changes.

### SEO-018 — Content hidden without JavaScript · Medium · Needs current verification

**Issue:** October browser checks found streamed content hidden when JavaScript was disabled. The complete response did contain the article text, including in a Googlebot-user-agent request.

**Solution:** Recheck current rendering with JavaScript on/off and Google Search Console. Improve visible server output if reproduced. This did not prove Google could not index the articles.

## Other remaining work

**Issue:** Digital Safety has no articles.

**Solution:** Decide whether to publish useful articles or retire the category. This is a content decision, not an unfinished indexing-rule fix.

**Issue:** Everyday AI links to `https://consumer.ftc.gov/node/86367`, confirmed 404 in November.

**Solution:** Replace it in the CMS with an authoritative source supporting the same claim. Other sites returning bot challenges are not confirmed broken.

**Needs Manual Verification:** Real production form saving and email delivery have not been tested end to end. Complete an approved test and check the saved record and any expected email. No current form failure was confirmed.

## Risks, not confirmed failures

| ID   | Risk                                                                            | Next step                                                                              |
| ---- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| R-01 | Fresh article reads depend on backend speed.                                    | Measure server timing before adding persistent caching; preserve unpublish protection. |
| R-02 | An API outage may leave an HTTP 200 shell with an unavailable message.          | Test failures on staging and choose correct temporary error handling.                  |
| R-03 | Sitemap generation depends on API responses and size limits.                    | Monitor it; split before 50,000 URLs. Do not publish a partial successful sitemap.     |
| R-04 | Backend schema can contain wrong facts.                                         | Add publishing checks in the backend; do not overwrite schema in the frontend.         |
| R-05 | Author profiles and future body-image dimensions need backend support.          | Add fields only for approved real content.                                             |
| R-06 | Public pages cannot reveal all hidden CMS URLs or Google's selected canonicals. | Compare CMS, Search Console, logs and actual backlink targets.                         |

## What was healthy, and what is unknown

The sampled public pages had correct main-domain canonicals, unique titles/descriptions, article text in the full response and working first-party links. Valid pagination used separate canonicals. No confirmed public orphan article, redirect loop or regional-language mismatch was found.

October unthrottled mobile article LCP samples were 4.396–5.440 seconds. These single lab runs do not prove a real-user Core Web Vitals failure. The November PageSpeed API returned a quota error, not a website score. Google indexing, real-user speed, analytics reports and backlinks require account data.

No evidence justified fake local pages, extra tag pages, special AI schema, unsupported review stars or ranking guarantees. Content length alone is not an issue. Use original evidence and accurate sources; do not buy ranking links or disavow links without evidence.

See [owner actions](SEO_OWNER_ACTIONS.md), [component/schema notes](SEO_COMPONENT_AND_SCHEMA_AUDIT.md), [content ideas](SEO_KEYWORD_AND_CONTENT_GAPS.md) and [next steps](SEO_IMPLEMENTATION_ROADMAP.md).

Guidance: [Google technical requirements](https://developers.google.com/search/docs/essentials/technical), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [canonicals](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [Article schema](https://developers.google.com/search/docs/appearance/structured-data/article), [helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).
