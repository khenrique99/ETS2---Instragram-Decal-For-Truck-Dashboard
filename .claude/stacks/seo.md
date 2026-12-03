# Playbook: SEO (public pages)

Applies to public sites (Next, Nuxt, any SSR/SSG output), together with the `frontend` and framework playbooks. **Reuse the project's existing SEO system; never create a second one.**

## Metadata
- Unique `title` and description per page, `canonical`, Open Graph and Twitter tags, all consistent with the page content.
- Titles up to **60** characters and descriptions up to **155**, per page and per language. Search engines truncate by pixel width, so a slight overrun is a `[WARNING]`, not a blocker.
- Use the framework's server-side metadata API (in Next, `metadata` / `generateMetadata`).
- Metadata is specific per page; do not centralize everything in one component.

## Indexing policy
- Explicit robots directives for routes that must not be indexed (admin, private areas, previews, internal search).
- The sitemap lists only URLs that are really indexable. `robots.txt` stays consistent with the sitemap and directives.
- When a URL changes, keep the old one with a 301 redirect.

## Structured data
- JSON-LD specific per entity type, only when supported by content visible on the page. Validate it.
- When JSON-LD is rendered with `dangerouslySetInnerHTML` (or `v-html`), **escape `<`**: `JSON.stringify(data).replace(/</g, "\\u003c")`. Note the double backslash: `"<"` in source code is just `<` and escapes nothing. Without the escape, a value containing `</script>` breaks out of the tag (XSS).

## Content and rendering
- Indexable content is rendered on the server (SSR, SSG or ISR), not hidden behind client-only rendering.
- Semantic HTML and a logical heading hierarchy (see the `frontend` playbook). Descriptive `alt` on informative images.
- Clean, stable, meaningful URLs. Internal links are real `<a href>`. Pagination and filters have a deliberate canonical strategy. `hreflang` when the site is multi-language.

## Multi-language sites
- Every indexable route exists in **every supported language**, and each version links to all alternates with **reciprocal `hreflang`** (itself included) plus `x-default`.
- The canonical points to the same-language URL. The sitemap lists every language version with its `alternates`; a new indexable route is added to it in the same change.
- Title and description are translated and within the limits in each language (see the `i18n` playbook).
- When a URL changes, keep the old one with a 301 in every language.
- Language negotiation (`Accept-Language`) only redirects locale-less URLs; every localized URL stays directly reachable by crawlers.

## Performance (Core Web Vitals)
- Prioritize the LCP image; give every image dimensions (avoid layout shift); load fonts without blocking; keep client JavaScript small.

## Auditing
- Findings need evidence (route, file, code area). Report no hypothetical issues. Audit only the affected pages and their direct dependencies.
