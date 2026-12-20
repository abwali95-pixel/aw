/**
 * Seeds the database with the admin user and the starting content from the CV.
 * Safe to re-run: singletons are upserted, and list tables are only filled when empty,
 * so edits made in the dashboard are never overwritten.
 *
 *   npx prisma db seed
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import * as seed from "../src/lib/content/seed-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "" }) });

async function fillIfEmpty(name: string, count: () => Promise<number>, create: () => Promise<unknown>) {
  if ((await count()) > 0) return console.log(`• ${name}: already has data, skipped`);
  await create();
  console.log(`✓ ${name}`);
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in .env before seeding.");
  }
  const existing = await db.adminUser.findUnique({ where: { email } });
  if (!existing) {
    await db.adminUser.create({ data: { email, passwordHash: await bcrypt.hash(password, 12) } });
    console.log(`✓ admin user ${email}`);
  } else console.log(`• admin user ${email} exists, password unchanged`);

  await db.siteSettings.upsert({ where: { id: "site" }, update: {}, create: seed.SETTINGS });
  console.log("✓ site settings");

  await fillIfEmpty("navigation", () => db.navItem.count(), () => db.navItem.createMany({ data: seed.NAV }));
  await fillIfEmpty("social links", () => db.socialLink.count(), () => db.socialLink.createMany({ data: seed.SOCIALS }));
  await fillIfEmpty("inquiry categories", () => db.inquiryCategory.count(), () => db.inquiryCategory.createMany({ data: seed.INQUIRY_CATEGORIES }));
  await fillIfEmpty("metrics", () => db.siteMetric.count(), () => db.siteMetric.createMany({ data: seed.METRICS }));
  await fillIfEmpty("career timeline", () => db.timelineEntry.count(), () => db.timelineEntry.createMany({ data: seed.TIMELINE }));
  await fillIfEmpty("credentials", () => db.credential.count(), () => db.credential.createMany({ data: seed.CREDENTIALS }));
  await fillIfEmpty("content blocks", () => db.contentBlock.count(), () => db.contentBlock.createMany({ data: seed.CONTENT_BLOCKS }));
  await fillIfEmpty("case studies", () => db.caseStudy.count(), () => db.caseStudy.createMany({ data: seed.CASE_STUDIES }));
  await fillIfEmpty("service tiers", () => db.serviceTier.count(), () => db.serviceTier.createMany({ data: seed.TIERS }));
  await fillIfEmpty("data hub items", () => db.dataHubItem.count(), () => db.dataHubItem.createMany({ data: seed.HUB_ITEMS }));
  await fillIfEmpty("placement assessment", () => db.assessment.count(), () => db.assessment.create({ data: seed.ASSESSMENT }));
  await fillIfEmpty("blog posts", () => db.blogPost.count(), async () => { for (const post of seed.POSTS) await db.blogPost.create({ data: post }); });
  await fillIfEmpty("route SEO", () => db.seoConfig.count({ where: { routePath: { not: null } } }), () => db.seoConfig.createMany({ data: seed.ROUTE_SEO }));
}

main()
  .then(() => db.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });
