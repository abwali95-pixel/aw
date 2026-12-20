# Admin guide

Sign in at **/admin**. The very first sign-in uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the hosting settings: it creates your account and fills the site with the starting content. Then delete `ADMIN_PASSWORD` from Vercel; you can change your password any time in **Settings**. Every change you save shows on the public site straight away. The theme button at the bottom of the menu switches the dashboard between light and dark.

## Overview
- **Dashboard:** the last 30 days, a to-do list (photo, CV, Search Console), the newest messages, assessment results and invoice requests, and the SEO health score.
- **Analytics:** visitors and behaviour for any date range. See SEO_AND_ANALYTICS.md for what each number means.
- **Inbox:** messages from the Contact Orbit and the home page form. Filter by unread or topic, reply by email or WhatsApp from the links, mark read, delete. Unread count shows in the menu.

## Content
- **Text & labels:** every heading, paragraph, button and form label on the site in Arabic and English. Search by text or key, filter by page, edit, save. Edited texts are marked; **Reset** brings back the original.
- **Page content:** the lists on each page: impact metrics, markets, core services, steps, featured work, method principles, career timeline, credentials, training levels, diagnostics offers, header and footer menus, contact channels, enquiry topics and tools hub items. Open an item to edit it, use the arrows to reorder, untick "Show on site" to hide without deleting, or add new ones at the bottom.
- **Profile, photo & CV:** name, role, the availability badge on your portrait, logo letters, contact email, portrait photo, the CV PDF (replaces the old one everywhere and shows the download count), brand colour and the theme first-time visitors see.
- **Media library:** upload images and files, add descriptions, copy their links into any field.

## Products
- **Assessments:** create, duplicate, open/close and archive assessments. In the builder: link name, titles and descriptions in both languages, the three level thresholds, and questions with their skill area, options and points. Reorder with the arrows; everything saves together. If only one assessment is open, the Assessment page goes straight to it.
- **Talent vault:** every submission with score and level. Filter by assessment, level, minimum score or top performers; tick or untick the private top-performer flag; add private notes (saved when you click away); export the filtered list to CSV. None of this is shown on the public site.
- **Tools hub & invoices:** invoice requests from the store with their status (pending → invoiced → paid → delivered) and the hub items with download counts. Free templates need a file (upload it on the item); books and videos need a link.
- **Blog:** create articles, write Arabic and English side by side in Markdown with a live preview, set category, cover image and its description, then save as draft, publish, or schedule for a future date. Each article has its own SEO page.

## Growth
- **SEO center:** see SEO_AND_ANALYTICS.md. Start with the red items in the table.
- **Settings:** site address, built-in analytics on/off, Google Analytics 4 ID, password change, and CSV exports (submissions, messages, invoices, analytics events).

## AI copy assistant (optional, needs a developer)
`npm run seed:ai-copy` can translate or polish site text in bulk and save it into Text & labels or page content. Always run it with `--dry-run` first; review the results in the dashboard and use Reset on anything you don't like.
