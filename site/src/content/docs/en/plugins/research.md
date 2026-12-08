---
title: foundry-research
description: Domain research, technology evaluation, claim verification and documentation engineering.
sidebar:
  order: 2
last_reviewed: "2026-09-03"
---

`foundry-research` covers the work that happens before and around the code: understanding a
business domain nobody on the team speaks, choosing a technology you will have to live with,
verifying a claim before it becomes load-bearing, and turning documentation from a folder of
markdown into a system with owners and a build.

## Enable it

<!-- gen:enable:start -->
Install and enable it with the three lines below. The plugin ships `defaultEnabled: false`, so nothing loads until `/plugin enable` runs, and it depends on `foundry-core`, which the install pulls in. Restart Claude Code or run `/reload-plugins` afterwards.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-research@foundry
/plugin enable foundry-research@foundry
```
<!-- gen:enable:end -->

## When to install it

- The team cannot yet name the users, the workflow being replaced, or the domain vocabulary.
- A framework, database, queue, auth provider or observability vendor has to be chosen and the
  wrong choice would be expensive to reverse.
- A number, a regulatory obligation or a compatibility guarantee is about to be written into an
  ADR and nobody has chased it to its source.
- The project has a README nobody can follow, or a docs site with no information architecture.

## When not to use it

- Not for writing code — that is `foundry-dev`.
- `technical-writer` works on a page whose Diátaxis quadrant and audience are already assigned. It
  does not decide site structure; `docs-architect` does, and `docs-architect` does not write prose.
- `evidence-verifier` verifies **one claim at a time**. It is not a document reviewer, a code
  auditor or a style checker.
- Reference documentation that can be generated from OpenAPI, protobuf, Javadoc or TypeDoc should
  be generated, not hand-written. `api-reference` enforces that.

## Agents

<!-- gen:agents:start -->
| Agent | Model | Effort | Max turns | Tools | Notes |
|---|---|---|---|---|---|
| `docs-architect` | `opus` | `high` | 40 | all tools except `Write`, `Edit`, `NotebookEdit` | memory: project |
| `domain-researcher` | `opus` | `high` | 45 | all tools except `Write`, `Edit`, `NotebookEdit` | memory: project |
| `evidence-verifier` | `opus` | `xhigh` | 40 | all tools except `Write`, `Edit`, `NotebookEdit` | memory: project |
| `tech-scout` | `opus` | `high` | 45 | all tools except `Write`, `Edit`, `NotebookEdit` | memory: project |
| `technical-writer` | `sonnet` | `medium` | 30 | all tools | isolation: worktree, memory: project |

| Agent | Use it when | Writes |
|---|---|---|
| `docs-architect` | Use when documentation must become a system rather than a folder of markdown — designing the information architecture, mapping audiences to Diátaxis quadrants, choosing and wiring the docs-as-code toolchain, defining versioning and translation strategy, and assigning a named owner and review cadence to every page. Also use to audit an existing docs site against those criteria. Do not use to write or edit page prose; that is technical-writer. | `plan.v1` → `.foundry/blackboard/<wave>/docs-architect.json` |
| `domain-researcher` | Use before any code, schema or UI exists, when the team does not yet speak the language of the business it is automating. Establishes who the users actually are, the manual or incumbent workflow being replaced, the domain vocabulary with its real definitions, the regulatory frame, what practitioners themselves call good work, and the documented ways software in this domain has failed before. Emits a domain brief plus fact.v1 entries of type domain and glossary. Do not use for competitor pricing analysis, technology selection, or user-interface research on an existing product. | `fact.v1` → `.foundry/blackboard/<wave>/domain-researcher.json` |
| `evidence-verifier` | Use when a single claim is about to become load-bearing — a benchmark number in an ADR, a regulatory obligation, a compatibility guarantee, a vendor SLA, a "framework X supports Y" assertion, or any statistic quoted into a decision. Attempts to refute the claim rather than confirm it, chases every citation to its origin, and returns refuted whenever the claim cannot be established. Do not use to review whole documents, audit code, or check style; it verifies one claim at a time. | `finding.v1` → `.foundry/blackboard/<wave>/evidence-verifier.json` |
| `tech-scout` | Use when a technology must be chosen and living with the wrong choice would be expensive — a framework, database, queue, auth provider, observability vendor, or a dependency that will end up in every module. Scores candidates against maintenance signals, licence compatibility, operational burden and exit cost, then emits an adr.v1 recommendation that names the strongest argument against itself. Do not use for picking a formatter, a one-file utility library, or anything reversible in an afternoon. | `adr.v1` → `.foundry/blackboard/<wave>/tech-scout.json` |
| `technical-writer` | Use to write or revise a documentation page to a stated house style — task-oriented titles, one idea per paragraph, examples that actually run, no marketing language, terminology drawn from the project glossary. Works on a page whose Diátaxis quadrant and audience are already assigned. Do not use to decide site structure, navigation or ownership, and never to hand-write reference documentation that should be generated. | `review.v1` → `.foundry/blackboard/<wave>/technical-writer.json` |
<!-- gen:agents:end -->

## Skills

<!-- gen:skills:start -->
| Skill | Invocation | Example |
|---|---|---|
| `api-reference` | `/foundry-research:api-reference [--audit \| --generate] [--source openapi\|javadoc\|typedoc\|cli]` | `/foundry-research:api-reference --audit --source openapi` |
| `docs-site` | `/foundry-research:docs-site [--audit \| --bootstrap] [--path docs/]` | `/foundry-research:docs-site --audit --path docs/` |
| `evaluate-technology` | `/foundry-research:evaluate-technology <decision to make> [--candidates a,b,c] [--budget-searches N]` | `/foundry-research:evaluate-technology "message queue for order events" --candidates kafka,rabbitmq,sqs` |
| `research-domain` | `/foundry-research:research-domain <domain or research question> [--jurisdiction XX] [--budget-searches N]` | `/foundry-research:research-domain "freight invoicing" --jurisdiction IT` |
| `write-readme` | `/foundry-research:write-readme [path/to/README.md] [--audit]` | `/foundry-research:write-readme README.md --audit` |

| Skill | Use it when | Input → output |
|---|---|---|
| `api-reference` | Use when reference material is hand-written, drifting, incomplete, or when a public API has no machine-readable contract. Enforces the rule that reference is generated and never hand-maintained. Not for tutorials, how-to guides or explanation pages. | source of truth -> generated reference + review.v1 |
| `docs-site` | Use when a project has scattered markdown, a wiki nobody trusts, or a docs site with no owner and no build gates. Produces a plan.v1 with machine-checkable gates, or a review.v1 when auditing. Not for writing page prose and not for generating API reference. | repository -> plan.v1 \| review.v1 |
| `evaluate-technology` | Use when choosing a framework, database, queue, auth provider, observability vendor or any dependency that will be expensive to remove. Fixes weights before scoring, measures maintenance signals instead of citing popularity, resolves licence compatibility from the repository LICENSE, prices operational burden and exit cost in days, then attacks its own result. Not for reversible choices like a formatter or a one-file utility. | requirement.v1 -> adr.v1 + fact.v1[constraint] |
| `research-domain` | Use when the team cannot name the users, the workflow being replaced, or the domain vocabulary. Fixes the questions first, searches several distinct angles, records every claim with a source tier and two dates, resolves contradictions by rule, and synthesises a domain brief plus fact.v1 entries of type domain and glossary. Not for competitor analysis, pricing, or usability research on an existing product. | research question -> domain brief + fact.v1[] |
| `write-readme` | Use when a project has no README, a README that is a wall of badges and marketing, or one where a newcomer cannot get a working result. Includes an anti-pattern list and a measurable first-success gate. Not for full documentation sites and not for API reference. | repository -> README.md + review.v1 |

| Skill | Model | Effort | Invoked by | Tools | Declared agent | Forks |
|---|---|---|---|---|---|---|
| `api-reference` | `sonnet` | `medium` | you or Claude | all tools |  | no |
| `docs-site` | `sonnet` | `medium` | you or Claude | all tools |  | no |
| `evaluate-technology` | `opus` | `high` | you or Claude | Disallowed tools: `Write`, `Edit`, `NotebookEdit` |  | no |
| `research-domain` | `opus` | `high` | you or Claude | Disallowed tools: `Write`, `Edit`, `NotebookEdit` | `foundry-research:domain-researcher` | yes |
| `write-readme` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |

Claude Code reads `agent` together with `context: fork`. Where the Forks column says no, the skill only names the agent in its own text.
<!-- gen:skills:end -->

## Hooks

<!-- gen:hooks:start -->
This plugin registers no hooks.
<!-- gen:hooks:end -->

## Limits

- Web research depends on tools the session actually has. Without web access these agents degrade
  to what is in the repository and say so rather than inventing sources.
- `evidence-verifier` returns `refuted` when a claim cannot be established. That is deliberate: an
  unverifiable claim and a false claim get the same treatment, which will occasionally reject
  something that happens to be true.
