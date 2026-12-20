# abdulrahmanwali.com

Bilingual (Arabic first, English) personal-brand site for **Abdulrahman Wali, B2B Sales Architect & Commercial Educator**, with a full admin dashboard where every piece of content, SEO setting and analytic is managed.

- **Public site:** home, about, services, sales assessments, tools hub with a pipeline calculator and invoice requests, blog, and the Contact Orbit. Light and dark themes, RTL and LTR.
- **Admin (`/admin`):** dashboard, analytics, inbox, text & labels, page content, profile/photo/CV, media library, assessments builder and talent vault, tools hub and invoices, blog, SEO center, settings.

## Stack

Next.js 15 (App Router, Server Actions) · TypeScript (strict) · Tailwind CSS 4 · Prisma 7 + PostgreSQL (Supabase) · Auth.js v5 (credentials, JWT) · Zod · Recharts · Lucide. Fonts are self-hosted (Inter, IBM Plex Sans Arabic).

## Quick start

```bash
npm install                    # also generates the Prisma client
cp .env.example .env           # fill in DATABASE_URL, DIRECT_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:push               # creates the tables
npm run db:seed                # admin user + starting content from the CV
npm run dev                    # http://localhost:3000 → /ar ; admin at /admin
```

Without a database the public pages still render from the built-in defaults, which is handy for design work. Forms, the assessment and the admin need the database.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build (runs `prisma generate` first), serve |
| `npm run typecheck` / `lint` | TypeScript and ESLint |
| `npm run db:push` | Create or update the tables from `prisma/schema.prisma` |
| `npm run db:migrate` | Versioned migrations instead of `db:push` (optional) |
| `npm run db:deploy` | Apply committed migrations (production) |
| `npm run db:seed` | Seed admin + content. Safe to re-run: never overwrites dashboard edits |
| `npm run seed:ai-copy -- --mode translate --keys home. --dry-run` | AI translate/polish copy into the CMS. See `scripts/generate-ai-copy.ts` |

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code is organised and why
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md): every model and what edits it
- [docs/SEO_AND_ANALYTICS.md](docs/SEO_AND_ANALYTICS.md): the SEO center, sitemap, structured data and the analytics pipeline
- [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md): how to use the dashboard, written for the site owner
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): Vercel + Supabase Pro, backups, PITR, scaling

## Content rules (from the brief)

- Positioning: B2B Sales Architect, Revenue Systems Builder, Sales Educator.
- No talent-placement messaging anywhere public. Top assessment scorers are flagged privately in the talent vault only.
- Software/ERP brokerage appears only as one understated line under Services.
- Impact metrics only; no raw client, partner or deal counts.
- The Contact Orbit shows no name or monogram inside the orbit.
