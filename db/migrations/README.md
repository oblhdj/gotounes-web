# Database migrations

This folder is the **single source of truth** for the GoTounes schema, its
authorization rules and its business rules. If it isn't here, it doesn't exist.

## Files

| File | Purpose |
|---|---|
| `0001_initial_schema.sql` | Tables and indexes as they exist today (baseline) |
| `0002_row_level_security.sql` | RLS policies + `is_admin()` + privilege-escalation guard |
| `0003_business_rules.sql` | Submission limit, ban enforcement, no self-approval |

## Applying them

Run in order, in the Supabase SQL editor (Dashboard → SQL Editor → New query):

1. `0001_initial_schema.sql` — safe on the live database; it only creates what's missing
2. `0002_row_level_security.sql` — **read section 4 first**, it changes `profiles` read access
3. `0003_business_rules.sql` — depends on `is_admin()` from `0002`

Each file ends with a verification query. Run it and check the output.

## Rules

1. **Never edit an applied migration.** Write a new numbered file instead.
2. **Number sequentially** — `0004_`, `0005_`, … with a short descriptive name.
3. **Make them idempotent** where possible (`if not exists`, `create or replace`,
   `drop trigger if exists` before `create trigger`).
4. **Regenerate types after any schema change:**
   ```bash
   npx supabase gen types typescript --project-id <your-project-id> > lib/supabase/database.types.ts
   ```
5. **Comment the *why*,** not the *what*. The SQL says what it does.

## Why rules live in the database

GoTounes has no API server — Supabase *is* the backend, and the anonymous key ships
in every browser. Any rule enforced only in application code can be bypassed by
calling the API directly, and must be reimplemented in every client.

This already caused a real bug: the daily submission limit existed twice, once in
Dart and once in TypeScript, with different comparison operators. Rules that **must**
hold now live in Postgres, where there is exactly one implementation.

See [`docs/adr/0001-architecture-pattern.md`](../../docs/adr/0001-architecture-pattern.md).
