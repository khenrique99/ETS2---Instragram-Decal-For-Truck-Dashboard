# Playbook: Angular

**Confirm the version** in `package.json`: standalone components, signals and the control-flow syntax (`@if`, `@for`) depend on it. Follow the style the project already uses.

## Security
- Do not bypass the sanitizer: avoid `DomSanitizer`'s `bypassSecurityTrust*`; if unavoidable, only with controlled content and justified in a comment.
- Authentication and headers in interceptors, not repeated on every call.
- No secrets in `environment.ts`: it goes into the bundle.
- Route guards improve UX but **do not replace** backend authorization.

## RxJS and lifecycle (correctness)
- Every subscription is closed: `async` pipe, `takeUntilDestroyed` or the version's equivalent.
- No nested `subscribe`: use `switchMap`, `mergeMap`, `concatMap` or `combineLatest` according to the semantics.
- Error handling in the stream (`catchError`), never swallowing the error silently.

## Performance
- `ChangeDetectionStrategy.OnPush` on new components; immutable data.
- `trackBy` in `*ngFor` (or `track` in `@for`).
- No heavy method calls directly in the template: use a pure pipe, `computed` or a precomputed value.
- Lazy-load routes and heavy modules/components.

## TanStack equivalents (Angular)
Angular uses the Angular adapters of the TanStack libraries where they exist, and its own tools where they do not. Confirm the package name and supported Angular version on tanstack.com before adding any of them.
- **Server state: `@tanstack/angular-query`** (signals-based; its docs require Angular 20.1+). On older Angular versions, use Angular's own data APIs (`HttpClient` with RxJS/signals) and report a `[WARNING]`.
- **Forms: `@tanstack/angular-form`** (adapter documented by TanStack Form), with schema validation. Labels and error association per the `frontend` playbook.
- **Tables: TanStack Table's Angular adapter** (`@tanstack/angular-table`; verify before use), rendering a **semantic** `<table>`.
- **Long lists:** a TanStack Virtual Angular adapter only if its docs confirm one for the installed version; otherwise the Angular CDK `cdk-virtual-scroll-viewport`.
- **Routing:** TanStack Router supports only React and Solid, so Angular keeps the **Angular Router** (lazy routes, functional guards and resolvers, `withComponentInputBinding` for typed inputs).
- If the project already uses another library for the same concern (Reactive Forms, plain `HttpClient` services, NgRx...), **do not migrate silently**: stay consistent inside the feature and report a `[WARNING]` suggesting the migration.
- Semantics from the `frontend` playbook apply in templates (`<button>`, `<a routerLink>`, labels, landmarks).

## Structure and tests
- Presentational components separated from those that fetch data; logic in services.
- Strict TypeScript: no `any` without reason.
- Component tests by behavior; services tested with mocked dependencies.
