-- ============================================================================
-- GoTounes — Row Level Security baseline
--
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- Read each section before running: policies must match how the app queries.
--
-- WHY THIS MATTERS: the anon key is embedded in every browser. Without RLS,
-- anyone holding that key can read, modify and delete every row in the project.
-- ============================================================================


-- ── 1. Admin helper ─────────────────────────────────────────────────────────
-- SECURITY DEFINER so it can read `profiles` without triggering the profiles
-- RLS policies recursively.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.role = 'admin' from public.profiles p where p.id = auth.uid()),
    false
  );
$$;


-- ── 2. Enable RLS on every table ────────────────────────────────────────────
alter table public.destinations enable row level security;
alter table public.favorites    enable row level security;
alter table public.profiles     enable row level security;
alter table public.reviews      enable row level security;
alter table public.review_likes enable row level security;
alter table public.reports      enable row level security;
alter table public.place_images enable row level security;


-- ── 3. CRITICAL: block privilege escalation on profiles ─────────────────────
-- The admin dashboard trusts `profiles.role = 'admin'`. The app writes to
-- `profiles` from the browser, so without this a user could set their own row
-- to role='admin' (or un-ban themselves) and take over moderation.
-- This trigger silently reverts those columns unless an admin made the change.
create or replace function public.prevent_profile_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  new.role      := old.role;
  new.is_banned := old.is_banned;
  return new;
end;
$$;

drop trigger if exists profiles_no_privilege_escalation on public.profiles;
create trigger profiles_no_privilege_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_privilege_escalation();


-- ── 4. profiles ─────────────────────────────────────────────────────────────
-- NOTE: `profiles` holds emails. A blanket public SELECT would expose every
-- user's email. Reviews only need display_name/avatar_url, so expose those
-- through a view and keep the table itself private.
drop policy if exists "profiles: read own"   on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;

create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

-- Public, non-sensitive projection used to show review authors.
create or replace view public.public_profiles
with (security_invoker = off) as
  select id, display_name, avatar_url from public.profiles;

grant select on public.public_profiles to anon, authenticated;

-- ⚠️ APP CHANGE REQUIRED after enabling the policy above: the queries that read
-- other users' names must select from `public_profiles` instead of `profiles`
-- (destinations.repository.ts, app/admin/data.ts). Ask before switching these,
-- or keep a temporary permissive read policy until the code is updated.


-- ── 5. destinations ─────────────────────────────────────────────────────────
drop policy if exists "destinations: public read live" on public.destinations;
drop policy if exists "destinations: insert own"       on public.destinations;
drop policy if exists "destinations: admin update"     on public.destinations;
drop policy if exists "destinations: admin delete"     on public.destinations;

-- Guests see live places; submitters see their own; admins see everything.
create policy "destinations: public read live" on public.destinations
  for select using (
    status = 'live'
    or submitted_by = auth.uid()
    or public.is_admin()
  );

-- Users may only submit rows attributed to themselves, always unverified and
-- pending — approval is an admin-only transition.
create policy "destinations: insert own" on public.destinations
  for insert with check (
    auth.uid() = submitted_by
    and status = 'pending'
    and is_verified = false
  );

create policy "destinations: admin update" on public.destinations
  for update using (public.is_admin());

create policy "destinations: admin delete" on public.destinations
  for delete using (public.is_admin());


-- ── 6. favorites ────────────────────────────────────────────────────────────
drop policy if exists "favorites: own rows" on public.favorites;

create policy "favorites: own rows" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ── 7. reviews ──────────────────────────────────────────────────────────────
drop policy if exists "reviews: public read"  on public.reviews;
drop policy if exists "reviews: insert own"   on public.reviews;
drop policy if exists "reviews: update own"   on public.reviews;
drop policy if exists "reviews: delete own"   on public.reviews;

create policy "reviews: public read" on public.reviews
  for select using (true);

create policy "reviews: insert own" on public.reviews
  for insert with check (auth.uid() = user_id);

create policy "reviews: update own" on public.reviews
  for update using (auth.uid() = user_id);

create policy "reviews: delete own" on public.reviews
  for delete using (auth.uid() = user_id or public.is_admin());


-- ── 8. review_likes ─────────────────────────────────────────────────────────
drop policy if exists "review_likes: public read" on public.review_likes;
drop policy if exists "review_likes: own rows"    on public.review_likes;

create policy "review_likes: public read" on public.review_likes
  for select using (true);

create policy "review_likes: own rows" on public.review_likes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ── 9. reports ──────────────────────────────────────────────────────────────
-- Reports are moderation data: users may file them, only admins may read them.
drop policy if exists "reports: insert own"  on public.reports;
drop policy if exists "reports: admin read"  on public.reports;
drop policy if exists "reports: admin write" on public.reports;

create policy "reports: insert own" on public.reports
  for insert with check (auth.uid() = user_id);

create policy "reports: admin read" on public.reports
  for select using (public.is_admin());

create policy "reports: admin write" on public.reports
  for delete using (public.is_admin());


-- ── 10. place_images ────────────────────────────────────────────────────────
drop policy if exists "place_images: public read"  on public.place_images;
drop policy if exists "place_images: insert own"   on public.place_images;
drop policy if exists "place_images: admin delete" on public.place_images;

create policy "place_images: public read" on public.place_images
  for select using (true);

-- Only the submitter of the parent destination may attach images to it.
create policy "place_images: insert own" on public.place_images
  for insert with check (
    exists (
      select 1 from public.destinations d
      where d.id = destination_id and d.submitted_by = auth.uid()
    )
  );

create policy "place_images: admin delete" on public.place_images
  for delete using (public.is_admin());


-- ── 11. Verify ──────────────────────────────────────────────────────────────
-- Any row returned here is a table still missing RLS — it should return none.
select tablename
from pg_tables
where schemaname = 'public'
  and tablename in (
    'destinations','favorites','profiles','reviews',
    'review_likes','reports','place_images'
  )
  and not rowsecurity;


-- ── 12. Storage buckets (do in Dashboard → Storage → Policies) ──────────────
-- * `place-images` and `avatars` should be PUBLIC READ, but INSERT/UPDATE
--   restricted to authenticated users writing under their own user-id prefix:
--     (storage.foldername(name))[1] = auth.uid()::text
-- * Set a max file size on each bucket (e.g. 5 MB) to match the server-side
--   check in app/submit/actions.ts.
