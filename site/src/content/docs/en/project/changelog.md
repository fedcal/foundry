---
title: Changelog
description: Release history for the Foundry marketplace and its thirteen plugins.
sidebar:
  order: 3
last_reviewed: "2026-11-29"
---

Plugin versions move in lockstep, as the canonical
[`CHANGELOG.md`](https://github.com/fedcal/foundry/blob/main/CHANGELOG.md) states. Contracts are
versioned separately, by filename. This page follows that file; if they differ, the file in the
repository is authoritative.

## Unreleased

## 0.2.4, 2026-12-05

### Added

- **"Why Foundry" page (M03).** `start/why-foundry` in English and Italian, linked from both home
  pages. Every figure carries its date and a link to its source; the page states Foundry's
  weaknesses and non-goals next to the comparison with `superpowers` and ECC.
- **Quickstart timings (M03).** The quickstart's "ten minutes" is replaced by measured step
  timings: macOS, 2026-11-30, Claude Code 2.1.332. The interactive `/plugin` steps were not timed.
  Windows and Linux runs are pending M04.

### Changed

- **README claims a mechanism, not a cure (M03).** "Foundry fixes it" becomes a claim about
  mechanism, linked to the hook tests that show the `guard-bash`, `guard-write`,
  `subagent-firewall` and `stop-verify` gates fire. README now links the quickstart.

### Fixed

- **`foundry doctor` check count.** The Italian quickstart, installation and CLI reference pages
  said ten checks; the command runs eleven (ten when `config.json` is missing or unparseable, because
  the type check is then skipped). The Italian CLI reference now lists the missing `config.json`
  type check. The English pages were already correct.

### Known gaps

- `foundry-growth`'s `guard-claims` hook skips `site/` paths, so site pages are not checked
  automatically. The M03 pages were checked by running the hook on copies placed under `growth/`.


## 0.2.3, 2026-11-30

### Added

- **Counts gate (M02).** `scripts/validate-assets.mjs` now compares every plugin, agent, skill,
  hook, schema and version figure stated in `README*.md`, the documentation site and
  `.claude-plugin/marketplace.json` with its own tally, and fails on any mismatch with the file and
  line. Only present-tense `<number> <noun>` claims count; `CHANGELOG.md`, `ROADMAP.md` and the
  changelog pages are not scanned, and a `count-exempt` comment marks a legitimate subset figure.
  It reports clean, drift or unmeasured. 25 fixture tests, including "twelve plugins" against 13.
- **Page review dates (M02).** Every site page carries `last_reviewed` (the date of its last
  commit, not an invented review), the content schema requires it, and the validator fails when a
  page lacks it.
- **Architecture decision records (M02).** `docs/adr/` exists, as README's tier T3 promised:
  `0001` lockstep versioning, `0002` the plugin map and coherence rule, `0003` `pack.v2`, `0004` the
  engagement gate. Each maps to `adr.v1` and states a fitness command; none of those commands is in
  CI yet.
- **CODEOWNERS (M02).** Path entries for `plugins/*/hooks/`, `plugins/foundry-core/schemas/` and
  `plugins/*/packs/`. With one maintainer they all name the same account: this records intent and
  does not reduce the bus factor.

### Security

- **The committed `.claude/settings.json` no longer sets `"defaultMode": "bypassPermissions"`.**
  Anyone who cloned the repository and trusted the project ran Claude Code with no permission
  prompt, which Foundry's own `audit-agent-surface` skill rates its highest-consequence finding.
  A maintainer who wants that mode can set it in the gitignored `.claude/settings.local.json`.

### Fixed

- The security pages said "Foundry is at 0.1.0"; they now name the current release. The counts
  gate found it.

## 0.2.2, 2026-11-30

### Fixed

Nine dated statements in the tree were false or unsupported; each now matches what was read or run.

- **Node floor.** README, `AUTHORING.md`, the site, `CONTRIBUTING.md` and every script header said
  Node 20. CI tests Node 22 only (`.github/workflows/validate.yml`, `docs.yml`), so the floor is now
  22. Node 20 and 18 were never tested. The claim that Node 18 "fails to parse" the kernel was
  removed: it was not verified.
- **`supply-chain-guardian`: "KEV overrides everything".** Replaced with the four BOD 26-04 factors
  (exposure, KEV, automatable, technical impact). The text now says the directive binds US federal
  civilian agencies only. Its deadline table is published as an image and was not read, so no
  deadline is stated and the table stays `[UNVERIFIED]`.
- **SLSA target.** The agent targeted SLSA v1.0 Build L2. `evidence-verifier` refuted that:
  slsa.dev marks v1.0 and v1.1 "Retired" and v1.2 "Approved" and current, with Build L0 to L3
  unchanged (accessed 2026-11-29). The agent and the threat-model reference now say v1.2.
- **EU AI Act controls.** All nine `eu-aiact-*` controls cite Regulation (EU) 2024/1689 as amended
  by Regulation (EU) 2026/1744. `eu-aiact-literacy` now follows the amended Art. 4: measures to
  support AI literacy, no guaranteed level. The amending text was read by a research sweep on
  2026-11-29, not by this change, so the new source entry carries no `checkedOn` and the pack's
  `lastReviewed` stays `null`.
- **WCAG and ASVS identities.** The WCAG 2.2 controls state that ISO/IEC 40500:2025 is W3C WCAG 2.2
  (ISO/IEC 40500:2012, WCAG 2.0, is withdrawn). The ASVS controls pin 5.0.0, released 2025-05-30.
  Both sources are noted without `checkedOn`, for the same reason, and the four WCAG controls set
  `unverifiedCitation` because the ISO identity was not read at its source.
- **`spring-engineer`: `-Djdk.tracePinnedThreads=full`.** The advice predated JEP 491 (JDK 24).
  `evidence-verifier` refuted it: JEP 491 removes the property and says that setting it "will have
  no effect"; a Temurin 25.0.5.1 run with the flag printed nothing while JFR recorded
  `jdk.VirtualThreadPinned`, and the flag worked on JDK 21.0.13 (accessed 2026-11-29). The agent now
  gives per-version guidance: the flag on JDK 21 to 23, JFR `jdk.VirtualThreadPinned` on 21 and later,
  and "`synchronized` pins" marked as JDK 21 to 23 only.
- **`sre-planner`: "Mitigate before diagnosing".** Now scoped to availability incidents with no
  suspected compromise. When compromise is suspected, the agent collects volatile evidence first
  (RFC 3227 order of volatility) before any reboot, reimage or wipe. Network isolation and
  credential revocation may still come first.
- **Compatibility pages.** The pages and `AUTHORING.md` disagreed on provenance (2026-08-27 against
  the documentation, versus 2026-08-28 against the binary). They now list the four versions ever
  checked, 2.1.247, 2.1.250, 2.1.330 and 2.1.332, with what was checked on each, and claim no
  minimum. The README, installation and authoring pages say the same. The Italian compatibility
  page had a spliced duplicate block and stale text (a `foundry` command on PATH, `end_reason`,
  independent plugin versions); it was rebuilt from the English page. The Italian installation page
  named a `WorktreeCreate` event that Foundry does not register.

## 0.2.1, 2026-11-29

### Versioning

From this release every plugin manifest and the marketplace entry carry the same version, and one
tag `vX.Y.Z` covers the whole repository. Every milestone is a patch release (0.2.1, 0.2.2, ...
0.2.10, ...); a minor release happens only when a roadmap phase is complete. The verticals
therefore move from `0.1.1` to `0.2.1`. Their `foundry-core` dependency stays `^0.2.0`, which
every `0.2.x` satisfies.

### Added

- **`foundry-business`**, a thirteenth plugin: governance for a business run as an agent fleet. It
  ships machinery, not roles: three agents (`fleet-architect`, `decision-steward`,
  `evidence-grader`), four skills (`audit-agent-fleet`, `design-role-fleet`, `review-decisions`,
  `grade-evidence`), one hook and two scripts.
  - `hooks/action-ledger.mjs` appends one row per outward or irreversible action to
    `.foundry/audit/actions.jsonl`, taking the actor from the hook input rather than asking the
    agent to report itself. It records and never gates. `.foundry/audit/` is an audit trail and
    not a fifth memory tier.
  - `scripts/fleet-lint.mjs` and `scripts/review-due.mjs` use three exit codes: 0 clean, 1
    violations, 2 could not measure.
- **`handoff.v2`** (`foundry-core`), a new contract beside `handoff.v1`, built from a measurement
  of 128 real inter-agent handoffs. It requires an addressee (`to`), adds the `awaiting-reply` and
  `in-progress` statuses, and no longer requires `artifacts[].schema`.
- **`plugins/foundry-core/test/contracts.test.mjs`**: a conforming instance, several
  non-conforming ones and the validator's keyword audit for each of the twelve contracts.

### Changed

- The `audit` and `feature-delivery` playbooks, `foundry-orchestrator`, `context-broker`, the
  `handoff` and `contracts` skills and `AUTHORING.md` §4 now name `handoff.v2`.
- `tracker-item.v1` is now listed in `AUTHORING.md` §4, the `contracts` skill and the
  `contract_validate` description.
- The CI platform validator pin moved from Claude Code 2.1.259 to **2.1.332**, the runtime Foundry
  is verified against.
- **Compatibility:** the `PreSkillShellCommand` gate needs Claude Code 2.1.332 or later. On older
  runtimes the entry is ignored with a warning and the other hooks still load (traced on 2.1.330;
  earlier versions were not traced).

### Fixed

- **`foundry doctor` no longer reports success for an empty measurement.** The blackboard check
  now states how many artifacts it checked, says so when there were none, and lists the files it
  did not check with the reason for each.
- **Every vertical declared a `foundry-core` range that the shipped kernel did not satisfy.** All
  eleven pinned `^0.1.0` while `foundry-core` is `0.2.0`, and under SemVer a caret on a `0.x`
  version pins the minor. All twelve now declare `^0.2.0`. `claude plugin validate` does not catch
  this, so what the runtime does with an out-of-range dependency remains unverified; the defect
  fixed is the declaration.

### Migration

`handoff.v1` is unchanged and remains valid; nothing has to move. To move an emitter to v2, set
`schema` to `handoff.v2`, add `to`, and map the state: a handoff whose sender finished its part and
is waiting on the addressee is `awaiting-reply`; one still being worked is `in-progress`; `blocked`
keeps meaning that the sender cannot proceed. `awaiting-reply` could not be added to v1 because
`status` is a required, closed enum, so widening it is a breaking change and needs a new id.

## 0.2.0, 2026-09-03

Earning confidence in the code. `foundry-core` took the minor bump because it gained a documented
environment variable; the other eleven plugins took a patch because only their manifests changed.

### Added

- **Coverage is enforced in CI.** The test job fails, rather than warns, below 96% lines, 82%
  branches and 94% functions.
- **`FOUNDRY_PROFILES_DIR`** (`foundry-core`) pins the directory `foundry profile` reads,
  mirroring `FOUNDRY_PROJECT_DIR`, so the error paths for a hand-written profile can be tested.
- **`AUTHORING.md` §1.7**, which requires a test for every shipped hook and states what a hook
  test must cover.
- **The first tests for `guard-claims`** (`foundry-growth`): 163 tests pinning all nine items of
  its behaviour contract.

### Changed

- The test command is `node --test 'plugins/*/test/*.test.mjs'` everywhere it appears. It
  previously named `foundry-core` alone, so a whole plugin's code was invisible to local checks,
  CI and the release runbook.
- `foundry profile <unknown>` now lists the profiles that exist, and a missing profiles directory
  is reported as such.
- Plugin manifests point at `claude-code-plugin-manifest.json`; eleven of twelve used a URL that
  redirects to a 404.
- `astro` 7.2.10, `@astrojs/starlight` 0.41.10, and `sharp` raised past GHSA-f88m-g3jw-g9cj. The
  five pinned GitHub Actions were bumped with every SHA re-resolved through the tags API.

### Fixed

- A coverage figure was being read off the author's machine: the `foundry tokens` tests inherited
  `process.env`. They now run under an isolated `HOME`.
- Two guards that could not fire were removed, one in `subagent-firewall` and one in the CLI's
  plugin-surface accounting.
- `scripts/validate-assets.mjs` rejects a raw NUL byte in an asset source, which made GNU `grep`
  skip the file in silence.

### Coverage

| | 0.1.0 | 0.2.0 |
|---|---|---|
| tests | 200 | 494 |
| lines | 87.67% | 96.75% |
| branches | 70.19% | 83.04% |
| functions | 80.00% | 95.10% |

## 0.1.0

First public release.

### Marketplace

Twelve plugins under one marketplace (`fedcal/foundry`), each declaring
`dependencies: [foundry-core]` except the kernel itself. `foundry-core` is the only plugin with
`defaultEnabled: true`.

| Plugin | Agents | Skills |
|---|---|---|
| `foundry-core` | 4 | 7 |
| `foundry-research` | 5 | 5 |
| `foundry-ai` | 4 | 4 |
| `foundry-data` | 4 | 4 |
| `foundry-dev` | 19 | 17 |
| `foundry-quality` | 6 | 5 |
| `foundry-ops` | 6 | 5 |
| `foundry-pmo` | 6 | 6 |
| `foundry-economics` | 5 | 5 |
| `foundry-legal` | 5 | 4 |
| `foundry-growth` | 6 | 6 |
| `foundry-oss` | 4 | 5 |

### Kernel

- **Governed memory** in four tiers: session scratch, atomic facts, runbooks and ADRs. Only
  `.foundry/memory/INDEX.md` is loaded by default, hard-capped at 4000 tokens; everything else is
  retrieved on demand.
- **Eleven contracts** as JSON Schema 2020-12: `fact.v1`, `finding.v1`, `review.v1`, `adr.v1`,
  `plan.v1`, `requirement.v1`, `risk.v1`, `estimate.v1`, `compliance-check.v1`, `handoff.v1`,
  `tracker-item.v1`.
- **MCP server** (`foundry`): nine tools — `memory_search`, `memory_write`, `memory_index`,
  `runbook_list`, `runbook_get`, `contract_validate`, `blackboard_write`, `blackboard_read`,
  `token_report` — plus a memory-index resource, a contracts resource and one resource per runbook.
- **Nine hook entries** across eight events: session state injection, targeted prompt-time recall,
  a Bash guard with eight named rules, a write guard for credentials and protected paths,
  blackboard contract validation, the subagent context firewall, the verify-before-claiming gate,
  pre-compaction persistence, worktree preparation and session-end metrics.
- **CLI**: `foundry init`, `doctor`, `memory index|search|prune`, `tokens`, `runbooks`,
  `validate`, `profile`.
- **Three dynamic workflows**: `foundry-feature-delivery`, `foundry-audit-sweep`,
  `foundry-compliance-sweep`.
- **Two playbooks**: `feature-delivery.yaml`, `audit.yaml`.
- **Three output styles**: Foundry Senior Engineer, Foundry Analyst, Foundry PMO.

### Profiles

Five profiles that set plugins, permissions and enforcement level together:
`angular-spring-enterprise`, `oss-library`, `pa-italia`, `startup-mvp`, `full`.

### Jurisdiction packs

Five packs, 147 controls in total: `global-baseline` (40), `eu` (39), `it` (16),
`north-america` (26), `uk-apac-latam` (26). Every pack ships with `lastReviewed: null` and an empty
`sources` array; citations are unverified and the engine says so in every report.

### Governance

Thirteen OSS templates in `foundry-oss`, an authoring contract enforced in CI by
`scripts/validate-assets.mjs`, kernel unit tests, and a bilingual EN/IT documentation site.

### Known limits at 0.1.0

- Jurisdiction packs are unverified against official texts.
- `memory_search` is keyword scoring, not semantic search.
- Token figures are estimated at roughly four characters per token, not tokenizer output.
- Pipeline scaffolding targets GitHub Actions only; infrastructure code targets Terraform and
  OpenTofu only; repository operations require an authenticated `gh`.
- The database agents assume PostgreSQL.

### Verified behaviour

Checked against the Claude Code 2.1.250 binary on 2026-08-28, rather than against bundled
documentation. Three consequences are baked into this release:

- `PreToolUse` accepts only `allow`, `deny`, `ask` and `defer`. `escalate` is rejected by the
  schema and fails open, so the protected-path gate asks instead.
- `Stop` and `SubagentStop` block with a top-level `{"decision":"block","reason":…}`, not with
  `permissionDecision`.
- Marketplace `source` paths resolve against the marketplace root, so every entry carries its
  full path and `metadata.pluginRoot` is not used.

The blocking gates stay silent until a project runs `foundry init`, so installing the kernel does
not arm them on every project on the machine.

### Requirements

Claude Code 2.1.x or later; Node.js 20 or later. `superpowers` optional, with graceful
degradation. Licensed Apache-2.0.
