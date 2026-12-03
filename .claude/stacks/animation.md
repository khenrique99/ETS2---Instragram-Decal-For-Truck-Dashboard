# Playbook: Animation and motion

Applies when the project animates UI. Use the library the project already has; do not add a second one for the same job.

## Choose the lightest tool
- **CSS** transitions and animations for simple state changes (hover, focus, open/close).
- A **declarative component library** (Motion, `motion/react`) for enter/exit, stagger and layout effects on components. Set reduced motion globally (`reducedMotion="user"` on the provider).
- **GSAP** for timelines, scroll-linked effects (ScrollTrigger), SVG and text splitting. Do not drive the same element with two libraries.

## GSAP rules
- Import GSAP from **one entry module** that registers every plugin once; import it nowhere else. Client components only.
- In React, use `useGSAP` (`@gsap/react`) with a `scope`; it cleans up on unmount. Wrap animations in `gsap.matchMedia()` with the `(prefers-reduced-motion: no-preference)` query so reduced-motion users get a static page.
- Kill timelines and ScrollTriggers you create outside `useGSAP`; refresh ScrollTrigger after layout changes.

## Performance
- Animate **`transform` and `opacity` only**. Never layout properties (`width`, `height`, `top`, `left`, `margin`). Use `will-change` sparingly.
- No per-frame React state; animate through refs or the library. Keep animation components as small client leaves around server-rendered children.
- Animation must not delay interactivity or cause layout shift.

## SEO and accessibility
- **Text always exists in the server-rendered HTML.** Animate from a hidden state at runtime; never ship content hidden by CSS while it waits for JavaScript.
- Decorative elements get `aria-hidden="true"`.
- Respect `prefers-reduced-motion`. No flashing more than three times per second. Looping motion longer than 5 seconds needs a pause control. Animation never traps focus.

## Reviewer checklist
- Animated layout property. Content hidden until JS runs. No reduced-motion fallback. GSAP imported outside the entry module. Timeline or ScrollTrigger without cleanup. Decorative element without `aria-hidden`.
