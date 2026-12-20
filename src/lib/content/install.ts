/**
 * Installs the starting content (from the CV) into an empty database.
 * Used by `prisma/seed.ts` and automatically on the first admin visit, so a fresh deploy needs no local steps.
 * Idempotent: each table is only filled when it is empty, so dashboard edits are never overwritten.
 * No "server-only" import: the seed script runs this outside Next.js.
 */
import type { PrismaClient } from "@/generated/prisma/client";
import * as seed from "./seed-data";

export async function installStartingContent(db: PrismaClient, log: (line: string) => void = () => {}): Promise<void> {
  const fill = async (name: string, count: () => Promise<number>, create: () => Promise<unknown>) => {
    if ((await count()) > 0) return log(`• ${name}: already has data, skipped`);
    await create();
    log(`✓ ${name}`);
  };
  await db.siteSettings.upsert({ where: { id: "site" }, update: {}, create: seed.SETTINGS });
  log("✓ site settings");
  await fill("navigation", () => db.navItem.count(), () => db.navItem.createMany({ data: seed.NAV }));
  await fill("social links", () => db.socialLink.count(), () => db.socialLink.createMany({ data: seed.SOCIALS }));
  await fill("inquiry categories", () => db.inquiryCategory.count(), () => db.inquiryCategory.createMany({ data: seed.INQUIRY_CATEGORIES }));
  await fill("metrics", () => db.siteMetric.count(), () => db.siteMetric.createMany({ data: seed.METRICS }));
  await fill("career timeline", () => db.timelineEntry.count(), () => db.timelineEntry.createMany({ data: seed.TIMELINE }));
  await fill("credentials", () => db.credential.count(), () => db.credential.createMany({ data: seed.CREDENTIALS }));
  await fill("content blocks", () => db.contentBlock.count(), () => db.contentBlock.createMany({ data: seed.CONTENT_BLOCKS }));
  await fill("case studies", () => db.caseStudy.count(), () => db.caseStudy.createMany({ data: seed.CASE_STUDIES }));
  await fill("service tiers", () => db.serviceTier.count(), () => db.serviceTier.createMany({ data: seed.TIERS }));
  await fill("data hub items", () => db.dataHubItem.count(), () => db.dataHubItem.createMany({ data: seed.HUB_ITEMS }));
  await fill("placement assessment", () => db.assessment.count(), () => db.assessment.create({ data: seed.ASSESSMENT }));
  await fill("blog posts", () => db.blogPost.count(), async () => { for (const post of seed.POSTS) await db.blogPost.create({ data: post }); });
  await fill("route SEO", () => db.seoConfig.count({ where: { routePath: { not: null } } }), () => db.seoConfig.createMany({ data: seed.ROUTE_SEO }));
}
