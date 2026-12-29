# School & College Management ERP OS · OrynticLabs Catalog

*Complete Institution Management Platform.* A **frontend-only proof of concept** for a fictional institution,
**Meridian Valley University** (university + integrated K-12 school wing, Mohali, Punjab). There is no backend, database,
Prisma, API, real authentication, payment gateway or real email/SMS/WhatsApp. All data is mock data stored in `localStorage`.

```bash
npm install
npm run dev          # http://localhost:3003  (3000-3002 and 3010 are used by the other Oryntic apps)
npm run build && npm start
```

`/` redirects to `/admin`; unauthenticated visitors land on the OryCMS login at `/admin/login`.

## Demo logins (role based)
Credentials live in `src/data/accounts.ts` and are shown on the login page ("Demo accounts": click a row to fill the form).

| Role | Login ID | Password | Role | Login ID | Password |
|---|---|---|---|---|---|
| Super Admin | `MVU-SA-001` | `Super@123` | Accountant | `MVU-AC-001` | `Accounts@123` |
| Principal | `MVU-PR-001` | `Principal@123` | HR Manager | `MVU-HR-001` | `Hrmanager@123` |
| Institution Admin | `MVU-IA-001` | `Instadmin@123` | Librarian | `MVU-LB-001` | `Library@123` |
| Admission Officer | `MVU-AO-001` | `Admission@123` | Transport Manager | `MVU-TM-001` | `Transport@123` |
| Exam Coordinator | `MVU-EX-001` | `Exams@123` | Hostel Warden | `MVU-HW-001` | `Hostel@123` |
| Teacher | `MVU-T-016` | `Teacher@123` | Receptionist | `MVU-RC-001` | `Reception@123` |
| Student | `MVS-2026-0105` | `Student@123` | Parent | `MVP-0001` | `Parent@123` |

Sign-in is validated in the browser against that list (this is a POC; nothing is secret). Student, parent and teacher accounts
also work from the public website's *Student / Parent Login* page.

## Three experiences
| Experience | Routes | Notes |
|---|---|---|
| OryCMS admin panel | `/admin/**` | 17 modules, ~140 screens, navigation and access filtered per role |
| Institution Frontstore (public website) | `/site/**` | 6 themes with real photography; visitors see the *published* snapshot, admins preview the draft with `?preview=draft` |
| Role portals | `/portal/student`, `/portal/parent`, `/portal/teacher` | own shell, navigation and data |

## Frontstore & Theme Hub
Modelled on `rms-web` (Website Themes): a **library** of themes rendered live as thumbnails, and a per-theme **studio** with a
device-accurate preview (iframe of the real site), palette presets, colours, typography and corner style, then **Apply to website**.
Applying changes the *draft*; **Preview & Publish** runs pre-publish checks and publishes a snapshot (or unpublishes).

Each theme is a **layout descriptor** (header, hero, card style, footer, heading style, page banner) plus fonts, corner style and three
palettes, so themes differ structurally, not just in colour:

| Theme | Character |
|---|---|
| **University Portal** (default) | utility bar, programme mega-menu, photographic hero with instant enquiry form, rankings strip, sticky *Apply Now* tab |
| **Heritage** | centred masthead, arched hero photo, serif ornamented headings |
| **Campus Modern** | left-aligned header, split hero with offset frame, accent-bordered cards |
| **Academy Classic** | two-tier header with navigation band, full-bleed photo hero with quick-action cards, photographic page banners |
| **Scholar Editorial** | minimal pill navigation, editorial hero with floating figures, borderless soft cards, light footer |
| **Sunrise Junior** | playful K-12 look: sticker badges, pastel colour-cycled cards, rounded type |

Homepage sections (reorderable, show/hide) include rankings, stats, about, programme tabs, schools, placements, recruiter marquee,
why-us, gallery (bento grid + keyboard lightbox), **campus-tour banner**, scholarships, testimonials, events, news, **FAQ accordion** and CTA.

**Photography.** The site uses 29 free-licence photographs from Unsplash, stored in `public/site/` (resized, about 4.6 MB in total),
wired into hero banners, programmes, schools, facilities, news, gallery, faculty/testimonial/placement portraits and the campus tour.
Every image slot falls back to a generated SVG illustration, and admins can replace any photo through the *image* field in
Frontstore. People shown are stock-photo models, not real students or staff. The institution, rankings and figures remain fictional.

* Content is edited under *Frontstore*: pages, branding, header/footer, menus, homepage sections, hero banners, programs, schools,
  rankings, placements, scholarships, FAQs, campus-tour banner, faculty, testimonials, gallery, events, news, infrastructure, contact, media, SEO.
  The website enquiry form creates real records in **Admissions → Enquiries**.

## Design system
Matches the OryCMS admin in `orynticlabs-web` (OKLCH tokens, `#FF5500` accent, Inter, 12px radius, grouped accordion sidebar, ⌘K palette,
copied shadcn/Radix primitives, the official two-panel login). The sidebar top shows the tenant's logo and name, with "Powered by OryCMS".
`orynticlabs-web` and `rms-web` were read for reference and **not modified**.

## Architecture
```
src/app/            routes: admin (shell group + login), portal, site, redirect from /
src/components/     ui (OryCMS primitives) · erp (ResourceView, fields, charts) · shell (frame, gates) · site (public website)
src/data/           seed data + collections.ts + accounts.ts + site.ts (frontstore model and themes)
src/features/<mod>/ one folder per module, lazy-loaded; frontstore/theme-hub.tsx is the theme library + studio
src/lib/            store (localStorage), auth, roles, nav, site-store (draft/publish), utils
```
The demo "today" is fixed to **29 Dec 2026**; use *Reset demo data* (account menu) to restore the seed data.

## Known limitations
* The student directory covers the **school wing**; university applicants can be approved and marked enrolled but are not added to the
  directory, attendance or fees.
* Hostel and transport charges are folded into the annual fee assignment but do not create separate invoices.
* Uploads, messaging, payments, receipts and certificates are simulated (images under 600 KB are kept as data URLs; "print" uses the browser).
* There is no dark-mode toggle and no automated test suite. Verification used scripted browser runs (all routes, interaction flows, 14-role sweep).
