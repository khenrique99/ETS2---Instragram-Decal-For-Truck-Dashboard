# Playbook: Strapi (headless CMS backend)

**Confirm the Strapi major version** in `package.json`: v5 differs from v4 (flattened REST responses, `documentId`, Document Service). Follow what the project uses.

## Content model
- Inspect existing content types and components before changing the schema. Reuse components and fields.
- Preserve naming and API conventions. Change the schema only when the task requires it.
- A schema change is **deploy-impacting**: Strapi syncs the database from the schema files on restart. Mention it in the commit `Deploy:` line.
- **Renaming or removing** a field or type can drop data: that is a `BLOCKER` weak point. Confirm with the user and recommend a database backup first.

## API and security
- Permissions explicit per role (Users & Permissions or the project's mechanism). The public role gets the minimum.
- Sensitive fields marked `private: true`. Never expose internal fields in responses.
- Custom controllers and services: sanitize input and output with Strapi's sanitizers, and prefer the Document Service (v5) or Entity Service (v4) over raw `strapi.db.query`, so lifecycles and sanitization apply.
- Always an explicit `populate` and `fields`; never `populate=*` or deep populate by default. Respect pagination limits.
- Secrets (`APP_KEYS`, JWT and API token salts, database credentials) only in environment files that are not versioned.
- Lifecycle hooks and webhooks must be idempotent.

## Consuming from the front end
- Reuse the project's existing service layer for Strapi requests. No ad-hoc `fetch` calls when a service exists.
- Prefer server-side requests; keep the API token server-only.
- Inspect the **real API response** before changing front-end types; keep types aligned with the CMS structure.
- Treat Strapi as the source of truth for CMS-managed content: do not hardcode it in the front end.
- Handle missing, empty and unpublished content (in v5, request the published status explicitly). Preserve the existing caching and revalidation behavior.

## Operations
- Back up the database before schema changes and upgrades.
- Upgrade with the official tool (`npx @strapi/upgrade`), run its dry run first and read the release notes of every version crossed.
