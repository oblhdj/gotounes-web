# ADR-0001: Baseline Architecture Pattern for GoTounes

**Status:** Proposed
**Date:** 2026-07-28
**Deciders:** Oussema Ben Elhadj (sole maintainer)

---

## Context

GoTounes is a travel discovery platform for Tunisia: verified places, honest prices
in TND, community safety ratings, user submissions with moderation, reviews and
favourites. This ADR asks a greenfield question — *if we started today, knowing what
we now know, what architecture should we choose?*

### Forces at play

| Force | Detail |
|---|---|
| **Team size** | One part-time developer (engineering student). This dominates every other constraint. |
| **Budget** | Effectively zero. Must run on free tiers. |
| **Growth channel** | SEO and shareable links. Server-rendered HTML is a hard requirement, not a preference. |
| **Product shape** | User-generated content with a moderation workflow — trust is the product. |
| **Security** | Authorization is existential: a public API key ships in every browser. |
| **Future** | Multi-language (EN/FR/AR), possible mobile client, possible bookings layer. |
| **Traffic** | Low initially. Optimising for scale now would be premature. |

### Lessons already learned the hard way

1. **Business rules duplicated across clients drift.** The daily submission limit was
   implemented separately in Dart and TypeScript. Two implementations, one rule.
2. **Layer-based folders hide features.** Code for "reviews" was scattered across
   `services/`, `screens/`, `widgets/` and `models/`.
3. **Silent failure is worse than loud failure.** Repositories returning `[]` on error
   made an outage indistinguishable from an empty database.
4. **Schema without migrations rots.** Untracked schema produced defensive code that
   guessed at which columns existed.

---

## Decision

Adopt a **feature-sliced modular monolith on Next.js + Supabase, with authorization
and shared business rules pushed into PostgreSQL.**

Four commitments:

1. **One deployable unit** (modular monolith) — no services, no separate API.
2. **Organise by feature, not by layer** — vertical slices with explicit public APIs.
3. **The database is the backend** — RLS, constraints and RPC functions hold the rules
   that every client must obey.
4. **Migrations are the single source of truth** for schema, policies and rules.

---

## Options Considered

### Option A: Feature-sliced modular monolith on Next.js + Supabase *(chosen)*

| Dimension | Assessment |
|---|---|
| Complexity | **Low** — one repository, one deployment |
| Cost | **Free tier** — Vercel + Supabase |
| Scalability | Sufficient to six figures of monthly users; Postgres is the ceiling, and it's far away |
| Team familiarity | **High** — already the working stack |
| Time to ship | **Fastest** — no backend to build or operate |

**Pros**
- No API layer to write, deploy, secure or pay for; auth, storage and database included
- Server Components and Server Actions give SSR (SEO) without hand-written endpoints
- Feature slices mean everything about "reviews" lives in one directory
- Rules in the database cannot drift between web, mobile or admin clients
- Extraction path stays open: a slice with a clean public API can become a service later

**Cons**
- Vendor coupling to Supabase (mitigated: it is Postgres — the data is portable)
- Background jobs and scheduled work are awkward without a server process
- Requires real PostgreSQL competence (RLS, triggers, functions) — a skill gap to close
- Heavy compute (ML, image processing) has no natural home

---

### Option B: Layered/Clean architecture with a separate backend API

Next.js frontend + a dedicated FastAPI or NestJS service owning all business logic.

| Dimension | Assessment |
|---|---|
| Complexity | **Medium-High** — two codebases, two deployments, an API contract to maintain |
| Cost | Hosting for an always-on service; free tiers sleep and cause cold starts |
| Scalability | Excellent, and largely irrelevant at current traffic |
| Team familiarity | Medium — FastAPI is known from the STRAT.IN internship |
| Time to ship | **Slowest** — auth, CRUD and storage must be built from scratch |

**Pros**
- Business logic lives in one place, in one language, shared by all clients
- No vendor lock-in; full control over the data layer
- Natural home for background jobs, cron and ML workloads
- Textbook separation of concerns — easy to explain in an interview

**Cons**
- Doubles the maintenance surface for a single part-time developer
- Rebuilds what Supabase provides free: auth, storage, row-level authorization
- Adds a network hop and a second failure domain
- Highest risk of the project stalling before it ships anything

---

### Option C: Microservices

| Dimension | Assessment |
|---|---|
| Complexity | **Very High** |
| Cost | High |
| Scalability | Excellent — for a problem this project does not have |
| Team familiarity | Low |
| Time to ship | Prohibitive |

**Rejected.** Microservices solve an *organisational* problem — many teams shipping
independently. With one developer they impose distributed-systems cost (network
failures, eventual consistency, distributed tracing, deployment orchestration) with
zero corresponding benefit. This would be architecture as decoration.

---

### Option D: Layer-based monolith *(the current structure)*

`repositories/`, `components/`, `context/`, `lib/` — grouped by technical role.

| Dimension | Assessment |
|---|---|
| Complexity | Low |
| Cost | Free tier |
| Scalability | Fine technically; degrades in *human* terms as features multiply |
| Team familiarity | High — it is what exists today |

**Pros:** simple, conventional, already working, low migration cost.

**Cons:** a single feature is spread across four directories. Adding "bookings" later
means touching every layer folder. Deleting a feature means hunting for its remains.
The coupling is invisible because nothing marks feature boundaries.

---

## Trade-off Analysis

**Monolith vs. services.** The decisive variable is team size, not traffic. One
developer with one deployable unit ships; one developer maintaining two deployments
mostly maintains. Option B's benefits (shared logic, background jobs) are real but
arrive at a cost this project cannot currently pay. **Ship first; extract when a
concrete pain appears.**

**Feature slices vs. layers.** Layers optimise for *"show me all repositories."*
Features optimise for *"show me everything about reviews."* The second question is the
one actually asked while working. Since GoTounes grows by adding features — bookings,
intent capture, i18n — vertical slices match the axis of change. Layers still exist,
but *inside* each feature.

**Rules in the database vs. in the application.** Application-level rules are easier to
write and test. Database-level rules cannot be bypassed or duplicated. Given that the
anon key is public and a second client (mobile) may return, rules that *must* hold —
authorization, submission limits, status transitions — belong in Postgres. Everything
else (formatting, orchestration, UX) stays in the application.

**The cost of being wrong.** Option A wrong → extract a service later, contained
refactor. Option C wrong → months lost. Asymmetric risk favours the simplest thing
that could work.

---

## Proposed Structure

```
src/
├── app/                     Next.js routes — composition only, thin
│
├── features/                one directory per business capability
│   ├── destinations/
│   │   ├── api/             queries + server actions
│   │   ├── components/      UI belonging to this feature
│   │   ├── model/           types, validation schemas, domain logic
│   │   └── index.ts         the feature's PUBLIC API
│   ├── reviews/
│   ├── favorites/
│   ├── submissions/
│   ├── moderation/
│   └── auth/
│
├── shared/                  used by everything, depends on nothing
│   ├── ui/                  design-system primitives
│   ├── lib/                 supabase client, errors, utils
│   └── config/              constants, environment
│
└── db/
    └── migrations/          schema + RLS + RPC — the source of truth
```

**Dependency rules (enforced by review, later by lint):**

1. `app/` may import from `features/` and `shared/`
2. `features/` may import from `shared/`
3. A feature may import another feature **only through its `index.ts`** — never reach
   into internals
4. `shared/` imports nothing from `features/`

Rule 3 is what makes a slice extractable later. Without it, this is layers with extra
steps.

---

## Consequences

### What becomes easier
- Finding code: one feature, one directory
- Deleting features: remove the directory, fix the imports the compiler flags
- Onboarding (including future-you after months away)
- Adding a mobile client: it calls the same database with the same rules enforced
- Reasoning about security: authorization lives in one place, the database

### What becomes harder
- Requires PostgreSQL fluency — RLS, triggers, functions are now core skills, not optional
- Cross-feature queries need deliberate design instead of ad-hoc joins
- Boundary discipline is manual until lint rules exist; the pattern degrades quietly if ignored
- Vendor coupling to Supabase's auth and storage APIs

### What we will need to revisit
- **Background jobs.** The first scheduled or long-running task (email digests, image
  processing, scraping) needs a home. Likely answer: Supabase Edge Functions, or a
  small worker service — not a full backend.
- **Search.** If filtering outgrows Postgres full-text search, a dedicated index becomes
  a genuine service boundary.
- **The bookings layer.** Payments introduce compliance and transactional requirements
  that may justify Option B for that slice specifically.

### Revisit this ADR when
- A second developer joins and merge conflicts become routine
- A single feature exceeds roughly 5,000 lines
- Background processing becomes central rather than peripheral
- Database CPU, not developer time, becomes the constraint

---

## Action Items

1. [ ] Extract the current schema into `db/migrations/` — nothing else is safe until schema is versioned
2. [ ] Apply and verify RLS policies on every table (see `supabase/rls-policies.sql`)
3. [ ] Move the daily submission limit into a database trigger so it cannot be bypassed or duplicated
4. [ ] Migrate one feature (`reviews` — smallest surface) to the slice structure as a pilot
5. [ ] Document the dependency rules in `CONTRIBUTING.md`
6. [ ] Add ESLint `no-restricted-imports` to enforce feature boundaries automatically
7. [ ] Migrate remaining features incrementally; keep `lib/data.ts` as a barrel until the last call site moves
8. [ ] Add tests around `shared/lib/validation` and each feature's `model/` before further refactoring

---

## Notes

Migration is **incremental, not a rewrite**. The barrel-export pattern already used for
the repository split works here too: create the new structure, re-export from the old
paths, move call sites gradually. Every step should end with a passing build.
