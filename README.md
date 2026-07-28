# GoTounes 🇹🇳

**Discover Tunisia. Safely.**

A travel discovery platform for Tunisia — verified places, real prices in TND, and honest community safety ratings. Built because travellers (and locals) had no trustworthy source for *what a place actually costs* and *whether it's safe to go*.

🔗 **Live:** [gotounes.me](https://gotounes.me)

---

## Screenshots

<!-- Add real screenshots: create a /docs folder, drop the images in, and update these paths -->
| Discover | Place detail | Map |
|---|---|---|
| ![Home](docs/home.png) | ![Detail](docs/detail.png) | ![Map](docs/map.png) |

---

## Features

- **Verified places** — every listing carries a verification flag, a safety score and a real average price in TND
- **Community submissions** — users submit places with photos through a moderation queue before they go live
- **Reviews & favourites** — ratings, tags, "recent visit" signals and likes, synced per user
- **Interactive map** — Leaflet map of every geolocated place
- **Report system** — users flag wrong prices, closures or safety risks for moderator review
- **Admin dashboard** — moderation queue, flagged content, place/review management and user roles
- **Share cards** — every place generates a branded Open Graph image, so a shared link unfurls as a card in WhatsApp, Instagram or X
- **Auth** — email/password and Google OAuth, with cookie-based SSR sessions

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions) |
| Language | TypeScript |
| UI | React 19, Tailwind CSS 4, lucide-react |
| Backend | Supabase — PostgreSQL, Auth, Storage |
| Maps | Leaflet / react-leaflet |
| Hosting | Vercel |

## Architecture

The app has no separate API server — Supabase *is* the backend — so the codebase is organised in clear layers, with authorization enforced in the database itself via Row Level Security.

```
app/                    Routes (server components) + server actions
├── admin/              Moderation dashboard
│   ├── _components/    Per-tab UI (pending, flagged, places, reviews, users)
│   ├── data.ts         Admin queries + role gate
│   └── actions.ts      Moderation server actions
├── destinations/[id]/  Place detail + dynamic OG share card
└── explore, map, submit, profile, favorites

components/             Reusable UI
context/                AuthProvider — single source of auth state
lib/
├── repositories/       Data access, one module per domain
├── supabase/           Typed client (browser + SSR) & generated DB types
├── constants.ts        Regions, categories, limits
├── validation.ts       Input sanitization (URLs, uploads, filters)
└── errors.ts           Typed DataError
proxy.ts                Centralized auth gate + session refresh
supabase/               RLS policies
```

**Design decisions worth calling out:**

- **Repository pattern** — routes never talk to Supabase directly; each domain (destinations, favourites, profiles, auth) owns its queries, so data access is testable and swappable.
- **Fail loudly** — repositories throw a typed `DataError` instead of returning empty arrays, so a backend failure renders a real error state rather than a page that silently looks empty.
- **Auth in one place** — a single `AuthProvider` owns session state; `proxy.ts` gates protected routes and refreshes Supabase cookies so sessions don't silently expire.
- **Security in depth** — PostgreSQL RLS policies, a privilege-escalation trigger on `profiles`, CSP and security headers, and server-side validation of URLs, uploads and search input.

## Getting started

```bash
git clone https://github.com/oblhdj/gotounes-web.git
cd gotounes-web
npm install
```

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Apply the database policies in `supabase/rls-policies.sql` via the Supabase SQL editor, then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Roadmap

- [ ] Internationalisation (EN / FR / AR)
- [ ] PWA — installable, offline-friendly
- [ ] SEO: structured data for places, sitemap
- [ ] Partnerships with hostels and local guides

## Author

**Oussema Ben Elhadj** — Computer Engineering student at ENIS, Sfax
[LinkedIn](https://linkedin.com/in/oussema-benelhadj) · [GitHub](https://github.com/oblhdj)
