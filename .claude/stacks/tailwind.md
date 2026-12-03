# Playbook: Tailwind CSS and shadcn/ui

**Confirm the Tailwind version**: v3 (`tailwind.config.js`) and v4 (CSS-first, `@import "tailwindcss"` and `@theme`) differ. Do not mix the two styles.

## Design system
- Follow the existing design system: theme tokens, spacing, typography, color and responsive conventions.
- Avoid arbitrary values (`w-[137px]`) when a token or existing pattern fits. Do not introduce a second styling approach.
- Semantics come first (see the `frontend` playbook): utility classes never replace the right HTML element.

## Class names
- Never build class names dynamically (`bg-${color}-500`): Tailwind cannot detect them. Use complete class names, a lookup map or CVA variants.
- If classes come from external data (a CMS, for example), they must be covered by the project's safelist mechanism. Check how it works before changing it.
- Use the project's `cn()` helper (clsx + tailwind-merge) for conditional and merged classes; use `class-variance-authority` for variants where the project already does.

## shadcn/ui
- Components live in the repository (`components/ui`): reuse and extend them instead of reimplementing.
- Do not edit generated primitives casually. Wrap or extend them, and add new ones through the CLI.
- Keep the accessibility behavior of the underlying primitives (Radix, Base UI).

## Responsive and motion
- Mobile first: base styles for small screens, then `sm:`, `md:`, `lg:` upward.
- Touch targets large enough; check every breakpoint the change affects.
- Respect `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:`).
