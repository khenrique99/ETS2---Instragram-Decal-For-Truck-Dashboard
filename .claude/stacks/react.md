# Playbook: React

Stack-specific checks, on top of the general principles.

## Security
- `dangerouslySetInnerHTML` only with sanitized content (e.g. DOMPurify). Never with raw user input. For JSON-LD in a `<script>`, escape `<` as `\\u003c` (see the `seo` playbook).
- Everything in the bundle is public: no secrets or private keys in the front end.
- Validate URLs coming from input before using them in `href`/`src` (block `javascript:`).
- Prefer an `httpOnly` cookie over `localStorage` for session tokens, when the backend allows it.

## Correctness
- Complete and honest dependency arrays in `useEffect`/`useMemo`/`useCallback`.
- Every effect that opens a listener, timer or request **cleans up** on return (`AbortController` for fetch).
- Never mutate state or props; create a new value.
- Do not derive state in an effect: compute it during render.

## Performance
- State at the smallest possible scope; avoid lifting state without need.
- `memo`/`useMemo`/`useCallback` only with a measured reason, not by default. If the React Compiler is enabled (`babel-plugin-react-compiler` or the `reactCompiler` option), add no manual memoization at all.
- Stable, unique `key` in lists (never the index if the list reorders or filters).
- Code-split routes and heavy components (`lazy` + `Suspense`). Heavy libraries used only on the client (charts, editors, maps) load with a dynamic `import()`, and register only the modules actually used (for example, a single setup module that registers just the needed chart parts) instead of importing the whole library.
- Long lists: virtualization.

## TanStack (default libraries for React)
Use the TanStack libraries for these concerns in new code. Confirm the installed major versions before using an API (v4 and v5, for example, differ).
- **Server state: TanStack Query.** Never `useState` + `useEffect` to fetch. Central query-key factory, explicit `staleTime`, invalidate related keys after mutations, optimistic updates only with rollback (`onError`), handle loading, error and empty states, `enabled` for dependent queries.
- **Routing: TanStack Router** (React SPAs): typed routes, search params validated with a schema, loaders that prefetch through Query (`ensureQueryData`). Not for Next.js, which keeps its own router.
- **Tables: TanStack Table** (headless). Render a **semantic** `<table>` (see the `frontend` playbook). Server-side pagination, sorting and filtering for large data.
- **Forms: TanStack Form** with schema validation (zod or valibot via Standard Schema). Labels and error association per the `frontend` playbook.
- **Long lists: TanStack Virtual**, keeping list/table semantics accessible.
- If the project already uses another library for the same concern (SWR, Redux Toolkit Query, React Router, Formik, React Hook Form...), **do not migrate silently**: stay consistent inside the feature and report a `[WARNING]` suggesting the migration.

## Structure and tests
- Small components; reusable logic in custom hooks.
- Tests with Testing Library, by visible behavior, not implementation detail.
