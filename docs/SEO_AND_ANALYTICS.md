# SEO and analytics

## What every public page gets automatically

- `<title>` from the page's SEO entry, falling back to the page title, then the site name; wrapped in the editable title template (`%s | Abdulrahman Wali`).
- Meta description, canonical URL (own address unless overridden), `robots` index/follow flags.
- `hreflang` alternates for `ar`, `en` and `x-default` (Arabic) on every page, and the same alternates inside `sitemap.xml`.
- Open Graph and Twitter cards with a 1200×630 image: the page's share image, else the article cover, else the site default (`public/og-default.png` until you upload one).
- Site-wide JSON-LD (`Person` by default) on every page; `Course` items on Services; `BlogPosting` + `BreadcrumbList` on articles (overridable per article).
- Search-engine verification tags (Google, Bing, Yandex) when set.

## SEO center (`/admin/seo`)

- **Overview:** an audit score (0–100) for every page and article, the most important issue for each, error and warning totals, and a site-health checklist.
- **Audit rules** (`lib/seo-audit.ts`, shared by the server report and the live editor): title present and 30–60 characters, description present and 70–160, both languages, focus keyword appears in title and description, share image available, canonical is a full URL, noindex flagged, JSON-LD parses with `@context`, a supported `@type` and that type's key fields, duplicate titles and descriptions across the site, and for articles: draft status, cover image, cover alt text in both languages, length under 300 words.
- **Page editor:** Arabic and English titles, descriptions and focus keywords with live character counters; Google result previews in both languages; a LinkedIn/WhatsApp/Facebook card preview; share image; canonical; noindex/nofollow; sitemap priority and change frequency; page-level JSON-LD with live validation. The score updates as you type.
- **Global SEO:** title templates, default description, default share image (upload), X handle, verification codes, the robots.txt rules, a switch to block AI training crawlers (GPTBot, ClaudeBot, Google-Extended, PerplexityBot, CCBot…), and site-wide JSON-LD.
- **Redirects:** old path → new path, 301 or 302, with a hit counter. Applied whenever the old path isn't an existing page.

`/sitemap.xml` lists every managed page and published article in both languages, skips anything marked noindex, and uses each page's priority, change frequency and last-updated date. `/robots.txt` is built from the editable rules and always points to the sitemap.

## Analytics pipeline

1. `components/site/tracker.tsx` sends a beacon to `POST /api/track` on every page view (with UTM parameters and the external referrer on the first view), a `PAGE_LEAVE` with time on page when the visitor leaves or hides the tab, and `OUTBOUND_CLICK` for WhatsApp, email, LinkedIn and other external links. It sets no cookies.
2. Server actions and download routes record business events: `CONTACT_SUBMIT`, `INVOICE_REQUEST`, `ASSESSMENT_COMPLETE`, `CV_DOWNLOAD`, `TEMPLATE_DOWNLOAD`. The client records `ASSESSMENT_START`.
3. `lib/analytics.ts` drops bots and headless browsers, parses device, browser and OS from the user agent, reads the country from `x-vercel-ip-country` (Vercel) or `cf-ipcountry` (Cloudflare), keeps only the referrer host when it's external, and identifies visitors by a **daily-rotating salted hash of IP + user agent**. The raw IP is never stored, and a visitor can't be followed across days. Analytics can be turned off in Settings.

## Analytics dashboard (`/admin/analytics`)

Date ranges (24 h, 7/30/90 days, 12 months, all, or custom) with every figure compared to the previous period of the same length: visitors, page views, pages per visitor, bounce rate (single-page visits), average time on page, CV and template downloads, assessment completion rate, enquiries and invoice requests. Plus a traffic chart (hourly, daily or weekly buckets), assessment and contact funnels, top pages with time on page, entry pages, referrers, UTM campaigns, devices, browsers, operating systems, countries, language, outbound clicks, a weekday × hour heatmap, a live "on the site now" count, and CSV export of raw events.

Tag links you share so campaigns show up: `https://abdulrahmanwali.com/ar?utm_source=linkedin&utm_medium=social&utm_campaign=assessment-launch`.

## Google Analytics 4 (optional)

Add a Measurement ID (`G-XXXXXXXXXX`) in Settings and `gtag.js` loads on public pages only, with IP anonymisation. GA4 uses cookies, so add a consent banner if you target EU visitors. The built-in analytics keeps working alongside it.

## After launch

1. Verify the domain in Google Search Console and Bing Webmaster Tools (paste the codes in Global SEO), then submit `https://abdulrahmanwali.com/sitemap.xml` in both.
2. Upload a real default share image (1200×630) with the photo once you have it.
3. Fill in focus keywords for each page and work the SEO center scores up to green.
