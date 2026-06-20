/* ---------------------------------------------------------------------------
 * Mock data for «متری» — fractional real-estate investment platform.
 * No backend. All values are illustrative but internally consistent.
 * ------------------------------------------------------------------------- */

/*
 * Curated neutral architecture / interior photography.
 *
 * These are SELF-HOSTED under /public/images (root-relative, same-origin URLs)
 * on purpose. They were previously hot-linked from images.unsplash.com, which
 * is filtered/throttled on many Iranian mobile networks — so the photos loaded
 * on desktop/VPN but rendered blank on real phones. Serving them from our own
 * origin makes them load reliably on every device and network, and keeps them
 * inside the `img-src 'self'` Content-Security-Policy.
 *
 * To refresh/replace a photo, drop a new file at the matching /public/images
 * path (the regression test in lib/images.test.ts enforces these stay local).
 */
export const IMAGES = {
  buildingA: "/images/buildingA.jpg",
  buildingB: "/images/buildingB.jpg",
  buildingC: "/images/buildingC.jpg",
  buildingD: "/images/buildingD.jpg",
  buildingE: "/images/buildingE.jpg",
  buildingF: "/images/buildingF.jpg",
  buildingG: "/images/buildingG.jpg",
  buildingH: "/images/buildingH.jpg",
  tower: "/images/tower.jpg",
  interiorA: "/images/interiorA.jpg",
  interiorB: "/images/interiorB.jpg",
  interiorC: "/images/interiorC.jpg",
  hero: "/images/hero.jpg",
} as const;

export type ProjectStatus = "open" | "funding" | "completed" | "new";

export interface Project {
  id: string;
  title: string;
  location: string;
  city: string;
  district: string;
  type: string;
  image: string;
  gallery: string[];
  pricePerMeter: number; // toman
  expectedReturn: number; // % annual
  funding: number; // % funded
  construction: number; // % built
  minInvest: number; // toman
  completion: string; // فارسی date
  investors: number;
  status: ProjectStatus;
  totalMeters: number;
  description: string;
  badge?: string;
  // --- Optional dossier fields, populated from the backend where available.
  // Optional so existing mock entries and the card mapper stay valid. ---
  riskLevel?: "low" | "medium" | "high";
  developerName?: string;
  fundingTargetAmount?: number; // total project value (toman)
  fundedAmount?: number; // amount funded so far (toman)
  startDate?: string; // Persian/ISO date
}

export const projects: Project[] = [
  {
    id: "ava-zaferanieh",
    riskLevel: "low",
    title: "پروژه آوا زعفرانیه",
    location: "زعفرانیه، تهران",
    city: "تهران",
    district: "زعفرانیه",
    type: "مسکونی لوکس",
    image: IMAGES.buildingA,
    gallery: [IMAGES.buildingA, IMAGES.interiorA, IMAGES.interiorB, IMAGES.tower],
    pricePerMeter: 72_500_000,
    expectedReturn: 33,
    funding: 64,
    construction: 42,
    minInvest: 50_000_000,
    completion: "پاییز ۱۴۰۴",
    investors: 12_400,
    status: "funding",
    totalMeters: 1850,
    badge: "محبوب",
    description:
      "پروژه آوا زعفرانیه در یکی از بهترین مناطق شمال تهران با طراحی معماری مدرن، دسترسی عالی و چشم‌انداز رو به کوه ساخته می‌شود. این پروژه با استانداردهای ساخت لوکس و متریال درجه یک، گزینه‌ای مطمئن برای سرمایه‌گذاری بلندمدت است.",
  },
  {
    id: "aseman-pasdaran",
    riskLevel: "medium",
    title: "پروژه آسمان پاسداران",
    location: "پاسداران، تهران",
    city: "تهران",
    district: "پاسداران",
    type: "مسکونی",
    image: IMAGES.buildingB,
    gallery: [IMAGES.buildingB, IMAGES.interiorB, IMAGES.interiorC, IMAGES.buildingF],
    pricePerMeter: 35_400_000,
    expectedReturn: 31,
    funding: 71,
    construction: 68,
    minInvest: 40_000_000,
    completion: "تابستان ۱۴۰۴",
    investors: 9_120,
    status: "funding",
    totalMeters: 2400,
    description:
      "پروژه آسمان پاسداران با موقعیت ممتاز در خیابان پاسداران و دسترسی مناسب به مراکز خرید و خدمات شهری، یکی از پرطرفدارترین پروژه‌های سرمایه‌گذاری متری است.",
  },
  {
    id: "niayesh-elahieh",
    riskLevel: "low",
    title: "پروژه نیایش الهیه",
    location: "الهیه، تهران",
    city: "تهران",
    district: "الهیه",
    type: "مسکونی لوکس",
    image: IMAGES.buildingC,
    gallery: [IMAGES.buildingC, IMAGES.interiorC, IMAGES.interiorA, IMAGES.tower],
    pricePerMeter: 32_100_000,
    expectedReturn: 29,
    funding: 54,
    construction: 38,
    minInvest: 45_000_000,
    completion: "بهار ۱۴۰۵",
    investors: 7_640,
    status: "funding",
    totalMeters: 2100,
    description:
      "پروژه نیایش الهیه در قلب محله الهیه، با طراحی داخلی لوکس و امکانات رفاهی کامل، فرصتی مناسب برای ورود به بازار املاک لوکس تهران فراهم می‌کند.",
  },
  {
    id: "bagh-argentina",
    riskLevel: "high",
    title: "پروژه باغ آرژانتین",
    location: "آرژانتین، تهران",
    city: "تهران",
    district: "آرژانتین",
    type: "اداری-مسکونی",
    image: IMAGES.buildingD,
    gallery: [IMAGES.buildingD, IMAGES.interiorA, IMAGES.buildingG, IMAGES.interiorB],
    pricePerMeter: 29_800_000,
    expectedReturn: 27,
    funding: 72,
    construction: 72,
    minInvest: 35_000_000,
    completion: "زمستان ۱۴۰۳",
    investors: 8_330,
    status: "funding",
    totalMeters: 3200,
    description:
      "پروژه باغ آرژانتین با کاربری ترکیبی اداری و مسکونی در یکی از مناطق تجاری مهم تهران، بازدهی متعادل و نقدشوندگی بالایی را ارائه می‌دهد.",
  },
  {
    id: "villas-lavasan",
    riskLevel: "medium",
    title: "پروژه ویلاهای لواسان",
    location: "لواسان",
    city: "لواسان",
    district: "لواسان",
    type: "ویلایی",
    image: IMAGES.buildingE,
    gallery: [IMAGES.buildingE, IMAGES.interiorC, IMAGES.buildingH, IMAGES.interiorA],
    pricePerMeter: 24_600_000,
    expectedReturn: 26,
    funding: 100,
    construction: 100,
    minInvest: 30_000_000,
    completion: "تکمیل شده",
    investors: 6_010,
    status: "completed",
    totalMeters: 1500,
    description:
      "مجموعه ویلایی لواسان با طبیعت بکر و آب‌وهوای مطلوب، پروژه‌ای تکمیل‌شده با بازدهی محقق‌شده و درآمد اجاره پایدار است.",
  },
  {
    id: "khaneh-sefid",
    riskLevel: "medium",
    title: "پروژه خانه سفید",
    location: "سعادت‌آباد، تهران",
    city: "تهران",
    district: "سعادت‌آباد",
    type: "مسکونی",
    image: IMAGES.buildingF,
    gallery: [IMAGES.buildingF, IMAGES.interiorB, IMAGES.buildingA, IMAGES.interiorC],
    pricePerMeter: 41_200_000,
    expectedReturn: 30,
    funding: 48,
    construction: 31,
    minInvest: 40_000_000,
    completion: "پاییز ۱۴۰۵",
    investors: 5_280,
    status: "funding",
    totalMeters: 1980,
    description:
      "پروژه خانه سفید در سعادت‌آباد با طراحی مینیمال و نورگیری عالی، انتخابی مطمئن برای سرمایه‌گذاری در منطقه‌ای پرتقاضا است.",
  },
  {
    id: "bahar-farmanieh",
    riskLevel: "low",
    title: "پروژه بهار فرمانیه",
    location: "فرمانیه، تهران",
    city: "تهران",
    district: "فرمانیه",
    type: "مسکونی لوکس",
    image: IMAGES.buildingG,
    gallery: [IMAGES.buildingG, IMAGES.interiorA, IMAGES.buildingD, IMAGES.interiorB],
    pricePerMeter: 38_700_000,
    expectedReturn: 31,
    funding: 59,
    construction: 44,
    minInvest: 45_000_000,
    completion: "بهار ۱۴۰۵",
    investors: 6_750,
    status: "funding",
    totalMeters: 2250,
    description:
      "پروژه بهار فرمانیه با موقعیت آرام و دسترسی عالی، فضایی لوکس برای زندگی و سرمایه‌گذاری مطمئن فراهم می‌کند.",
  },
  {
    id: "residence-farmanieh",
    riskLevel: "high",
    title: "پروژه رزیدنس فرمانیه",
    location: "فرمانیه، تهران",
    city: "تهران",
    district: "فرمانیه",
    type: "مسکونی لوکس",
    image: IMAGES.tower,
    gallery: [IMAGES.tower, IMAGES.interiorC, IMAGES.buildingG, IMAGES.interiorA],
    pricePerMeter: 38_500_000,
    expectedReturn: 34,
    funding: 18,
    construction: 18,
    minInvest: 50_000_000,
    completion: "تابستان ۱۴۰۵",
    investors: 1_240,
    status: "new",
    totalMeters: 2600,
    badge: "پروژه جدید",
    description:
      "رزیدنس فرمانیه جدیدترین پروژه متری با بالاترین بازده پیش‌بینی‌شده است؛ فرصتی استثنایی برای پیشگامان سرمایه‌گذاری متری.",
  },
  {
    id: "park-saadatabad",
    riskLevel: "medium",
    title: "پروژه پارک سعادت‌آباد",
    location: "سعادت‌آباد، تهران",
    city: "تهران",
    district: "سعادت‌آباد",
    type: "اداری-مسکونی",
    image: IMAGES.buildingH,
    gallery: [IMAGES.buildingH, IMAGES.interiorB, IMAGES.buildingF, IMAGES.interiorC],
    pricePerMeter: 36_900_000,
    expectedReturn: 28,
    funding: 37,
    construction: 24,
    minInvest: 40_000_000,
    completion: "زمستان ۱۴۰۵",
    investors: 3_410,
    status: "funding",
    totalMeters: 2800,
    description:
      "پروژه پارک سعادت‌آباد در مجاورت فضای سبز، با کاربری ترکیبی و چشم‌انداز پارک، گزینه‌ای متنوع برای پرتفوی شماست.",
  },
  {
    id: "vanila-niavaran",
    riskLevel: "high",
    title: "پروژه وانیلا نیاوران",
    location: "نیاوران، تهران",
    city: "تهران",
    district: "نیاوران",
    type: "مسکونی لوکس",
    image: IMAGES.buildingA,
    gallery: [IMAGES.buildingA, IMAGES.interiorA, IMAGES.tower, IMAGES.interiorB],
    pricePerMeter: 58_300_000,
    expectedReturn: 32,
    funding: 26,
    construction: 20,
    minInvest: 50_000_000,
    completion: "بهار ۱۴۰۶",
    investors: 2_180,
    status: "new",
    totalMeters: 1650,
    badge: "پروژه جدید",
    description:
      "پروژه وانیلا نیاوران در یکی از خوش‌آب‌وهواترین مناطق تهران، استانداردی نو از زندگی لوکس و سرمایه‌گذاری ارزشمند را تعریف می‌کند.",
  },
];

export const getProject = (id: string) => projects.find((p) => p.id === id);

/* ----------------------------- Dashboard data ---------------------------- */

export interface Holding {
  projectId: string;
  title: string;
  city: string;
  pricePerMeter: number;
  meters: number;
  value: number; // ارزش روز
  totalReturn: number; // %
  progress: number; // %
  status: "active" | "completed";
  image: string;
}

export const holdings: Holding[] = [
  {
    projectId: "aseman-pasdaran",
    title: "پروژه آسمان پاسداران",
    city: "تهران",
    pricePerMeter: 35_400_000,
    meters: 105.4,
    value: 1_025_860_000,
    totalReturn: 26.2,
    progress: 68,
    status: "active",
    image: IMAGES.buildingB,
  },
  {
    projectId: "niayesh-elahieh",
    title: "پروژه نیایش الهیه",
    city: "تهران",
    pricePerMeter: 32_100_000,
    meters: 72.2,
    value: 691_450_000,
    totalReturn: 21.3,
    progress: 54,
    status: "active",
    image: IMAGES.buildingC,
  },
  {
    projectId: "bagh-argentina",
    title: "پروژه باغ آرژانتین",
    city: "تهران",
    pricePerMeter: 29_800_000,
    meters: 58.3,
    value: 538_960_000,
    totalReturn: 24.7,
    progress: 72,
    status: "active",
    image: IMAGES.buildingD,
  },
  {
    projectId: "villas-lavasan",
    title: "پروژه ویلاهای لواسان",
    city: "لواسان",
    pricePerMeter: 24_600_000,
    meters: 42.7,
    value: 394_210_000,
    totalReturn: 19.8,
    progress: 100,
    status: "completed",
    image: IMAGES.buildingE,
  },
];

export const portfolioSeries = [
  { month: "خرداد", value: 1_180 },
  { month: "تیر", value: 1_240 },
  { month: "مرداد", value: 1_360 },
  { month: "شهریور", value: 1_510 },
  { month: "مهر", value: 1_660 },
  { month: "آبان", value: 1_720 },
  { month: "آذر", value: 1_880 },
  { month: "دی", value: 2_010 },
  { month: "بهمن", value: 2_180 },
  { month: "اسفند", value: 2_320 },
  { month: "فروردین", value: 2_480 },
  { month: "اردیبهشت", value: 2_650 },
]; // ارزش به میلیون تومان

export const allocation = [
  { label: "پروژه آسمان پاسداران", value: 38, color: "#2b2b2b" },
  { label: "پروژه نیایش الهیه", value: 26, color: "#8a8275" },
  { label: "پروژه باغ آرژانتین", value: 20, color: "#cfc6b4" },
  { label: "پروژه ویلاهای لواسان", value: 16, color: "#7c8a7e" },
];

export interface Activity {
  title: string;
  amount?: string;
  positive?: boolean;
  time: string;
}

export const activities: Activity[] = [
  {
    title: "دریافت اجاره ماهانه پروژه آسمان پاسداران",
    amount: "+۲,۹۸۰,۰۰۰ تومان",
    positive: true,
    time: "امروز ۱۰:۱۵",
  },
  {
    title: "افزایش ارزش دارایی پروژه نیایش الهیه",
    amount: "+۵,۴۲۰,۰۰۰ تومان",
    positive: true,
    time: "دیروز ۱۸:۴۵",
  },
  {
    title: "خرید ۵.۲۰ متر سهم از پروژه باغ آرژانتین",
    amount: "−۱۵۵,۰۹۲,۰۰۰ تومان",
    positive: false,
    time: "۱۴۰۳/۰۲/۱۰",
  },
  {
    title: "دریافت گزارش ماهانه پرتفوی",
    time: "۱۴۰۳/۰۲/۰۸",
  },
];

export interface Doc {
  title: string;
  meta: string;
  type: "report" | "statement" | "annual" | "status" | "contract" | "ownership" | "identity";
}

export const documents: Doc[] = [
  { title: "گزارش عملکرد ماهانه - اردیبهشت ۱۴۰۳", meta: "PDF · ۱.۲ مگابایت", type: "report" },
  { title: "صورت‌حساب اجاره - اردیبهشت ۱۴۰۳", meta: "PDF · ۰.۸ مگابایت", type: "statement" },
  { title: "گزارش سالانه سرمایه‌گذاری ۱۴۰۲", meta: "PDF · ۳.۴ مگابایت", type: "annual" },
  { title: "صورت وضعیت پروژه آسمان پاسداران", meta: "PDF · ۲.۱ مگابایت", type: "status" },
];

export const marketStats = [
  { label: "قیمت هر متر میانگین", value: "۳۳,۲۰۰,۰۰۰ تومان", delta: "۱.۲٪", up: true },
  { label: "شاخص متری", value: "۱۲۶,۸۵۰", delta: "۱.۸٪", up: true },
  { label: "نرخ اجاره میانگین", value: "۲۸۰,۰۰۰ تومان", delta: "۰.۹٪", up: true },
  { label: "تورم سالانه", value: "۳۸.۷٪", delta: "۰.۴٪", up: false },
];

/* ------------------------------ Wallet data ------------------------------ */

export interface Transaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: "deposit" | "withdraw" | "invest" | "rent";
  status: "موفق" | "در انتظار" | "ناموفق";
}

export const transactions: Transaction[] = [
  { id: "TX-90412", title: "افزایش موجودی کیف پول", date: "۱۴۰۳/۰۲/۱۲", amount: 200_000_000, type: "deposit", status: "موفق" },
  { id: "TX-90388", title: "دریافت اجاره پروژه آسمان پاسداران", date: "۱۴۰۳/۰۲/۱۱", amount: 2_980_000, type: "rent", status: "موفق" },
  { id: "TX-90377", title: "خرید ۵.۲۰ متر سهم پروژه باغ آرژانتین", date: "۱۴۰۳/۰۲/۱۰", amount: -155_092_000, type: "invest", status: "موفق" },
  { id: "TX-90341", title: "درخواست برداشت وجه", date: "۱۴۰۳/۰۲/۰۸", amount: -50_000_000, type: "withdraw", status: "در انتظار" },
  { id: "TX-90299", title: "دریافت اجاره پروژه نیایش الهیه", date: "۱۴۰۳/۰۲/۰۵", amount: 1_840_000, type: "rent", status: "موفق" },
  { id: "TX-90250", title: "افزایش موجودی کیف پول", date: "۱۴۰۳/۰۱/۲۸", amount: 120_000_000, type: "deposit", status: "موفق" },
];

export const upcomingRents = [
  { project: "پروژه آسمان پاسداران", date: "۱۴۰۳/۰۳/۰۱", amount: 2_980_000 },
  { project: "پروژه نیایش الهیه", date: "۱۴۰۳/۰۳/۰۵", amount: 1_840_000 },
  { project: "پروژه باغ آرژانتین", date: "۱۴۰۳/۰۳/۱۰", amount: 1_620_000 },
];

/* --------------------------- Secondary market ---------------------------- */

export interface MarketOffer {
  project: string;
  meters: number;
  pricePerMeter: number;
  returnHistory: number;
  city: string;
}

export const sellOffers: MarketOffer[] = [
  { project: "پروژه آسمان پاسداران", meters: 12.5, pricePerMeter: 37_900_000, returnHistory: 26.2, city: "تهران" },
  { project: "پروژه نیایش الهیه", meters: 8.0, pricePerMeter: 34_200_000, returnHistory: 21.3, city: "تهران" },
  { project: "پروژه باغ آرژانتین", meters: 20.0, pricePerMeter: 31_500_000, returnHistory: 24.7, city: "تهران" },
];

export const buyOffers: MarketOffer[] = [
  { project: "پروژه ویلاهای لواسان", meters: 5.0, pricePerMeter: 25_800_000, returnHistory: 19.8, city: "لواسان" },
  { project: "پروژه بهار فرمانیه", meters: 10.0, pricePerMeter: 40_100_000, returnHistory: 31.0, city: "تهران" },
  { project: "پروژه خانه سفید", meters: 7.5, pricePerMeter: 42_600_000, returnHistory: 30.0, city: "تهران" },
];

/* -------------------------------- Magazine ------------------------------- */

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: number;
  date: string;
  image: string;
  tags: string[];
}

export const articles: Article[] = [
  {
    id: "metric-ownership-guide",
    title: "راهنمای کامل مالکیت متری در املاک",
    excerpt: "مالکیت متری چگونه کار می‌کند و چرا به انتخابی هوشمند برای سرمایه‌گذاران تبدیل شده است؟",
    category: "مالکیت متری",
    readTime: 8,
    date: "۱۴۰۳/۰۲/۰۱",
    image: IMAGES.interiorA,
    tags: ["مالکیت", "آموزش"],
  },
  {
    id: "tehran-housing-2403",
    title: "تحلیل بازار مسکن تهران در بهار ۱۴۰۳",
    excerpt: "بررسی روند قیمت‌ها، مناطق پرتقاضا و فرصت‌های سرمایه‌گذاری در بازار مسکن پایتخت.",
    category: "تحلیل بازار مسکن",
    readTime: 12,
    date: "۱۴۰۳/۰۱/۲۵",
    image: IMAGES.buildingD,
    tags: ["تحلیل بازار", "تهران"],
  },
  {
    id: "risk-management-property",
    title: "مدیریت ریسک در سرمایه‌گذاری ملکی",
    excerpt: "چگونه با تنوع‌بخشی و انتخاب درست پروژه، ریسک سرمایه‌گذاری خود را کاهش دهیم.",
    category: "مدیریت ریسک",
    readTime: 6,
    date: "۱۴۰۳/۰۱/۱۸",
    image: IMAGES.buildingF,
    tags: ["ریسک", "استراتژی"],
  },
  {
    id: "legal-docs-property",
    title: "اسناد و قوانین مالکیت متری چیست؟",
    excerpt: "هر آنچه درباره سند رسمی، قراردادها و چارچوب قانونی سرمایه‌گذاری متری باید بدانید.",
    category: "قوانین و اسناد",
    readTime: 9,
    date: "۱۴۰۳/۰۱/۱۰",
    image: IMAGES.interiorC,
    tags: ["قوانین", "اسناد"],
  },
  {
    id: "why-invest-property",
    title: "چرا سرمایه‌گذاری در ملک هنوز برنده است",
    excerpt: "نگاهی به دلایل ماندگاری ارزش املاک به‌عنوان پناهگاه امن سرمایه در اقتصاد ایران.",
    category: "سرمایه‌گذاری در ملک",
    readTime: 7,
    date: "۱۴۰۳/۰۱/۰۳",
    image: IMAGES.tower,
    tags: ["سرمایه‌گذاری", "اقتصاد"],
  },
];

export const magazineCategories = [
  "همه مطالب",
  "سرمایه‌گذاری در ملک",
  "مالکیت متری",
  "تحلیل بازار مسکن",
  "مدیریت ریسک",
  "قوانین و اسناد",
];

/* ---------------------------------- FAQ ---------------------------------- */

export interface FaqItem {
  q: string;
  a: string;
}
export interface FaqGroup {
  group: string;
  items: FaqItem[];
}

export const faqGroups: FaqGroup[] = [
  {
    group: "سرمایه‌گذاری",
    items: [
      { q: "حداقل مبلغ برای سرمایه‌گذاری چقدر است؟", a: "حداقل مبلغ سرمایه‌گذاری در هر پروژه متفاوت است و معمولاً از ۳۰ میلیون تومان آغاز می‌شود. این مبلغ در صفحه هر پروژه مشخص شده است." },
      { q: "چگونه سود دریافت می‌کنم؟", a: "سود شما از دو محل تأمین می‌شود: رشد ارزش ملک و درآمد اجاره. این مبالغ به‌صورت دوره‌ای به کیف پول شما واریز می‌شود." },
      { q: "چه پروژه‌هایی برای سرمایه‌گذاری وجود دارد؟", a: "پروژه‌های متنوعی در مناطق مختلف تهران و حومه ارائه می‌شود که می‌توانید بر اساس بودجه، بازده و موقعیت انتخاب کنید." },
    ],
  },
  {
    group: "مالکیت",
    items: [
      { q: "آیا مالکیت من در سند ثبت می‌شود؟", a: "بله، شما مالک بخشی از سند رسمی ملک هستید و مالکیت شما به‌صورت قانونی و شفاف ثبت می‌شود." },
      { q: "آیا امکان فروش قبل از پایان پروژه وجود دارد؟", a: "بله، از طریق بازار ثانویه متری می‌توانید سهم خود را به سایر سرمایه‌گذاران بفروشید و نقدشوندگی بهتری داشته باشید." },
    ],
  },
  {
    group: "پرداخت و برداشت",
    items: [
      { q: "چگونه موجودی کیف پول خود را افزایش دهم؟", a: "از طریق درگاه پرداخت امن و با استفاده از کارت‌های بانکی عضو شتاب می‌توانید موجودی کیف پول خود را افزایش دهید." },
      { q: "زمان واریز برداشت‌ها چقدر است؟", a: "درخواست‌های برداشت معمولاً طی ۲۴ تا ۷۲ ساعت کاری پردازش و به حساب بانکی شما واریز می‌شود." },
    ],
  },
  {
    group: "ریسک‌ها",
    items: [
      { q: "ریسک‌های سرمایه‌گذاری متری چیست؟", a: "مانند هر سرمایه‌گذاری، ارزش املاک ممکن است نوسان داشته باشد. اما تنوع‌بخشی و انتخاب پروژه‌های معتبر این ریسک را کاهش می‌دهد." },
    ],
  },
  {
    group: "اسناد و قوانین",
    items: [
      { q: "قراردادها چگونه تنظیم می‌شوند؟", a: "تمامی قراردادها مطابق چارچوب قانونی و با نظارت کارشناسان حقوقی تنظیم و در پنل کاربری شما در دسترس است." },
    ],
  },
];
