# Playbook: Naming conventions (any stack)

Market-standard casing. **If the project already has a consistent convention, follow it** (consistency beats this table) and report a `[INFO]` for the divergence. Names are always English (see principles, Language).

## By language
| Item | Convention | Example |
|---|---|---|
| JS/TS variables, functions, methods, properties | `camelCase` | `orderTotal`, `fetchOrders()` |
| Classes, types, interfaces, enums, components (React, Vue, Angular) | `PascalCase` | `OrderService`, `OrderCardProps`, `OrderCard` |
| True constants (fixed value known at build time) | `UPPER_SNAKE_CASE` | `MAX_RETRIES` |
| Enum members | `PascalCase` (or the project's style) | `Status.Pending` |
| React hooks / Vue composables | `use` + `PascalCase` | `useOrders` |
| PHP classes | `PascalCase` (PSR-1/PSR-12) | `OrderController` |
| PHP methods, variables, properties | `camelCase` (PSR-12) | `$orderTotal`, `findByUser()` |
| PHP constants | `UPPER_SNAKE_CASE` | `STATUS_PAID` |
| Python / Rust variables and functions (if ever used) | `snake_case` | `order_total` |

- No Hungarian prefixes (`strName`) and no `I` prefix on interfaces. No single-letter names outside tiny scopes (`i`, `e` in a short callback).
- No abbreviations except universal ones (`id`, `url`, `api`, `html`, `db`). Collections are plural (`orders`); functions are verbs (`calculateTotal`); variables are nouns.
- Booleans read as a question: `isLoading`, `hasAccess`, `canEdit`, `shouldRetry`. Never negated names (`isNotValid`).
- Event handlers: `handleClick` (definition), `onClick` (prop/callback).

## Files and folders
- Default: `kebab-case` for files and folders (`order-list.ts`, `use-orders.ts`).
- React/Vue component files: `PascalCase` matching the component (`OrderCard.tsx`, `OrderCard.vue`), unless the project uses kebab-case.
- Angular: kebab-case with the role suffix (`order-list.component.ts`, `orders.service.ts`).
- Next.js App Router: special files keep their fixed lowercase names (`page.tsx`, `layout.tsx`, `route.ts`); route folders are `kebab-case`.
- PHP/Laravel: one class per file, file name = class name (`OrderController.php`). Models are singular (`Order`); controllers, requests and resources are suffixed (`OrderController`, `StoreOrderRequest`, `OrderResource`).
- Tests: same name as the unit plus `.test`/`.spec` (or the project's pattern).

## CSS and markup
- Class names, ids, custom properties and `data-*` attributes: `kebab-case` (`.order-card`, `--color-primary`, `data-order-id`).
- Plain CSS/SCSS: **BEM** (`block__element--modifier`: `.order-card__title--highlighted`) or the project's existing method. Tailwind: utility classes, extract components instead of long repeated class lists.
- CSS Modules: follow the project (usually `camelCase` keys for dot access). Name by purpose, never by appearance (`.alert`, not `.red-box`).
- No `!important` and no ids as selectors, unless the project already does.
- HTML `id` values: `kebab-case` (`id="order-form"`), unique per page, named by purpose. Use ids for `label for`, anchors and `aria-describedby`, not for styling. In reusable components generate ids (`useId`) instead of hardcoding, so they never repeat. A variable holding an id stays `camelCase` (`orderId`), the column stays `snake_case` (`order_id`).

## Data
- Database tables and columns: `snake_case`. Tables plural (`orders`), columns singular (`created_at`), foreign keys `<table_singular>_id` (`user_id`), pivots alphabetical (`order_product`), booleans `is_`/`has_`, timestamps `*_at`.
- API JSON fields: **follow the project**. Laravel and most REST APIs use `snake_case`; JS-first APIs use `camelCase`. Never mix both in the same API. If the front end consumes a `snake_case` API, convert at one boundary (the data layer), not scattered.
- Environment variables: `UPPER_SNAKE_CASE`. Config keys: the framework's convention (Laravel `snake_case`).
- URLs and routes: `kebab-case`, plural nouns for resources (`/order-items`), no verbs in REST paths.

## Git
- Branches: `type/short-description` in `kebab-case` (`feat/order-filter`). Release tags: `vMAJOR.MINOR.PATCH`.
