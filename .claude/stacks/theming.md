# Playbook: Theming (light and dark)

Applies when the project supports (or must support) light and dark themes, with any UI stack. Together with `frontend` and, when present, `tailwind`.

## Tokens, not colors
- Use **semantic tokens** named by role (`background`, `foreground`, `muted`, `border`, `primary`, `destructive`), exposed as CSS variables. Components never carry raw hex, rgb or named colors.
- Define every new color as a CSS variable with **both** a light and a dark value, in the single place where the project defines them (for example `:root` and `.dark`). A token without a dark value is a defect.
- With Tailwind, use the token utilities (`bg-background`, `text-foreground`) and **do not add `dark:` overrides when a token already resolves the difference**. A `dark:` override is for a case no token covers.
- Name tokens by purpose, not appearance. Reuse existing tokens before creating one.

## Apply the theme before paint
- Resolve the theme **before first paint** to avoid a flash of the wrong theme: a small inline script in `<head>` (or the framework's proven library, such as `next-themes`) reads the saved preference or `prefers-color-scheme` and sets the class or attribute on `<html>` before the body renders.
- Three states: light, dark and system (default). Persist the choice. In SSR frameworks add `suppressHydrationWarning` (or equivalent) on `<html>` when the script changes it.
- Set the CSS `color-scheme` property so native controls and scrollbars match.

## Verify
- Check **every UI change in both themes**, including images and SVG, borders, shadows, focus rings, charts, code blocks and third-party widgets.
- Text contrast meets WCAG AA in both themes (4.5:1 for normal text, 3:1 for large text, UI components and focus indicators).
- Never signal state by color alone.

## Reviewer checklist
- Hard-coded color. `dark:` override that a token could replace. New token missing its dark value. Wrong-theme flash on load. Contrast below AA in either theme. Image or chart unreadable in one theme.
