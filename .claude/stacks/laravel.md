# Playbook: Laravel (backend only)

Laravel is used **only as a backend** (API, services, jobs, data), never for UI. Front-end concerns belong to the front-end project's playbooks.

**Confirm the Laravel and PHP versions** in `composer.json`: folder structure and APIs change between versions.

## Security
- Validation in **Form Requests**, not loose in the controller.
- Authorization with Policies/Gates on every action over a resource; never rely only on hiding a button in the view.
- Mass assignment: explicit `$fillable`. Never `$guarded = []` together with `$request->all()`; use `$request->validated()`.
- SQL: Eloquent/Query Builder with bindings. Never concatenate input into `DB::raw`, `whereRaw`, `orderByRaw`.
- `env()` only inside `config/*.php`; elsewhere use `config()`. `.env` never goes into the repository.
- Uploads: validate type and size, generate your own name and store on a private disk when it need not be public.
- CSRF active on web routes; rate limiting (`throttle`) on login and sensitive endpoints. Public endpoints that write data also follow the `public-endpoints` playbook.

## Performance
- N+1: eager loading with `with()`; use `Model::preventLazyLoading()` outside production to detect it.
- Large volume: `chunkById`, `cursor` or `lazy`; never `->get()` on a huge table.
- Pagination on listings. Indexes on columns used in filters, sorting and joins (via migration).
- Slow work (email, report, integration) goes to a **queue** (Jobs), not the request.
- In production: `config:cache`, `route:cache`, `view:cache` and OPcache.

## Scalability and correctness
- Operations with several writes inside `DB::transaction`.
- **Idempotent** Jobs with a defined retry/backoff policy.
- Thin controllers; business rules in Services or Actions.
- Do not depend on in-memory/local-file state between requests (session and cache on a shared driver).

## API
- Responses go through API Resources (or DTOs), never whole models, so internal or hidden fields do not leak.

## Tests and quality
- Pest or PHPUnit (whichever the project uses), with factories and `RefreshDatabase`.
- Pint for style; PHPStan/Larastan for static analysis, if already configured.
