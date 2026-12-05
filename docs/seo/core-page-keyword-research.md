# Core-page keyword targets

Research date: November 5, 2026. Language: English. Geographic targeting: no country-specific modifiers, consistent with the site's existing global English publication.

## Evidence and limits

Reviewed the current local page copy, backend-managed topic links, existing keyword opportunity inventory, and live search results for the brand, technology guides, buying guides, how-to guides, product comparisons, and topic browsing.

This is qualitative keyword and search-intent research. No Search Console query export, Keyword Planner volume, paid keyword dataset, CPC or difficulty scores were available. Search results show relevance and competing page types; they do not establish monthly demand or relative popularity. No keyword here is claimed to have the highest search volume, lowest competition, or guaranteed ranking benefit. Existing opportunity CSV metrics remain unverified.

Observations:

- Brand searches surfaced unrelated entities with similar names, including the [Ask & Explore research paper](https://arxiv.org/abs/2104.11902). That supports prioritizing consistent publication branding on the homepage; it does not measure brand demand or Google's exact results in every location.
- Search results for technology/buying guides included publishers' category hubs and focused product guides. [Tom's Hardware's buying-guides hub](https://www.tomshardware.com/buying-guides) is a first-party example of the terminology and hub/detail structure.
- Searches for how-to guides/product comparisons surfaced relevant guide collections, including the [existing Ask & Explore articles page](https://askandexplore.com/articles). This supports the format language already used on the site, rather than replacing it with unrelated popular topics.
- [Google's SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) advises considering readers' search vocabulary while explaining that exact repetition of every variant is unnecessary.
- [Google's title guidance](https://developers.google.com/search/docs/appearance/title-link) supports distinct, concise page titles and avoiding repeated keyword lists.
- [Google's supported-tags documentation](https://developers.google.com/search/docs/crawling-indexing/special-tags) explicitly states that meta keywords do not affect indexing or ranking. No meta-keywords tags are emitted.

## Selected targets, ordered by relevance within each page

Primary and secondary are planning labels, not separate Google ranking fields. Related pages may naturally share words; each page has a different main purpose.

| Page                     | Primary target      | Secondary targets                                                                               | Reason and implementation                                                                                                                                                                                                                                                            |
| ------------------------ | ------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home `/`                 | Ask & Explore       | Ask and Explore; practical guides; technology guides; car buying advice; product comparisons    | Highest relevance for the earlier branded-visibility objective. Existing brand title, single branded H1 and alternateName already implement the brand variants. Preserve the approved exact title/description. Refine the visible introduction from car advice to car buying advice. |
| About `/about`           | About Ask & Explore | Ask & Explore editorial approach; about Ask and Explore; technology guides; product comparisons | Identity and editorial-purpose intent. Put the brand in the title and H1; explain the editorial approach in the intro/description. Existing WebSite alternateName handles the brand spelling variant without repetitive visible copy.                                                |
| Categories `/categories` | guides by topic     | technology guides; car buying advice; digital safety tips; travel planning                      | Topic-discovery intent, rather than pretending the directory answers one specific product question. Put guides by topic in the title, description and short visible introduction; keep Explore Categories as the navigation H1 and backend category names unchanged.                 |
| Articles `/articles`     | how-to guides       | product comparisons; buying guides; technology tips; everyday solutions                         | Format/discovery intent matching the article library. Retain the existing title containing how-to guides/product comparisons; strengthen the description and archive introduction with those formats. Keep the existing archive H1 and controls.                                     |

The homepage retains the primary brand priority. Generic topic words on hub pages provide context; focused queries such as a particular laptop recommendation or account-recovery problem belong to the matching articles. No article editorial content, article title, category assignment, category description, or backend SEO fields were changed.

## Implementation files

- `src/lib/content/site-copy.ts`: refined About/Categories titles and About/Categories/Articles descriptions. Existing server metadata generation also applies these to Open Graph and Twitter.
- `src/app/about/page.tsx`: absolute About title prevents the global template from repeating the brand.
- `src/components/home/home-content.tsx`: natural car-buying wording in the introduction; exact approved homepage metadata preserved.
- `src/components/about/about-hero.tsx`: branded About H1 and editorial-purpose introduction.
- `src/components/categories/categories-heading.tsx`: topic-discovery introduction.
- `src/components/articles/archive/archive-hero.tsx`: format-focused archive introduction; caller-supplied category headings/descriptions unchanged.
- `tests/e2e/about.spec.ts`: updated the expected H1.

No keyword lists were inserted into the UI. Keyword targets are implemented through natural page copy, titles and descriptions. No dependencies or database fields were introduced.

## Measuring importance after deployment

Use Search Console Search results with the exact page URL filter for each hub. Compare equivalent 28-day periods after recrawling, and separate brand queries from nonbrand queries. Review impressions, clicks, CTR, position, countries and devices; do not treat low-volume About/category navigation queries as failed article targets. Look for multiple pages consistently competing for the same query before changing page roles.

To prioritize by demand rather than relevance, obtain Keyword Planner estimates for the actual target countries and compare them with Search Console page/query data. Google Trends can compare relative interest where sufficient data exists; it is not an absolute monthly-volume source. Do not replace page-relevant targets merely because an unrelated term has higher volume.

## Validation

Lint, type checking, 123 unit tests and production builds passed. The broader desktop/mobile Home, About, Categories, Articles archive and SEO suite passed 35 tests with one device-specific skip. After the final About title-template correction, a fresh production build and all 14 focused About/SEO desktop/mobile tests passed. The final assertion verifies the exact About title without a repeated brand suffix. Existing homepage metadata, canonical, robots and schema regression checks also pass. These changes are local and require deployment.

## Final meta-keywords policy

Removed the temporary inspection-tool compatibility tags at the owner’s request. No meta-keywords configuration or tags remain. The researched primary/secondary keyword strategy, page titles, descriptions and visible copy are retained. An inspector may label keywords missing; this is expected because Google does not use that tag.
