# Playbook: Next.js

Applies together with the React playbook. **Confirm the version and the router** (App Router or Pages Router) in `package.json` and the folder structure before applying any item: caching and APIs change between versions. If `node_modules/next/dist/docs` exists, read the relevant guide there before writing code: recent versions ship breaking changes and bundled docs.

## Security
- `NEXT_PUBLIC_*` variables go to the browser: never secrets there.
- Server Actions and route handlers are **public endpoints**: validate input (e.g. zod), authenticate and authorize **in each one**. Public ones that write data also follow the `public-endpoints` playbook (validation and length limits, honeypot, minimum fill time, flood guard by salted IP hash, typed status, generic errors).
- Middleware must not be the only authentication barrier: also verify next to the data access.
- Do not pass sensitive data as props to Client Components: everything crossing that boundary is serialized to the client.

## Server vs Client (App Router)
- Default is Server Component. `'use client'` only on the leaves that truly need state, effects or events.
- Fetch data on the server, close to where it is used. Avoid request waterfalls: parallelize with `Promise.all`.

## Performance
- Understand the cache/revalidation behavior **of the installed version** (`fetch`, `revalidate`, `revalidatePath/Tag`) before assuming something is or is not cached.
- `next/image` and `next/font` instead of `<img>` and loose fonts.
- `Suspense` + streaming for slow parts of the page; `loading.tsx` when it makes sense.
- Avoid importing heavy libraries in Client Components; use dynamic import.

## TanStack (together with the React playbook)
- Server Components fetch on the server. For client-side server state in Client Components use **TanStack Query** (prefetch on the server and hydrate with `HydrationBoundary` when SSR matters). Never fetch with `useEffect`.
- Tables, forms and long lists: TanStack Table, Form and Virtual as in the React playbook, with the semantic markup from the `frontend` playbook.
- Do **not** add TanStack Router: Next.js keeps its own router.

## Version-specific rules (apply by installed version; the bundled docs win)
- `params` and `searchParams` are Promises (Next 15+): `await` them. Type pages and layouts with the generated helpers when available (`PageProps<"/route">`, `LayoutProps<"/route">`).
- **Cache Components** (Next 16, `cacheComponents: true` in the config): do not use `new Date()`, `Math.random()` or request-time APIs (`cookies()`, `headers()`, `searchParams`, `connection()`) in Server Components outside a `<Suspense>` boundary or a cached scope (`"use cache"`); the build reports it. Mark explicitly what is cacheable.
- Provide `generateStaticParams` for every dynamic segment (locale, slug) so routes prerender.
- After creating, moving or renaming routes, run `npx next typegen` before type-checking, so the route types are regenerated.
- Next 16 renames `middleware.ts` to `proxy.ts`: same role, same rule (never the only authentication barrier).
- Heavy libraries used only in Client Components load with a dynamic `import()` (see the React playbook).
- On an older version, say so and follow that version's behavior.

## Scalability and structure
- Business logic and data access outside components (own layer), reusable across Actions, handlers and pages.
- Error handling with `error.tsx`/`not-found.tsx`, never leaking internal details to the user.
