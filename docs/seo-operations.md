# SEO operations and deployment verification

The preferred production origin is `https://www.systemdesign.space`. The host, sitemap, canonical URLs, Open Graph URLs, social image URLs and structured data must agree. The deployment platform currently redirects the apex domain to www; verify that configuration after deployment rather than assuming local application code controls it.

## Before release

1. Run `npm run lint`, `npm run build` and `node --test tests/*.test.mjs`.
2. Start the production build with `npm run start -- -p 3100`, then run `node scripts/verify-seo.mjs`. The audit fetches every intended indexable URL as Googlebot and checks sitemap membership, canonical and social URLs, images, indexability, descriptions, structured data and invalid routes.
3. Generate the content inventory with `node scripts/seo-inventory.mjs > /tmp/system-design-seo-inventory.json`. The inventory describes the site's existing page scope, not verified search volume or ranking data. Assign editorial owners and review priorities separately.
4. Review changed pages on mobile and desktop. Do not invent author credentials, publication dates, performance results, or search demand.

## After deployment (requires production access)

1. Check HTTP and HTTPS on both apex and www; the noncanonical versions should permanently redirect to the same path and query on HTTPS www. Confirm DNS, certificates and Vercel domain configuration. Check that www serves 200 without a redirect loop.
2. Run `SEO_AUDIT_ORIGIN=https://www.systemdesign.space node scripts/verify-seo.mjs`. Confirm the deployment is the intended revision before acting on a failure. Check that `/robots.txt`, `/sitemap.xml` and social images are publicly reachable, and share previews can fetch their images.
3. Verify the domain in Google Search Console, submit the www sitemap and inspect representative home, lesson, case study, company and blog URLs. Record Google-selected canonical, crawl and indexing outcomes; sitemap submission does not guarantee indexing.
4. Baseline impressions, clicks, landing pages and query groups in Search Console. Add analytics only with the owner's approved provider and applicable consent/privacy configuration; measure meaningful lesson and exercise actions rather than collecting sensitive input.
5. Run PageSpeed Insights or Lighthouse for the homepage, academy, an interactive lesson, a company guide and a blog article on mobile and desktop. Compare lab results with available field data. Track LCP, INP and CLS at the 75th percentile by device; missing field data is not a failed measurement.
6. Validate structured data and social previews against deployed pages. Review indexing and performance after meaningful time has passed; investigate exclusions rather than requesting indexing in bulk.

## Editorial cadence

Use the inventory to map each page to a reader need and review competing search results and Search Console queries. Prioritize pages by relevance, current performance and achievable improvements, not estimated volume alone. Review citations, examples, links and company-specific claims for accuracy. Only add publication or modification dates when their meaning and provenance are known. Recheck time-sensitive company sources periodically and document real review dates.

## Reference guidance

- [Google: canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google: article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google: SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- [Web Vitals](https://web.dev/articles/vitals)
