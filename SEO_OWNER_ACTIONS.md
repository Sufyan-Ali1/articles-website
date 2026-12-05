# SEO owner actions

Checked 4 November 2026 against all 17 Excel sheets. This shorter document keeps the owner tasks and their limits. No critical SEO blocker was confirmed. Completed fixes have been removed. Production deployment is not verified.

**Confirmed:** evidence was found. **Not Reproduced:** the claimed problem was not found in these checks. **Needs Manual Verification:** account access, approval or more testing is needed.

## O01 — Check Google indexing · P1 investigation

**Issue:** Actual Google indexing, crawl errors and search traffic are unknown.

**Solution:** Check the private Google Search Console reports. A working public page does not prove it is indexed.

1. Open the `askandexplore.com` Domain property in [Search Console](https://search.google.com/search-console). If needed, verify it using the DNS TXT record.
2. Open **Sitemaps**. Check `/sitemap.xml` for read errors and submit it if missing. Use the current sitemap URL list, not the old 49-URL snapshot. Discovered URLs are not the same as indexed URLs.
3. Export **Page indexing** problems with example URLs. Keep intentional search/filter exclusions separate from important article problems.
4. Inspect all ten articles listed under O06. For home, `/articles`, EV, screen-time and laptops, also run **Test live URL**. Save the indexed result, live result, crawl date, screenshot, HTML and both canonical URLs. Check that the article ending and links are visible.
5. Check **Crawl stats**, **Manual actions**, **Security issues** and available HTTPS reports. Send real errors and times to the developer; use hosting logs for failures.
6. Export **Performance** by page, query, country, device and date. Compare equal periods. Review real high-impression/low-click pages and positions 4–20; no such ranking problem was confirmed here.
7. After fixes, test important URLs and request indexing where useful. Do not repeatedly submit unchanged pages.

**Done when:** a dated table records each important URL's indexing result, canonical, exclusion reason and next action. Only raise a P0 issue if a real critical block is found.

## O02 — Measure speed, mobile use and schema · P1 investigation

**Issue:** Real-user speed and Google's schema results have not been verified. The PageSpeed API returned 429 quota exceeded, not a site failure.

**Solution:** Use [PageSpeed Insights](https://pagespeed.web.dev/), Chrome DevTools, Search Console, [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Validator](https://validator.schema.org/).

1. Test mobile and desktop for home, `/articles`, `/category/technology`, EV, screen-time and laptop articles. Save URL, date, device and results. Mark missing field data as “not enough data.”
2. Keep lab results separate from real-user data. Good real-user targets at the 75th percentile are LCP ≤2.5 seconds, INP ≤200 ms and CLS ≤0.1. TTFB/FCP help diagnosis; Lighthouse TBT is not INP.
3. Measure image loading and page speed using the same settings and repeated runs. Identify any actual slow element or task; no new speed failure is confirmed.
4. Check narrow/wide screens, navigation, filters, article contents, tables, zoom, keyboard controls and form errors. Use an approved test submission to check completion.
5. Test schema on everyday AI, assistant comparison and AI video, plus EV and laptops. Compare it with visible facts. Missing recommended fields do not automatically mean invalid schema.

**Done when:** saved results show actual problems, screenshots and schema outputs. Good speed or valid schema does not guarantee rankings.

## O03 — Check analytics and newsletter delivery · P1 baseline / P2 extra events

**Issue:** Account setup and reports are unknown. First-party tracking exists; GA4/GTM was not found in the inspected source or HTML.

**Solution:** Choose the reporting system and verify real events. GA4 is optional for SEO.

1. Check whether the existing backend reports show useful sources and landing pages.
2. If choosing GA4, create/select the property and web stream. Give the developer the measurement ID and privacy requirements. Allow only the required script/connection hosts in CSP.
3. Test first visits and page changes in Realtime/DebugView. Confirm one page view per navigation and correct source attribution.
4. Count contact, request and subscription events only after successful backend responses. A saved subscription is not an email delivery. Decide on a delivery provider, consent and unsubscribe process if emails are wanted.
5. Export organic landing pages, sessions and useful actions by country/device. Use only collected history. If using GA4, link the correct Search Console property under **Admin → Product links**.

**Done when:** the chosen reports and test events work, without duplicates. Real production saving and email delivery remain **Needs Manual Verification**.

## O04 — Approve authors and publisher facts · P1 schema / P2 bios

**Issue:** Visible and schema author names conflict on three articles. Bios and actual identities need owner approval.

**Solution:** Correct approved facts in the backend. The frontend must keep using backend article schema.

1. Check records for everyday AI (Emily Parker / Jawwad ul Rehman), assistant comparison (Alex Morgan / Jawwad ul Rehman) and AI video (Alex Morgan / placeholder author). These are observed conflicts, not proof that an author is fake.
2. Approve the real publisher name, URL, logo and genuine social profiles. Remove placeholders from CMS schema.
3. If useful, provide short truthful bios, experience and correction responsibilities. Use an About section or real profiles; do not create empty author pages.
4. Label research, vendor claims and hands-on tests correctly. Laptop and AI-video articles already disclose research-only methods. Keep real update dates.

**Done when:** the visible article and backend schema agree, and any bio or testing claim has evidence. The current author API has ID/name only; extra profile fields require backend work.

## O05 — Decide what to do with Digital Safety · P2

**Issue:** Digital Safety has no articles.

**Solution:** Decide whether to publish useful Digital Safety articles or retire that category.

Do not redirect a retired category to an unrelated page.

**Done when:** the decision to publish useful articles or retire the category is recorded and carried out.

## O06 — Review article content · P2 recommendations

**Issue:** Some article improvements need real research or editorial decisions.

**Solution:** Approve useful changes in the CMS. Do not change content automatically.

All slugs below are under `https://askandexplore.com/articles/`.

| ID / article slug                                  | Exact action or result                                                                                                                                                                                     |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ART-01 `electric-vs-hybrid-cost-of-ownership-2026` | Cost tables and an illustration exist. A calculator is optional; approve market, currency, dates and assumptions, then check its totals.                                                                   |
| ART-02 `how-to-reduce-screen-time`                 | Device steps and a seven-day plan exist. Original device screenshots and a tracker are optional; record device/version/date.                                                                               |
| ART-03 `how-to-find-cheap-flights`                 | The article states that its research uses US-origin data. Optional fare examples need route/date, cabin, baggage, refund terms and total prices.                                                           |
| ART-04 `best-laptops-under-500-for-students-2026`  | Full retrieval worked. Exact configurations, sources, an Oct 29 US price date and research-only disclosure already exist. Missing-method claim: **Not Reproduced**. Manually recheck current stock/prices. |
| ART-05 `how-to-rank-in-chatgpt-search`             | Official sources, crawler/GSC checks and no-guarantee wording already exist. Missing-explanation claim: **Not Reproduced**. A real diagnostic case is optional.                                            |
| ART-06 `ai-agents-for-small-business`              | Setup steps, official references and vendor case studies exist. An original tested workflow is optional; distinguish your results from vendor claims.                                                      |
| ART-07 `best-ai-video-generators-2026`             | Research-only disclosure already exists; missing-disclosure claim: **Not Reproduced**. Same-prompt sample videos are optional. Correct backend schema and hero alt.                                        |
| ART-08 `what-is-jev-ai`                            | Documentation links and setup already exist; missing-documentation claim: **Not Reproduced**. A real dated input/output demo is optional.                                                                  |
| ART-09 `chatgpt-vs-gemini-vs-claude`               | Prompts and a scoring method exist, but matching raw test outputs were not published. Label research clearly or publish real tests. Correct backend schema and hero alt.                                   |
| ART-10 `ai-in-everyday-life`                       | Prompts and limits already exist. Add relevant body links, correct schema/hero alt and replace the dead FTC citation. Actual output examples are optional.                                                 |

### Links from the Excel audit

| ID                                     | Checked result and action                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------- |
| L01 Everyday AI → assistant comparison | Missing from body. Add in a relevant tool-choice section.                             |
| L02 Everyday AI → screen time          | Missing from body. Add only if the text discusses healthy device habits.              |
| L03 Assistant comparison → agents      | Missing from body. Add only in a relevant business-workflow section.                  |
| L04 Jev → agents                       | Missing from body; already present in the sidebar. Add a body link only where useful. |
| L05 Agents → AI search                 | Missing from body. Use only if the topic fits; otherwise reject it.                   |
| L06 Flights → everyday AI              | Already present. Missing-link claim: **Not Reproduced**.                              |
| L07 EV → future charging guide         | No real destination URL was supplied. Publish a useful page before linking.           |
| L08 Screen time → future iPhone guide  | No real destination URL was supplied. Do not invent a target.                         |

**Done when:** approved edits have accurate sources, useful links and honest methods. No word-count target or invented test result is needed.

## O07 — Choose keywords and future topics · P2 recommendation

**Issue:** The workbook's keyword and competitor ideas have no verified search-volume, difficulty or ranking data.

**Solution:** Validate ideas before changing titles or publishing more pages.

1. Use Search Console for existing pages. Map K01 screen time, K02 flights, K03 EV, K04 laptops, K05 agents, K06 video, K07 assistants, K08 AI search, K09 Jev and K10 everyday AI to their existing articles.
2. Record the query, date, country/device, reader need and actual competing page. RTINGS, Zapier, Google Flights, AAA and Apple/Android are reference sources, not proven ranking competitors.
3. Choose one or two realistic clusters: AI tools, budget tech, ownership costs, digital wellbeing, travel or Digital Safety. Avoid several pages answering the same question.
4. Approve evidence, audience and links for each new brief. Keyword Planner ad competition is not organic difficulty; Trends shows relative interest, not search counts.

**Done when:** a short backlog has real query evidence and a clear purpose for each page. Global English content does not automatically need country pages or hreflang.

## O08 — Review backlinks and optional tools · P3

**Issue:** Backlink quality and external account setup are unknown.

**Solution:** Export Search Console **Links**, inspect real referring pages and use an existing backlink tool if available. Do not buy ranking links or disavow links based only on a tool score.

Bing verification/sitemap submission is optional. Paid tools and session replay are optional; approve cost/privacy and a real use case first. Any outreach needs separate authorization.

**Done when:** a dated export records actual findings and decisions. No backlink failure was confirmed and no outreach was sent.

## O09 — Compare the CMS with public URLs · P2

**Issue:** Public checks cannot reveal every draft, retired slug, migration or hosting setting.

**Solution:** Export CMS records and compare intended public URLs with the current sitemap, links and Search Console.

Include current/old slugs, publishing status, canonical settings, categories and dates. All ten discovered public articles were linked and in the November sitemap; hidden records remain unverified. Check `SITE_URL`, production context, image rules and relevant hosting logs without sharing secrets. Previews must stay `noindex`.

**Done when:** every intended public URL is accounted for and real retired URLs have suitable handling. Do not treat the old 49-URL count as a permanent target.

## O10 — Fix the FTC link and check protected sources · P2 / P3

**Issue:** Everyday AI links to `https://consumer.ftc.gov/node/86367`, confirmed 404 using two retrieval methods. Some other sources blocked automated checks.

**Solution:** Replace the FTC link in the CMS with an authoritative source supporting that exact claim, or remove an unsupported claim.

Open protected sources in a normal browser. Check current laptop SKU/price/stock, AI plans/versions and cited research. A 403, 429, timeout, Walmart block page or PubMed challenge is not proof of a dead link. Record the source, date and claim checked.

**Done when:** the FTC citation is corrected and other sources are marked usable, replaced with a reason, or still unresolved.

## Excel coverage

All 17 sheets were reviewed. F01–F24, T01–T28 and S01–S09 were checked against public/source evidence; private results remain unverified. Article, link and keyword IDs are kept above.

- Dashboard/inventory: 10 articles, 6 root categories plus the SEO child. Missing paths were recovered; U033's unnamed filter URL could not be identified.
- Articles/internal links: ART-01–10 and L01–08 → O06.
- Keywords/competitors/clusters: K01–10, C01–05 and CL01–06 → O07.
- Search Console: G01–19 → O01/O02/O07/O08. Analytics GA01–10 → O03.
- Tools TO01–12: measurement → O02; keyword research → O07; optional tools/inventory → O08/O09.
- Evidence R01–03 → O01; R04 → sitemap submission; R05/R09 → O09; R06/R10 → O02; R07 → O03; R08 → O08.
- The 90-day plan depends on evidence and approvals, not fixed dates. The schema example is a reference only; never publish placeholders or rebuild article schema in the frontend.

See [SEO issues](SEO_AUDIT_REPORT.md) and [next steps](SEO_IMPLEMENTATION_ROADMAP.md). No ranking, traffic or indexing result is guaranteed.
