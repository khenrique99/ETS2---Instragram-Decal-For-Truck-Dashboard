---
name: release
description: Computes the next SemVer version from Conventional Commits and previews the release notes. With release CI it only previews; without it, prepares the version commit on the working branch and, after the merge, creates the tag and GitHub Release from the release branch.
disable-model-invocation: true
---

Everything shown to the user is in Brazilian Portuguese. Rules come from the "Branches" and "Versioning and releases" sections of the principles. **The user never provides the version or tag: compute it.**

## 1. Context
- Read the "Git" section of `.claude/project.md` (working branch, release branch, release mechanism). If it is missing, run the `setup` skill first.
- If the project's commit format is not Conventional Commits (override in `project.md`), stop: automatic versioning does not apply.

## 2. Compute the next version
1. Last tag: the highest version tag (`git tag --list "v*" --sort=-v:refname | head -1`). If there is none, the first release is `v1.0.0`, provided at least one `feat` or `fix` exists.
2. Commits since it on the release line: `git log <tag>..HEAD --format="%h %s%n%b"` (on the working branch, only commits not yet in `origin/<release branch>` count as pending).
3. Bump: `BREAKING CHANGE` or `!` → major; any `feat` → minor; any `fix` or `perf` → patch; otherwise **no release** (say so and stop).

## 3. Notes
Group by type in Portuguese: `Mudanças que quebram compatibilidade`, `Novidades` (feat), `Correções` (fix), `Desempenho` (perf), `Refatorações`, `Documentação`. One line per commit: description + short hash. Hide `test`, `build`, `ci`, `chore`, `style`.

## 4. If the project has release CI
(`.github/workflows/release*.yml`, `.releaserc*`, or release-please config): show only the preview (version, counts, notes) and say that CI publishes when the working branch is merged into the release branch (`/pr`). **Do nothing else.**

## 5. Without release CI (local release, two phases)
**Phase A, on the working branch** (clean tree):
1. Update `CHANGELOG.md` (Keep a Changelog style: new `## [X.Y.Z] - YYYY-MM-DD` section on top). Bump the version in files that exist (`package.json` with `npm version X.Y.Z --no-git-tag-version`, a `VERSION` file).
2. One commit on the working branch: `chore(release): vX.Y.Z`, with only those files. **No AI attribution.**
3. Tell the user to run `/pr` and merge it (merge commit), then run `/release` again on the release branch.

**Phase B, on the release branch after the merge** (clean tree, up to date with the remote; no commit is made here):
1. Check that the `CHANGELOG.md` top section matches the computed version; otherwise stop and say so.
2. Annotated tag on the merge commit: `git tag -a vX.Y.Z -m "vX.Y.Z"`.
3. `git push origin vX.Y.Z` (the tag only), then `gh release create vX.Y.Z --title vX.Y.Z --notes-file <notes>`. The permission prompts for push and release are expected; never bypass them.
4. Report the release URL and suggest merging the release branch back into the working branch (`git switch dev; git merge main`) to keep them in sync.

Never force-push. Never move, rename or delete a published tag or release. Never commit on the release branch.
