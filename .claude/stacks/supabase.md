# Playbook: Supabase (Postgres, RLS, keys)

Applies together with the `database` playbook when the project uses Supabase (`@supabase/supabase-js`, a `supabase/` folder). **Confirm the Postgres version and the client library version** before using an API.

## Row level security (mandatory)
- **Every table** in an exposed schema (`public` by default) has `enable row level security` and **explicit policies**. A table without RLS is readable and writable by anyone holding the public key: that is a `[BLOCKER]`.
- One policy per operation (`select`, `insert`, `update`, `delete`) with `using` (which rows) and `with check` (which values may be written). Deny by default; grant the minimum.
- Never base a policy on `user_metadata` (users can edit it). Use `app_metadata` or a roles table.
- Use `(select auth.uid())` instead of a bare `auth.uid()` in policies: it is evaluated once per query, not per row.
- Views run with the owner's rights: create them with `security_invoker = true`. Functions marked `security definer` must set `search_path`.
- Storage buckets are protected by policies on `storage.objects`. Realtime also respects RLS.

## Keys
- The **service role key bypasses RLS**: server only, never in `NEXT_PUBLIC_*`, never in client code, never in the repository.
- The anon (publishable) key is public by design and safe only because RLS is on.
- Prefer a user-scoped client with RLS over the service key; use the service key only for trusted server tasks, and validate input before it.

## SQL scripts
- Plain SQL files (or migrations) must be **idempotent**: `create table if not exists`, `alter table ... enable row level security` (safe to repeat), `drop policy if exists` before `create policy`, `create or replace function`, `create index if not exists`.
- Never edit a script that was already applied in a destructive way: add a new one. Destructive changes follow the `database` playbook (stop, confirm, back up).
- Enforce rules in the database too (`check`, foreign keys, `not null`, unique), including length limits for public writes.

## Reviewer checklist
- Table without RLS or without a policy for an operation. Policy using `user_metadata`. Service key reachable from the client. Script that is not idempotent. View without `security_invoker`. Public write without database-side limits.
