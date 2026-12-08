---
title: foundry-oss
description: Open source governance — decision rights, the RFC process, issue triage, semantic versioning, release communication and coordinated disclosure.
sidebar:
  order: 9
last_reviewed: "2026-09-03"
---

`foundry-oss` covers the part of an open source project that is not code: who decides, how a
proposal becomes a decision, how an inbox of issues becomes a prioritised action list, how a
version number is derived from the real diff, and how a security report is handled without
improvising.

## Enable it

<!-- gen:enable:start -->
Install and enable it with the three lines below. The plugin ships `defaultEnabled: false`, so nothing loads until `/plugin enable` runs, and it depends on `foundry-core`, which the install pulls in. Restart Claude Code or run `/reload-plugins` afterwards.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-oss@foundry
/plugin enable foundry-oss@foundry
```
<!-- gen:enable:end -->

## When to install it

- A project is going public and has no CONTRIBUTING, CODE_OF_CONDUCT, SECURITY or GOVERNANCE file.
- Nobody can say who decides, or when a change needs an RFC.
- Issues arrive faster than they are triaged and the backlog has stopped being informative.
- Versions are chosen by intent rather than by what actually changed.
- A security report arrives privately and there is no disclosure process.

## When not to use it

- On a closed-source internal project most of this is inapplicable. The `oss-library` profile
  exists for the case where it is not.
- It does not run releases in CI — that is `release-engineer` in `foundry-ops`. This plugin decides
  and communicates the version; ops ships it.
- `triage-inbox`, `version-bump` and `security-advisory` operate against GitHub through `gh`.
  Without an authenticated `gh` they describe the actions instead of applying them.

## Agents

<!-- gen:agents:start -->
| Agent | Model | Effort | Max turns | Tools | Notes |
|---|---|---|---|---|---|
| `community-manager` | `sonnet` | `medium` | 25 | all tools | memory: project |
| `governance-architect` | `opus` | `high` | 40 | all tools | memory: project |
| `issue-triager` | `sonnet` | `medium` | 30 | all tools | memory: project |
| `release-communicator` | `sonnet` | `medium` | 30 | all tools | memory: project |

| Agent | Use it when | Writes |
|---|---|---|
| `community-manager` | Use to design and repair the contributor funnel — good-first-issue curation that is genuinely completable, publicly stated response-time expectations, review etiquette, recognition, Code of Conduct enforcement as a written procedure with named handlers, and maintainer burnout controls. Measures the funnel with CHAOSS metrics computed from real repository data. Do not use for deciding governance rights, triaging a specific issue's technical validity, or writing release notes. | `plan.v1` → `.foundry/blackboard/<wave>/community-manager.json` |
| `governance-architect` | Use when an open source project must decide who decides — BDFL vs maintainer council vs consensus, when a change requires an RFC, how maintainers are onboarded and removed, how conflicts are resolved, CLA vs DCO, and who takes over when the lead disappears. Sizes governance to measured project scale (contributor count, bus factor, dependent count) instead of copying a foundation charter. Emits adr.v1 plus a bus-factor risk.v1. Do not use for triaging issues, writing release notes, or drafting the day-to-day CONTRIBUTING guide. | `adr.v1` → `.foundry/blackboard/<wave>/governance-architect.json` |
| `issue-triager` | Use to triage open issues and pull requests as a repeatable protocol — reproducibility check, label taxonomy, severity separated from priority, duplicate detection, converting a vague report into an actionable one, closing politely with a stated reason, and a stale policy with humane windows. Emits one finding.v1 per item plus a review.v1 roll-up and exact gh commands to apply. Do not use to design governance, curate the contributor funnel, or write release notes. | `review.v1` → `.foundry/blackboard/<wave>/issue-triager.json` |
| `release-communicator` | Use to decide and communicate a release — SemVer 2.0.0 applied to the real diff including behavioural and performance regressions, a changelog written for humans from Conventional Commits, upgrade and migration guides, deprecation notices with dated timelines, and security advisories published as GHSA. Reads the actual diff and tags, never the author's stated intent. Do not use to triage issues, design governance, or run the private phase of a vulnerability disclosure. | `handoff.v1` → `.foundry/blackboard/<wave>/release-communicator.json` |
<!-- gen:agents:end -->

## Skills

<!-- gen:skills:start -->
| Skill | Invocation | Example |
|---|---|---|
| `bootstrap-oss` | `/foundry-oss:bootstrap-oss [repo-path] [--band B0\|B1\|B2\|B3] [--dry-run]` | `/foundry-oss:bootstrap-oss . --band B1 --dry-run` |
| `rfc` | `/foundry-oss:rfc <new\|discuss\|decide\|record> [rfc-number-or-slug]` | `/foundry-oss:rfc new retry-budget` |
| `security-advisory` | `/foundry-oss:security-advisory <intake\|score\|plan\|publish> [report-id]` | `/foundry-oss:security-advisory intake report-2026-014` |
| `triage-inbox` | `/foundry-oss:triage-inbox [--limit 100] [--since 30d] [--apply\|--dry-run] [--only issues\|prs]` | `/foundry-oss:triage-inbox --limit 50 --since 30d --dry-run --only issues` |
| `version-bump` | `/foundry-oss:version-bump [--from <tag>] [--to HEAD] [--write-changelog]` | `/foundry-oss:version-bump --from v0.2.8 --to HEAD --write-changelog` |

| Skill | Use it when | Input → output |
|---|---|---|
| `bootstrap-oss` | Use when a repository is going public, when its community files are missing or stale, or when an audit reports a governance gap. Not for triaging issues or cutting a release. | repository state -> tailored community health files |
| `rfc` | Use when a change needs a major release, adds a dependency, changes a format or a default, or is too large to review as a pull request. Not for bug fixes, docs or refactors with no observable change. | proposal -> accepted/rejected RFC + adr.v1 + fact.v1 |
| `security-advisory` | Use when a vulnerability is reported privately, when one is found internally, or when a public issue turns out to contain an undisclosed flaw. Not for routine bug triage or for publishing a normal release. | private vulnerability report -> fix, GHSA advisory, credited disclosure |
| `triage-inbox` | Use for a backlog sweep, a triage rota shift, or before a release when the inbox must be cleared. Not for fixing the bugs, reviewing code, or changing policy. | open issues + PRs -> review.v1 + prioritised action script |
| `version-bump` | Use before tagging a release, when reviewing whether a change is breaking, or when a release-please style bot proposes a version you do not trust. Not for publishing, tagging or signing artifacts. | git diff -> version decision (review.v1) + CHANGELOG + migration guide |

| Skill | Model | Effort | Invoked by | Tools | Declared agent | Forks |
|---|---|---|---|---|---|---|
| `bootstrap-oss` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `rfc` | `sonnet` | `medium` | you or Claude | all tools |  | no |
| `security-advisory` | `sonnet` | `medium` | you only | all tools |  | no |
| `triage-inbox` | `sonnet` | `medium` | you or Claude | Disallowed tools: `Edit` |  | no |
| `version-bump` | `sonnet` | `medium` | you or Claude | all tools |  | no |

Claude Code reads `agent` together with `context: fork`. Where the Forks column says no, the skill only names the agent in its own text.
<!-- gen:skills:end -->

## Hooks

<!-- gen:hooks:start -->
This plugin registers no hooks.
<!-- gen:hooks:end -->

## What it ships

Thirteen governance templates in `templates/`, used by `bootstrap-oss`:

| File | Purpose |
|---|---|
| `README.md` | project README skeleton |
| `CONTRIBUTING.md` | contribution workflow |
| `CODE_OF_CONDUCT.md` | conduct policy |
| `SECURITY.md` | reporting path and supported versions |
| `GOVERNANCE.md` | decision rights and maintainer lifecycle |
| `SUPPORT.md` | where to ask what |
| `MAINTAINERS.md` | who is responsible for what |
| `CODEOWNERS` | review routing |
| `FUNDING.yml` | funding metadata |
| `PULL_REQUEST_TEMPLATE.md` | PR checklist |
| `ISSUE_TEMPLATE/bug_report.yml` | structured bug intake |
| `ISSUE_TEMPLATE/feature_request.yml` | structured proposal intake |
| `ISSUE_TEMPLATE/config.yml` | issue chooser configuration |

`templates/labels.json` provides the label taxonomy that `triage-inbox` and the PMO `github-setup`
skill both apply, so the two plugins do not disagree about what a label means. <!-- count-exempt -->

## Limits

- GitHub-specific. Issue templates, GHSA advisories, Projects v2 and rulesets have no GitLab or
  Codeberg equivalents here.
- CVSS scoring is a structured judgement, not a lookup. `security-advisory --score` produces a
  vector and a rationale you are expected to review before publication.
- Templates are starting points at a maturity band, not a compliance artefact. A project with
  regulatory obligations should also run `foundry-legal`.
