# Playbook: Public endpoints that write data

Applies to any endpoint reachable without a trusted session that stores data: Next Server Actions and route handlers, Express/Fastify routes, Laravel controllers and API routes (contact, feedback, reviews, sign-up, newsletter, uploads). Treat every one as hostile input, on top of the framework playbook.

## Validation (server side, always)
- Validate shape, type and allowed values with a schema (zod, valibot, Form Request, class-validator). Use an allowlist for ids, enums and slugs: check against known values, never trust them.
- Length limits on every text field, **also enforced by the database** (`check` constraints, column sizes), so bypassing application code still fails.
- Fields the user must not control (status, role, validated flag, owner, timestamps, IP hash) are set only on the server and never read from input.
- Parameterized queries only; nothing built from input.

## Bot friction (not security)
- **Honeypot**: a hidden field real users never fill. If it is filled, answer with a fake success and store nothing.
- **Minimum fill time**: compare a server-issued timestamp or signed token with the submit time. A client-sent "elapsed" value is spoofable: treat it as friction only.
- Neither stops a targeted attacker. When abuse persists, add a CAPTCHA (Turnstile, reCAPTCHA or hCaptcha).

## Flood control
- Rate limit per client key and per route in a **shared store** (database or Redis). In-memory counters fail on serverless and multi-instance deployments.
- Key = **salted hash of the client IP** (salt in a secret environment variable). Never store or log the raw IP. A hashed IP is still personal data (LGPD): keep it short-lived and purge old rows.
- Read the IP only from the trusted proxy or platform header. Never trust a header the client controls.
- Pick limits that survive shared IPs (CGNAT, offices): count per hour with a generous cap, not per minute.
- Also limit the request body size.

## Result contract
- Return a **typed status**, not exceptions or free text, for example `idle | success | invalid | rateLimited | unavailable | error`. The UI maps each status to a message in the user's language.
- Errors are generic: never leak stack traces, SQL, table names or configuration. Log the detail on the server only.
- **Fail closed**: when required configuration (database, salt, keys) is missing, return `unavailable`; never skip the guards.
- A submission caught by the honeypot or the fill timer looks like a success.
- Invalidate related caches (tag or path revalidation) after a successful write.

## CSRF and authorization
- Framework mutations such as Server Actions check the `Origin`; plain route handlers and Express routes need their own CSRF or `Origin` check when a cookie authenticates the user.
- Authenticated writes authorize per resource (ownership or role), not only "logged in".

## Reviewer checklist
- Missing server validation or length limits. User-controlled privileged field. No flood guard on a public write. In-memory limiter on serverless. Raw IP stored. Error details returned. Protection only in the UI. Guards skipped when configuration is missing.
