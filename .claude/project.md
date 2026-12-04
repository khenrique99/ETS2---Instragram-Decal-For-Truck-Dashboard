# Project
- Stack: JavaScript (vanilla, no dependencies); core runs in the browser and in Node; `gerador.html` is the only UI. Tools run on Node (version not pinned; no package.json).
- Package manager: none

## Commands
- build (regenerate `gerador.html`): `node tools/build_gerador.js`
- test: `node tools/test_pmgwrite.js <a.pmg> <a.pmd>` and `node tools/test_mod.js <24_gt.pmg> <24_gt.pmd> <a.pmg> <a.pmd> <out.scs>` (must end with "TUDO OK"); both need the Tonho Nunes pack extracted locally (see CLAUDE.md 2.2)
- local server for the generator: `node tools/serve.js`
- lint / typecheck: not detected

## Structure
- `tools/`: core (`core_base.js`, `core_pack.js`, `core_model.js`), build, model read/write, render and tests
- `trucks/<id>/`: `truck.json` (measurements only, versioned); extracted interiors are local and git-ignored
- `docs/`: engineering, clean code, performance, in-game test guide, site guide
- `scripts/promote-to-main.ps1`: only way to promote `dev` to `main`
- `gerador.html`: generated; never edit the MODEL block

## Detected conventions
- Identifiers in English; comments, errors and UI in pt-BR. Details in `docs/ENGINEERING.md`, `docs/CLEAN_CODE.md`, `docs/PERFORMANCE.md`, `SECURITY.md`.
- Conventional Commits in Portuguese with scopes core/model/ui/tools/build/docs.

## Git
- Working branch: dev (feature/* and fix/* start from it; never commit on the release branch)
- Release branch: main (receives only `scripts/promote-to-main.ps1`; never contains CLAUDE.md or .claude/)
- Flow: PR feature/fix -> dev; promotion dev -> main by script (NOT a PR, NOT automatic)
- Deploy on push to the release branch: no
- Preview on push to the working branch: no
- Checks before PR: `node tools/build_gerador.js` and the two tests above (when the pack is available)
- Auto chain after /feature and /fix: stop (commit and push only when the user asks)
- Release mechanism: none automatic; manual with the `release-standard` skill (`scripts/build.ps1` -> `scripts/publish-release.ps1`, version in `VERSION`); tag `vX.Y.Z+ets2.A.B.x` created by the promote script, only for in-game tested work
- Last tag: v1.0.0+ets2.1.62.x (stable; the old tags without `.x` were deleted at the user's request and 1.0.0 was republished in the standard)
- Commit format: override: Conventional Commits in Portuguese with the project scopes; non-automatic releases (see local.md)
- Deploy line in commits: no

## Playbooks
naming, local

## User notes
