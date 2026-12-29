/** Public website ("Frontstore") content model + seed for Meridian Valley University (a fictional institution). */

/* ---------------------------- Types ---------------------------- */

export type ThemeId = "university" | "heritage" | "campus" | "academy" | "scholar" | "junior";

export type HeaderStyle = "portal" | "centered" | "split" | "minimal" | "classic";
export type HeroStyle = "form" | "arch" | "split" | "fullbleed" | "editorial" | "playful";
export type CardStyle = "outline" | "accent" | "flat" | "playful";
export type FooterStyle = "portal" | "primary" | "dark" | "light";
export type HeadingStyle = "left" | "ornament" | "center";
export interface ThemeLayout { header: HeaderStyle; hero: HeroStyle; cards: CardStyle; footer: FooterStyle; heading: HeadingStyle; statsBand: boolean; pageHero: "tint" | "primary" | "photo" }

export interface Palette { id: string; name: string; primary: string; accent: string; tint: string }

export interface SiteTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  description: string;
  bestFor: string;
  category: string;
  headingFont: string;
  bodyFont: string;
  radius: SiteConfig["branding"]["radius"];
  layout: ThemeLayout;
  features: string[];
  palettes: Palette[];
}

export interface MenuItem { id: string; location: "Header" | "Footer"; label: string; href: string; order: number; visible: "Yes" | "No"; newTab: "Yes" | "No" }

export type SectionType = "hero" | "tour" | "faq" | "rankings" | "stats" | "about" | "programs" | "schools" | "placements" | "recruiters" | "why" | "faculty" | "testimonials" | "events" | "news" | "gallery" | "scholarships" | "cta" | "contact";
export interface HomeSection { id: string; type: SectionType; title: string; subtitle: string; visible: boolean }

export interface HeroSlide { id: string; headline: string; subheadline: string; ctaLabel: string; ctaHref: string; secondaryLabel: string; secondaryHref: string; imageUrl: string; art: string; active: "Yes" | "No" }
export interface StatItem { id: string; label: string; value: string }
export interface Faq { id: string; question: string; answer: string; category: string; status: "Published" | "Draft" }
export interface Program { id: string; imageUrl?: string; name: string; school: string; level: string; duration: string; eligibility: string; description: string; seats: number; featured: "Yes" | "No"; status: "Published" | "Draft" }
export interface School { id: string; imageUrl?: string; name: string; icon: string; description: string; head: string; status: "Published" | "Draft" }
export interface Ranking { id: string; badge: string; title: string; detail: string; status: "Published" | "Draft" }
export interface Recruiter { id: string; name: string; sector: string }
export interface TopPlacement { id: string; imageUrl?: string; student: string; program: string; company: string; packageLpa: number }
export interface Scholarship { id: string; name: string; benefit: string; criteria: string; status: "Published" | "Draft" }
export interface FacultyMember { id: string; name: string; designation: string; department: string; qualification: string; experience: string; bio: string; imageUrl: string; featured: "Yes" | "No"; status: "Published" | "Draft" }
export interface Testimonial { id: string; imageUrl?: string; name: string; role: string; quote: string; rating: number; status: "Published" | "Draft" }
export interface GalleryItem { id: string; title: string; category: "Campus" | "Events" | "Sports" | "Academics" | "Arts"; imageUrl: string; art: string; status: "Published" | "Draft" }
export interface SiteEvent { id: string; title: string; date: string; time: string; venue: string; description: string; category: string; status: "Published" | "Draft" }
export interface NewsItem { id: string; imageUrl?: string; title: string; date: string; category: "Announcement" | "News" | "Achievement" | "Circular"; excerpt: string; body: string; status: "Published" | "Draft" }
export interface Facility { id: string; imageUrl?: string; name: string; description: string; icon: string; status: "Published" | "Draft" }
export interface WhyItem { id: string; title: string; description: string; icon: string }
export interface PageDef { id: string; title: string; slug: string; template: string; status: "Published" | "Draft"; inMenu: "Yes" | "No"; seoTitle: string; updatedAt: string }
export interface MediaItem { id: string; name: string; kind: "Image" | "Document" | "Video"; size: string; url: string; art: string; uploadedOn: string; usedIn: string }

export interface SiteConfig {
  themeId: ThemeId;
  paletteId: string;
  branding: { siteName: string; shortName: string; tagline: string; logoUrl: string; faviconUrl: string; primary: string; accent: string; radius: "sharp" | "soft" | "round"; headingFont: string; bodyFont: string };
  header: { topBar: "Yes" | "No"; topBarText: string; sticky: "Yes" | "No"; ctaLabel: string; ctaHref: string; showLogin: "Yes" | "No" };
  footer: { about: string; copyright: string; newsletter: "Yes" | "No"; facebook: string; instagram: string; youtube: string; x: string };
  menus: MenuItem[];
  sections: HomeSection[];
  hero: HeroSlide[];
  stats: StatItem[];
  about: { heading: string; body: string; mission: string; vision: string; principalName: string; principalMessage: string; established: string; highlights: string; imageUrl: string };
  why: WhyItem[];
  programs: Program[];
  schools: School[];
  rankings: Ranking[];
  placement: { headline: string; highest: string; average: string; recruiters: string; offers: string };
  topPlacements: TopPlacement[];
  recruiters: Recruiter[];
  scholarships: Scholarship[];
  faqs: Faq[];
  tour: { title: string; text: string; imageUrl: string; ctaLabel: string; ctaHref: string };
  faculty: FacultyMember[];
  testimonials: Testimonial[];
  gallery: GalleryItem[];
  events: SiteEvent[];
  news: NewsItem[];
  facilities: Facility[];
  contact: { address: string; phone: string; admissionsPhone: string; tollFree: string; email: string; hours: string; mapNote: string };
  seo: { title: string; description: string; keywords: string; ogImage: string; robots: "index, follow" | "noindex, nofollow"; canonical: string };
  pages: PageDef[];
  media: MediaItem[];
}

export interface PublishEntry { id: string; action: "Published" | "Unpublished" | "Saved draft" | "Reverted"; by: string; at: string; note: string }
export interface SiteStatus { state: "draft" | "published" | "unpublished"; publishedAt: string; history: PublishEntry[]; liveUrl: string }

/* ---------------------------- Themes ---------------------------- */

export const SITE_THEMES: SiteTheme[] = [
  {
    id: "university",
    name: "University Portal",
    tagline: "Admissions-first, information-rich",
    description: "A full university portal: utility bar, mega-menu navigation, a hero with an instant enquiry form, rankings strip, programme tabs, placements and recruiters.",
    bestFor: "Universities, engineering & management colleges with many programmes",
    category: "Higher Education",
    headingFont: "Plus Jakarta Sans",
    bodyFont: "Inter",
    radius: "soft",
    layout: { header: "portal", hero: "form", cards: "outline", footer: "portal", heading: "left", statsBand: false, pageHero: "primary" },
    features: ["Utility bar + programme mega-menu", "Hero with instant enquiry form", "Rankings, placements & recruiter marquee", "Sticky Apply Now tab and WhatsApp chat"],
    palettes: [
      { id: "navycrimson", name: "Navy & Crimson", primary: "#1b2a6b", accent: "#e03a3e", tint: "#f2f4fb" },
      { id: "maroongold", name: "Maroon & Gold", primary: "#7b1e3a", accent: "#e8a93a", tint: "#fbf3ec" },
      { id: "forest", name: "Forest & Saffron", primary: "#14532d", accent: "#f59e0b", tint: "#eef6ef" },
    ],
  },
  {
    id: "heritage",
    name: "Heritage",
    tagline: "Timeless, warm and trustworthy",
    description: "Centred masthead, serif editorial typography and arched imagery. A classic look for institutions with a long legacy.",
    bestFor: "K-12 schools, boarding schools and trusts",
    category: "School",
    headingFont: "Fraunces",
    bodyFont: "Source Sans 3",
    radius: "soft",
    layout: { header: "centered", hero: "arch", cards: "outline", footer: "primary", heading: "ornament", statsBand: true, pageHero: "tint" },
    features: ["Centred masthead with info bar", "Serif editorial typography", "Arched imagery, soft paper tones", "Prominent principal's message"],
    palettes: [
      { id: "emerald", name: "Emerald & Gold", primary: "#1f5a3d", accent: "#c8962b", tint: "#f6f2e6" },
      { id: "maroon", name: "Maroon & Cream", primary: "#7a1f2b", accent: "#d19a3b", tint: "#f8f0e6" },
      { id: "navy", name: "Navy & Saffron", primary: "#1b2a5e", accent: "#e8861a", tint: "#f1f0ea" },
    ],
  },
  {
    id: "campus",
    name: "Campus Modern",
    tagline: "Bold, bright and built for admissions",
    description: "Left-aligned sticky navigation, split hero with a stats strip and sharp, high-contrast cards.",
    bestFor: "Colleges and progressive campuses",
    category: "College",
    headingFont: "Plus Jakarta Sans",
    bodyFont: "Inter",
    radius: "sharp",
    layout: { header: "split", hero: "split", cards: "accent", footer: "dark", heading: "left", statsBand: false, pageHero: "primary" },
    features: ["Left-aligned sticky navigation", "Split hero with stats strip", "Sharp cards, colour blocks", "Programme-first layout"],
    palettes: [
      { id: "indigo", name: "Indigo & Coral", primary: "#3730a3", accent: "#f2685b", tint: "#eef0fa" },
      { id: "teal", name: "Teal & Amber", primary: "#0f766e", accent: "#f59e0b", tint: "#e9f4f2" },
      { id: "slate", name: "Slate & Lime", primary: "#1e293b", accent: "#84cc16", tint: "#eef0f2" },
    ],
  },
  {
    id: "academy",
    name: "Academy Classic",
    tagline: "Prestigious, photographic and formal",
    description: "A traditional two-tier header with a full-width navigation band, a photographic hero with quick-action cards, centred serif headings and a photographic page banner.",
    bestFor: "Established universities, autonomous colleges and boarding institutions",
    category: "Higher Education",
    headingFont: "Playfair Display",
    bodyFont: "Source Sans 3",
    radius: "sharp",
    layout: { header: "classic", hero: "fullbleed", cards: "outline", footer: "dark", heading: "center", statsBand: true, pageHero: "photo" },
    features: ["Two-tier header with navigation band", "Full-bleed photo hero with quick-action cards", "Centred serif headings", "Photographic page banners"],
    palettes: [
      { id: "oxford", name: "Oxford Blue & Gold", primary: "#0f2a4a", accent: "#c9a24b", tint: "#f4f1ea" },
      { id: "burgundy", name: "Burgundy & Brass", primary: "#6b1d2a", accent: "#b08d57", tint: "#f8f1ec" },
      { id: "evergreen", name: "Evergreen & Cream", primary: "#0f4c3a", accent: "#d4b483", tint: "#f2f1e8" },
    ],
  },
  {
    id: "scholar",
    name: "Scholar Editorial",
    tagline: "Calm, spacious and content-led",
    description: "A minimal header with no utility bar, an editorial hero with a large rounded photograph and floating figures, soft borderless cards and a light footer.",
    bestFor: "Modern colleges, research institutes and online-first admissions",
    category: "College",
    headingFont: "Lora",
    bodyFont: "Inter",
    radius: "round",
    layout: { header: "minimal", hero: "editorial", cards: "flat", footer: "light", heading: "left", statsBand: false, pageHero: "tint" },
    features: ["Minimal header, no utility bar", "Editorial hero with floating figures", "Soft borderless cards", "Light, airy footer"],
    palettes: [
      { id: "ink-teal", name: "Ink & Teal", primary: "#0f172a", accent: "#14b8a6", tint: "#f1f5f9" },
      { id: "plum", name: "Plum & Peach", primary: "#4c1d95", accent: "#f97316", tint: "#f5f0fb" },
      { id: "ink-amber", name: "Midnight & Amber", primary: "#1e1b4b", accent: "#f59e0b", tint: "#f3f2fb" },
    ],
  },
  {
    id: "junior",
    name: "Sunrise Junior",
    tagline: "Bright, friendly and made for families",
    description: "A cheerful theme for the K-12 school wing: rounded shapes, pastel cards, a playful hero with sticker badges and large friendly type.",
    bestFor: "Pre-primary and K-12 schools, activity centres and coaching academies",
    category: "School",
    headingFont: "Nunito",
    bodyFont: "Nunito",
    radius: "round",
    layout: { header: "minimal", hero: "playful", cards: "playful", footer: "primary", heading: "center", statsBand: false, pageHero: "tint" },
    features: ["Rounded, friendly shapes", "Playful hero with sticker badges", "Pastel colour-cycled cards", "Large, readable type"],
    palettes: [
      { id: "sky", name: "Sky & Sunshine", primary: "#1d6fd6", accent: "#f5a623", tint: "#eef6ff" },
      { id: "mint", name: "Mint & Coral", primary: "#0f9d8a", accent: "#ff7a59", tint: "#ecf9f6" },
      { id: "grape", name: "Grape & Lemon", primary: "#7c3aed", accent: "#eab308", tint: "#f5f0ff" },
    ],
  },
];
export const paletteOf = (themeId: ThemeId, paletteId: string) => {
  const t = SITE_THEMES.find((x) => x.id === themeId)!;
  return t.palettes.find((p) => p.id === paletteId) ?? t.palettes[0];
};

/* ---------------------------- Seed content ---------------------------- */

const m = (id: string, location: MenuItem["location"], label: string, href: string, order: number, visible: "Yes" | "No" = "Yes"): MenuItem => ({ id, location, label, href, order, visible, newTab: "No" });

export const SITE_SEED: SiteConfig = {
  themeId: "university",
  paletteId: "navycrimson",
  branding: { siteName: "Meridian Valley University", shortName: "MVU", tagline: "Learn. Lead. Leave a mark.", logoUrl: "", faviconUrl: "", primary: "#1b2a6b", accent: "#e03a3e", radius: "soft", headingFont: "Plus Jakarta Sans", bodyFont: "Inter" },
  header: { topBar: "Yes", topBarText: "Admissions 2027 open · Last date to apply: 30 April 2027 · Scholarships up to 100%", sticky: "Yes", ctaLabel: "Apply Now", ctaHref: "/site/inquiry", showLogin: "Yes" },
  footer: {
    about: "Meridian Valley University is a UGC-approved, NAAC A+ accredited private university in Mohali, Punjab, with an integrated CBSE school wing. A fictional institution used for this demo.",
    copyright: "© 2026 Meridian Valley University. All rights reserved.",
    newsletter: "Yes", facebook: "https://facebook.com/meridianvalleyuniversity", instagram: "https://instagram.com/meridianvalleyuniversity", youtube: "https://youtube.com/@meridianvalleyuniversity", x: "https://x.com/mvu_official",
  },
  menus: [
    m("mh_1", "Header", "Home", "/site", 1, "No"), m("mh_2", "Header", "About Us", "/site/about", 2), m("mh_3", "Header", "Courses & Programs", "/site/courses", 3), m("mh_4", "Header", "Admissions", "/site/admissions", 4),
    m("mh_5", "Header", "Placements", "/site/placements", 5), m("mh_6", "Header", "Faculty", "/site/faculty", 6), m("mh_7", "Header", "Campus", "/site/infrastructure", 7), m("mh_8", "Header", "Gallery", "/site/gallery", 8, "No"),
    m("mh_9", "Header", "Events", "/site/events", 9), m("mh_10", "Header", "News", "/site/news", 10, "No"), m("mh_11", "Header", "Contact", "/site/contact", 11), m("mh_12", "Header", "Academics", "/site/academics", 12, "No"),
    m("mf_1", "Footer", "About Us", "/site/about", 1), m("mf_2", "Footer", "Admissions", "/site/admissions", 2), m("mf_3", "Footer", "Courses & Programs", "/site/courses", 3), m("mf_4", "Footer", "Placements", "/site/placements", 4),
    m("mf_5", "Footer", "Campus & Facilities", "/site/infrastructure", 5), m("mf_6", "Footer", "Gallery", "/site/gallery", 6), m("mf_7", "Footer", "News & Events", "/site/news", 7), m("mf_8", "Footer", "Contact Us", "/site/contact", 8), m("mf_9", "Footer", "Student / Parent Login", "/site/login", 9),
  ],
  sections: [
    { id: "sec_hero", type: "hero", title: "Hero banner", subtitle: "", visible: true },
    { id: "sec_rankings", type: "rankings", title: "Accreditations & rankings", subtitle: "", visible: true },
    { id: "sec_stats", type: "stats", title: "MVU at a glance", subtitle: "", visible: true },
    { id: "sec_about", type: "about", title: "Welcome to Meridian Valley", subtitle: "", visible: true },
    { id: "sec_programs", type: "programs", title: "Explore our programs", subtitle: "Undergraduate, postgraduate, doctoral and diploma programmes across six schools", visible: true },
    { id: "sec_schools", type: "schools", title: "Our schools", subtitle: "Six schools, one connected campus", visible: true },
    { id: "sec_placements", type: "placements", title: "Placements that speak for themselves", subtitle: "Class of 2026 outcomes", visible: true },
    { id: "sec_recruiters", type: "recruiters", title: "Our top recruiters", subtitle: "", visible: true },
    { id: "sec_why", type: "why", title: "Why Meridian Valley", subtitle: "What makes the MVU difference", visible: true },
    { id: "sec_gallery", type: "gallery", title: "Life on campus", subtitle: "Glimpses of learning, labs and celebration", visible: true },
    { id: "sec_tour", type: "tour", title: "Take a walk around our campus", subtitle: "", visible: true },
    { id: "sec_scholarships", type: "scholarships", title: "Scholarships & financial aid", subtitle: "Merit should never be held back by money", visible: true },
    { id: "sec_testimonials", type: "testimonials", title: "Student & alumni voices", subtitle: "", visible: true },
    { id: "sec_faculty", type: "faculty", title: "Learn from experienced faculty", subtitle: "Mentors from academia and industry", visible: false },
    { id: "sec_events", type: "events", title: "Events & happenings", subtitle: "", visible: true },
    { id: "sec_news", type: "news", title: "News & announcements", subtitle: "", visible: true },
    { id: "sec_faq", type: "faq", title: "Frequently asked questions", subtitle: "Quick answers for applicants and parents", visible: true },
    { id: "sec_cta", type: "cta", title: "Admissions 2027 are open", subtitle: "Apply online in minutes. Our counsellors respond within one working day.", visible: true },
  ],
  hero: [
    { id: "hs_1", headline: "Admissions 2027 are open", subheadline: "Join 12,000+ students on a 120-acre campus. 80+ programmes, NAAC A+ accredited, scholarships up to 100%.", ctaLabel: "Apply for 2027", ctaHref: "/site/inquiry", secondaryLabel: "Explore programs", secondaryHref: "/site/courses", imageUrl: "/site/campus-brick.jpg", art: "campus", active: "Yes" },
    { id: "hs_2", headline: "Build the future in our innovation labs", subheadline: "AI, robotics, cloud and materials research labs open to every undergraduate from the first semester.", ctaLabel: "See campus facilities", ctaHref: "/site/infrastructure", secondaryLabel: "Meet the faculty", secondaryHref: "/site/faculty", imageUrl: "/site/hero-engineering.jpg", art: "lab", active: "Yes" },
    { id: "hs_3", headline: "Highest package ₹42 LPA, 94% placed", subheadline: "Over 350 recruiters visited MVU this year, across technology, finance, healthcare and manufacturing.", ctaLabel: "View placement report", ctaHref: "/site/placements", secondaryLabel: "Scholarships", secondaryHref: "/site/admissions", imageUrl: "/site/hero-graduation.jpg", art: "stage", active: "Yes" },
  ],
  stats: [
    { id: "st_1", label: "Students on campus", value: "12,000+" }, { id: "st_2", label: "Faculty & mentors", value: "650+" }, { id: "st_3", label: "Programmes offered", value: "80+" },
    { id: "st_4", label: "Recruiting partners", value: "350+" }, { id: "st_5", label: "Acre green campus", value: "120" },
  ],
  about: {
    heading: "A university built around students",
    body: "Founded in 2009, Meridian Valley University brings together six schools, a sponsored research centre and an integrated K-12 school on one connected campus in Mohali.\n\nOur approach is simple: small project teams, industry mentors from the first year, and a campus designed so that classrooms, labs and the library are never more than ten minutes apart.",
    mission: "To educate industry-ready, socially responsible graduates through outcome-based teaching, applied research and strong industry partnerships.",
    vision: "To be among India's most respected teaching-and-research universities, known for employability and entrepreneurship.",
    principalName: "Dr. Sunita Rao",
    principalMessage: "A university is a promise to every student that their effort will be matched by opportunity. We keep that promise with great teachers, honest guidance and doors that open early.",
    established: "2009",
    highlights: "UGC-approved & NAAC A+ accredited, 94% placement record (2026), 120-acre Wi-Fi campus, 4 hostels with 4500+ beds, 60+ clubs and societies, Dedicated innovation & incubation centre, Integrated CBSE school wing",
    imageUrl: "/site/about-lecture.jpg",
  },
  why: [
    { id: "wy_1", title: "Industry-aligned curriculum", description: "Syllabi are reviewed every year with advisory boards from leading employers.", icon: "book-open" },
    { id: "wy_2", title: "Hands-on from semester one", description: "Labs, studios and live projects are part of every programme, not an afterthought.", icon: "flask" },
    { id: "wy_3", title: "Global exposure", description: "Student exchange, dual-degree and summer-school options with partner universities abroad.", icon: "users" },
    { id: "wy_4", title: "A safe, connected campus", description: "24x7 security, GPS-tracked transport, on-campus medical centre and counselling.", icon: "shield" },
  ],
  programs: [
    { id: "pg_1", imageUrl: "/site/group-laptops.jpg", name: "B.Tech Computer Science (AI & ML)", school: "School of Engineering", level: "Undergraduate", duration: "4 years", eligibility: "10+2 PCM with 60%, MVU-CET or JEE Main", description: "Machine learning, data engineering and cloud, with two industry internships and a capstone product.", seats: 180, featured: "Yes", status: "Published" },
    { id: "pg_2", imageUrl: "/site/hero-engineering.jpg", name: "B.Tech Electronics & Communication", school: "School of Engineering", level: "Undergraduate", duration: "4 years", eligibility: "10+2 PCM with 60%", description: "Embedded systems, VLSI and IoT with access to our semiconductor and robotics labs.", seats: 120, featured: "No", status: "Published" },
    { id: "pg_3", imageUrl: "/site/campus-aerial.jpg", name: "B.Tech Civil Engineering", school: "School of Engineering", level: "Undergraduate", duration: "4 years", eligibility: "10+2 PCM with 55%", description: "Structures, geotechnics and sustainable construction with site-based learning.", seats: 90, featured: "No", status: "Published" },
    { id: "pg_4", imageUrl: "/site/computer-lab.jpg", name: "BCA - Bachelor of Computer Applications", school: "School of Computer Applications", level: "Undergraduate", duration: "3 years", eligibility: "10+2 with 55% (Maths preferred)", description: "Programming, web and cloud, with a final-semester industry internship.", seats: 120, featured: "Yes", status: "Published" },
    { id: "pg_5", imageUrl: "/site/about-lecture.jpg", name: "B.Sc Data Science", school: "School of Computer Applications", level: "Undergraduate", duration: "3 years", eligibility: "10+2 with Maths, 55%", description: "Statistics, Python, visualisation and applied analytics on real datasets.", seats: 60, featured: "No", status: "Published" },
    { id: "pg_6", imageUrl: "/site/office-interview.jpg", name: "BBA - Business Administration", school: "School of Management", level: "Undergraduate", duration: "3 years", eligibility: "10+2 any stream, 50%", description: "Management fundamentals, marketing analytics and a start-up lab.", seats: 120, featured: "Yes", status: "Published" },
    { id: "pg_7", imageUrl: "/site/office-handshake.jpg", name: "B.Com (Hons.) Finance & Taxation", school: "School of Commerce", level: "Undergraduate", duration: "3 years", eligibility: "10+2 Commerce, 55%", description: "Accounting, GST, capital markets and CA/CS foundation support.", seats: 90, featured: "No", status: "Published" },
    { id: "pg_8", imageUrl: "/site/lab-woman.jpg", name: "B.Pharm", school: "School of Pharmacy", level: "Undergraduate", duration: "4 years", eligibility: "10+2 PCB/PCM with 50%", description: "Pharmaceutics, medicinal chemistry and clinical pharmacy with hospital training.", seats: 60, featured: "No", status: "Published" },
    { id: "pg_9", imageUrl: "/site/office-hr.jpg", name: "MBA (Marketing, Finance, Business Analytics)", school: "School of Management", level: "Postgraduate", duration: "2 years", eligibility: "Graduation with 50%, CAT/MAT/CMAT", description: "Specialisations with live consulting projects and a 100% placement-assistance programme.", seats: 120, featured: "Yes", status: "Published" },
    { id: "pg_10", imageUrl: "/site/lab-research.jpg", name: "M.Tech Computer Science", school: "School of Engineering", level: "Postgraduate", duration: "2 years", eligibility: "B.Tech/BE with 60%, GATE preferred", description: "Advanced algorithms, distributed systems and thesis under a faculty mentor.", seats: 30, featured: "No", status: "Published" },
    { id: "pg_11", imageUrl: "/site/computer-lab.jpg", name: "MCA - Master of Computer Applications", school: "School of Computer Applications", level: "Postgraduate", duration: "2 years", eligibility: "BCA/B.Sc (Maths) with 55%", description: "Full-stack engineering, cloud and cyber-security with an industry project.", seats: 60, featured: "No", status: "Published" },
    { id: "pg_12", imageUrl: "/site/library.jpg", name: "Ph.D. (Engineering, Management, Sciences)", school: "Research Centre", level: "Doctoral", duration: "3-5 years", eligibility: "Master's degree with 55%, MVU-RET", description: "Fellowships of up to ₹35,000 / month for full-time scholars.", seats: 40, featured: "No", status: "Published" },
    { id: "pg_13", imageUrl: "/site/group-laptops.jpg", name: "Diploma in Cyber Security", school: "School of Computer Applications", level: "Diploma", duration: "1 year", eligibility: "10+2 with 50%", description: "Ethical hacking, network defence and digital forensics.", seats: 40, featured: "No", status: "Published" },
    { id: "pg_14", imageUrl: "/site/hero-engineering.jpg", name: "Diploma in Mechanical Engineering", school: "School of Engineering", level: "Diploma", duration: "3 years", eligibility: "10th pass with 50%", description: "Workshop-led diploma with lateral entry into B.Tech.", seats: 60, featured: "No", status: "Published" },
    { id: "pg_15", imageUrl: "/site/school-kids.jpg", name: "Pre-Primary to Class 5", school: "Meridian Valley International School", level: "School (K-12)", duration: "Nursery - Class 5", eligibility: "Age 3+ as on 31 March", description: "Play-based, activity-led foundational stage aligned with NEP 2020.", seats: 200, featured: "No", status: "Published" },
    { id: "pg_16", imageUrl: "/site/school-kids.jpg", name: "Middle & Secondary (Class 6-10)", school: "Meridian Valley International School", level: "School (K-12)", duration: "Class 6 - 10", eligibility: "Completed previous class", description: "CBSE curriculum with Olympiad coaching and early career exposure.", seats: 240, featured: "No", status: "Published" },
    { id: "pg_17", imageUrl: "/site/lecture-hands.jpg", name: "Senior Secondary: Science, Commerce, Humanities", school: "Meridian Valley International School", level: "School (K-12)", duration: "Class 11 - 12", eligibility: "60% in Class 10", description: "PCM, PCB and Commerce streams with JEE / NEET / CUET guidance.", seats: 160, featured: "No", status: "Published" },
    { id: "pg_18", imageUrl: "/site/office-hr.jpg", name: "Executive MBA (Weekend)", school: "School of Management", level: "Postgraduate", duration: "2 years", eligibility: "Graduate with 2+ years' experience", description: "Weekend classes for working professionals. Launching next year.", seats: 40, featured: "No", status: "Draft" },
  ],
  schools: [
    { id: "sc_1", imageUrl: "/site/hero-engineering.jpg", name: "School of Engineering", icon: "cpu", description: "B.Tech, M.Tech and diploma programmes in computing, electronics, civil and mechanical.", head: "Dr. Rajesh Menon", status: "Published" },
    { id: "sc_2", imageUrl: "/site/computer-lab.jpg", name: "School of Computer Applications", icon: "monitor", description: "BCA, B.Sc Data Science, MCA and cyber-security programmes.", head: "Prof. Arvind Pandey", status: "Published" },
    { id: "sc_3", imageUrl: "/site/office-hr.jpg", name: "School of Management", icon: "briefcase", description: "BBA, MBA and Executive MBA with a start-up lab and consulting practice.", head: "Dr. Farhan Ansari", status: "Published" },
    { id: "sc_4", imageUrl: "/site/office-handshake.jpg", name: "School of Commerce", icon: "landmark", description: "B.Com (Hons.), M.Com and professional-course support for CA, CS and CMA.", head: "Dr. Smita Kulkarni", status: "Published" },
    { id: "sc_5", imageUrl: "/site/lab-woman.jpg", name: "School of Pharmacy", icon: "flask", description: "B.Pharm and D.Pharm with teaching-hospital partnerships.", head: "Dr. Anjali Desai", status: "Published" },
    { id: "sc_6", imageUrl: "/site/school-kids.jpg", name: "Meridian Valley International School", icon: "graduation", description: "CBSE school wing from Nursery to Class 12 on the same campus.", head: "Mrs. Kavita Sharma", status: "Published" },
  ],
  rankings: [
    { id: "rk_1", badge: "A+", title: "NAAC Accredited", detail: "Grade A+ in Cycle 2 assessment", status: "Published" },
    { id: "rk_2", badge: "#87", title: "NIRF 2026", detail: "University category (demo figure)", status: "Published" },
    { id: "rk_3", badge: "UGC", title: "UGC Approved", detail: "Recognised under Section 2(f)", status: "Published" },
    { id: "rk_4", badge: "AICTE", title: "AICTE Approved", detail: "Engineering, Management & Pharmacy", status: "Published" },
    { id: "rk_5", badge: "4★", title: "QS I-GAUGE", detail: "Overall rating (demo figure)", status: "Published" },
    { id: "rk_6", badge: "ISO", title: "ISO 21001:2018", detail: "Educational organisations management", status: "Published" },
  ],
  placement: { headline: "94% of the Class of 2026 placed", highest: "₹42 LPA", average: "₹7.8 LPA", recruiters: "350+", offers: "4,100+" },
  topPlacements: [
    { id: "tp_1", imageUrl: "/site/person-f3.jpg", student: "Aditi Verma", program: "B.Tech CSE (AI & ML)", company: "Zenith Systems", packageLpa: 42 },
    { id: "tp_2", imageUrl: "/site/person-m5.jpg", student: "Rohan Malhotra", program: "B.Tech ECE", company: "Orbitech Solutions", packageLpa: 36 },
    { id: "tp_3", student: "Ishita Banerjee", program: "MBA (Finance)", company: "Aurum Capital", packageLpa: 28 },
    { id: "tp_4", imageUrl: "/site/person-m4.jpg", student: "Karan Bhatia", program: "BCA", company: "Nimbus Cloud", packageLpa: 18 },
  ],
  recruiters: ["Zenith Systems", "Orbitech Solutions", "Nimbus Cloud", "Kavach Technologies", "Lumina Life", "BlueArc Consulting", "Pravaah Foods", "Aurum Capital", "Helix Pharma", "Sutra Analytics", "Vertex Motors", "Tarang Telecom", "Northwind Retail", "Kestrel Aerospace"].map((name, i) => ({ id: `rc_${i + 1}`, name, sector: ["Technology", "Technology", "Cloud", "Security", "Insurance", "Consulting", "FMCG", "Finance", "Pharma", "Analytics", "Automotive", "Telecom", "Retail", "Aerospace"][i] })),
  faqs: [
    { id: "fq_1", category: "Admissions", question: "How do I apply for the 2027 session?", answer: "Apply online through the Admissions page. Fill in the enquiry form, upload your marksheets and our counsellors will contact you within one working day. Entrance dates for MVU-CET are published in the Events calendar.", status: "Published" },
    { id: "fq_2", category: "Admissions", question: "What entrance exams do you accept?", answer: "B.Tech accepts MVU-CET or JEE Main, MBA accepts CAT, MAT or CMAT, and Ph.D. admissions use MVU-RET. Other programmes admit on merit in the qualifying examination.", status: "Published" },
    { id: "fq_3", category: "Fees & scholarships", question: "Are scholarships available?", answer: "Yes. Merit scholarships of up to 100% of tuition, sports awards, a Women in STEM grant and defence-ward concessions are available. Details are listed under Scholarships on the Admissions page.", status: "Published" },
    { id: "fq_4", category: "Fees & scholarships", question: "Can the fee be paid in instalments?", answer: "Tuition can be paid term-wise in two instalments. Hostel and transport charges are billed separately and can be paid online through the parent portal.", status: "Published" },
    { id: "fq_5", category: "Campus life", question: "Is hostel accommodation available?", answer: "Four hostels with 4,500 beds offer single, double and triple-sharing rooms, Wi-Fi, a mess and 24x7 security. Separate hostels are maintained for boys and girls.", status: "Published" },
    { id: "fq_6", category: "Campus life", question: "Is transport provided from the city?", answer: "GPS-tracked buses run on 40+ routes across Chandigarh, Mohali and Panchkula. Route and fee details are on the Contact page.", status: "Published" },
    { id: "fq_7", category: "Placements", question: "What does the placement process look like?", answer: "Training begins in the fifth semester with aptitude, communication and technical modules. More than 350 recruiters visit every year and 94% of eligible students were placed in 2026.", status: "Published" },
    { id: "fq_8", category: "Academics", question: "Do you offer the CBSE school programme on the same campus?", answer: "Yes. Meridian Valley International School runs from Nursery to Class 12 on the same campus with shared sports, library and transport facilities.", status: "Published" },
  ],
  tour: { title: "Take a walk around our campus", text: "120 acres of classrooms, labs, hostels and playgrounds. Book a guided tour any weekday or join us at the next Open Day on 23 January.", imageUrl: "/site/campus-aerial.jpg", ctaLabel: "Book a campus visit", ctaHref: "/site/inquiry" },
  scholarships: [
    { id: "sh_1", name: "MVU Merit Scholarship", benefit: "Up to 100% tuition waiver", criteria: "Top rankers in MVU-CET, JEE Main, CUET or board exams" },
    { id: "sh_2", name: "Sports Excellence Award", benefit: "25% to 75% tuition waiver", criteria: "State, national and international medallists" },
    { id: "sh_3", name: "Women in STEM Grant", benefit: "₹50,000 per year", criteria: "Female students in engineering and computing programmes" },
    { id: "sh_4", name: "Defence & Alumni Ward", benefit: "10% to 25% tuition waiver", criteria: "Wards of armed-forces personnel and MVU alumni" },
  ].map((s) => ({ ...s, status: "Published" as const })),
  faculty: [
    { id: "fa_1", name: "Dr. Sunita Rao", designation: "Vice Chancellor", department: "Administration", qualification: "Ph.D. (Education), M.Ed.", experience: "26 years", bio: "Leads the university's academic vision with a focus on teacher mentoring and outcome-based education.", imageUrl: "/site/person-f1.jpg", featured: "Yes", status: "Published" },
    { id: "fa_2", name: "Dr. Rajesh Menon", designation: "Dean, School of Engineering", department: "Engineering", qualification: "Ph.D. (Physics), IIT", experience: "21 years", bio: "Leads the AI & robotics research group; 40+ publications.", imageUrl: "/site/person-m3.jpg", featured: "Yes", status: "Published" },
    { id: "fa_3", name: "Prof. Arvind Pandey", designation: "Head, Computer Applications", department: "Computer Applications", qualification: "M.Tech, Ph.D.", experience: "17 years", bio: "Research interests in distributed systems; coordinates the internship programme.", imageUrl: "/site/person-m2.jpg", featured: "Yes", status: "Published" },
    { id: "fa_4", name: "Dr. Farhan Ansari", designation: "Dean, School of Management", department: "Management", qualification: "MBA, Ph.D.", experience: "19 years", bio: "Former consultant who runs the MBA live-projects practice.", imageUrl: "/site/person-m1.jpg", featured: "Yes", status: "Published" },
    { id: "fa_5", name: "Dr. Smita Kulkarni", designation: "Head, School of Commerce", department: "Commerce", qualification: "M.Com, Ph.D., CA", experience: "20 years", bio: "Former chartered accountant who brings the profession into the classroom.", imageUrl: "/site/person-f2.jpg", featured: "Yes", status: "Published" },
    { id: "fa_6", name: "Dr. Anjali Desai", designation: "Dean, School of Pharmacy", department: "Pharmacy", qualification: "Ph.D. (Pharmacology)", experience: "16 years", bio: "Leads clinical-pharmacy partnerships with three teaching hospitals.", imageUrl: "", featured: "No", status: "Published" },
    { id: "fa_7", name: "Lakshmi Menon", designation: "Assistant Professor, BCA", department: "Computer Applications", qualification: "MCA, UGC-NET", experience: "9 years", bio: "Teaches web technologies and mentors the competitive-programming club.", imageUrl: "", featured: "No", status: "Published" },
    { id: "fa_8", name: "Imran Siddiqui", designation: "Assistant Professor, Management", department: "Management", qualification: "MBA (Finance), CFA L2", experience: "8 years", bio: "Runs the student-managed investment fund.", imageUrl: "", featured: "No", status: "Published" },
  ],
  testimonials: [
    { id: "ts_1", imageUrl: "/site/person-f3.jpg", name: "Aditi Verma", role: "B.Tech CSE '26 · SDE at Zenith Systems", quote: "The capstone with an industry mentor and two internships meant I walked into interviews with real projects to talk about.", rating: 5, status: "Published" },
    { id: "ts_2", imageUrl: "/site/person-m5.jpg", name: "Rohan Malhotra", role: "B.Tech ECE '25 · Orbitech Solutions", quote: "MVU's embedded-systems lab gave me hands-on time with the same boards my employer uses. I was productive in week one.", rating: 5, status: "Published" },
    { id: "ts_3", name: "Ishita Banerjee", role: "MBA '26 · Aurum Capital", quote: "Live consulting projects were the highlight. We solved real problems for local companies and it shaped my career choice.", rating: 5, status: "Published" },
    { id: "ts_4", name: "Neelam Kaur", role: "Parent of a B.Pharm student", quote: "Safe campus, caring faculty and regular updates through the parent portal. We always know how our daughter is doing.", rating: 5, status: "Published" },
    { id: "ts_5", name: "Mohit Arora", role: "Parent of a BBA student", quote: "The mentoring system is excellent. My son's confidence has grown a lot in two semesters.", rating: 4, status: "Draft" },
  ],
  gallery: [
    ["Convocation 2026", "Events", "stage", "/site/hero-graduation.jpg"], ["AI & robotics lab", "Academics", "lab", "/site/lab-research.jpg"], ["Main academic block", "Campus", "campus", "/site/campus-aerial.jpg"], ["Open-air learning", "Campus", "campus", "/site/campus-brick.jpg"],
    ["Central library", "Campus", "library", "/site/library.jpg"], ["Hackathon night", "Academics", "lab", "/site/group-laptops.jpg"], ["Cultural fest 'Meridian Nights'", "Arts", "stage", "/site/dance-1.jpg"], ["Botanical garden", "Campus", "garden", "/site/campus-lawn.jpg"],
    ["Annual Sports Meet", "Sports", "sports", "/site/sports-kids.jpg"], ["Design studio", "Arts", "garden", "/site/computer-lab.jpg"], ["Smart classroom", "Academics", "classroom", "/site/lecture-hands.jpg"], ["Orientation week", "Events", "stage", "/site/campus-arch.jpg"],
  ].map((g, i) => ({ id: `gl_${i + 1}`, title: g[0], category: g[1] as GalleryItem["category"], imageUrl: g[3], art: g[2], status: "Published" as const })),
  events: [
    { id: "se_1", title: "MVU Open Day 2027", date: "2027-01-23", time: "10:00 AM", venue: "Convention Centre", description: "Campus tour, faculty interaction and on-spot admission counselling.", category: "Admissions", status: "Published" },
    { id: "se_2", title: "MVU-CET 2027 (Phase 1)", date: "2027-02-14", time: "09:30 AM", venue: "Online & test centres", description: "Entrance test for B.Tech, BCA, BBA and B.Pharm programmes.", category: "Admissions", status: "Published" },
    { id: "se_3", title: "Meridian Tech Summit", date: "2027-02-26", time: "09:00 AM", venue: "Auditorium Complex", description: "Two-day tech conference with industry keynotes and a student hackathon.", category: "Technology", status: "Published" },
    { id: "se_4", title: "Annual Sports Meet", date: "2027-03-08", time: "08:00 AM", venue: "Sports Complex", description: "Track and field, team sports and inter-school events.", category: "Sports", status: "Published" },
    { id: "se_5", title: "Convocation 2027", date: "2027-04-18", time: "11:00 AM", venue: "Convention Centre", description: "Degree award ceremony for the Class of 2027.", category: "Academic", status: "Published" },
    { id: "se_6", title: "Meridian Nights Cultural Fest", date: "2027-03-20", time: "05:00 PM", venue: "Open Air Theatre", description: "Three evenings of music, dance and theatre.", category: "Cultural", status: "Published" },
  ],
  news: [
    { id: "nw_1", imageUrl: "/site/campus-arch.jpg", title: "Admissions 2027 open for all programmes", date: "2026-12-15", category: "Announcement", excerpt: "Applications are invited for undergraduate, postgraduate, doctoral and diploma programmes and the school wing.", body: "Admissions for the 2027 session are now open. Candidates can apply online, book a campus visit and appear for MVU-CET from February 2027. Scholarships up to 100% are available for meritorious candidates.", status: "Published" },
    { id: "nw_2", imageUrl: "/site/hero-engineering.jpg", title: "MVU students win national robotics challenge", date: "2026-11-28", category: "Achievement", excerpt: "A six-member team from the School of Engineering took first place at the national collegiate robotics challenge.", body: "The team built an autonomous waste-sorting robot and outperformed 120 teams from across the country. They will now represent India at the Asia finals in March.", status: "Published" },
    { id: "nw_3", imageUrl: "/site/campus-lawn.jpg", title: "Winter break: 1 to 10 January 2027", date: "2026-12-26", category: "Circular", excerpt: "The campus will remain closed for winter break. Classes resume on 11 January.", body: "Pre-board examinations for the school wing begin on 12 January. University students should check the exam portal for their datesheet.", status: "Published" },
    { id: "nw_4", imageUrl: "/site/office-handshake.jpg", title: "Class of 2026 placement report released", date: "2026-12-05", category: "News", excerpt: "94% of eligible students placed with a highest package of ₹42 LPA and an average of ₹7.8 LPA.", body: "More than 350 recruiters visited campus, offering over 4,100 offers across technology, finance, healthcare and manufacturing.", status: "Published" },
    { id: "nw_5", imageUrl: "/site/lab-research.jpg", title: "New AI & Robotics Centre inaugurated", date: "2026-12-10", category: "News", excerpt: "A 12,000 sq. ft. centre with GPU clusters, robotic arms and a drone arena opens to students.", body: "The centre is open to all undergraduates and offers 24x7 access for project teams.", status: "Published" },
    { id: "nw_6", imageUrl: "/site/campus-aerial.jpg", title: "MVU signs exchange agreement with partner universities", date: "2026-10-18", category: "Announcement", excerpt: "Students can now spend a semester abroad at partner institutions in Europe and Australia.", body: "Details of eligibility and credit transfer will be shared with students in January.", status: "Draft" },
  ],
  facilities: [
    { id: "fc_1", imageUrl: "/site/lab-research.jpg", name: "Innovation & Research Labs", description: "AI, robotics, IoT, VLSI and materials labs with 24x7 access for project teams.", icon: "flask", status: "Published" },
    { id: "fc_2", imageUrl: "/site/library.jpg", name: "Central Library", description: "1.2 lakh volumes, e-journals, a 24-hour reading room and group-study pods.", icon: "library", status: "Published" },
    { id: "fc_3", imageUrl: "/site/sports-kids.jpg", name: "Sports Complex", description: "Football and cricket grounds, 8 indoor courts, a swimming pool and a gym.", icon: "trophy", status: "Published" },
    { id: "fc_4", imageUrl: "/site/auditorium.jpg", name: "Auditorium & Convention Centre", description: "A 1,500-seat auditorium and a convention hall for conferences and fests.", icon: "theater", status: "Published" },
    { id: "fc_5", imageUrl: "/site/lecture-hands.jpg", name: "Smart Classrooms", description: "Interactive displays, lecture capture and a learning management system in every room.", icon: "monitor", status: "Published" },
    { id: "fc_6", name: "Transport", description: "GPS-tracked fleet of 60 buses covering Chandigarh, Mohali, Panchkula and Zirakpur.", icon: "bus", status: "Published" },
    { id: "fc_7", name: "Hostels", description: "Four hostels (two for women) with 4,500 beds, mess, laundry and Wi-Fi.", icon: "home", status: "Published" },
    { id: "fc_8", name: "Health & Counselling", description: "On-campus medical centre, ambulance and a team of professional counsellors.", icon: "heart", status: "Published" },
  ],
  contact: {
    address: "Knowledge Park, Sector 82, JLPL Industrial Area, Mohali, Punjab 140306",
    phone: "+91 172 450 8900", admissionsPhone: "+91 98765 43210", tollFree: "1800-123-0909", email: "admissions@mvu.edu.in",
    hours: "Monday to Saturday, 9:00 AM - 5:00 PM", mapNote: "20 minutes from Chandigarh International Airport",
  },
  seo: {
    title: "Meridian Valley University, Mohali | Admissions 2027, B.Tech, MBA, BCA & more",
    description: "NAAC A+ accredited university in Mohali with 80+ programmes, 94% placements and scholarships up to 100%. Apply for 2027 admissions today. (Fictional demo institution.)",
    keywords: "university in Mohali, B.Tech admission 2027, MBA, BCA, scholarships",
    ogImage: "", robots: "index, follow", canonical: "https://www.mvu.edu.in",
  },
  pages: [
    ["Home", "/", "Home", "Meridian Valley University | Admissions 2027"], ["About Us", "/about", "About", "About MVU"], ["Academics", "/academics", "Academics", "Schools & Academics | MVU"], ["Courses & Programs", "/courses", "Programs", "Courses & Programs | MVU"],
    ["Admissions", "/admissions", "Admissions", "Admissions 2027 | MVU"], ["Placements", "/placements", "Placements", "Placements & Recruiters | MVU"], ["Faculty", "/faculty", "Faculty", "Our Faculty | MVU"], ["Campus & Infrastructure", "/infrastructure", "Facilities", "Campus & Facilities | MVU"],
    ["Gallery", "/gallery", "Gallery", "Campus Gallery | MVU"], ["Events", "/events", "Events", "Events | MVU"], ["News & Announcements", "/news", "News", "News | MVU"], ["Contact Us", "/contact", "Contact", "Contact MVU"],
    ["Admission Enquiry", "/inquiry", "Inquiry Form", "Apply / Enquire | MVU"], ["Student / Parent Login", "/login", "Portal Login", "Portal Login | MVU"], ["Alumni Network", "/alumni", "Custom", "Alumni | MVU"],
  ].map((p, i) => ({ id: `pgd_${i + 1}`, title: p[0], slug: p[1], template: p[2], status: (p[1] === "/alumni" ? "Draft" : "Published") as PageDef["status"], inMenu: (["/about", "/courses", "/admissions", "/placements", "/faculty", "/infrastructure", "/events", "/contact"].includes(p[1]) ? "Yes" : "No") as "Yes" | "No", seoTitle: p[3], updatedAt: `2026-12-${String(10 + (i % 18)).padStart(2, "0")}` })),
  media: [
    { id: "md_1", name: "campus-aerial.jpg", kind: "Image", size: "2.4 MB", url: "", art: "campus", uploadedOn: "2026-11-02", usedIn: "Hero, Gallery" },
    { id: "md_2", name: "ai-robotics-lab.jpg", kind: "Image", size: "1.9 MB", url: "", art: "lab", uploadedOn: "2026-11-02", usedIn: "Hero, Gallery" },
    { id: "md_3", name: "convocation-2026.jpg", kind: "Image", size: "2.1 MB", url: "", art: "stage", uploadedOn: "2026-10-14", usedIn: "Gallery" },
    { id: "md_4", name: "central-library.jpg", kind: "Image", size: "1.1 MB", url: "", art: "library", uploadedOn: "2026-09-05", usedIn: "Gallery" },
    { id: "md_5", name: "sports-meet.jpg", kind: "Image", size: "1.6 MB", url: "", art: "sports", uploadedOn: "2026-08-20", usedIn: "Gallery" },
    { id: "md_6", name: "prospectus-2027.pdf", kind: "Document", size: "6.2 MB", url: "", art: "doc", uploadedOn: "2026-12-10", usedIn: "Admissions" },
    { id: "md_7", name: "fee-structure-2027.pdf", kind: "Document", size: "420 KB", url: "", art: "doc", uploadedOn: "2026-12-10", usedIn: "Admissions" },
    { id: "md_8", name: "campus-tour.mp4", kind: "Video", size: "58 MB", url: "", art: "campus", uploadedOn: "2026-06-18", usedIn: "-" },
  ],
};

export const SITE_STATUS_SEED: SiteStatus = {
  state: "published",
  publishedAt: "2026-12-20T11:30:00",
  liveUrl: "https://meridianvalley.orynticlabs.app",
  history: [
    { id: "ph_1", action: "Published", by: "Neha Kapoor", at: "2026-12-20T11:30:00", note: "Admissions 2027 banner, placement report and updated programs" },
    { id: "ph_2", action: "Published", by: "Neha Kapoor", at: "2026-11-02T16:05:00", note: "New campus photos and faculty updates" },
    { id: "ph_3", action: "Published", by: "Vikram Malhotra", at: "2026-06-18T10:00:00", note: "Initial launch of the University Portal theme" },
  ],
};
