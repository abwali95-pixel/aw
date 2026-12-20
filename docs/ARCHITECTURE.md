# Architecture

## Layout

```
prisma/
  schema.prisma            data model (see DATABASE_SCHEMA.md)
  seed.ts                  admin user + starting content (idempotent)
prisma.config.ts           Prisma 7 config: schema path, migrations, seed, datasource
scripts/generate-ai-copy.ts  AI translate/polish CLI that writes into the CMS
src/
  app/
    (site)/[locale]/…      public pages; root layout with <html lang dir>
    (site)/actions.ts      public server actions: enquiry, invoice request, assessment submit
    (admin)/admin/…        admin root layout, login, and (panel)/ pages behind auth
    (admin)/admin/_actions server actions for the dashboard (collections, site, records)
    api/                   track (analytics beacon), cv, hub downloads, CSV exports, auth
    sitemap.ts, robots.ts  generated from the database
    globals.css, site.css, admin.css
  components/site|admin|ui
  lib/
    content/               copy-defaults (every UI string), seed-data, loaders with fallbacks
    admin/collections.ts   field definitions that drive the generic list editor
    seo.ts, seo-audit.ts, seo-report.ts
    analytics.ts, analytics-report.ts
    auth helpers, db, i18n, storage, assessment scoring, utils
  auth.ts, auth.config.ts, middleware.ts
```

## Key decisions

**Two root layouts.** `(site)/[locale]/layout.tsx` and `(admin)/admin/layout.tsx` each render `<html>`. The public one sets `lang`/`dir` per locale (Arabic RTL default, English LTR); the admin is always LTR English.

**Locale routing without a library.** `middleware.ts` redirects any path without `/ar` or `/en` to the visitor's saved locale (cookie) or Arabic. `lib/i18n.ts` provides `pick(obj, "title", locale)` to read `titleAr`/`titleEn` with fallback.

**Everything editable, two mechanisms.**
1. *Text & labels:* every fixed string lives in `lib/content/copy-defaults.ts` as `[key, ar, en]`. Pages call `t("home.title")`. A `CopyEntry` row overrides the default. Adding a key to the file makes it editable automatically; resetting deletes the override.
2. *Structured content:* lists (metrics, timeline, services, steps, markets, menus, contact channels, enquiry topics, hub items, redirects) are rows in their own tables. `lib/admin/collections.ts` declares their fields once; one generic editor (`components/admin/collection-editor.tsx`) and one set of server actions (`_actions/collections.ts`) handle add, edit, reorder and delete for all of them. Singletons (brand, photo, CV, colours, SEO defaults) live in `SiteSettings`.

**Database-optional rendering.** Public loaders (`lib/content/index.ts`) wrap every query in `readOr(query, fallback)`; the fallback is the same seed data shaped as rows. The site renders without a database (useful for design and previews) and degrades instead of crashing if the database is briefly unreachable.

**Caching.** Public pages are statically generated per locale and revalidated on demand: every admin mutation calls `revalidatePath("/", "layout")`, so edits appear on the next request. The site layout also revalidates every 10 minutes so scheduled blog posts appear without an edit. Pages that read search params (hub tabs, blog filters) and the admin render dynamically.

**Server Actions + Zod at every boundary.** Public forms validate with Zod, include a honeypot field, and record analytics events. Admin actions start with `requireAdmin()`; route handlers under `/api/admin` check the session themselves because middleware skips `/api`.

**Auth.** Auth.js v5 credentials provider, bcrypt (cost 12) hashes, JWT sessions (12 h). `auth.config.ts` is edge-safe and shared with middleware; `auth.ts` adds the database-backed provider. Unknown emails are compared against a dummy hash so response time doesn't reveal valid accounts, and failed logins are slowed.

**Storage.** `lib/storage.ts` uploads to Supabase Storage when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set, otherwise to `public/uploads` (local only). Types are allow-listed and capped at 15 MB.

**Styling.** Tailwind 4 with design tokens as CSS variables (`--bg`, `--s1`, `--ink`, `--mut`, `--brand`…) for light and dark (`next-themes`, class strategy). The brand colour is editable and injected on `<html>`. Base element styles sit in `@layer base` so utilities and components override them.
