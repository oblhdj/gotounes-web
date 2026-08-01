-- ============================================================================
-- 0001 — Initial schema (baseline)
--
-- Captures the schema as it exists in production today. Idempotent, so running
-- it against the live database is safe: it creates nothing that already exists.
--
-- From here on, EVERY schema change gets a new numbered migration file.
-- Never edit an applied migration.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ── profiles ────────────────────────────────────────────────────────────────
-- One row per auth user. `role` drives admin access; `is_banned` blocks writes.
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null,
  display_name text,
  bio          text,
  location     text,
  avatar_url   text,
  role         text default 'user',
  is_banned    boolean default false,
  created_at   timestamptz not null default now()
);

-- ── destinations ────────────────────────────────────────────────────────────
create table if not exists public.destinations (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  region        text,
  delegation    text,
  category      text,
  description   text,
  safety_note   text,
  image_url     text,
  maps_link     text,
  is_verified   boolean default false,
  safety_score  integer,
  avg_price_tnd numeric,
  status        text default 'pending',
  submitted_by  uuid references auth.users(id) on delete set null,
  lat           double precision,
  lng           double precision,
  created_at    timestamptz not null default now()
);

-- ── place_images ────────────────────────────────────────────────────────────
create table if not exists public.place_images (
  id             uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  url            text not null,
  display_order  integer default 0,
  created_at     timestamptz not null default now()
);

-- ── favorites ───────────────────────────────────────────────────────────────
create table if not exists public.favorites (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  destination_id uuid not null references public.destinations(id) on delete cascade,
  created_at     timestamptz not null default now(),
  unique (user_id, destination_id)
);

-- ── reviews ─────────────────────────────────────────────────────────────────
-- One review per user per destination, enforced by the unique constraint.
create table if not exists public.reviews (
  id             uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  user_id        uuid not null references auth.users(id) on delete cascade,
  rating         integer not null check (rating between 1 and 5),
  body           text check (char_length(body) <= 500),
  created_at     timestamptz not null default now(),
  unique (destination_id, user_id)
);

-- ── review_likes ────────────────────────────────────────────────────────────
create table if not exists public.review_likes (
  id         uuid primary key default gen_random_uuid(),
  review_id  uuid not null references public.reviews(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (review_id, user_id)
);

-- ── reports ─────────────────────────────────────────────────────────────────
create table if not exists public.reports (
  id             uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  user_id        uuid not null references auth.users(id) on delete cascade,
  type           text not null check (
                   type in ('wrong_price','place_closed','scam','safety_risk','other')
                 ),
  note           text check (char_length(note) <= 300),
  created_at     timestamptz not null default now()
);

-- ── Indexes ─────────────────────────────────────────────────────────────────
-- Chosen to match how the app actually queries: browse by status, look up a
-- place's images/reviews, and list a user's favourites.
create index if not exists destinations_status_idx        on public.destinations (status);
create index if not exists destinations_region_idx        on public.destinations (region);
create index if not exists destinations_submitted_by_idx  on public.destinations (submitted_by);
create index if not exists destinations_created_at_idx    on public.destinations (created_at desc);
create index if not exists place_images_destination_idx   on public.place_images (destination_id);
create index if not exists favorites_user_idx             on public.favorites (user_id);
create index if not exists reviews_destination_idx        on public.reviews (destination_id);
create index if not exists review_likes_review_idx        on public.review_likes (review_id);
create index if not exists reports_destination_idx        on public.reports (destination_id);
