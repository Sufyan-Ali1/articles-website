# SEO next steps

Original plan: 27 October 2026. Remaining work based on the 4 November follow-up. Completed fixes have been removed; production deployment is not verified. See [issues](SEO_AUDIT_REPORT.md) and [owner actions](SEO_OWNER_ACTIONS.md). No critical blocker was confirmed.

## 1. Save a baseline

**Issue:** Google indexing, traffic and complete CMS records are private or unknown.

**Solution:** Export Search Console, current CMS URLs and actual speed results before comparing changes. Keep dates, country/device and measurement settings. Do not change working article slugs.

## 2. Owner/backend content work

**Issue:** Article schema contains wrong facts (SEO-001/002).

**Solution:** Approve the author/publisher facts and correct CMS schema. Preserve backend schema output in the frontend. Test actual article URLs, dates, images and breadcrumbs.

**Issue:** Three hero descriptions are empty (SEO-008).

**Solution:** Add accurate `featured_image_alt` text in the CMS, then check visible markup.

**Issue:** Contextual links, author details, comparison evidence and repeated text need review (SEO-009–013).

**Solution:** Make approved CMS edits only. Use truthful bios and real test results, or clearly label research. Keep useful headings and remove unnecessary repeated labels/openings.

**Issue:** Digital Safety is empty.

**Solution:** Publish useful approved coverage or retire it.

**Issue:** The everyday-AI FTC citation is dead.

**Solution:** Replace it with a source supporting the exact claim. Bot-blocked sources need normal-browser checks before being called broken.

## 3. Investigate before making more changes

| Issue or risk                                | Next step                                                                                                                                          |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| No-JavaScript content visibility (SEO-018).  | Recheck current rendering and GSC screenshots. Fix if reproduced; keep the same useful content for users and bots.                                 |
| Outage shells and backend latency (R-01/02). | Test failures and measure server timing. Do not turn outages into false 404s. Add persistent caching only if needed, with safe unpublish handling. |
| Desktop category menu (SEO-015).             | Consider a direct directory link/separate toggle; test focus and Escape behavior.                                                                  |
| Two-hop HTTP www redirect (SEO-016).         | Hosting owner can set a direct permanent redirect, preserving path/query and avoiding loops.                                                       |
| Old homepage promises (SEO-017).             | Review against the expanded November catalogue before changing copy.                                                                               |
| Font and JavaScript costs.                   | Profile actual usage first. Keep needed interactions and server-rendered text. Reduce unused preloads only after visual checks.                    |
| Production forms and newsletter emails.      | Run approved end-to-end tests. Successful capture alone does not prove email delivery.                                                             |

Compare at least three similar lab runs using the same settings. Use real-user data for INP and field Core Web Vitals; a navigation test cannot prove field success. Test keyboard use, zoom, tables, labels and error messages.

## 4. Grow only with evidence

Improve existing articles before adding overlapping pages. Validate real audience queries and choose one or two feasible topic groups. Original worksheets, demos or checklists are optional; never claim tests that were not performed.

Use actual backlink reports before link work. Recover real broken inbound links only with relevant replacements. Useful resources can earn mentions; purchased ranking links, mass submissions and blind disavow are not part of this plan. Outreach needs separate permission.

Split sitemaps only before scale limits are reached. Add translated pages, hreflang, local SEO or video markup only when the real content/business requires them. Extra schema and special AI files do not guarantee visibility.

## Release checks

Use small reviewable releases and keep a rollback. Check real Netlify responses: status, redirects, canonical, robots, schema, article text, images and forms. Retain HTML safety rules and unpublished-content protection.

After deployment, check the sitemap in Search Console and inspect representative important URLs. Compare meaningful date ranges with the baseline. Indexing and ranking changes are not guaranteed.
