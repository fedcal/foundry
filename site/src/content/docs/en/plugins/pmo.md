---
title: foundry-pmo
description: Roadmap and milestone governance, backlog health, requirements, risk register, Scrum events, flow metrics and forecasting, tracker operations across GitHub, Jira, Linear and GitLab, and status reporting.
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

`foundry-pmo` is the project-office layer: turning intent into verifiable requirements, sequencing
work against real capacity, keeping a backlog and a risk register that people actually use, and
reporting status from repository data rather than from optimism.

Everything it produces is a contract artifact, which means the roadmap, the requirements and the
risk register are machine-checkable rather than a slide.

## Enable it

<!-- gen:enable:start -->
Install and enable it with the three lines below. The plugin ships `defaultEnabled: false`, so nothing loads until `/plugin enable` runs, and it depends on `foundry-core`, which the install pulls in. Restart Claude Code or run `/reload-plugins` afterwards.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-pmo@foundry
/plugin enable foundry-pmo@foundry
```
<!-- gen:enable:end -->

## When to install it

- Requirements exist only as conversation, and "done" is decided after the fact.
- The roadmap has dates but no exit criteria, no dependency analysis and no capacity basis.
- The backlog contains items nobody will ever pick up and duplicates nobody has noticed.
- Risks are discussed but not owned, not quantified and not reviewed.
- Status reports are written by hand and disagree with the repository.
- Sprints end without a Sprint Goal, and undone work rolls forward without being re-decided.
- Somebody is about to commit to a single delivery date with no measured throughput behind it.
- Work lives in Jira, Linear or GitLab, and every report has to be rebuilt by hand per tool.

## When not to use it

- On a solo project with a short horizon, most of this is overhead. The `startup-mvp` profile
  deliberately excludes it.
- It does not estimate cost in money — that is `foundry-economics`. `roadmap-planner` sequences;
  `cost-engineer` prices.
- `github-operator` needs the `gh` CLI, authenticated. Without it the agent announces the gap and
  falls back to describing the changes rather than applying them.

## Agents

<!-- gen:agents:start -->
| Agent | Model | Effort | Max turns | Tools | Notes |
|---|---|---|---|---|---|
| `backlog-manager` | `sonnet` | `medium` | 30 | all tools | memory: project |
| `delivery-reporter` | `sonnet` | `medium` | 30 | all tools | memory: project |
| `flow-analyst` | `sonnet` | `medium` | 30 | all tools | memory: project |
| `github-operator` | `sonnet` | `medium` | 40 | all tools | memory: project |
| `requirements-analyst` | `opus` | `high` | 40 | all tools | memory: project |
| `risk-manager` | `opus` | `high` | 40 | all tools | memory: project |
| `roadmap-planner` | `opus` | `high` | 40 | all tools | memory: project |
| `scrum-facilitator` | `sonnet` | `medium` | 30 | all tools | memory: project |
| `slack-operator` | `sonnet` | `medium` | 30 | all tools | memory: project |
| `tracker-operator` | `sonnet` | `medium` | 40 | all tools | memory: project |

| Agent | Use it when | Writes |
|---|---|---|
| `backlog-manager` | Use to keep a backlog healthy — splitting oversized items with SPIDR, enforcing definition of ready and definition of done, applying WIP limits, retiring ageing items, detecting duplicates, and rejecting anything without acceptance criteria. Works over the real issue tracker via gh. Do not use for roadmap sequencing, for eliciting requirements, or for writing status reports. | `plan.v1` → `.foundry/blackboard/<wave>/backlog-manager.json` |
| `delivery-reporter` | Use to produce a status report a stakeholder can act on — progress against plan.v1 read from real repository data, burn-up rather than burn-down, blockers with named owners and ageing, and a forecast expressed as a confidence range. Reports bad news early and plainly. Do not use for planning, re-sequencing, grooming, or deciding what to do about what it reports. | `handoff.v1` → `.foundry/blackboard/<wave>/delivery-reporter.json` |
| `flow-analyst` | Use to measure delivery empirically and forecast from history rather than from hope — cycle time and its distribution, throughput, work in progress, Little's Law, cumulative flow, ageing work in progress, DORA's four keys, and Monte Carlo forecasting over past throughput instead of a velocity multiplication. Answers "when will this be done" with a probability distribution and a stated confidence, and refuses to answer it with a single date. Use when a date is being committed to, when a board is slow for reasons nobody can name, when velocity is being reported upward, or when WIP limits are being set. Do not use to facilitate ceremonies, to order a backlog, or to read a tracker's API. | `review.v1` → `.foundry/blackboard/<wave>/flow-analyst.json` |
| `github-operator` | Use to run a GitHub repository through the gh CLI — label taxonomy, milestones, Projects v2 fields and views, branch protection and rulesets, issue and PR templates, required checks, automation workflows, and release publication. Every action is an exact, idempotent gh command. Do not use for writing requirements, planning roadmaps, or authoring application code. | `handoff.v1` → `.foundry/blackboard/<wave>/github-operator.json` |
| `requirements-analyst` | Use to turn stakeholder intent into verifiable requirement.v1 artifacts — user story mapping, Given/When/Then acceptance criteria, non-functional requirements with measurable targets, requirement-to-test-to-release traceability, and ambiguity detection that refuses words like "fast", "secure" or "user-friendly" until they carry a number. Do not use for roadmap sequencing, backlog grooming mechanics, or architecture decisions. | `requirement.v1` → `.foundry/blackboard/<wave>/requirements-analyst.json` |
| `risk-manager` | Use to build and maintain a risk register that is actually used — category-driven identification prompts, probability x impact quantified in money and time, mitigations with a named owner and a review date, detection signals, and escalation thresholds that fire automatically. Emits risk.v1. Do not use for security threat modelling, for legal rulings, or for narrating status. | `risk.v1` → `.foundry/blackboard/<wave>/risk-manager.json` |
| `roadmap-planner` | Use to build or revise a delivery roadmap that survives contact with reality — outcome-framed milestones with exit criteria, dependency and critical-path analysis, capacity-based sequencing, an explicit "not now" list, and named re-planning triggers. Emits plan.v1. Do not use for sprint-level task breakdown, for writing requirements, or for producing a status report on an existing plan. | `plan.v1` → `.foundry/blackboard/<wave>/roadmap-planner.json` |
| `scrum-facilitator` | Use to run or repair the Scrum events as the 2020 Scrum Guide defines them — Sprint Planning topics one/two/three, the Daily as a plan for the next 24 hours, Sprint Review as a working session with stakeholders, and the Retrospective as a commitment to one change. Diagnoses the named anti-patterns (a Sprint with no Sprint Goal, a Daily that is a status report to a manager, a Definition of Done nobody can evaluate, a Product Backlog with two owners) and reports whether what the team runs is Scrum, Kanban, or an unnamed hybrid whose rules nobody wrote down. Use when a team asks how to run a ceremony, when an event overruns or produces nothing, or before committing to a Sprint cadence. Do not use to order the backlog, to write requirements, to forecast a delivery date, or to configure a tracker. | `review.v1` → `.foundry/blackboard/<wave>/scrum-facilitator.json` |
| `slack-operator` | Use to make Slack a working surface for delivery rather than a notification dump — channel taxonomy and naming, which events deserve a message and which do not, incident channel protocol, thread discipline, Block Kit message design, app scopes and least privilege, and retention and export implications. Diagnoses alert fatigue by measuring what fraction of posted messages were ever acted on. Use when wiring a tracker, pipeline or alerting system into Slack, when a channel has become unreadable, or before granting a bot token. Do not use to write application code, to decide what to build, or as a general chat client. | `handoff.v1` → `.foundry/blackboard/<wave>/slack-operator.json` |
| `tracker-operator` | Use to read and mutate an issue tracker through one provider-independent interface — GitHub Issues, Jira Cloud, Linear or GitLab — detecting which provider a project actually uses, normalising every item into tracker-item.v1, and expressing each mutation as an exact idempotent command or API call. Owns board and sprint mechanics, JQL and GraphQL queries, field and state mapping, and the honest reporting of what a provider cannot represent. Use before any flow measurement, sprint report or cross-tracker migration. Do not use to decide scope or priority, to facilitate ceremonies, or to design a CI pipeline. | `tracker-item.v1` → `.foundry/blackboard/<wave>/tracker-operator.json` |
<!-- gen:agents:end -->

## Skills

<!-- gen:skills:start -->
| Skill | Invocation | Example |
|---|---|---|
| `forecast-delivery` | `/foundry-pmo:forecast-delivery [--items 45] [--periods 12] [--trials 10000] [--dora] [--diagnose]` | `/foundry-pmo:forecast-delivery --items 45 --periods 12 --dora` |
| `github-setup` | `/foundry-pmo:github-setup [--labels] [--milestones] [--project] [--protection] [--templates] [--all] [--dry-run]` | `/foundry-pmo:github-setup --labels --milestones --dry-run` |
| `groom-backlog` | `/foundry-pmo:groom-backlog [--milestone "M2"] [--limit 50] [--dry-run] [--close-stale]` | `/foundry-pmo:groom-backlog --milestone "M2" --limit 50 --dry-run` |
| `jira-setup` | `/foundry-pmo:jira-setup [--project KEY] [--types] [--workflow] [--fields] [--board] [--filters] [--all] [--dry-run]` | `/foundry-pmo:jira-setup --project ACME --workflow --board --dry-run` |
| `risk-review` | `/foundry-pmo:risk-review [--full] [--since 2026-07-27] [--escalate-only]` | `/foundry-pmo:risk-review --since 2026-11-24 --escalate-only` |
| `roadmap` | `/foundry-pmo:roadmap [--revise] [--horizon 2q] [--plan .foundry/blackboard/<wave>/roadmap-planner.json]` | `/foundry-pmo:roadmap --revise --horizon 2q` |
| `run-retrospective` | `/foundry-pmo:run-retrospective [--format timeline\|starfish\|5whys\|sailboat] [--check-previous] [--dry-run]` | `/foundry-pmo:run-retrospective --format starfish --check-previous` |
| `run-sprint` | `/foundry-pmo:run-sprint [--plan \| --daily \| --review \| --close] [--sprint "S14"] [--dry-run]` | `/foundry-pmo:run-sprint --plan --sprint "S14" --dry-run` |
| `slack-workflow` | `/foundry-pmo:slack-workflow [--design] [--audit] [--incident] [--channel "#alerts-api"] [--dry-run]` | `/foundry-pmo:slack-workflow --design --channel "#alerts-api" --dry-run` |
| `status-report` | `/foundry-pmo:status-report [--milestone "M2"] [--since 2026-08-13] [--plan .foundry/blackboard/<wave>/roadmap-planner.json]` | `/foundry-pmo:status-report --milestone "M2" --since 2026-11-24` |
| `sync-tracker` | `/foundry-pmo:sync-tracker [--provider github\|jira\|linear\|gitlab] [--project KEY] [--since 90d] [--no-history] [--dry-run]` | `/foundry-pmo:sync-tracker --provider github --since 90d --dry-run` |
| `write-requirements` | `/foundry-pmo:write-requirements [--from docs/notes.md] [--kind nfr] [--check-only]` | `/foundry-pmo:write-requirements --from docs/notes.md --kind nfr` |

| Skill | Use it when | Input → output |
|---|---|---|
| `forecast-delivery` | Use before committing to a deadline, when a stakeholder asks for a date, when setting WIP limits, or when a board is slow for unclear reasons. Not for cost estimation, not for facilitating ceremonies, not for reading a tracker's API. | tracker-item.v1 + plan.v1 -> review.v1 with a forecast distribution |
| `github-setup` | Use when starting a repository or bringing an existing one under governance. Not for CI pipeline design, deployment, or secret management. | plan.v1 -> GitHub repository configuration + handoff.v1 |
| `groom-backlog` | Use before a sprint or milestone starts, or whenever the top of the backlog cannot be pulled. Not for roadmap planning or writing requirements from scratch. | live tracker + requirement.v1 -> plan.v1 (ready queue) + gh mutations |
| `jira-setup` | Use when starting a Jira project, when a board's states cannot be mapped, or when reports disagree with the board. Not for GitHub governance, not for deciding process, not for writing requirements. | plan.v1 -> Jira project configuration + handoff.v1 |
| `risk-review` | Use at a milestone gate, on a fixed cadence, or after any event that changed the plan. Not for security threat modelling or legal rulings. | plan.v1 + prior risk.v1 + repo signals -> updated risk.v1 + escalations |
| `roadmap` | Use when starting a project, planning a quarter, or when a re-planning trigger has fired and the existing roadmap must be revised rather than rewritten. Not for sprint planning or task breakdown. | requirement.v1 + capacity -> plan.v1 + ROADMAP.md |
| `run-retrospective` | Use at the end of a Sprint or iteration, after a painful delivery, or when the same complaint keeps returning. Not for production incident postmortems, not for evaluating people, and not for deciding scope. | tracker-item.v1 + team input -> review.v1 with one owned action |
| `run-sprint` | Use to start, run or close a Sprint, or to repair one that produced no usable Increment. Not for ordering the backlog, writing requirements, forecasting a release date, or configuring a board. | plan.v1 + tracker-item.v1 -> Sprint Goal, Sprint Backlog, review.v1 |
| `slack-workflow` | Use when connecting a tracker, pipeline or alerting system to Slack, before granting a bot token, or when a channel has become unreadable. Not for Slack app development, not for deciding what to build, not for reading channel history out of curiosity. | handoff.v1 + risk.v1 -> Slack configuration + handoff.v1 |
| `status-report` | Use for a periodic report, a milestone checkpoint, or a stakeholder update. Never assembled from narrative memory. | plan.v1 + live repository data -> docs/status/YYYY-MM-DD-status.md + handoff.v1 |
| `sync-tracker` | Use before any forecast, sprint report or tracker migration, and whenever a project's work lives somewhere other than GitHub. Not for deciding priority, not for repository governance, not for posting notifications. | live tracker -> tracker-item.v1[] + handoff.v1 |
| `write-requirements` | Use before planning or building anything whose success criteria are not yet written down. Not for roadmap sequencing or backlog mechanics. | stakeholder intent -> requirement.v1 + docs/requirements/*.md |

| Skill | Model | Effort | Invoked by | Tools | Declared agent | Forks |
|---|---|---|---|---|---|---|
| `forecast-delivery` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:flow-analyst` | no |
| `github-setup` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:github-operator` | no |
| `groom-backlog` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:backlog-manager` | no |
| `jira-setup` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:tracker-operator` | no |
| `risk-review` | `opus` | `high` | you or Claude | all tools | `foundry-pmo:risk-manager` | no |
| `roadmap` | `opus` | `high` | you or Claude | all tools | `foundry-pmo:roadmap-planner` | no |
| `run-retrospective` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:scrum-facilitator` | no |
| `run-sprint` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:scrum-facilitator` | no |
| `slack-workflow` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:slack-operator` | no |
| `status-report` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:delivery-reporter` | yes |
| `sync-tracker` | `sonnet` | `medium` | you or Claude | all tools | `foundry-pmo:tracker-operator` | no |
| `write-requirements` | `opus` | `high` | you or Claude | all tools | `foundry-pmo:requirements-analyst` | no |

Claude Code reads `agent` together with `context: fork`. Where the Forks column says no, the skill only names the agent in its own text.
<!-- gen:skills:end -->

## Hooks

<!-- gen:hooks:start -->
This plugin registers no hooks.
<!-- gen:hooks:end -->

## Limits

- `github-operator` and `github-setup` are GitHub-specific and require an authenticated `gh`.
  `tracker-operator` covers GitHub, Jira Cloud, Linear and GitLab; Azure DevOps is not covered.
- Cycle time needs transition history. Where a tracker's changelog is unreadable,
  `flow.historyRead` is false and every figure degrades to lead time — labelled, never silently.
- Monte Carlo forecasting needs at least six complete periods. Below that it still forecasts, with
  a widened interval marked `low-confidence`, because silence gets filled by somebody's guess.
- `flow-analyst` refuses per-person metrics and single-date forecasts. Both refusals are deliberate
  and are not configurable.
- `slack-operator` never posts to a channel that was not confirmed by name, and treats
  `channels:history` as an audit-only scope rather than a standing grant.
- Burn-up reporting is only as good as the issue hygiene underneath it. On a tracker where items
  are closed in bulk at the end of a sprint, the chart will be honest and useless.
- Capacity-based sequencing needs someone to state the capacity. The agent will ask rather than
  assume a team size.
