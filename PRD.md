# Stayora — Product Requirements Document (PRD)

**Product Identity:** *Stayora — Find Your Place. Feel at Home.*  
**Version:** 1.0 (Frontend Prototype & Architecture Baseline)  
**Date:** December 19, 2026  
**Target Market (Initial Release):** Navi Mumbai — **Panvel**, **Kamothe**, **Belapur**, **Kharghar**  
**Primary Users:** Students, Working Professionals, PG Owners, Property Brokers, Single Platform Administrator

---

## 1. Executive Summary & Vision

Stayora is a residential rental discovery and listing platform built for **students and working professionals** in India. Unlike hotel/resort booking apps or opaque classifieds filled with recycled stock photos and surprise fees, Stayora focuses on **transparency, verified live room capture, clear INR pricing, and direct scheduling** between renters and accommodation providers.

### Core Value Propositions
1. **Verified Visual Evidence Over Stock Photos:** Property providers capture photos and walkthrough videos directly inside Stayora's in-app camera with capture timestamps and optional GPS watermarks (gallery file uploads disabled).
2. **Zero-Surprise INR Pricing:** Upfront display of monthly rent, refundable security deposit, monthly maintenance, electricity billing terms, notice period, and lock-in months.
3. **Curated Hyper-Local Launch:** Focused exclusively on four high-demand Navi Mumbai educational and corporate corridors (**Panvel**, **Kamothe**, **Belapur**, **Kharghar**).
4. **Trust & Accountability:** Pending listing review before publishing, resident ratings, fraud/misleading-photo reporting, and clear disclosure that timestamps and GPS metadata are supporting evidence—not standalone proof of authenticity.

---

## 2. Product Constraints & Non-Goals (MVP Scope)

| Constraint / Guardrail | Decision |
| :--- | :--- |
| **Current Phase** | Frontend-only prototype (`frontend/`) using Next.js App Router, React, TypeScript, Tailwind CSS, GSAP, and Lucide React. |
| **Deferred Integrations** | No Node.js/Express server, PostgreSQL, Prisma ORM, Firebase, Cloudinary, n8n, real SMS OTP gateway, or Next.js API routes yet. |
| **No Provider KYC** | Broker KYC and PG-owner KYC are explicitly excluded. |
| **No Public Admin Role** | Admin never appears on public Customer/Provider role selection; gated by a single admin identity + single secret key (`STAYORA-ADMIN-2026` in prototype). |
| **No Multi-Role Silos** | Brokers and PG Owners share a unified Provider workspace tailored by `providerSubtype` (`BROKER` / `PG_OWNER`). |
| **No AI Matching** | Recommendations use deterministic preference-based scoring (`computePreferenceMatchScore`), not AI agents. |
| **No Real Payments** | Online rent/deposit payment checkout is excluded from the MVP UI. |

---

## 3. Target Personas & Roles

### 3.1 Customer (`role: "customer"`)
- **Subtypes (`userType`):** Student, Working Professional, Other.
- **Goals:** Discover PGs, 1–2 BHK flats, hostels, co-living suites, and shared rooms within budget near colleges/stations; inspect genuine room photos and INR deposit splits; shortlist favourites; message providers; request in-person or video visits; find nearby tiffin/mess/laundry services.

### 3.2 Provider (`role: "provider"`)
- **Subtypes (`providerSubtype`):** `BROKER` (lists flats/PGs on behalf of owners) or `PG_OWNER` (directly lists own PG accommodation).
- **Goals:** Post vacancies with accurate INR rent, landmark/station proximity, tenant suitability (`Male`, `Female`, `Family`, `Anyone`, `All`), and live camera photos/video; manage availability; edit or delete vacancies; reply to enquiries and confirm/reschedule visits.

### 3.3 Single Administrator (`role: "admin"`)
- **Sole Authorized Admin:** Single restricted account (`Nandini Menon`, `moderation@stayora.in`), unlocked strictly via the **Admin Secret Key** at `/admin-login`.
- **Goals:** Review pending property listings and field photo GPS/timestamp evidence; approve, request changes, reject, or suspend listings; triage fraud reports; moderate resident reviews; monitor customer enquiries and visit activity.

---

## 4. End-to-End User Journeys

### 4.1 Landing & Entry (`/`)
1. First screen is always the cinematic architectural **Welcome / Landing Page** (`src/app/page.tsx`) featuring:
   - Clean public header (without app workspace icons like `Saved`, notification bell, or role tabs).
   - 4 Navi Mumbai architectural arches (`Panvel`, `Kamothe`, `Belapur`, `Kharghar`) + oversized serif `STAYORA` wordmark + `"Find a place that feels like home."`
   - Scroll-driven sections (`StorytellingSection`, 7-card cursor-reactive `FeaturedCarouselSection`, interactive `NaviMumbaiMapSection`, `CinematicRevealSection`, interactive `HowItWorksSection`, alternating Left–Right zig-zag `TrustTransparencySection`, dual-marquee `TestimonialsSection`, hover-preview `FaqSection`, and `FinalCtaFooterSection`).
2. Clicking **Get Started** / **Login / Get Started** opens **`/role-selection`** (`Find Accommodation` vs `List Your Property`, plus a discreet restricted **Admin Secret Key Login** bar underneath).

### 4.2 Customer Journey
`Welcome (/)` → `Role Selection (/role-selection)` → `Mobile Login / Sign Up + Mandatory OTP (/auth?role=customer)` → `Customer Profile Creation (/profile-setup)` → `Accommodation Preferences (/onboarding)` → `Customer Home (/explore)` → `Search Results (/search)` → `Property Details (/properties/[id])`

Supporting customer screens:
- **Saved Favourites** (`/favourites`)
- **Enquiries & Visit Tracker** (`/activity`)
- **Tiffin, Mess, Food & Laundry Services** (`/services`)
- **Settings** (`/settings`)

### 4.3 Provider Journey
`Welcome (/)` → `Role Selection (/role-selection)` → `Mobile Login / Sign Up + Mandatory OTP (/auth?role=provider)` → `Provider Type Selection (/provider/type)` → `Provider Profile Creation (/provider/profile-setup)` → `Provider Home (/provider)`

Provider workspace pages:
- **Add New Property / Vacancy Wizard** (`/provider/add-property`)
- **My Properties Inventory** (`/provider/properties`) — view status, edit details/terms, pause/resume availability, or **delete vacancy**
- **Customer Enquiries** (`/provider/enquiries`) — inspect leads and reply
- **Property Visits** (`/provider/visits`) — accept, reject, or propose alternate date/time slots
- **Provider Profile** (`/provider/profile`) & **Settings** (`/settings`)

### 4.4 Single-Admin Journey
`Restricted Entry (/admin-login or /admin when signed out)` → `Single Admin Secret Key Verification` → `Admin Moderation Console (/admin)`

---

## 5. Functional Requirements by Feature Area

### 5.1 Authentication, OTP & Route Protection
- **FR-AUTH-01 (Mandatory OTP):** Mobile number + 6-digit OTP verification is mandatory for both Login and Sign Up across Customer and Provider (`DEMO_OTP_CODE = "123456"` in prototype, 60-second expiry timer, resend cooldown, expired/invalid OTP error states). No password-only login exists.
- **FR-AUTH-02 (Single Admin Secret Key):** Admin cannot log in or register via public OTP forms. Only the sole admin account can unlock `/admin` using the single Admin Secret Key on `/admin-login`.
- **FR-AUTH-03 (Role-Based Route Guarding):** `AuthGuard` enforces authentication, onboarding completion, and strict role isolation—Customers cannot open `/provider/*` or `/admin`, and Providers cannot open `/admin` or customer-only flows simply by changing the URL.

### 5.2 Customer Discovery, Swipeable Filters & Search
- **FR-DISC-01 (Swipeable Filter Deck):** Customer Home (`/explore`) includes an interactive 6-card swipeable filter deck (`SwipeableFilterDeck`) covering locality, monthly rent budget, stay category, room sharing, commute/food, and required amenities with live match count.
- **FR-DISC-02 (Structured Search & Sticky Filters):** `/search` provides real-time search query, sorting (`Preference Match`, `Rent Low-to-High`, `Rent High-to-Low`, `Highest Rated`, `Newest`), active filter chips, fallback suggestions on 0 matches, and a sticky desktop `FilterSidebar` filtering across:
  - Navi Mumbai Locality (`Panvel`, `Kamothe`, `Belapur`, `Kharghar`)
  - Accommodation Category (`PG`, `Flat`, `Hostel`, `Co-living`, `Shared Accommodation`)
  - Monthly Rent Range & Max Security Deposit (INR)
  - Occupancy / Vacancy Suitable For (`Male`, `Female`, `Family`, `Anyone`, `Students`, `Working Professionals`, `Boys Only`, `Girls Only`, `Co-ed`, `All`)
  - Room Sharing (`Single`, `Double`, `Triple`, `Studio`, `1 BHK`, `2 BHK`)
  - Furnished Status & Food Availability (`Included in Rent`, `Optional Mess`, `Self-Cooking Kitchen`, `Not Available`)
  - Max Distance (`km`), Availability Window, and Amenities (`COMMON_FACILITIES`)

### 5.3 Property Details & Customer Actions (`/properties/[id]`)
- **FR-PROP-01:** Multi-photo gallery, optional walkthrough video player, full INR cost breakdown (`CostBreakdown`: monthly rent, refundable deposit, maintenance, electricity, onboarding fee, notice period, lock-in months).
- **FR-PROP-02:** Amenities, house rules, stylized Navi Mumbai location & nearby landmarks/station distances (`LocationMapPlaceholder`), and field-capture verification metadata panel (`VerificationPanel`).
- **FR-PROP-03:** Working modals for **Express Interest**, **Contact Provider**, **Request Visit** (in-person or video walkthrough with date & time slot), **Write a Review**, and **Report Listing** (fake listing, wrong rent, misleading photos, generating a reference ID).

### 5.4 Provider Camera-First Property & Vacancy Listing (`/provider/add-property`)
- **FR-LIST-01 (Guided Wizard):**
  1. Select Property Type (`PG`, `Flat`, `Hostel`, `Co-living`, `Shared Accommodation`).
  2. Property Details & Pricing: title, locality, complete address, **nearby landmark/main road**, **nearest railway/metro station** (with distance & walk time + locality presets), **additional nearby places builder** (colleges, tech parks, bus stops, hospitals, markets), INR rent/deposit/maintenance, notice period, lock-in period, electricity billing, furnishing, rooms/beds, **Vacancy Suitable For (`Male`, `Female`, `Family`, `Anyone`, `All`, Students, Working Professionals)**, room sharing, food availability, amenities, and custom house rules.
  3. **In-App Camera Photos (`InAppCameraCapture`):** Uses `navigator.mediaDevices.getUserMedia` + HTML5 `<canvas>` + optional `navigator.geolocation.getCurrentPosition` (with graceful permission/unavailable fallback & simulation for prototype testing). Gallery file uploads are strictly blocked. Stamps visible `STAYORA FIELD CAPTURE • LOCALITY` + timestamp + GPS coordinates while keeping original frames.
  4. **In-App Walkthrough Video (`InAppVideoRecorder`):** Uses `MediaRecorder` in-app recording + preview/retake (gallery upload blocked).
  5. **Preview & Submit:** Complete summary before submission; submitted vacancies enter `pending_review` status in `My Properties`.
- **FR-LIST-02 (Edit & Delete Vacancy):** Providers can edit listing details (including address/landmark, nearest station, vacancy tenant type, rent, deposit, beds, notice/lock-in), pause/resume availability, or **permanently delete a vacancy** (with confirmation modal) from `My Properties`, `Provider Home`, or post-submission confirmation.

### 5.5 Additional Local Services (`/services`) & Settings (`/settings`)
- **FR-SERV-01:** Searchable directory of Navi Mumbai Tiffin Services, Mess Facilities, Food Providers, and Laundry Services with locality filters, delivery filter, and simulated callback requests.
- **FR-SET-01:** Dedicated `/settings` workspace for Customer, Provider, and Admin covering notification toggles, default Navi Mumbai locality, minimal-motion toggle, demo data reset, and sign out.

### 5.6 Single-Admin Moderation Console (`/admin`)
- **FR-ADM-01:** Summary counters (*Pending Review*, *Approved Live*, *Open Fraud Reports*, *Enquiries & Visits*).
- **FR-ADM-02:** Filterable listing verification queue (*Pending*, *Approved*, *Rejected / Suspended*, *All*) displaying photo capture timestamps & GPS metadata with **Approve**, **Request Changes**, **Reject**, and **Suspend** actions.
- **FR-ADM-03:** Fraud & misleading photo report triage (*Under Review*, *Resolve*, *Dismiss*), resident review moderation (*Hide* / *Restore*), and live enquiries/visits monitor.

---

## 6. Design System & Responsive Standards

| Token | Value | Usage |
| :--- | :--- | :--- |
| **Warm Ivory** | `#F7F4EF` | Global canvas with subtle `48px × 48px` architectural grid |
| **Soft Beige** | `#E8DDD3` | Borders, subtle section surfaces, secondary badges |
| **Taupe** | `#C8B5A8` | Secondary strokes, grid lines, timeline connectors |
| **Muted Terracotta** | `#B68D79` | Eyebrow labels, accents, secondary CTA buttons |
| **Dark Espresso** | `#40352F` | Primary typography |
| **Deep Navy** | `#1C2B45` | Primary action buttons, active highlights, spotlight cards |
| **Pure White** | `#FFFFFF` | Elevated cards and interactive panels |

- **Typography:** Playfair Display (editorial serif display headings), Manrope (UI headings), Inter (body text & tabular INR pricing).
- **Responsive Breakpoints:** Desktop (`max-w-[1440px]` unified shell across Navbar, Footer, Landing, Customer, Provider, and Admin pages), Tablet (`md:`/`lg:` adaptive stacks), Mobile (bottom navigation on workspace routes, mobile filter modal, simplified GSAP reveals).
- **Motion:** GSAP + ScrollTrigger with `matchMedia` (`prefers-reduced-motion` support and desktop-pinned hero parallax).

---

## 7. Technical Architecture & Future Backend Handoff

### 7.1 Frontend Directory Structure (`frontend/src/`)
- `app/` — Next.js App Router routes (`/`, `/role-selection`, `/auth`, `/profile-setup`, `/onboarding`, `/explore`, `/search`, `/properties/[id]`, `/favourites`, `/services`, `/activity`, `/settings`, `/provider/*`, `/admin-login`, `/admin`).
- `api/` — `client.ts` (future REST transport) + `stayoraApi.ts` (Express-shaped mock adapter covering auth, admin secret key, profile, preferences, properties CRUD/delete, enquiries, visits, reviews, fraud reports, admin moderation, services).
- `lib/stayora-store.tsx` & `hooks/useStayora.ts` — Shared client-side state (`useSyncExternalStore` + `localStorage`) keeping listings, favourites, enquiries, visits, notifications, and moderation synchronized.
- `components/` — Modular `layout/`, `landing/`, `property/`, `filters/`, `search/`, `forms/`, `auth/`, and `ui/` primitives.
- `features/` — Domain workflows (`auth/`, `preferences/`, `provider/`, `media/`).
- `mock-data/` & `utils/` — Navi Mumbai seed properties, local services, engagement fixtures, INR formatting, and deterministic matching.

### 7.2 Backend Integration Roadmap (Phase 2)
1. Stand up Node.js + Express + PostgreSQL + Prisma API mirroring endpoints in `stayoraApi.ts`.
2. Replace simulated OTP (`123456`) with a real SMS OTP gateway and JWT/session cookies.
3. Replace single-admin client secret check with server-side credential/secret validation and RBAC middleware.
4. Connect signed media uploads to Cloudinary for in-app captured photos and walkthrough videos (preserving original + watermarked assets and GPS/timestamp audit logs).
5. Toggle `NEXT_PUBLIC_USE_MOCK_API=false` and set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` without rewriting UI components.
