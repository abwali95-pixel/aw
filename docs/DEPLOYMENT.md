# Deployment: Vercel + Supabase Pro

## 1. Supabase

1. Create a project on the **Pro** plan (daily backups, point-in-time recovery available, no pausing). Pick the region closest to your visitors (Frankfurt `eu-central-1` is a good middle point for the Levant and Gulf).
2. **Database → Connection string:**
   - *Transaction pooler* (port 6543) → `DATABASE_URL`, add `?pgbouncer=true`.
   - *Session pooler* or direct (port 5432) → `DIRECT_URL` (used for migrations only).
3. **Storage:** create a **public** bucket (default name `public`). Copy the project URL → `SUPABASE_URL` and the `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`. The service key stays server-side only (never in a `NEXT_PUBLIC_` variable).

## 2. Tables and starting content

For `yuvggjpwyzsoxjdanezv` this is already done: the tables were created through the Supabase connector (migration `init_schema`, Row Level Security on every table, no public policies, because the app reaches the database only from the server) and the public `public` bucket exists.

Nothing has to run from your computer:

- **Admin account:** set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) in Vercel. The first sign-in at `/admin` with exactly those details creates the admin, and only while no admin exists. Afterwards delete `ADMIN_PASSWORD` from Vercel and redeploy.
- **Starting content:** the first admin visit fills every empty table with the content from the CV, then refreshes the site. Tables that already have rows are never touched.

For a brand-new database elsewhere, run `npm run db:push` (creates the tables from `prisma/schema.prisma`) and optionally `npm run db:seed`. After a later schema change, run `npm run db:push` from your computer before deploying.

## 3. Vercel

1. Import the GitHub repository. Framework: Next.js. Build command: default (`npm run build`, which runs `prisma generate`).
2. Environment variables (Production and Preview): `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`. `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the first sign-in (delete the password afterwards). `AI_*` only where you run the AI script.
3. Deploy, then add the domain `abdulrahmanwali.com` (and `www` redirecting to it) under **Domains**, and point DNS as Vercel shows. HTTPS is automatic.

## 4. After the first deploy

- Sign in at `/admin` (this creates the admin and installs the starting content), then delete `ADMIN_PASSWORD` in Vercel and redeploy.
- Upload the photo and CV.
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
