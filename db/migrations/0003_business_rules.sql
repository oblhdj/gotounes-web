-- ============================================================================
-- 0003 — Business rules enforced in the database
--
-- These rules must hold for EVERY client (web, mobile, admin, direct API).
-- Implementing them in application code means reimplementing them per client,
-- and they drift. Here they cannot be bypassed.
--
-- Prerequisite: 0002 (RLS policies), which defines public.is_admin().
-- ============================================================================


-- ── Rule 1: daily submission limit ──────────────────────────────────────────
-- Was previously duplicated in Dart (`count < 10`) and TypeScript (`>= 10`).
-- Now there is one implementation.
create or replace function public.enforce_submission_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
  daily_limit  constant integer := 10;
begin
  if new.submitted_by is null then
    return new;
  end if;

  select count(*) into recent_count
  from public.destinations
  where submitted_by = new.submitted_by
    and created_at >= now() - interval '24 hours';

  if recent_count >= daily_limit then
    raise exception 'Daily submission limit of % places reached. Please try again tomorrow.', daily_limit
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

drop trigger if exists destinations_enforce_submission_limit on public.destinations;
create trigger destinations_enforce_submission_limit
  before insert on public.destinations
  for each row execute function public.enforce_submission_limit();


-- ── Rule 2: banned users cannot write ───────────────────────────────────────
-- Applied to every user-generated table so a ban is actually a ban.
create or replace function public.block_banned_users()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.profiles
    where id = auth.uid() and is_banned = true
  ) then
    raise exception 'Your account is suspended and cannot submit content.'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

drop trigger if exists destinations_block_banned on public.destinations;
create trigger destinations_block_banned
  before insert on public.destinations
  for each row execute function public.block_banned_users();

drop trigger if exists reviews_block_banned on public.reviews;
create trigger reviews_block_banned
  before insert on public.reviews
  for each row execute function public.block_banned_users();

drop trigger if exists reports_block_banned on public.reports;
create trigger reports_block_banned
  before insert on public.reports
  for each row execute function public.block_banned_users();


-- ── Rule 3: no self-approval ────────────────────────────────────────────────
-- Publishing and verification are admin-only transitions. Without this, a user
-- who can update their own submission could set status='live'.
create or replace function public.prevent_destination_self_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  new.status      := old.status;
  new.is_verified := old.is_verified;
  new.safety_score := old.safety_score;
  return new;
end;
$$;

drop trigger if exists destinations_no_self_approval on public.destinations;
create trigger destinations_no_self_approval
  before update on public.destinations
  for each row execute function public.prevent_destination_self_approval();


-- ── Rule 4: submissions always start pending ────────────────────────────────
-- Defence in depth: the RLS insert policy also checks this, but a trigger means
-- the invariant holds even if a policy is later loosened by mistake.
create or replace function public.force_pending_on_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  new.status      := 'pending';
  new.is_verified := false;
  return new;
end;
$$;

drop trigger if exists destinations_force_pending on public.destinations;
create trigger destinations_force_pending
  before insert on public.destinations
  for each row execute function public.force_pending_on_insert();


-- ── Verify ──────────────────────────────────────────────────────────────────
-- Lists the triggers installed by this migration.
select event_object_table as table_name, trigger_name
from information_schema.triggers
where trigger_schema = 'public'
order by event_object_table, trigger_name;
