# Stayora Frontend — "Find Your Place. Feel at Home."

Stayora is an Indian residential rental discovery and listing platform designed for students and working professionals. This frontend prototype covers **Navi Mumbai** (**Panvel**, **Kamothe**, **Belapur**, **Kharghar**) using **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Lucide React**.

> **Frontend-Only Scope:** No backend server, database, Prisma, Firebase, Cloudinary, or Next.js API routes are connected yet. All network calls go through a typed mock API adapter (`src/api/stayoraApi.ts`) synced with `localStorage`.

---

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Accounts (Simulated OTP: `123456`)

| Role | Demo Mobile Number | Flow |
| :--- | :--- | :--- |
| **Customer** | `9876543210` | Welcome → Role Selection → Auth + OTP → Customer Home |
| **Provider (PG Owner)** | `9845011212` | Welcome → Role Selection → Auth + OTP → Provider Home |
| **New User Sign Up** | Any new 10-digit number (`6–9` prefix) | Walks through full Profile Creation & Preferences / Provider Type |

---

## Architecture (`src/`)

```text
src/
├── app/                         # Next.js App Router pages (role-guarded)
│   ├── page.tsx                 # Welcome Page ("Find a place that feels like home.")
│   ├── role-selection/          # Customer vs Provider selection
│   ├── auth/                    # Mobile Login / Sign Up + mandatory OTP verification
│   ├── profile-setup/           # Customer profile creation (photo picker, user type)
│   ├── onboarding/              # Customer accommodation preferences (Navi Mumbai)
│   ├── explore/                 # Customer Home & full discovery filter panel
│   ├── search/                  # Filtered search results & mobile filter drawer
│   ├── properties/[id]/         # Property details, gallery, cost breakdown, reviews, reporting
│   ├── favourites/              # Saved properties
│   ├── services/                # Tiffin, mess, food & laundry directory
│   ├── activity/                # Customer enquiries & visit tracking
│   ├── provider/
│   │   ├── page.tsx             # Provider Home summary & recent activity
│   │   ├── type/                # Broker vs PG Owner selection
│   │   ├── profile-setup/       # Provider profile creation (no KYC)
│   │   ├── profile/             # Edit provider profile
│   │   ├── add-property/        # 7-step camera, GPS & video listing wizard
│   │   ├── properties/          # My Properties (statuses, edit, availability)
│   │   ├── enquiries/           # Customer leads & replies
│   │   └── visits/              # Accept / Reject / Propose alternate time
│   └── admin/                   # Restricted admin moderation queue
├── api/                         # Express-shaped API client & mock adapters
├── components/                  # Reusable UI, property, search, filter, layout & auth guards
├── features/                    # Domain flows (auth, media camera/video, preferences, provider)
├── hooks/                       # useStayora derived state hook
├── lib/                         # StayoraProvider (useSyncExternalStore + localStorage)
├── mock-data/                   # Navi Mumbai localities, properties, local services, engagement
├── types/                       # Shared TypeScript interfaces
└── utils/                       # INR formatting & deterministic preference matching
```

---

## In-App Camera, GPS & Watermark Capture

* Implemented in `src/features/media/InAppCameraCapture.tsx` and `src/features/media/InAppVideoRecorder.tsx`.
* Uses `navigator.mediaDevices.getUserMedia`, HTML5 `<canvas>`, `MediaRecorder`, and optional `navigator.geolocation.getCurrentPosition`.
* Stamps visible **Stayora Field Capture • Locality, Navi Mumbai** + timestamp + GPS coordinates onto a watermarked image while preserving the original frame and metadata.
* Normal gallery file uploads are disabled for property photos and videos.
* GPS and timestamps are explicitly presented as **verification evidence**, not absolute proof of property authenticity.

---

## Future Express Backend Integration

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_USE_MOCK_API=false` and `NEXT_PUBLIC_API_BASE_URL=https://your-express-api/api/v1`.
3. Replace the mock handlers inside `src/api/stayoraApi.ts` with `expressRequest(...)` calls from `src/api/client.ts`—UI components and pages require zero restructuring.

---

## Verification Scripts

```bash
npx tsc --noEmit
npm run lint
npm run build
```
