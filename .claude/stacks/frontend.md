# Playbook: Front end (any UI stack)

Applies to React, Next, Vue and Angular, together with the framework playbook. **Always build semantic structure**: native HTML elements first, ARIA only when no native element does the job.

## Semantic structure (mandatory)
- Page landmarks: `header`, `nav`, `main` (one per page), `aside`, `footer`. Group content with `section` (has a heading) and `article` (self-contained). Use `div`/`span` only when no semantic element fits, as a pure layout or styling wrapper.
- Headings in order: one `h1` per page, no skipped levels. Never pick a heading level for its visual size; style with CSS.
- Actions are `button`; navigation is `a` with a real `href`. **Never** a clickable `div` or `span`.
- Lists are `ul`/`ol`/`li`; key-value data is `dl`/`dt`/`dd`.
- Forms: `form`, every input with a linked `label` (`for`/`id` or wrapping), `fieldset` + `legend` for groups, correct `type` and `autocomplete`, errors tied to the field (`aria-invalid`, `aria-describedby`).
- Tabular data uses `table` with `caption`, `thead`/`tbody`, and `th` with `scope`. Never a table for layout.
- Other elements by meaning: `figure`/`figcaption`, `time` (with `datetime`), `address`, `details`/`summary`, `dialog` for modals, `blockquote`, `mark`, `abbr`.
- Images: meaningful `alt`; empty `alt=""` for decorative ones. Icon-only buttons get an accessible name (`aria-label` or visually hidden text).
- Set `lang` on `html` (`pt-BR` by default, matching the Portuguese content). Provide a skip link to `main` on pages with navigation.
- Markup, class names, props and component names are English; the visible text is Brazilian Portuguese (`<h1>Meus pedidos</h1>`, `aria-label="Fechar menu"`, `alt` texts included). Use the i18n files if the project has them.

## ARIA
- Use ARIA only to fill gaps (custom widgets, live regions, state). Do not add roles that duplicate native semantics (`<button role="button">`).
- A custom widget must implement the full keyboard and state pattern of its role, or be replaced by a native element.

## Keyboard and accessibility
- Everything interactive is reachable and operable by keyboard, in a logical order. No `tabindex` above 0. Focus is always visible. Modals trap and restore focus.
- Color is never the only signal. Respect sufficient text contrast and `prefers-reduced-motion`.
- Dynamic updates the user must know about go in a live region (`aria-live`) or move focus deliberately.

## Components
- A reusable component renders the correct semantic element by default; where it makes sense, let the caller choose the element (`as` prop or equivalent) instead of hard-coding a `div`.
- Do not wrap everything in `div`s: if an element only exists to pass a class, check whether the semantic parent can carry it.

## Reviewer checklist (flag as WARNING, BLOCKER if it breaks keyboard access to a core action)
- `onClick` on a non-interactive element. Input without label. Skipped or multiple `h1`. Image without `alt`. Icon button without a name. Layout table. Redundant ARIA.
