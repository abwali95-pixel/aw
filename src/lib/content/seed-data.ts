/**
 * Starting content, taken from Abdulrahman Wali's CV (Dec 2026).
 * Used by `prisma/seed.ts` and as the fallback when the site runs without a database.
 * Deliberately excludes raw client, partner and deal counts.
 */
import type { Prisma } from "@/generated/prisma/client";

export const GLOBAL_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Abdulrahman Wali",
  jobTitle: "B2B Sales Architect & Commercial Educator",
  url: "https://abdulrahmanwali.com",
  sameAs: ["https://www.linkedin.com/in/abdulrahman-wali/"],
  address: { "@type": "PostalAddress", addressLocality: "Damascus", addressCountry: "SY" },
};

export const PLACEMENT_THRESHOLDS = [12, 21, 30];

export const SETTINGS: Prisma.SiteSettingsCreateInput = {
  id: "site",
  brandNameAr: "عبدالرحمن ولي",
  brandNameEn: "Abdulrahman Wali",
  roleAr: "مهندس مبيعات B2B ومُدرّب تطوير تجاري",
  roleEn: "B2B Sales Architect & Commercial Educator",
  logoText: "AW",
  contactEmail: "impact@abdulrahmanwali.com",
  availabilityAr: "متاح لمشاريع جديدة",
  availabilityEn: "Open to new projects",
  defaultDescAr: "تصميم أنظمة الإيرادات وتدريب فرق مبيعات الشركات على أربعة مستويات في الشرق الأوسط والخليج.",
  defaultDescEn: "Revenue system design and B2B sales training across four levels, for companies in MENA and the GCC.",
  robotsTxt: "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api",
  globalJsonLd: GLOBAL_JSON_LD,
};

export const NAV: Prisma.NavItemCreateInput[] = [
  ["header", "نبذة", "About", "/about"],
  ["header", "الخدمات", "Services", "/services"],
  ["header", "التقييم", "Assessment", "/assessment"],
  ["header", "الأدوات", "Tools", "/hub"],
  ["header", "المدونة", "Blog", "/blog"],
  ["header", "تواصل", "Contact", "/contact"],
  ["footer", "نبذة", "About", "/about"],
  ["footer", "الخدمات", "Services", "/services"],
  ["footer", "التقييم", "Assessment", "/assessment"],
  ["footer", "الأدوات", "Tools", "/hub"],
  ["footer", "المدونة", "Blog", "/blog"],
  ["footer", "تواصل", "Contact", "/contact"],
].map(([location, labelAr, labelEn, href], i) => ({ location, labelAr, labelEn, href, sortOrder: i }));

export const SOCIALS: Prisma.SocialLinkCreateInput[] = [
  ["linkedin", "LinkedIn", "LinkedIn", "https://www.linkedin.com/in/abdulrahman-wali/"],
  ["whatsapp", "WhatsApp", "WhatsApp", "https://wa.me/963941975404"],
  ["email", "البريد الإلكتروني", "Email", "mailto:impact@abdulrahmanwali.com"],
  ["youtube", "YouTube", "YouTube", "https://www.youtube.com/@Abdulrahmanwali.business"],
  ["instagram", "Instagram", "Instagram", "https://www.instagram.com/awali.tech"],
  ["whatsapp", "WhatsApp 2", "WhatsApp 2", "https://wa.me/963999799154"],
  ["facebook", "Facebook", "Facebook", "https://www.facebook.com/abdulrahmanwali.2"],
].map(([platform, labelAr, labelEn, url], i) => ({ platform, labelAr, labelEn, url, sortOrder: i }));

export const INQUIRY_CATEGORIES: Prisma.InquiryCategoryCreateInput[] = [
  { code: "INSTITUTIONAL_TRAINING", icon: "building", labelAr: "تدريب المؤسسات", labelEn: "Institutional training", promptAr: "كم عدد المتدربين، وما الذي تريد أن يتغير؟", promptEn: "How many people, and what should change?", sortOrder: 0 },
  { code: "MENTORSHIP", icon: "user", labelAr: "إرشاد فردي", labelEn: "1-on-1 mentorship", promptAr: "ما دورك الحالي، وأين تتوقف صفقاتك؟", promptEn: "What is your role now, and where do your deals stall?", sortOrder: 1 },
  { code: "COMMERCIAL_DIAGNOSTICS", icon: "scope", labelAr: "تشخيص تجاري", labelEn: "Commercial diagnostics", promptAr: "كم حجم الفريق، وما الرقم الذي يقلقك؟", promptEn: "How big is the team, and which number worries you?", sortOrder: 2 },
  { code: "GENERAL", icon: "message", labelAr: "استفسار عام", labelEn: "General enquiry", promptAr: "كيف أستطيع المساعدة؟", promptEn: "How can I help?", showInOrbit: false, sortOrder: 3 },
];

export const METRICS: Prisma.SiteMetricCreateInput[] = [
  { value: "$850K+", icon: "coin", labelAr: "قيمة أعمال تم تحقيقها", labelEn: "Business value delivered", detailAr: "لشركات في سوريا والعراق والإمارات", detailEn: "for companies in Syria, Iraq and the UAE" },
  { value: "$500K+", icon: "chart", labelAr: "إيرادات سنوية متكررة", labelEn: "ARR closed and scaled", detailAr: "في مبيعات SaaS وERP للشركات", detailEn: "in enterprise SaaS and ERP" },
  { value: "$200K+", icon: "scope", labelAr: "صفقات استشارية", labelEn: "Advisory deals", detailAr: "تم توليدها وإدارتها باستقلالية", detailEn: "originated and run independently" },
  { value: "10+", icon: "clock", labelAr: "سنوات في المبيعات", labelEn: "Years in sales", detailAr: "في الخطوط الأمامية لمبيعات B2B", detailEn: "on the B2B sales front line" },
].map((m, i) => ({ ...m, sortOrder: i }));

export const TIMELINE: Prisma.TimelineEntryCreateInput[] = [
  { periodAr: "2018 إلى اليوم", periodEn: "2018 to now", company: "abdulrahmanwali.com", placeAr: "الشرق الأوسط والمشرق، عن بُعد", placeEn: "MENA and Levant, remote", titleAr: "مهندس تجاري رئيسي ومستشار حلول تقنية", titleEn: "Principal Commercial Architect and Technical Solutions Advisor", bodyAr: "تشخيص المبيعات والتسعير والتدريب لشركات B2B. قاد تحولاً تجارياً لشركة مطبخ سحابي في أربيل رفع الإيرادات 300% خلال 40 يوماً.", bodyEn: "Sales, pricing and funnel diagnostics plus coaching for B2B companies. Led a turnaround for an Erbil cloud kitchen that grew revenue 300% in 40 days." },
  { periodAr: "آب 2026 إلى اليوم", periodEn: "Aug 2026 to now", company: "XPER ERP", placeAr: "سوريا والمشرق، دوام جزئي", placeEn: "Syria and Levant, part-time", titleAr: "مدير تطوير الأعمال وقائد البنية التجارية", titleEn: "Business Development Manager and Commercial Architecture Lead", bodyAr: "بناء الإدارة التجارية من الصفر: العميل المثالي، ومسار التأهيل، وشرائح التسعير، ودليل البيع.", bodyEn: "Built the commercial department from zero: ideal customer, qualification funnel, pricing tiers and a sales playbook." },
  { periodAr: "تشرين الأول 2025 إلى شباط 2026", periodEn: "Oct 2025 to Feb 2026", company: "Cloud Softway", placeAr: "دبي، الإمارات", placeEn: "Dubai, UAE", titleAr: "مدير حسابات، إيرادات الشركات", titleEn: "Account Executive, Enterprise ARR", bodyAr: "أغلق أكثر من 400 ألف دولار من الإيرادات السنوية المتكررة خلال 5 أشهر، وكتب تدقيقاً تنفيذياً لعمليات الإدارة.", bodyEn: "Closed $400K+ in annual recurring revenue within 5 months, and wrote an executive audit of the department’s operations." },
  { periodAr: "أيار 2024 إلى آذار 2025", periodEn: "May 2024 to Mar 2025", company: "IXCoders", placeAr: "دمشق، سوريا", placeEn: "Damascus, Syria", titleAr: "قائد المبيعات", titleEn: "Sales Lead", bodyAr: "استبدل البيع العشوائي بمحرك مبيعات منظم، وأغلق صفقات ERP مخصصة بأكثر من 40 ألف دولار.", bodyEn: "Replaced ad-hoc selling with a structured sales engine and closed $40K+ in custom ERP deals." },
  { periodAr: "تموز 2022 إلى أيلول 2023", periodEn: "Jul 2022 to Sep 2023", company: "MaliaTec", placeAr: "أربيل، العراق", placeEn: "Erbil, Iraq", titleAr: "مدير حسابات وقائد وحدة أربيل", titleEn: "Account Executive and Erbil BU Lead", bodyAr: "أعاد إحياء فرص متوقفة وأغلق أكثر من 85 ألف دولار، ووفّق حلولاً تقنية عبر 12 قطاعاً.", bodyEn: "Revived stalled opportunities, closed $85K+ and matched technology solutions across 12 verticals." },
  { periodAr: "2019 إلى 2022", periodEn: "2019 to 2022", company: "Lezzoo, Invest 4 All, QTEC", placeAr: "أربيل ودمشق", placeEn: "Erbil and Damascus", titleAr: "مبيعات تقنية، وما قبل البيع، والعمليات التجارية", titleEn: "Technical sales, presales and commercial operations", bodyAr: "اختبار منتج SaaS في السوق، ونمو 15% في الإيرادات، وصفقة جديدة بأكثر من 25 ألف دولار فتحت خط إيرادات.", bodyEn: "SaaS pilot validation, 15% revenue growth, and a $25K+ net-new deal that opened a revenue line." },
].map((t, i) => ({ ...t, sortOrder: i }));

export const CREDENTIALS: Prisma.CredentialCreateInput[] = [
  { kind: "education", textAr: "دبلوم هندسة البرمجيات، جامعة IUKL، ماليزيا (2018)", textEn: "Diploma in Software Engineering, IUKL, Malaysia (2018)" },
  { kind: "certification", textAr: "اعتماد AWS Partner في المبيعات (2025)", textEn: "AWS Partner: Sales Accreditation (2025)" },
  { kind: "certification", textAr: "تقسيم العملاء وبناء الفرص، جامعة Northwestern (2021)", textEn: "Customer Segmentation and Prospecting, Northwestern University (2021)" },
  { kind: "language", textAr: "العربية (لغة أم)، الإنجليزية (مهنية)، الكردية السورانية (أساسية)", textEn: "Arabic (native), English (professional), Sorani Kurdish (basic)" },
].map((c, i) => ({ ...c, sortOrder: i }));

type Block = Omit<Prisma.ContentBlockCreateInput, "group" | "sortOrder">;
const blocks = (group: string, items: Block[]): Prisma.ContentBlockCreateInput[] =>
  items.map((b, i) => ({ ...b, group, sortOrder: i }));

export const CONTENT_BLOCKS: Prisma.ContentBlockCreateInput[] = [
  ...blocks("core_services", [
    { icon: "grad", href: "/services", titleAr: "أكاديمية المبيعات والإرشاد", titleEn: "Sales academy and mentorship", bodyAr: "أربعة مستويات للأفراد والفرق، من أول مكالمة حتى قيادة الإدارة.", bodyEn: "Four levels for people and teams, from the first call to leading the department." },
    { icon: "scope", href: "/services", titleAr: "التشخيص التجاري", titleEn: "Commercial diagnostics", bodyAr: "مراجعة التسعير والمسار والأدوار والأرقام، وقائمة مشكلات مرتبة حسب كلفتها.", bodyEn: "A review of pricing, funnel, roles and numbers, with problems ranked by cost." },
    { icon: "chart", href: "/services", titleAr: "خط المبيعات والعميل المثالي", titleEn: "Pipeline and ICP design", bodyAr: "مراحل بشروط خروج واضحة، ونموذج توقعات، واستراتيجية دخول السوق.", bodyEn: "Stages with clear exit rules, a forecast model and a go-to-market plan." },
    { icon: "box", href: "/hub", titleAr: "مركز البيانات والأدوات", titleEn: "Data and tools hub", bodyAr: "قوالب مجانية، وحاسبة لخط المبيعات، وأنظمة CRM جاهزة.", bodyEn: "Free templates, a pipeline calculator and ready CRM setups." },
  ]),
  ...blocks("method_steps", [
    { titleAr: "أشخّص", titleEn: "Diagnose", bodyAr: "أراجع الصفقات الرابحة والخاسرة، والتسعير، والمسار، وأحضر اجتماعات الفريق.", bodyEn: "I review won and lost deals, pricing and the funnel, and sit in on team meetings." },
    { titleAr: "أصمّم", titleEn: "Design", bodyAr: "العميل المثالي، ومراحل بشروط خروج واضحة، وشرائح تسعير، ودليل بيع.", bodyEn: "Ideal customer, stages with clear exit rules, pricing tiers and a sales playbook." },
    { titleAr: "أدرّب", titleEn: "Train", bodyAr: "كل شخص في المستوى الذي يناسبه، بأمثلة من صفقاتكم الفعلية.", bodyEn: "Each person at the level that fits them, with examples from your real deals." },
    { titleAr: "أسلّم", titleEn: "Hand over", bodyAr: "مراجعة أسبوعية يديرها مديركم بنفسه، وأرقام يمكن الاعتماد عليها.", bodyEn: "A weekly review your manager runs alone, and numbers you can trust." },
  ]),
  ...blocks("principles", [
    { icon: "user", titleAr: "من يشتري، ولماذا الآن؟", titleEn: "Who buys, and why now?", bodyAr: "نحدد العميل المثالي من صفقاتك الرابحة والخاسرة.", bodyEn: "We define the ideal customer from the deals you won and lost." },
    { icon: "message", titleAr: "كيف يقرر؟", titleEn: "How do they decide?", bodyAr: "نرسم مراحل البيع حول خطوات المشتري. كل مرحلة لها دليل.", bodyEn: "We draw the stages around the buyer’s steps. Every stage needs proof." },
    { icon: "scope", titleAr: "أين تتوقف الصفقات؟", titleEn: "Where do deals stop?", bodyAr: "نقيس التحويل بين المراحل ونبدأ بأضعف نقطة.", bodyEn: "We measure conversion between stages and start at the weakest point." },
    { icon: "building", titleAr: "من يحافظ على النظام؟", titleEn: "Who keeps it running?", bodyAr: "ندرّب المدير على مراجعة أسبوعية يديرها وحده.", bodyEn: "We train the manager on a weekly review they run alone." },
  ]),
  ...blocks("diagnostics", [
    { icon: "scope", titleAr: "تدقيق إدارة المبيعات", titleEn: "Sales department audit", bodyAr: "نراجع الصفقات والأدوار والأرقام ونحضر اجتماعات الفريق. تستلم قائمة مشكلات مرتبة حسب كلفتها.", bodyEn: "We review deals, roles and numbers and sit in on team meetings. You get a list of problems ranked by cost." },
    { icon: "chart", titleAr: "إعادة هيكلة خط المبيعات", titleEn: "Pipeline restructuring", bodyAr: "مراحل جديدة بشروط خروج واضحة، وتنظيف للفرص القديمة، ونموذج توقعات.", bodyEn: "New stages with clear exit rules, a clean-out of old deals and a forecast model." },
    { icon: "user", titleAr: "العميل المثالي ودخول السوق", titleEn: "ICP and go-to-market design", bodyAr: "من نستهدف، وبأي رسالة، وعبر أي قناة، وبأي ترتيب.", bodyEn: "Who to target, with what message, on which channel and in what order." },
  ]),
  ...blocks("markets", [
    { titleAr: "سوريا", titleEn: "Syria" }, { titleAr: "العراق", titleEn: "Iraq" }, { titleAr: "الإمارات", titleEn: "UAE" },
    { titleAr: "ERP", titleEn: "ERP" }, { titleAr: "SaaS", titleEn: "SaaS" }, { titleAr: "Cloud", titleEn: "Cloud" },
    { titleAr: "AI", titleEn: "AI" }, { titleAr: "الأمن السيبراني", titleEn: "Cybersecurity" },
    { titleAr: "التجزئة والتصنيع", titleEn: "Retail and manufacturing" },
  ]),
];

export const CASE_STUDIES: Prisma.CaseStudyCreateInput[] = [
  {
    titleAr: "مطبخ سحابي ناشئ في أربيل",
    titleEn: "A cloud kitchen startup in Erbil",
    subtitleAr: "تحول تجاري وتشغيلي، 4 أشهر",
    subtitleEn: "Commercial and operational turnaround, 4 months",
    bodyAr: "أعدنا صياغة العروض، وقسّمنا العملاء، وأصلحنا مسار التوصيل. نمت الإيرادات 300% خلال 40 يوماً وانخفضت كلفة جذب العملاء والاحتفاظ بهم.",
    bodyEn: "We reworked the offers, segmented customers and fixed dispatch. Revenue grew 300% in 40 days while the cost of winning and keeping customers fell.",
    headline: "+300%",
    headlineLabelAr: "نمو الإيرادات خلال 40 يوماً",
    headlineLabelEn: "revenue growth in 40 days",
    tagsAr: ["إعادة صياغة العروض", "تقسيم العملاء", "مسار التوصيل"],
    tagsEn: ["Offer repositioning", "Segmentation", "Dispatch workflow"],
  },
];

export const TIERS: Prisma.ServiceTierCreateInput[] = [
  { level: 0, nameAr: "الأساسيات", nameEn: "Foundations", audienceAr: "لمن يبدأ في المبيعات أو ينتقل إليها", audienceEn: "For people new to sales", syllabusAr: ["كيف تشتري الشركات ومن يقرر", "أول مكالمة وأول رسالة", "الأسئلة الأساسية في الاجتماع", "تسجيل الفرص بانضباط"], syllabusEn: ["How companies buy and who decides", "Your first call and first message", "The basic meeting questions", "Keeping a clean deal record"] },
  { level: 1, nameAr: "المتوسط", nameEn: "Intermediate", audienceAr: "لبائع لديه عملاء ويريد نتائج ثابتة", audienceEn: "For reps with customers who want steady results", syllabusAr: ["تعريف العميل المثالي", "اكتشاف المشكلة وكلفتها", "التعامل مع الاعتراضات", "خطة متابعة لكل فرصة"], syllabusEn: ["Defining the ideal customer", "Finding the problem and its cost", "Handling objections", "A follow-up plan per deal"] },
  { level: 2, nameAr: "المحترف", nameEn: "Pro", audienceAr: "لكبار البائعين ومديري الحسابات", audienceEn: "For senior reps and account managers", syllabusAr: ["صفقات بعدة أصحاب قرار", "التفاوض مع المشتريات", "خطط الحسابات الكبرى", "توقعات يمكن الدفاع عنها"], syllabusEn: ["Deals with several decision makers", "Negotiating with procurement", "Key account plans", "Forecasts you can defend"] },
  { level: 3, nameAr: "التنفيذي", nameEn: "Executive", audienceAr: "لمديري المبيعات وأصحاب الشركات", audienceEn: "For sales leaders and owners", syllabusAr: ["تصميم الفريق والأدوار", "الأهداف والعمولات", "مراجعة الفرص أسبوعياً", "استراتيجية دخول السوق", "مؤشرات مجلس الإدارة"], syllabusEn: ["Team and role design", "Targets and commissions", "Weekly deal reviews", "Go-to-market strategy", "Numbers for the board"] },
].map((t, i) => ({ ...t, track: "A", formatAr: "ورشة مؤسسات، مجموعة عبر الإنترنت، أو إرشاد فردي", formatEn: "Company workshop, online group or 1-on-1 mentorship", sortOrder: i }));

type Q = [category: number, ar: string, en: string, options: [string, string, number][]];
const QUESTIONS: Q[] = [
  [0, "لديك 200 شركة في قائمتك وأسبوع واحد للتواصل. بماذا تبدأ؟", "You have 200 companies on your list and one week for outreach. Where do you start?", [["أرسل الرسالة نفسها إلى الجميع", "Send the same message to all 200", 0], ["أختار 30 شركة تشبه أفضل عملائنا وأبحث في كل واحدة", "Pick the 30 that look like our best customers and research each one", 3], ["أبدأ بالشركات الأكبر حجماً", "Start with the biggest companies", 1]]],
  [0, "ما أقوى سبب للتواصل مع عميل محتمل الآن؟", "What is the best reason to contact a prospect today?", [["حدث تغيير لديهم، مثل فرع جديد أو مدير جديد", "Something changed for them, like a new branch or a new director", 3], ["مرّ شهر على آخر تواصل", "A month has passed since the last contact", 1], ["لدينا عرض ينتهي هذا الأسبوع", "We have an offer ending this week", 0]]],
  [0, "لم يردّ العميل على رسالتك الأولى. ماذا تفعل؟", "The prospect did not reply to your first message. What now?", [["أنتقل إلى الشركة التالية", "Move on to the next company", 0], ["أرسل: هل اطلعت على رسالتي؟", "Send “did you see my message?”", 1], ["أتابع عبر قناة أخرى بمعلومة جديدة تفيده", "Follow up on another channel with something new and useful", 3]]],
  [1, "قال العميل في أول اجتماع: أرسل لي عرض سعر. ما ردّك؟", "In the first meeting the buyer says “just send me a quote.” You say:", [["بالتأكيد، يصلك اليوم", "Of course, you’ll have it today", 0], ["بكل سرور. ما الذي يجب أن يحلّه العرض حتى توافقوا عليه؟", "Happy to. What would it need to solve for you to approve it?", 3], ["أرسل العرض مع دعوة إلى اجتماع ثانٍ", "I’ll send it with an invite to a second meeting", 1]]],
  [1, "أي سؤال يكشف حجم المشكلة فعلاً؟", "Which question shows how big the problem really is?", [["ما ميزانيتكم؟", "What is your budget?", 1], ["هل أنتم راضون عن المورد الحالي؟", "Are you happy with your current supplier?", 0], ["كم يكلّفكم بقاء الوضع كما هو ستة أشهر أخرى؟", "What does another six months of this cost you?", 3]]],
  [1, "متى تُخرج الفرصة من خط المبيعات؟", "When do you take a deal out of the pipeline?", [["عندما لا توجد خطوة تالية متفق عليها مع المشتري", "When there is no next step agreed with the buyer", 3], ["عندما يرفض العميل صراحة", "When the buyer clearly says no", 1], ["لا أُخرجها، قد تعود يوماً ما", "Never, it might come back", 0]]],
  [2, "يطلب مدير المشتريات خصم 15% قبل التوقيع مباشرة.", "Procurement asks for 15% off right before signing.", [["أوافق حتى لا أخسر الصفقة", "Agree so I don’t lose the deal", 0], ["أعرض 7% كحل وسط", "Offer 7% and meet in the middle", 1], ["أسأل ما الذي تغيّر، وأربط أي تنازل بمقابل مثل عقد أطول", "Ask what changed, and tie any discount to something like a longer contract", 3]]],
  [2, "قال العميل: السعر مرتفع. ما خطوتك الأولى؟", "The buyer says “it’s expensive.” Your first move?", [["أشرح مزايا المنتج مرة أخرى", "Explain the product benefits again", 0], ["أسأل: مرتفع مقارنة بماذا؟", "Ask: expensive compared to what?", 3], ["أعرض باقة أصغر", "Offer a smaller package", 1]]],
  [2, "من يجب أن تكون قد قابلته قبل إرسال العقد؟", "Who must you have met before the contract goes out?", [["من يوقّع، ومن يستطيع إيقاف القرار", "The person who signs, and anyone who can block it", 3], ["الشخص الذي تواصل معنا أولاً", "The person who first contacted us", 0], ["مدير القسم الذي سيستخدم الحل", "The head of the department that will use it", 1]]],
  [3, "كيف تقدّر إيرادات الربع القادم؟", "How do you forecast next quarter?", [["آخذ تقدير كل بائع وأجمعه", "Add up what each rep thinks will close", 1], ["أزيد 20% على الربع الماضي", "Take last quarter and add 20%", 0], ["أطبّق معدلات التحويل الفعلية لكل مرحلة على الفرص المؤهلة", "Apply real conversion rates per stage to qualified deals", 3]]],
  [3, "انخفضت المبيعات شهرين متتاليين. أين تنظر أولاً؟", "Sales dropped two months in a row. Where do you look first?", [["إلى المرحلة التي تغيّر فيها معدل التحويل", "At the stage where the conversion rate moved", 3], ["إلى عدد مكالمات كل بائع", "At each rep’s call count", 1], ["إلى ميزانية التسويق", "At the marketing budget", 0]]],
  [3, "بائعك الأفضل يحقق نصف الإيرادات. ماذا تفعل؟", "Your best rep brings in half the revenue. What do you do?", [["أرفع عمولته حتى يبقى", "Raise the commission so they stay", 1], ["أوثّق طريقته وأدرّب الفريق عليها وأوزّع الحسابات الكبرى", "Document how they sell, train the team on it and spread the key accounts", 3], ["أتركه يعمل، النتائج جيدة", "Leave it alone, the numbers are good", 0]]],
];

export const ASSESSMENT: Prisma.AssessmentCreateInput = {
  slug: "sales-placement",
  titleAr: "تقييم تحديد المستوى في المبيعات",
  titleEn: "Sales placement assessment",
  descriptionAr: "12 موقفاً من مبيعات الشركات. تحصل في النهاية على مستواك وأين تركّز.",
  descriptionEn: "12 situations from B2B sales. At the end you get your level and what to work on.",
  isActive: true,
  tierThresholds: PLACEMENT_THRESHOLDS,
  questions: {
    create: QUESTIONS.map(([category, textAr, textEn, options], i) => ({
      category,
      textAr,
      textEn,
      sortOrder: i,
      options: { create: options.map(([oAr, oEn, points], j) => ({ textAr: oAr, textEn: oEn, points, sortOrder: j })) },
    })),
  },
};

const HUB: Omit<Prisma.DataHubItemCreateInput, "sortOrder">[] = [
  { type: "FREE_TEMPLATE", tierLevel: 0, titleAr: "قالب متابعة الفرص", titleEn: "Deal tracker template", descriptionAr: "مراحل واضحة، وخطوة تالية، وتاريخ لكل فرصة.", descriptionEn: "Clear stages, a next step and a date for every deal." },
  { type: "FREE_TEMPLATE", tierLevel: 1, titleAr: "ورقة تعريف العميل المثالي", titleEn: "Ideal customer worksheet", descriptionAr: "صفحة واحدة تحدد من تبيع له ومن ترفضه.", descriptionEn: "One page that decides who you sell to and who you turn down." },
  { type: "FREE_TEMPLATE", tierLevel: 1, titleAr: "دليل أسئلة الاجتماع الأول", titleEn: "First meeting question guide", descriptionAr: "أسئلة مرتبة حسب المشكلة والكلفة والقرار.", descriptionEn: "Questions sorted by problem, cost and decision." },
  { type: "PAID_SYSTEM", tierLevel: 2, price: 490, titleAr: "نظام CRM لفريق مبيعات صغير", titleEn: "CRM setup for a small sales team", descriptionAr: "المراحل والحقول والتقارير وقواعد التأهيل، جاهزة للتركيب.", descriptionEn: "Stages, fields, reports and qualification rules, ready to install." },
  { type: "PAID_SYSTEM", tierLevel: 3, price: 290, titleAr: "حزمة إدارة خط المبيعات", titleEn: "Pipeline management pack", descriptionAr: "نموذج توقعات، ومراجعة أسبوعية، ولوحة أرقام للمدير.", descriptionEn: "A forecast model, a weekly review format and a manager’s number sheet." },
  { type: "PAID_INTELLIGENCE", tierLevel: 3, titleAr: "ملف ذكاء سوقي لقطاع واحد", titleEn: "Market intelligence file, one sector", descriptionAr: "خريطة الشركات وأصحاب القرار ومحفزات الشراء في قطاع تختاره.", descriptionEn: "A map of companies, decision makers and buying triggers in a sector you choose." },
  { type: "BOOK_RESOURCE", tierLevel: 0, titleAr: "Fanatical Prospecting", titleEn: "Fanatical Prospecting", descriptionAr: "جيب بلونت. عن الانضباط اليومي في التواصل.", descriptionEn: "Jeb Blount. On daily outreach discipline." },
  { type: "BOOK_RESOURCE", tierLevel: 1, titleAr: "SPIN Selling", titleEn: "SPIN Selling", descriptionAr: "نيل راكهام. المرجع في أسئلة الاكتشاف.", descriptionEn: "Neil Rackham. The reference on discovery questions." },
  { type: "BOOK_RESOURCE", tierLevel: 2, titleAr: "Never Split the Difference", titleEn: "Never Split the Difference", descriptionAr: "كريس فوس. التفاوض تحت الضغط.", descriptionEn: "Chris Voss. Negotiating under pressure." },
  { type: "BOOK_RESOURCE", tierLevel: 3, titleAr: "The Qualified Sales Leader", titleEn: "The Qualified Sales Leader", descriptionAr: "جون ماكمان. مراجعة الصفقات وقيادة الفريق.", descriptionEn: "John McMahon. Deal reviews and leading a team." },
];
export const HUB_ITEMS: Prisma.DataHubItemCreateInput[] = HUB.map((h, i) => ({ ...h, sortOrder: i }));

export const POSTS: Prisma.BlogPostCreateInput[] = [
  {
    slug: "full-pipeline",
    categoryAr: "إدارة الإيرادات",
    categoryEn: "Revenue management",
    titleAr: "خط المبيعات الممتلئ يخدعك",
    titleEn: "Your full pipeline is lying to you",
    excerptAr: "افتح أقدم عشر فرص لديك واسأل سؤالاً واحداً عن كل منها.",
    excerptEn: "Open your ten oldest deals and ask one question about each.",
    contentAr: "افتح الآن أقدم عشر فرص في نظامك. اسأل عن كل واحدة: ما الخطوة التالية، ومتى، ومن وافق عليها من جهة المشتري؟\n\nإذا لم تجد جواباً فهذه ليست فرصة. هذا اسم في قائمة.\n\n## لماذا نحتفظ بها\n\nلأن حذفها مؤلم. القائمة الطويلة تُشعر الفريق بالأمان، وتجعل الاجتماع الأسبوعي أسهل. ثم يأتي آخر الربع ولا يغلق منها شيء.\n\n## قاعدة واحدة تكفي\n\nكل فرصة بلا خطوة تالية متفق عليها مع المشتري تخرج من خط المبيعات. تنتقل إلى قائمة متابعة، ويمكن أن تعود عندما يتحرك المشتري.\n\nسيصغر الرقم في أول أسبوع. ربما كثيراً. لكنه سيصبح رقماً يمكنك أن تبني عليه قرار توظيف أو ميزانية.\n\n## جرّبها يوم الأحد\n\nخصص 30 دقيقة مع الفريق. عشر فرص، سؤال واحد، وقرار فوري: تبقى أو تخرج.",
    contentEn: "Open the ten oldest deals in your system right now. Ask about each one: what is the next step, when is it, and who on the buyer’s side agreed to it?\n\nNo answer? Then you have a name on a list. You don’t have a deal.\n\n## Why we keep them\n\nBecause deleting them hurts. A long list makes the team feel safe and the weekly meeting easier. Then the quarter ends and none of it closes.\n\n## One rule is enough\n\nAny deal without a next step agreed with the buyer leaves the pipeline. It moves to a follow-up list, and it can come back when the buyer moves.\n\nThe number will shrink in the first week. Maybe a lot. But now it’s a number you can hire or budget on.\n\n## Try it on Sunday\n\nTake 30 minutes with the team. Ten deals, one question, and a decision on the spot: stay or go.",
    readingTimeMin: 2,
    published: true,
    publishedAt: new Date("2026-12-01T09:00:00Z"),
  },
  {
    slug: "before-the-quote",
    categoryAr: "الاكتشاف",
    categoryEn: "Discovery",
    titleAr: "خمسة أسئلة قبل أن ترسل عرض السعر",
    titleEn: "Five questions before you send the quote",
    excerptAr: "\"أرسل لي عرض سعر\" جملة تُنهي المحادثة. إلا إذا سألت أولاً.",
    excerptEn: "“Just send me a quote” ends the conversation. Unless you ask first.",
    contentAr: "\"أرسل لي عرض سعر.\"\n\nيسمعها البائع فيفرح، ويقضي ثلاث ساعات في إعداد الملف. ثم صمت.\n\nالعرض المبكر يحوّلك إلى رقم في جدول مقارنة. اسأل هذه الأسئلة قبله.\n\n## الأسئلة\n\n- ما الذي سيتغير لديكم إذا حُلّت هذه المشكلة؟\n- كم تكلّفكم اليوم؟\n- من سيقرأ العرض غيرك، ومن سيوقّع؟\n- ما الذي قد يوقف القرار؟\n- متى تحتاجون إلى أن يعمل الحل، ولماذا هذا التاريخ؟\n\n## وإذا رفض الإجابة\n\nهذا جواب أيضاً. مشترٍ لا يعطيك خمس دقائق قبل العرض لن يعطيك توقيعاً بعده. أرسل نطاق سعر في سطر واحد، واحتفظ بساعاتك الثلاث لمن أجاب.",
    contentEn: "“Just send me a quote.”\n\nThe rep hears it, gets excited and spends three hours on the file. Then silence.\n\nAn early quote turns you into a number in a comparison sheet. Ask these first.\n\n## The questions\n\n- What changes for you if this problem gets solved?\n- What does it cost you today?\n- Who else will read the quote, and who signs?\n- What could stop the decision?\n- When do you need this working, and why that date?\n\n## And if they won’t answer\n\nThat’s an answer too. A buyer who won’t give you five minutes before the quote won’t give you a signature after it. Send a price range in one line and keep your three hours for someone who talked.",
    readingTimeMin: 2,
    published: true,
    publishedAt: new Date("2026-12-08T09:00:00Z"),
  },
];

/** Default per-route SEO. Paths are locale-less. */
export const ROUTE_SEO: Prisma.SeoConfigCreateInput[] = [
  { routePath: "/", sitemapPriority: 1, changeFreq: "weekly", metaTitleAr: "عبدالرحمن ولي | مهندس مبيعات B2B", metaTitleEn: "Abdulrahman Wali | B2B Sales Architect", metaDescAr: "تصميم أنظمة الإيرادات وتدريب فرق مبيعات الشركات على أربعة مستويات في الشرق الأوسط والخليج.", metaDescEn: "Revenue system design and B2B sales training across four levels, for companies in MENA and the GCC.", focusKeywordAr: "مبيعات B2B", focusKeywordEn: "B2B sales" },
  { routePath: "/about", metaTitleAr: "نبذة ومسار مهني", metaTitleEn: "About, method and career", metaDescAr: "مهندس برمجيات تحوّل إلى مبيعات الشركات. الخبرة والمنهجية والمسار المهني، مع السيرة الذاتية للتحميل.", metaDescEn: "A software engineer turned B2B sales architect. Background, method and career, with a CV to download." },
  { routePath: "/services", sitemapPriority: 0.9, metaTitleAr: "تدريب المبيعات والتشخيص التجاري", metaTitleEn: "B2B sales training and commercial diagnostics", metaDescAr: "أربعة مستويات تدريبية للأفراد والفرق، وتشخيص شامل لإدارة المبيعات في شركات B2B.", metaDescEn: "Four training levels for people and teams, plus a full diagnosis of your B2B sales department.", focusKeywordAr: "تدريب المبيعات", focusKeywordEn: "sales training" },
  { routePath: "/assessment", sitemapPriority: 0.8, metaTitleAr: "اختبر مستواك في المبيعات", metaTitleEn: "Take the B2B sales assessment", metaDescAr: "12 موقفاً من مبيعات الشركات ونتيجة فورية تحدد مستواك وأين تركّز.", metaDescEn: "12 B2B sales situations and an instant result with your level and what to work on." },
  { routePath: "/hub", metaTitleAr: "قوالب وأدوات وحاسبة خط المبيعات", metaTitleEn: "Sales templates, tools and pipeline calculator", metaDescAr: "قوالب مجانية لمتابعة الفرص، وحاسبة لخط المبيعات، وأنظمة CRM جاهزة للفرق.", metaDescEn: "Free deal-tracking templates, a pipeline calculator and ready CRM setups for sales teams." },
  { routePath: "/blog", changeFreq: "weekly", metaTitleAr: "مقالات في مبيعات الشركات", metaTitleEn: "Articles on B2B sales", metaDescAr: "مقالات قصيرة عن خط المبيعات والاكتشاف والتفاوض من داخل الصفقات.", metaDescEn: "Short articles on pipeline, discovery and negotiation, from inside real deals." },
  { routePath: "/contact", sitemapPriority: 0.6, metaTitleAr: "تواصل", metaTitleEn: "Contact", metaDescAr: "استفسارات التدريب والإرشاد والتشخيص التجاري. أرد خلال يومي عمل.", metaDescEn: "Training, mentorship and commercial diagnostics enquiries. I reply within two working days." },
];
