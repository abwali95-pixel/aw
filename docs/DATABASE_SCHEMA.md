# Database schema

PostgreSQL via Prisma 7 (`prisma/schema.prisma`). Bilingual fields always come in pairs, `<name>Ar` and `<name>En`. Ordered lists use `sortOrder`. Content that should keep its history is soft-deleted with `deletedAt` (assessments, hub items, blog posts).

| Model | Purpose | Edited in |
|---|---|---|
| `AdminUser` | Admin login (bcrypt hash) | Seed; Settings → Change password |
| `SiteSettings` | Singleton `id = "site"`: name, role, logo letters, photo, active CV and download count, contact email, brand colour, default theme, availability badge, GA4 ID, analytics toggle, site URL, title templates, default description and share image, Twitter handle, search-engine verification, robots.txt, AI-crawler blocking, site-wide JSON-LD | Profile, Settings, SEO → Global |
| `CopyEntry` | Overrides for UI strings in `copy-defaults.ts` | Text & labels |
| `NavItem` | Header and footer menus (`location`) | Page content → menus |
| `SocialLink` | Contact channels; flags for Contact Orbit and footer | Page content → Contact channels |
| `InquiryCategory` | Enquiry topics (orbit nodes that open the form) | Page content → Enquiry topics |
| `MediaAsset` | Uploaded files with alt text | Media library |
| `SiteMetric` | Impact figures (hero panel, About strip) | Page content → Impact metrics |
| `TimelineEntry` | Career timeline | Page content → Career timeline |
| `Credential` | Education, certifications, languages | Page content |
| `ContentBlock` | Repeatable cards by `group`: `core_services`, `method_steps`, `principles`, `diagnostics`, `markets` | Page content |
| `CaseStudy` | Featured work (home) | Page content → Featured work |
| `ServiceTier` | 4-level curriculum, `level` 0–3 maps to assessment results; JSON syllabus lists | Page content → Training levels |
| `Assessment` | Multiple independent assessments: slug, texts, `isActive`, `tierThresholds` JSON `[int, pro, exec]` | Assessments |
| `AssessmentQuestion` / `AssessmentOption` | Questions with skill `category` 0–3; options with `points` | Assessment builder |
| `AssessmentSubmission` | Candidate details, answers JSON, category scores, total/max, `assignedTier`, private `isTopPerformer` and `adminNotes` | Talent vault |
| `DataHubItem` | `FREE_TEMPLATE`, `PAID_SYSTEM`, `PAID_INTELLIGENCE`, `BOOK_RESOURCE`, `VIDEO_RESOURCE`; price, file, link, downloads | Page content → Tools hub items |
| `InvoiceRequest` | Store requests: `PENDING → INVOICED → PAID → DELIVERED` | Tools hub & invoices |
| `ContactInquiry` | Orbit and home form messages, read state | Inbox |
| `BlogPost` | Bilingual articles, cover, schedule (`published` + `publishedAt`) | Blog |
| `SeoConfig` | Per route (`routePath`) or per article (`blogPostId`): titles, descriptions, focus keywords, share image, canonical, noindex/nofollow, sitemap priority/frequency, JSON-LD | SEO center |
| `Redirect` | 301/302 redirects with hit count | SEO center → Redirects |
| `AnalyticsEvent` | First-party events (see SEO_AND_ANALYTICS.md) | Read-only |

## Indexes

Every list query has a matching index: `NavItem(location, sortOrder)`, `ContentBlock(group, sortOrder)`, `AssessmentQuestion(assessmentId, sortOrder)`, `AssessmentSubmission(assessmentId, createdAt)`, `(assignedTier)`, `(totalScore)`, `DataHubItem(type, isPublished)`, `InvoiceRequest(status, createdAt)`, `ContactInquiry(isRead, createdAt)`, `BlogPost(published, publishedAt)`, and on `AnalyticsEvent`: `(createdAt)`, `(eventType, createdAt)`, `(path, createdAt)`, `(sessionHash)`.

## Changing the schema

1. Edit `prisma/schema.prisma`.
2. `npm run db:migrate -- --name what-changed` (uses `DIRECT_URL`), then commit `prisma/migrations/`.
3. Production applies committed migrations with `npm run db:deploy` (see DEPLOYMENT.md).

## Retention

Analytics events grow fastest. For a personal site they stay small for years, but you can prune old rows with:

```sql
DELETE FROM "AnalyticsEvent" WHERE "createdAt" < now() - interval '25 months';
```
