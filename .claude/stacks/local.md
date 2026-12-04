# Local rules (this project only)
Rules here win over any kit playbook and over `principles.md`. Never edit kit files in this project: the next kit update overwrites them. `CLAUDE.md` sections 1-5 of the project win over everything in the kit.

## Overrides
- **No automatic chain.** `/feature` and `/fix` always run as `--stop`: run the agents, report, and wait. Commit and push happen **only when the user asks** (`/commit` after validation). Never push, open a PR or tag on your own initiative.
- **Branches:** work starts from `dev` on `feature/<name>` or `fix/<name>`; PR goes to `dev`, never to `main`. `main` only receives `scripts/promote-to-main.ps1` (merge `dev` -> `main`, strips `CLAUDE.md` and `.claude/`, creates the tag). Never commit on `main` and never force-push `main` or `dev`.
- **Releases and tags:** no semantic-release, no `.github/workflows/release.yml`, no `.releaserc.json`. Do not use `/release` or `/pr`'s release preview. Releases follow the `release-standard` skill (tag `v<X.Y.Z>+ets2.<major.minor.x>`, one zip, Atual/Experimental status, bilingual notes); the tag is created only for something tested inside the game (see `docs/TESTE-NO-JOGO.md`). Source of truth for the version: the `VERSION` file (its major.minor must equal `package_version` in `tools/core_model.js`; `scripts/build.ps1` checks it). Never rename or delete a published tag or asset; old tags without `.x` stay as they are.
- **Changelog:** `CHANGELOG.md` is edited by hand: add an entry under `Unreleased` in every change that goes to `dev`. It becomes `[X.Y.Z]` on promotion.
- **Commit messages:** Conventional Commits in Portuguese, imperative, lowercase, no trailing period. Scopes: `core`, `model`, `ui`, `tools`, `build`, `docs`. Author is the configured git user; never any AI attribution.
- **Code language:** identifiers in English; code comments, error messages and UI text in **Brazilian Portuguese** (this overrides "comments in English").
- **Generated file:** `gerador.html` is generated. Edit `tools/core_model.js` / `tools/patch2.json` and run `node tools/build_gerador.js`. Never edit the `/*MODEL_BEGIN*/ ... /*MODEL_END*/` block.

## Project-specific rules
- Vanilla JavaScript, zero runtime dependencies, zero network calls. The core has no DOM and runs the same in the browser and in Node.
- Units and coordinate spaces are always explicit (meters in interior space; `s,t` on the eye plane; `local` = attachment point). No magic numbers (except format offsets with a source comment), no empty `catch`, fail loudly with a Portuguese message.
- User text goes through `cleanHandle` and is displayed with `textContent` (see `SECURITY.md`).
- **The repository is PUBLIC.** Never version `.scs` packs, extracted interiors (`trucks/*/*.pmg|pmd`), game files, `foto_painel.png` or interior renders. Only numeric measurements (`truck.json`, `patch2.json`).
- No license change without the user asking (sister projects use PolyForm Noncommercial 1.0.0).
- Never claim something works in the game without a recorded in-game test: say what was only tested outside the game.
- Tests need the Tonho Nunes pack (not in the repo); a fixed bug gets a test. Commands are in `CLAUDE.md` section 2.2.

## Kit rules that do not apply here
- `/release` and the PR-driven release flow; "merge commit on GitHub triggers the release".
- Web-stack playbooks (react, next, vue, angular, laravel, node, database, supabase, tailwind, theming, animation, i18n, seo, public-endpoints, strapi, frontend): this is a single-file offline HTML generator plus Node tools, not a web framework project.
- The `ui-designer`, `seo-specialist` and `i18n-specialist` agents enter only if the user asks (the only UI is `gerador.html`).
