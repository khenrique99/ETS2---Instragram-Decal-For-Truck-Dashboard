# Playbook: Vue

**Confirm whether it is Vue 2 or Vue 3** and whether the project uses the Options API or the Composition API (`<script setup>`). Follow what the project already uses.

## Security
- `v-html` only with sanitized content. Never with raw user input.
- No secrets in the front end: `VITE_*` variables (or equivalents) are public.
- Validate dynamic URLs in `:href`/`:src` coming from input.

## Reactivity (correctness)
- Do not destructure `reactive`/props losing reactivity: use `toRefs`/`toRef` (and `storeToRefs` for Pinia).
- A derived value is a `computed`, not a `watch` that writes into other state.
- Every listener, timer or request opened in `onMounted` is closed in `onUnmounted` (or `onScopeDispose`).
- `v-for` always with a stable `:key`; do not combine `v-if` and `v-for` on the same element.

## Performance
- Routes with dynamic import (lazy loading).
- `shallowRef`/`shallowReactive` for large objects that do not need deep reactivity.
- `v-memo` and `defineAsyncComponent` only where there is a measured gain.

## TanStack (default libraries for Vue)
Use the Vue adapters of the TanStack libraries for these concerns in new code (Vue 3). Confirm package names and major versions on tanstack.com before using an API.
- **Server state: `@tanstack/vue-query`.** Never fetch in `onMounted` into local refs. Central query-key factory (reactive keys through refs/getters), explicit `staleTime`, invalidate related keys after mutations, optimistic updates only with rollback, handle loading, error and empty states.
- **Tables: `@tanstack/vue-table`** (headless), rendering a **semantic** `<table>` (see the `frontend` playbook).
- **Forms: `@tanstack/vue-form`** with schema validation. Labels and error association per the `frontend` playbook.
- **Long lists: `@tanstack/vue-virtual`**, keeping list/table semantics accessible.
- **Routing:** TanStack Router supports only React and Solid, so Vue keeps **Vue Router** (lazy routes, navigation guards). Nuxt keeps its own file-based router.
- If the project already uses another library for the same concern (VeeValidate, FormKit, plain composables, Pinia as a server cache...), **do not migrate silently**: stay consistent inside the feature and report a `[WARNING]` suggesting the migration.

## Structure and tests
- Shared state in Pinia (or whatever the project already uses), not in chained events between distant components.
- Reusable logic in composables.
- Tests with Vitest + Vue Test Utils (or whatever the project already uses), by behavior.
