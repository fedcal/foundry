---
title: foundry-quality
description: Test strategy, contract and end-to-end testing, performance engineering, observability and SRE practice.
sidebar:
  order: 4
last_reviewed: "2026-12-08"
---

`foundry-quality` decides what to test and what to deliberately leave untested, keeps suites green
for real reasons, sets performance budgets that fail the build, and turns user journeys into SLOs
with an error-budget policy that has consequences.

It does **not** reimplement test-driven development. Foundry declares a soft dependency on
[superpowers](https://github.com/obra/superpowers) and delegates TDD discipline, systematic
debugging and verification-before-completion to it. When `superpowers` is absent, the reduced
fallback in `references/tdd-fallback.md` applies.

## Enable it

<!-- gen:enable:start -->
Install and enable it with the three lines below. The plugin ships `defaultEnabled: false`, so nothing loads until `/plugin enable` runs, and it depends on `foundry-core`, which the install pulls in. Restart Claude Code or run `/reload-plugins` afterwards.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-quality@foundry
/plugin enable foundry-quality@foundry
```
<!-- gen:enable:end -->

## When to install it

- Nobody can say what the test suite is *for*, or coverage is being chased as a number.
- CI is red for reasons unrelated to the change, and people re-run builds to get green.
- A latency or bundle-size regression shipped because nothing measured it.
- Reliability is discussed in adjectives rather than in a target, a window and an error budget.

## When not to use it

- It does not write feature code. It writes tests, budgets, instrumentation and policy.
- If `superpowers` is installed, use it for the red-green-refactor loop itself; this plugin
  decides *what* to test, not *how* to drive an individual change.
- SLOs without production telemetry are guesses. `define-slo` needs real measurements or it will
  say so.

## Agents

<!-- gen:agents:start -->
| Agent | Model | Effort | Max turns | Tools | Notes |
|---|---|---|---|---|---|
| `contract-tester` | `sonnet` | `medium` | 35 | only `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch` | memory: project |
| `e2e-engineer` | `sonnet` | `medium` | 35 | only `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | memory: project |
| `observability-engineer` | `sonnet` | `medium` | 35 | only `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch` | memory: project |
| `performance-engineer` | `opus` | `high` | 40 | only `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch`, `Skill` | memory: project |
| `sre-planner` | `opus` | `high` | 40 | only `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch`, `Skill` | memory: project |
| `test-strategist` | `opus` | `high` | 40 | only `Read`, `Grep`, `Glob`, `Bash`, `Write`, `WebFetch`, `Skill`, `mcp:blackboard_write`; disallowed tools: `Edit` | memory: project |

| Agent | Use it when | Writes |
|---|---|---|
| `contract-tester` | Use when two independently deployed components exchange data, when an API change is about to ship, when integration environments are the only place bugs surface, or when E2E tests are being used as a de-facto integration check. Not for end-to-end journeys and not for load testing. | `review.v1` → `.foundry/blackboard/<wave>/contract-tester.json` |
| `e2e-engineer` | Use when E2E tests are slow, flaky or distrusted, when adding a critical journey, or when a release is gated on browser tests. Not for unit or contract testing and not for load testing. | `review.v1` → `.foundry/blackboard/<wave>/e2e-engineer.json` |
| `observability-engineer` | Use when an incident could not be diagnosed from telemetry, when adding a service, when logs are unsearchable, when metric cardinality is exploding, or when alerts are being ignored. Not for SLO targets and not for load testing. | `review.v1` → `.foundry/blackboard/<wave>/observability-engineer.json` |
| `performance-engineer` | Use before a launch, when latency regressed, when capacity planning, or when someone proposes an optimisation. Not for frontend Core Web Vitals and not for functional testing. | `finding.v1` → `.foundry/blackboard/<wave>/performance-engineer.json` |
| `sre-planner` | Use when reliability is discussed without numbers, when alerts are noisy or ignored, when on-call is unsustainable, after an incident, or before committing to an availability figure. Not for instrumentation mechanics and not for load testing. | `plan.v1` → `.foundry/blackboard/<wave>/sre-planner.json` |
| `test-strategist` | Use before writing a test suite, when a suite is slow or distrusted, when coverage is being argued about, or when a bug class keeps escaping. Not for writing the tests themselves and not for TDD discipline. | `plan.v1` → `.foundry/blackboard/<wave>/test-strategist.json` |
<!-- gen:agents:end -->

## Skills

<!-- gen:skills:start -->
| Skill | Invocation | Example |
|---|---|---|
| `define-slo` | `/foundry-quality:define-slo [journey-name] [--window 28]` | `/foundry-quality:define-slo checkout --window 28` |
| `perf-budget` | `/foundry-quality:perf-budget [--baseline] [--gate] [--service <name>]` | `/foundry-quality:perf-budget --baseline --service orders-service` |
| `postmortem` | `/foundry-quality:postmortem [incident-id] [--sev 1]` | `/foundry-quality:postmortem INC-142 --sev 1` |
| `quarantine-flaky` | `/foundry-quality:quarantine-flaky [--detect] [--quarantine <spec>] [--audit]` | `/foundry-quality:quarantine-flaky --detect` |
| `test-plan` | `/foundry-quality:test-plan [requirements-path] [--area src/billing]` | `/foundry-quality:test-plan docs/requirements.md --area src/billing` |

| Skill | Use it when | Input → output |
|---|---|---|
| `define-slo` | Use when reliability is discussed without numbers, before promising an availability figure, when alerts are noisy or ignored, or when an SLA is being drafted. Produces docs/slo/<journey>.md plus alert definitions and runbook stubs. Do not use for component-level SLOs nobody's journey depends on. | requirement.v1 -> plan.v1 + docs/slo/<journey>.md |
| `perf-budget` | Use before a launch, after a latency regression, when performance work keeps being given back, or when someone asks "is this fast enough" without a number to answer it. Produces budgets.json, a measured noise floor, and a failing gate you can demonstrate. Do not use to profile or to design a load test. | measurements -> budgets.json + CI gate + finding.v1 |
| `postmortem` | Use after any SEV1, any SEV2 that ran long, any incident consuming more than 20% of an error budget, or any near miss worth learning from. Do not use to assign responsibility for an outage. | incident record -> docs/postmortems/<id>.md + .foundry/runbooks/<slug>.md + finding.v1 |
| `quarantine-flaky` | Use when CI is red for no reason, when people re-run builds to get them green, when retries are hiding instability, or before adding tests to a suite nobody trusts. Every quarantine entry gets a named owner, a 14-day deadline and one of exactly three exits. Do not use to make a build green by disabling tests. | ci history -> quarantine.json + finding.v1 |
| `test-plan` | Use when starting a test suite, when a release needs a defensible test scope, when coverage is being argued about without data, or when the suite is large but bugs still escape. Produces the not-tested list with a compensating control for every entry. Do not use for writing individual tests or for TDD discipline. | requirement.v1 -> plan.v1 |

| Skill | Model | Effort | Invoked by | Tools | Declared agent | Forks |
|---|---|---|---|---|---|---|
| `define-slo` | `opus` | `high` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `perf-budget` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `postmortem` | `opus` | `high` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `quarantine-flaky` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `test-plan` | `opus` | `high` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write` |  | no |

Claude Code reads `agent` together with `context: fork`. Where the Forks column says no, the skill only names the agent in its own text.
<!-- gen:skills:end -->

## Hooks

<!-- gen:hooks:start -->
This plugin registers no hooks.
<!-- gen:hooks:end -->

## What else it ships

`references/tdd-fallback.md` — the reduced checklist used **only** when `superpowers` is not
installed. It states explicitly which superpowers skill each item would otherwise delegate to, so
the degradation is visible rather than silent.

## Limits

- Flake detection needs run history. On a repository with no CI history there is nothing to
  quantify.
- Performance budgets are only as good as the baseline. `perf-budget --baseline` must be run on
  representative hardware or the gate will fire on noise.
- Contract testing requires both sides to participate. A provider that will not run verification
  in its own CI turns the consumer's expectations into documentation, not a gate.
