# Playbook: Node.js API (Express, Fastify, NestJS)

**Confirm the Node version, the framework and whether the project uses TypeScript** before applying any item.

## Security
- Validate every input at the boundary (zod, joi, class-validator). Never trust `req.body`, `req.query` or `req.params`.
- Parameterized queries only; never build SQL or NoSQL filters from raw input.
- Security headers (helmet or equivalent). CORS with explicit origins, never `*` together with credentials.
- Rate limiting on login and sensitive endpoints. Limit the request body size. Public endpoints that write data also follow the `public-endpoints` playbook.
- Passwords hashed with bcrypt or argon2. JWT: verify signature and algorithm, set expiry, keep secrets out of the payload.
- Authorization **per resource** (ownership/role), not only "is authenticated".
- No secrets in code or logs; never log tokens or personal data. No `eval` or `child_process` with input.
- Run the dependency audit (`npm audit` or the package manager's equivalent) and report findings.

## Correctness
- Every async error is handled. Express 4 needs a wrapper for async handlers; no floating promises or unhandled rejections.
- One centralized error handler; internal details never leak to the client.
- Timeouts on every outbound call (HTTP, DB, queues).
- Graceful shutdown (stop accepting requests, drain, close connections).

## Performance and scalability
- Do not block the event loop: CPU-heavy work goes to worker threads or a queue.
- Streams for large payloads. Connection pooling for the database.
- Avoid N+1 per request. Paginate listings. Cache with a TTL when reads dominate.
- Stateless processes: sessions and caches in a shared store, not in memory.
- Idempotency keys for operations that clients may retry.

## Structure and tests
- Layers: controller/route → service → repository. Business rules never in the transport layer.
- Environment config validated at startup; fail fast when something is missing.
- Tests with supertest + vitest/jest (whichever the project uses); no real network in unit tests.
