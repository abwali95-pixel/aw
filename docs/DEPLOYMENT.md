# Deployment: Vercel + Supabase Pro

## 1. Supabase

1. Create a project on the **Pro** plan (daily backups, point-in-time recovery available, no pausing). Pick the region closest to your visitors (Frankfurt `eu-central-1` is a good middle point for the Levant and Gulf).
2. **Database → Connection string:**
   - *Transaction pooler* (port 6543) → `DATABASE_URL`, add `?pgbouncer=true`.
   - *Session pooler* or direct (port 5432) → `DIRECT_URL` (used for migrations only).
3. **Storage:** create a **public** bucket (default name `public`). Copy the project URL → `SUPABASE_URL` and the `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`. The service key stays server-side only (never in a `NEXT_PUBLIC_` variable).

## 2. First migration and seed (from your computer)

```bash
cp .env.example .env              # fill in the Supabase values, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:push                   # creates all tables in Supabase from prisma/schema.prisma
npm run db:seed                   # admin user + starting content
```

`db:push` is the simplest way to create and later update the tables. If you prefer versioned migrations, switch to `npx prisma migrate dev` (needs permission to create a temporary shadow database) and commit `prisma/migrations/`.

## 3. Vercel

1. Import the GitHub repository. Framework: Next.js. Build command: default (`npm run build`, which runs `prisma generate`).
2. Environment variables (Production and Preview): `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`. `ADMIN_*` and `AI_*` are only needed where you run the seed or the AI script.
3. Deploy, then add the domain `abdulrahmanwali.com` (and `www` redirecting to it) under **Domains**, and point DNS as Vercel shows. HTTPS is automatic.
4. After you change `prisma/schema.prisma`, run `npm run db:push` from your computer before deploying.

## 4. After the first deploy

- Sign in at `/admin`, change the password, upload the photo and CV.
- In **Settings**, confirm the site address is `https://abdulrahmanwali.com`.
- Follow "After launch" in SEO_AND_ANALYTICS.md.

## Backups and recovery

- **Daily backups:** included on Supabase Pro (kept 7 days). Download one under Database → Backups.
- **Point-in-time recovery (PITR):** an add-on on Pro that restores to any second within the retention window. Turn it on before launch if the inbox, submissions and invoices matter to you.
- **Your own copy:** `pg_dump "$DIRECT_URL" -Fc -f aw-$(date +%F).dump` weekly; restore with `pg_restore -d "$DIRECT_URL" --clean aw-….dump`.
- **Files:** Storage objects are not part of database backups. Keep the original photo, CV and templates, or copy the bucket periodically.
- **Content export:** Settings → Exports gives CSVs of submissions, messages, invoices and analytics.

## Scaling notes

- Public pages are statically generated and revalidated after each admin change, so traffic spikes hit Vercel's cache, not the database.
- The app uses the pooled connection; keep `DIRECT_URL` for migrations only.
- Analytics writes one small row per event. At high volume, add a retention job (DATABASE_SCHEMA.md) or move raw events to a separate table partitioned by month.
- Images are uploaded as-is. For heavy galleries, add Supabase image transformations or `next/image` with remote patterns for your storage host.

## Local development without Supabase

Use any PostgreSQL (`docker run -e POSTGRES_PASSWORD=pw -p 5432:5432 postgres:16`) and leave the `SUPABASE_*` variables empty; uploads then go to `public/uploads`.
