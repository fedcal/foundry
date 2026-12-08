---
title: Publish a Foundry release to GitHub and Pages
trigger: publish, release, pubblicare, deploy docs, ship foundry, tag a version
owner: maintainer
lastVerified: 2026-12-08
risk: high
---

# Publish a Foundry release

## When to use

Publishing a new version of Foundry: pushing to `fedcal/foundry`, tagging, and deploying the
documentation site to GitHub Pages.

## When not to use

Not for documentation-only edits once the repository exists — those deploy automatically through
`.github/workflows/docs.yml` on push to `main`. Not for local experiments: nothing here is
reversible from the public side once someone has fetched it.

## Parameters

| Name | Value |
|---|---|
| `REPO` | `fedcal/foundry` |
| `VERSION` | the version being released, e.g. `v0.1.0` |
| `PAGES_URL` | `https://fedcal.github.io/foundry` |

## Preconditions

Each must be independently confirmed before step 1.

1. `gh auth status` reports an authenticated account with `repo` and `workflow` scopes.
2. `node scripts/validate-assets.mjs` exits 0 with **zero errors**.
3. `node --test 'plugins/*/test/*.test.mjs'` passes every test.
4. `cd site && npm ci && npm run build` completes.
5. `git status --porcelain` shows only files you intend to publish.
6. The CI credential scan is clean. Run the exact command from the `secrets` job of
   `.github/workflows/validate.yml` against the staged tree, not an approximation of it — a
   different pattern set proves nothing about whether the push goes red.
7. For a subsequent release: `node scripts/release-tags.mjs --check` exits 0 (every `plugin.json`
   version, the marketplace `metadata.version` and a `## [X.Y.Z]` CHANGELOG section agree). It also
   runs in `Validate`. Exit 1 names the offending file; exit 2 means nothing could be read.

## Steps

### 1. Confirm the gates pass

```bash
node scripts/validate-assets.mjs
node --test 'plugins/*/test/*.test.mjs'
(cd site && npm ci && npm run build)
```

Expected: validation prints "All assets conform to AUTHORING.md", tests report `fail 0`, and the
site build ends with "Complete!". **Gate:** if any of the three fails, stop. Do not publish a
repository whose own CI would go red on the first push.

### 2. Initialise the repository and commit

```bash
git init -b main
git add -A
git commit -m "feat: Foundry 0.1.0 — senior-engineering stack for Claude Code"
```

Expected: the commit lists roughly 400+ files. Check `git show --stat HEAD | tail -1`.

### 3. Create the remote

```bash
gh repo create "$REPO" --public --source=. --remote=origin \
  --description "The senior-engineering stack for Claude Code: agents, skills, hooks, MCP, governed memory and deploy practice." \
  --homepage "https://fedcal.github.io/foundry"
```

**Gate:** if the repository already exists, do not force anything. Inspect it first:
`gh repo view "$REPO"`.

### 4. Push

```bash
git push -u origin main
```

Expected: the branch is created and tracked. From this point the content is public and may already
be cached by third parties — see "Point of no return".

### 5. Enable GitHub Pages

```bash
gh api -X POST "repos/$REPO/pages" -f build_type=workflow || \
gh api -X PUT  "repos/$REPO/pages" -f build_type=workflow
```

Expected: JSON containing `"build_type": "workflow"`. The first call fails with 409 if Pages is
already configured; the second call then updates it.

### 6. Watch the workflows

```bash
gh run list --repo "$REPO" --limit 5
gh run watch --repo "$REPO" "$(gh run list --repo "$REPO" --limit 1 --json databaseId --jq '.[0].databaseId')"
```

Expected: `Validate` and `Documentation` both succeed. **Gate:** a red `Validate` on the first push
means the repository is publishing something its own rules reject — fix and push again before
announcing anything.

### 7. Verify the published site

```bash
curl -sS -o /dev/null -w "%{http_code}\n" "$PAGES_URL/en/"
curl -sS -o /dev/null -w "%{http_code}\n" "$PAGES_URL/it/"
```

Expected: `200` for both. Pages can take a few minutes to serve the first deployment; a `404`
immediately after the workflow succeeds usually resolves within five minutes.

### 8. Tag the release

```bash
git tag -a "$VERSION" -m "Foundry $VERSION"
git push origin "$VERSION"
gh release create "$VERSION" --repo "$REPO" --title "Foundry $VERSION" --notes-file CHANGELOG.md
```

### 9. Verify the marketplace installs

In a Claude Code session, in a scratch directory:

```
/plugin marketplace add fedcal/foundry
/plugin install foundry-core@foundry
```

Expected: the marketplace lists thirteen plugins and `foundry-core` installs. **This is the only step
that proves the artifact works for a user**, and it is the step most likely to be skipped.

## Rollback

| Step | Undo |
|---|---|
| 2 | `git reset --soft HEAD~1` |
| 3 | `gh repo delete "$REPO"` (asks for confirmation) |
| 4 | Nothing reliable. The content is public. |
| 5 | `gh api -X DELETE "repos/$REPO/pages"` |
| 8 | `gh release delete "$VERSION"`, `git push --delete origin "$VERSION"` (first release only; see the next row for any release users may have fetched) |
| Per-plugin tags (subsequent releases) | Do not delete or move them: dependency ranges and pinned users resolve against them. Withdraw a bad release by publishing the next patch (the script creates its tags) and say in the changelog which version is withdrawn. A tag on the wrong commit makes `release-tags.mjs --create` and the workflow fail on purpose. |
| Failed `smoke-install` | The tag already exists. Fix forward with the next patch; do not retag. |

**Point of no return: step 4.** Once pushed, assume the content is permanent — forks, clones,
caches and archives all copy it within minutes. A secret pushed here must be rotated, not deleted.

## Known traps

- **Enable Pages BEFORE the push, not after — the step order below guarantees one red run.**
  The push in step 4 triggers `Documentation` immediately, and `actions/configure-pages` fails
  with *"Get Pages site failed. Please verify that the repository has Pages enabled"* because
  step 5 has not run yet. Observed on the 0.1.0 release: the first run failed in 8 seconds.
  Either run step 5 between step 3 and step 4, or re-run the workflow afterwards
  (`gh run rerun <id> --repo "$REPO"`), which succeeds unchanged. `Validate` is unaffected.
- **`gh repo create --source=<absolute path>` can refuse a valid repository.** It reported
  *"/path is not a git repository. Run `git -C "/path" init`"* while `git -C /path rev-parse
  --is-inside-work-tree` returned `true` — `gh` resolves `--source` against its own working
  directory. Create the repository without `--source`, then attach the remote yourself:
  `git -C "$ROOT" remote add origin git@github.com:$REPO.git`. Avoid `cd` for this: a `cd` in a
  compound command makes the permission layer unable to determine which directory a later
  relative path reads, and it prompts even under a bypass mode. Use absolute paths throughout.
- **Starlight emits no page at the site root, so the repository homepage 404s.** Every locale is
  prefixed, the default one included, so `dist/index.html` is never generated and
  `$PAGES_URL/` — the exact URL passed to `--homepage` — returns 404 while `/en/` and `/it/`
  both return 200. The Definition of done below missed this for a whole release because it
  only checked the two locale roots. Fix with `site/public/index.html`, copied verbatim by
  Astro, holding `<meta http-equiv="refresh" content="0; url=/foundry/en/">`; the base path
  belongs in that URL like in every other internal link.
- **Astro Starlight ≥ 0.39 changed the sidebar API.** Autogenerated groups must be
  `{ label, items: [{ autogenerate: { directory } }] }`; the older `{ label, autogenerate }` shape
  fails the build with "Did not match union". Symptom: `AstroUserError: Invalid config passed to
  starlight integration`.
- **`git` writes to stderr in an empty repository.** Any hook shelling out to `git log` must pass
  `stdio: ['ignore', 'pipe', 'ignore']`, or the error text leaks into the session on first run.
- **`node --test <dir>` does not work like a glob.** Use
  `node --test 'plugins/*/test/*.test.mjs'`; passing the directory reports
  `MODULE_NOT_FOUND`.
- **`base` matters for Pages project sites.** With `base: '/foundry'`, every internal link must
  include it. A link written as `/en/start/` 404s in production while working in `astro dev`.
- **Some official sources block automated checks** (403 from `hhs.gov`, `iso.org`). A 403 is not a
  dead link, but it is also not verification: annotate it rather than claiming the URL was checked.
- **Writing the documentation from the source is a code review.** Drafting the reference pages
  against the actual implementation surfaced seven defects the test suite did not: an expired
  override still suppressing a gate, facts that failed their own schema, an index that exceeded the
  budget it reported staying inside, an MCP env var nobody read, a profile path that only resolved
  in one layout, and two gates silently disabled by `enforcement: warn`. Budget for fixes after the
  docs pass, not before it.
- **A documentation agent can be confidently wrong.** One reported that
  `${CLAUDE_PLUGIN_ROOT}/scripts/fanout.mjs` did not exist and wrote that claim into the published
  site in both languages. It exists. Verify every "this does not exist" claim against the tree
  before it ships — a false absence is harder to notice than a false presence.
- **`git grep` behind a pipe loses its exit code.** `if git grep -q ... | head -5; then` always
  succeeds. Check the credential scan without a pipe, and `--cached` must come before the pattern
  or git rejects it. Before the first commit `--cached` reads the index, so `git add -A` first.
- **Run the CI credential scan locally before pushing, with the workflow's exact patterns.** Two
  strings tripped it that are not secrets: a synthetic `AKIA…` key in a hook test, and the PKCS#8
  `PRIVATE KEY` header quoted in a reference document. The fix is never to add them to the
  allowlist — every entry there is a permanent blind spot. Assemble test credentials at runtime so
  no literal appears in the file, and document a header as a regex that covers both the typed and
  untyped forms without being a literal match.
- **A local validator newer than the CI pin hides a strict-mode failure.** 0.2.1 passed
  `claude plugin validate --strict` on the maintainer's 2.1.332 but failed `Validate` in CI, which
  pinned 2.1.259 and rejected `PreSkillShellCommand` as an unknown hook event. Before pushing,
  compare `claude --version` with the pin in `.github/workflows/validate.yml`, and move the pin
  when the tree starts using something newer. A red `Validate` on `main` blocks tagging.
- **`git branch -d` skips branches checked out in a worktree** (marked `+` in `git branch`).
  Remove the worktree first (`git worktree remove`) or leave the branch.
- **A merged release was numbered `0.2.11` and had to be renumbered `0.3.0` before it was tagged.**
  The number was not computed from the rule. Decide it from the versioning policy (the minor rolls
  over after patch 10) before the bump commit, and check it against the last tag. Renumbering touches
  the manifests, the 12 ranges, the READMEs, the status data, the changelog, the roadmap and the site.
- **A released changelog bullet reappears under the new version** (hit twice: 0.2.5 and 0.2.9).
  A bullet that was already released (0.2.9: the M16 "Scale profiles" entry) and was edited later
  on the integration branch looks new after `main` is merged in, so the cut script files it under
  `[X]`. Symptom: the new section repeats a line that an earlier `[A.B.C]` section already
  carries. Fix: before tagging, compare the new `[X]` section with every earlier released section
  and delete each bullet already released from `CHANGELOG.md`, then run `npm run gen` in `site/`
  (the two site changelog pages are generated from it, never edited by hand).
  The release notes are cut from this section, so a missed duplicate is published as news.
- **A macOS Node 22 leg failed only because Node could not write the coverage report; every test
  had passed.** Symptom: red leg with `# fail 0` in the log. Fix: `gh run rerun <id> --failed`, not
  a code change. Coverage is measured on Linux only, so this leg is never the evidence of a real
  regression. Read the log first; rerun only when it shows `# fail 0`.
- **Subprocess-spawning tests flaked at a 500 ms wall budget** (runners took 540-660 ms). The
  budget is 3 s. When adding a test that spawns a process, do not tighten it back.
- **Windows CLI output prints `.foundry\config.json`.** A test that matches a printed path must
  accept both separators (`/` and `\`); a test written against the POSIX form fails only on the
  Windows leg.
- **Windows checkout converted files to CRLF.** `.gitattributes` forces LF for everything except the
  fixtures that must stay CRLF. A new fixture that depends on CRLF needs its own exception there,
  or the Windows leg reads LF and fails.

## Definition of done

- `Validate` and `Documentation` workflows are green on `main`.
- `$PAGES_URL/`, `$PAGES_URL/en/` and `$PAGES_URL/it/` all return 200. The bare `$PAGES_URL/`
  is the one advertised as the repository homepage and is the one a static-site generator is
  most likely to leave unbuilt — check it first, not last.
- `/plugin marketplace add fedcal/foundry` lists thirteen plugins in a real session.
- For a subsequent release: the `Release` workflow is green (verify, plugin-tags, release,
  smoke-install), and `git ls-remote --tags origin '*--vX.Y.Z'` lists thirteen tags, each on the
  commit of `vX.Y.Z`.
- The release exists with notes, and `CHANGELOG.md` matches the tag.
- The roadmap sync is green: the `Roadmap sync` workflow passed for the last commit that touched
  `ROADMAP.md`, and `node scripts/github-roadmap-sync.mjs` exits 0 (no drift between GitHub and the
  roadmap). See `sync-roadmap-to-github`.
- For a subsequent release: the new `[X]` section holds no bullet that an earlier released section
  already carries in `CHANGELOG.md`; `npm run gen:check` in `site/` is clean (the two site
  changelog pages are generated from `CHANGELOG.md`); the GitHub release notes contain
  only that section.
- `$PAGES_URL/`, `/en/` and `/it/` return 200, and the raw `marketplace.json` on `main` shows
  version `X`.
- `main` has been fast-forwarded or merged back into the integration branch and pushed.
- The release report lists what shipped (see "Authorization" below); a green CI alone is not a
  report.

## Subsequent releases (repository already exists)

Steps 2, 3 and 5 of the first publication (`git init`, `gh repo create`, enable Pages) do not
apply once `fedcal/foundry` exists. Use this section for every release after `v0.1.0`.

### Versioning policy (maintainer decision, 2026-12-08)

- **The minor rolls over after patch 10.** The sequence is 0.2.9, 0.2.10, 0.3.0, 0.3.1 ... 0.3.10,
  0.4.0 ...; a minor holds releases `.0` to `.10`. Each milestone reached or verified improvement is
  the next number. **A version no longer marks a roadmap phase**: phases are named in the roadmap.
  Compute the next number from the last tag with this rule *before* the bump commit (ADR-0007).
- Superseded history (2026-11-29): a patch per milestone and a minor only when a roadmap phase is
  complete (ADR-0001, in part).
- Every `plugins/*/.claude-plugin/plugin.json` and the `metadata.version` in
  `.claude-plugin/marketplace.json` move in **lockstep** to the release number. One tag `vX.Y.Z`
  covers the repository.
- The verticals' `foundry-core` dependency range is `^<current minor>.0` (now `^0.3.0`); a caret on
  `0.x` pins the minor, so it is valid for every patch of that minor and **must be rewritten in the
  bump commit of every minor** (`^0.4.0` at the next one). A vertical pinned to the old minor does
  not accept the new kernel, so users update the kernel and the verticals together.
- `0.2.0` predates lockstep: at its commit the verticals are still `0.1.1`. That is a fact of the
  history, not something to rewrite.

### Authorization (maintainer decision, 2026-12-06)

The maintainer authorized releases once CI is green, without a per-release confirmation. Any
confirmation step in this runbook is satisfied by that standing authorization. It does not waive
the gates: CI must be green on the PR and on `main` before the tag. The release report must still
list what shipped (version, the `[X]` changelog bullets, tag, release URL).

### Flow used for 0.2.4-0.2.9

Performed for every release in the 2026-12-05 session:

1. `git worktree add .claude/worktrees/rel-X -b release/X <integration-ref>`, then merge `main`
   into it.
2. Cut the changelog: move the "Unreleased" section of `CHANGELOG.md` into `## [X] — DATE`. The
   two site changelog pages (`site/src/content/docs/{en,it}/project/changelog.md`) are generated
   from `CHANGELOG.md` by `site/scripts/gen-changelog.mjs`; run `npm run gen` in `site/` and commit
   the result, or `npm run gen:check` (and the `Documentation` workflow) fails. The path of the
   script that did the cut in 0.2.4-0.2.9 is not in the record; there is none under `scripts/`.
3. Remove duplicates already released (see the Known trap on reappearing bullets).
4. Bump the version in all 13 `plugins/*/.claude-plugin/plugin.json` and
   `.claude-plugin/marketplace.json`; update the "Foundry is at" line in both `security.md` pages
   (EN, IT) and `ROADMAP.md` lines 3 and 27.
5. Run the three gates (`validate-assets`, `node --test 'plugins/*/test/*.test.mjs'`, site build).
6. Open a PR and wait for CI: 3 OS x Node 22/24/26.
7. `git merge --ff-only` the release branch into `main` and push; wait for `Validate` and
   `Documentation` on `main`.
8. `git tag -a vX -m "Foundry vX"`, push the tag, `gh release create vX` with notes extracted by
   the awk command in step 5 below (only the `[X]` section).
9. Verify `$PAGES_URL/`, `/en/`, `/it/` return 200 and the raw `marketplace.json` on `main` shows
   the version.
10. Fast-forward or merge `main` back into the integration branch and push.

### Lockstep bump checklist

1. Set `version` in every `plugins/*/.claude-plugin/plugin.json` (`grep -n '"version"'` lists
   them; skip the `foundry-core` dependency lines) and `metadata.version` in the marketplace.
   **At a minor bump also rewrite all 12 `"version": "^X.Y.0"` ranges** in the verticals'
   `plugin.json`, and the places that print the range: `AUTHORING.md` (the manifest example),
   `site/src/content/docs/{en,it}/concepts/architecture.mdx`, `reference/authoring.md`,
   `reference/compatibility.md`, `start/updating.md`, `project/faq.md` and `project/releasing.md`,
   the comment in `scripts/release-tags.mjs`, and the check
   `grep -h '"version": "\^' plugins/*/.claude-plugin/plugin.json | sort -u` must print one line.
2. In `CHANGELOG.md` turn `## [Unreleased]` into `## [X.Y.Z] — YYYY-MM-DD` and add an empty
   `## [Unreleased]` above it.
3. Mirror it in `site/src/content/docs/en/project/changelog.md` and `.../it/project/changelog.md`
   (the Italian page must be correct Italian, with accents).
4. `grep -rn '<previous version>'` for present-tense "current version" claims (`ROADMAP.md`,
   `site/.../reference/compatibility.md`, READMEs). Update those only; leave history and
   the old-minor ranges quoted as history.
   Since M02 this includes `site/src/content/docs/{en,it}/project/security.md` ("Foundry is at
   X.Y.Z"), which 0.2.2 missed. From M02 on, `validate-assets` fails on a stale version figure, so
   run it after the bump rather than trusting the grep alone.
5. Hook-event and asset counts: they must match `node scripts/validate-assets.mjs`.
6. Hook integrity (M07). Review every change to hook code since the last tag, then regenerate the
   manifests and confirm the check is clean:

   ```bash
   git diff "v<previous>"..HEAD -- 'plugins/*/hooks/' plugins/foundry-core/lib/
   node scripts/hook-integrity.mjs --write
   node scripts/hook-integrity.mjs            # expect: ok ... match for every plugin with hooks
   ```

   `validate-assets` fails on a stale `hooks/integrity.json`, naming the file. Regenerating is a
   statement that the hook code was read: never run `--write` only to turn the validator green.
   Merging two milestone branches that both touched hook code or `lib/foundry.mjs` leaves the
   manifest stale; regenerate after the merge, not on either branch.
7. Commit as `chore(release): prepare X.Y.Z`.

### Steps

1. **Gates**, from a clean tree (`git status --porcelain` empty), tests with stdin closed:

   ```bash
   node scripts/validate-assets.mjs
   node --test 'plugins/*/test/*.test.mjs' </dev/null     # expect: fail 0
   (cd site && npm ci && npm run build)                   # expect: Complete!
   ```

   Then the exact `secrets` job command from `.github/workflows/validate.yml`, without a pipe in
   front of the exit code: `git grep -nIE "$patterns" -- . > out; echo $?` then filter `out`
   with the `examples` pattern. Matches that are all vendor examples leave nothing after the filter.
2. **Release branch to main.** Either open a PR from `release/X.Y.Z` and merge it with a merge
   commit, or fast-forward: `git checkout main && git merge --ff-only release/X.Y.Z`. A
   squash merge changes the SHA that was tested; the tag must sit on the commit CI built.
3. **Push** `git push origin main`. `Validate` runs on every push to `main`; `Documentation` only
   when `site/**` changed.
4. **Tag** the commit that is `origin/main` HEAD after CI is green:

   ```bash
   git tag -a "vX.Y.Z" -m "Foundry vX.Y.Z"
   git push origin "vX.Y.Z"
   ```

   Never move or delete a pushed tag; withdraw a bad release with the next patch.

   **Per-plugin tags and release (automated since 2026-12-07).** Pushing `vX.Y.Z` starts
   `.github/workflows/release.yml`, which runs: `verify` (annotated tag, `release-tags.mjs --check
   --tag`, commit is an ancestor of `origin/main`, a successful `Validate` run on that commit);
   `plugin-tags` (the thirteen annotated `<plugin>--vX.Y.Z` tags on the same commit, pushed; a tag
   on another commit fails the run); `release` (creates the GitHub release if absent, notes from the
   `[X.Y.Z]` section only, fails if empty); `smoke-install` (pinned Claude Code, empty
   `CLAUDE_CONFIG_DIR`, `marketplace add fedcal/foundry#vX.Y.Z`, install `foundry-core` and
   `foundry-dev`, `plugin list --json` must report X.Y.Z for both). Re-running is idempotent. To
   re-run: `gh workflow run release.yml -f version=vX.Y.Z`. Why the per-plugin tags: a dependency
   range (`foundry-core ^0.3.0` in twelve plugins) resolves against git tags `<plugin>--v<version>`
   on the repository hosting the plugin; for relative-path sources that is this repository
   (https://code.claude.com/docs/en/plugins/dependencies, retrieved 2026-12-07). Manual fallback,
   from the tagged commit: `node scripts/release-tags.mjs --create --push --commit <sha>`
   (`--dry-run` first). The workflow file only exists from the first release that contains it, so
   it cannot run for a tag older than that.
5. **Release** (done by the workflow above; manual fallback), with notes from **that version's CHANGELOG section only**. `--notes-file
   CHANGELOG.md` publishes the whole file and is a trap:

   ```bash
   V=X.Y.Z
   awk -v v="$V" 'index($0,"## ["v"]")==1{f=1;next} /^## \[/{f=0} f' CHANGELOG.md > "$TMPDIR/notes.md"
   test -s "$TMPDIR/notes.md"        # empty means the heading did not match: stop
   gh release create "v$V" --repo "$REPO" --title "Foundry v$V" --notes-file "$TMPDIR/notes.md"
   ```
6. **Watch the workflows**: `gh run list --repo "$REPO" --limit 5`, then `gh run watch` on the
   newest. A red `Validate` means the published tree breaks its own rules: fix forward.
7. **Verify Pages** when `site/**` changed: `curl` for `$PAGES_URL/`, `/en/` and `/it/`, each 200.
8. **Verify install** as in step 9 above (`/plugin marketplace add fedcal/foundry`).

### Retroactive tag (tagging an older commit, e.g. `v0.2.0` at `35e9c37`)

Use when a release was prepared and merged but never tagged.

```bash
git show 35e9c37:CHANGELOG.md | grep -n '^## \[0.2.0\]'          # section exists
git show 35e9c37:plugins/foundry-core/.claude-plugin/plugin.json | grep '"version"'
git merge-base --is-ancestor 35e9c37 origin/main && echo ancestor
git tag -a v0.2.0 35e9c37 -m "Foundry v0.2.0"
git push origin v0.2.0
```

Notes come from the `[0.2.0]` section, extracted as above. Create the release with `--latest=false`
when a newer version is released afterwards, so GitHub does not mark the older one as latest.
Confirm the commit is the one CI built (`gh run list --commit 35e9c37`) before tagging.

## Changelog

- 2026-12-07 - Marketplace publication made a checked part of the release. Added
  `scripts/release-tags.mjs` (`--check` gate, also in `Validate`; `--create [--push]` for the
  thirteen `<plugin>--vX.Y.Z` tags, never moving one), `.github/workflows/release.yml` (verify,
  plugin tags, release notes from one section, smoke install), a rollback row, and the guides
  `start/updating` and `project/releasing` (EN, IT). Fixed "twelve plugins" to thirteen in step 9
  and the Definition of done. Executed by the lead on 2026-12-07: the retroactive 0.2.9 per-plugin
  tags (thirteen `<plugin>--v0.2.9`, on `fd2d38d`). Verified locally: marketplace add, install and
  `plugin list --json` work with no login in an empty `CLAUDE_CONFIG_DIR` on Claude Code 2.1.332,
  against `fedcal/foundry#v0.2.9`. Not yet executed: the workflow itself (it first runs on the next
  `vX.Y.Z` tag). Traps: a short SHA makes `gh run list --commit` return nothing, so the workflow
  uses the full SHA; `claude plugin validate plugins/foundry-core --strict` fails on `bin/` (claude.ai
  refuses it), which only matters for Anthropic's directory; no tag ruleset exists yet.
- 2026-08-27 — Written while preparing the 0.1.0 release. `lastVerified` stays `null` until the
  steps have actually been executed end to end.
- 2026-08-27 — Added four traps found while writing the documentation site against the source:
  the docs pass behaves as a code review, agents can assert a file is missing when it is not,
  piped `git grep` hides its exit code, and `--cached` is empty pre-commit.
- 2026-09-03 — Executed end to end for 0.1.0; `lastVerified` set. Three traps added, all hit
  during the run: the step order makes the first `Documentation` run fail because Pages is
  enabled after the push, `gh repo create --source` rejected a valid repository, and Starlight
  left the site root unbuilt so the advertised homepage 404'd. The Definition of done now
  checks `$PAGES_URL/` as well. Step 9 stays unverified by the maintainer's own hand: `/plugin`
  is an interface command, so the automated path can only confirm that the manifest resolves
  over raw.githubusercontent and that all twelve `plugin.json` files return 200.
- 2026-11-29 - Added "Subsequent releases (repository already exists)": gates, release branch to
  main, tag, release notes cut from one CHANGELOG section (whole-file `--notes-file` is a trap),
  workflow watch, Pages check, lockstep checklist, retroactive tagging, and the policy of
  patch-per-milestone with lockstep versions. The gates were run for 0.2.1 and the awk extraction
  was tested against `[0.2.1]` and `[0.2.0]`; push, tag and release were not executed, so
  `lastVerified` is unchanged.
- 2026-11-29 - Executed the "Subsequent releases" section for 0.2.1 and the retroactive v0.2.0:
  fast-forward and push of `main`, annotated tags, `gh release create` with per-version notes
  (v0.2.0 with `--latest=false` and a note that the verticals were 0.1.1), Pages `/`, `/en/`,
  `/it/` all 200, and the marketplace manifest over raw.githubusercontent listing 13 plugins at
  0.2.1. `lastVerified` set for those steps. The first push turned `Validate` red (CI validator
  pinned at 2.1.259); two traps added. Step 9 (`/plugin install`) remains unverified by hand.
- 2026-11-29 - M02 trap: the security pages carried "Foundry is at 0.1.0" through 0.2.1 and the
  0.2.2 bump; the new counts gate caught it. Lockstep step 4 now names those pages.
- 2026-11-30 - Executed "Subsequent releases" for 0.2.2 (tag on `e6ffbef`, `--latest=false`) and 0.2.3
  (tag on `ed43368`, fast-forwarded from `release/0.2.3`). Both `Validate` and `Documentation` were
  green before each tag; Pages `/`, `/en/`, `/it/` returned 200 and the security page showed 0.2.3.
  Traps hit: `gh run list --commit <short-sha>` returns `[]`, so use the full SHA or look up the run
  by id; merging `main` into the milestone branch conflicts on the three CHANGELOG files (diff3
  style) because main re-dated the released section, so keep the branch's `[Unreleased]` body and
  take main's heading line; build the release branch in a separate `git worktree` so the main
  checkout stays on `main` for the fast-forward. Install check (step 9) still not done by hand.
- 2026-11-30 - M07: lockstep step 6 regenerates `hooks/integrity.json` with
  `node scripts/hook-integrity.mjs --write` after reviewing the hook diff; `validate-assets` now
  fails on a stale manifest. Not yet executed in a release, so `lastVerified` is unchanged.
- 2026-12-05 - Executed "Subsequent releases" five times in one session: 0.2.4 (M03), 0.2.5 (waves
  1-3 + Linux/Windows fixes), 0.2.6 (M68 part 2), 0.2.7 (M14 + CI coverage change), 0.2.8 (M17,
  roadmap 2c, outcome eval harness). Each release branch was cut from the integration commit where
  that milestone landed, then `main` was merged in. Traps hit:
  - **Merging `main` into a release branch silently moves the branch's `[Unreleased]` bullets under
    the section `main` just cut** (the 0.2.5 merge put every wave entry under `[0.2.4]` with no
    conflict). Rebuild each of the three changelogs from `main`'s file: new section = the branch's
    `[Unreleased]` bullets that do not already appear verbatim anywhere in `main`'s file. A bullet
    edited by a later milestone reappears as "new": drop it and let the later entry say what changed.
  - **A milestone agent may skip the site changelog mirrors** (M68 part 2 wrote only `CHANGELOG.md`).
    Check all three files have the section before committing; write the Italian entry by hand.
  - **macOS runners intermittently write an empty V8 coverage file** ("coverage file is empty",
    "Unexpected end of JSON input") and fail a leg where every test passed. 0.2.7 moved the coverage
    floor to the Linux legs; macOS and Windows run every test without coverage. Rerun with
    `gh run rerun <id> --failed` only after reading the log shows `# fail 0`.
  - **Windows runners keep the temp dir on C: and the checkout on D:**, so `path.relative` returns an
    absolute path; any "is this inside the repo?" check must also test `path.isAbsolute(rel)`
    (0.2.8 failed 24 tests on this).
  - Release PRs are the only place the Validate matrix runs before `main`: a push to a non-main branch
    does not trigger it. Open the PR, wait for every leg, then fast-forward.
- 2026-12-06 - Revised from the record of releases 0.2.4-0.2.9 (executed 2026-12-05;
  the `lastVerified` frontmatter edit to 2026-12-05 was refused by the permission layer and is
  still 2026-11-29: update it by hand). Added the release flow as performed, the standing
  authorization (maintainer, 2026-12-06: release once CI is green, report still lists what shipped),
  and five traps: already-released changelog bullets reappearing (0.2.5 and 0.2.9), macOS Node 22
  coverage-write failure fixed by `gh run rerun <id> --failed`, the 3 s budget for subprocess
  tests, Windows `\` path separators in printed output, and CRLF checkout conversion governed by
  `.gitattributes`. Definition of done extended. The changelog cut script's path was not in the
  record and is left to be filled in.
- 2026-12-08 - Executed "Subsequent releases" for 0.2.10 (PR #138, merge commit `566c133`, tag on it):
  `Validate`, `Documentation` and `Roadmap sync` green on the PR and on `main`; the `Release` workflow
  ran for the first time and all four jobs passed (verify, thirteen per-plugin tags, release notes,
  smoke install); Pages `/`, `/en/`, `/it/` returned 200 and the raw marketplace shows 0.2.10. Traps hit:
  - **A page generated from commit dates goes stale in the release commit itself.** The version bump
    edits `marketplace.json`, an input of the agents, skills and packs pages, so their
    `last_reviewed` moves. After the `chore(release)` commit run `npm run build` (its prebuild
    regenerates) or `npm run gen` in `site/`, and commit the result before pushing; `gen:check`
    compares against the working tree, so run it again from a clean tree.
  - **Any job that builds the site needs `fetch-depth: 0`.** The prebuild runs the generators and they
    read review dates from history; the `site` job of `Validate` had a shallow checkout and would
    have failed. Rehearse in a fresh full clone, not in the worktree.
  - **Bump the plugin READMEs with the version**: `node scripts/gen-plugin-readmes.mjs`, then
    `--check`. Two test files fail until they are regenerated.
  - **A new test that sets `GIT_CONFIG_GLOBAL` must point at an empty file, never `os.devNull`**: on
    Windows git fails every command with "unable to access". Sixteen tests failed on the three
    Windows legs only, on code merged a day earlier that had never run there.
  - **Run the exact `secrets` command before pushing docs.** A fake `AKIA…` key written into a
    quickstart to demonstrate the gate matches the scan; use an example the scan does not match
    (a database URL with a password) rather than touching the examples filter.
  - **Grep for local paths before a first push of research or benchmark output** (`/Users/`,
    scratch directories): generated results carried them.
  - **The `foundry` MCP server writes memory into the main checkout even when the work happens in a
    worktree**, so facts written during release work got ids that already existed on the
    integration branch. Write facts from the checkout that holds the newest memory, or move and
    renumber them and run `foundry memory index`.
  - The Projects v2 board is not updated by `Roadmap sync`; add new issues to it by hand.
