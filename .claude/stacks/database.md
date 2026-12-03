# Playbook: Database (SQL, migrations, ORMs)

Applies on top of the framework playbook whenever the change touches schema, queries or an ORM. Supabase projects also follow the `supabase` playbook (RLS, keys).

## Migrations
- Every schema change goes through a migration. **Never edit a migration that was already applied**; add a new one.
- Make migrations reversible when the tool allows it.
- **Destructive changes** (drop, rename, type narrowing, data deletion) are a `BLOQUEANTE` weak point: stop and confirm with the user, and recommend a backup first.
- Low-risk rollout: add a nullable column → backfill → enforce the constraint. Avoid long locks; create indexes concurrently where the engine supports it.

## Queries
- Parameterized always; never concatenate input.
- Select only the columns you need. Add indexes for columns used in filters, sorting and joins; check with `EXPLAIN` when unsure.
- Composite index order matches the query (equality columns first, then range/sort).
- No functions on indexed columns in `WHERE` (it defeats the index). Avoid N+1.
- Large tables: keyset pagination or chunking instead of `OFFSET` on big values or loading everything.
- Keep transactions short; do not call external services inside one.

## Integrity
- Enforce rules in the database too (foreign keys, unique, not null, check), not only in application code.
- Money as decimal or integer cents, never float. Timestamps in UTC.
- Think about retention for tables that grow without bound.

## Security
- Least-privilege database user for the application (no schema-owner rights at runtime).
- No dynamic SQL from user input. Sensitive columns hashed or encrypted as appropriate.
- Seeds and migrations must be safe to re-run (idempotent).
