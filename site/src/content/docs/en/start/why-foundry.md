---
title: Why Foundry
description: Why Foundry exists, how it differs from superpowers alone and from ECC, which claims are measured, and what it deliberately is not. Read in 90 seconds.
sidebar:
  order: 4
last_reviewed: "2026-11-30"
---

## The claim

Foundry is for a maintainer who already works with Claude Code and wants the rules to be enforced
by mechanisms (hooks that block, schemas that validate, memory that is governed) instead of asked
for in a prompt. Unlike a pack of prompts, it refuses a handoff that does not validate and blocks a
completion claim that has no evidence.

That is a claim about mechanism. It is not a claim that sessions produce better work: that has not
been measured (see [What is measured](#what-is-measured-and-what-is-not)).

## How it differs from superpowers alone

[superpowers](https://github.com/obra/superpowers) is a development methodology delivered as skills.
It is mostly prompt-based: it asks the model to brainstorm, plan, test first and verify. It is a
complement to Foundry, not a rival. Foundry delegates test-driven development, debugging discipline
and completion verification to it when it is installed.

What Foundry adds is enforcement and state: gates that block at runtime, versioned contracts between
agents, and governed memory. What superpowers does better is stay small and reach people: it is
listed in Anthropic's official marketplace and Foundry is not (both read on 2026-11-29, see
[claude-plugins-official](https://github.com/anthropics/claude-plugins-official)).

If your problem is "my agent skips tests", superpowers alone may be enough. Foundry earns its extra
surface only when you need the model's work to be checked by something that is not the model.

## How it differs from ECC

[ECC](https://github.com/affaan-m/ECC) (everything-claude-code) is a maximal harness pack: a very
large catalogue of agents, skills and commands, installers for many harnesses, and a continuous
learning loop. Its maintainers would say, fairly, that it covers more ground, runs CI on three
operating systems and ships to more tools than Foundry does.

Every figure below was read from the repository on 2026-11-29 (source: the
[ECC repository](https://github.com/affaan-m/ECC) and
[superpowers](https://github.com/obra/superpowers)); Foundry's figures come from
`node scripts/validate-assets.mjs`, checked by the same gate that guards this page.

<!-- count-exempt -->
| Read on 2026-11-29 | Foundry | superpowers | ECC |
|---|---|---|---|
| Agents / skills | 81 / 84 | 15 skills | 72 / 328 (canonical directories) |
| Handoff between agents | 12 versioned JSON Schemas, validated on write | prose | prose; its 17 schemas cover install and configuration only |
| Runtime npm dependencies | none in the kernel | not measured | 5 |
| Blocks at runtime | yes: secret, destructive-command and completion-claim gates | asks the model to verify | yes: 28 hook entries over 8 events |
| CI operating systems | 1 (Linux), 3 planned in [ROADMAP M04](https://github.com/fedcal/foundry/blob/main/ROADMAP.md) | no workflow found on `main` | 3 |
| Maintainer depth | 1 maintainer | 1 maintainer (373 of 511 human commits in 12 months) | 2 dominant accounts |
| Telemetry | none | on by default in the visual companion, opt-out available | not examined |
| Approx. always-loaded description tokens | about 1.0k kernel minimal, plus about 0.8k at session start | about 1.5k | up to about 82k if everything were loaded (an upper bound) |

Read the last row as a cost, not a score: Foundry's descriptions are longer than superpowers' and it
injects recall text on every prompt (about 550 to 600 tokens, measured on 2026-11-29).

## What is measured, and what is not

Measured:

- Asset counts, version numbers and review dates on the documentation site. `node scripts/validate-assets.mjs`
  fails when a figure drifts, so a count on this site was true when the last build passed.
- The machinery. The repository's own test suite held 998 passing tests on 2026-11-29. That says the
  gates do what they are coded to do. It says nothing about whether they help.

Not measured, as of 2026-11-30:

- Task outcomes. No run compares a Foundry session with "CLAUDE.md plus superpowers" on deleted
  tests, false completion claims or unverified findings. This is the strongest argument against
  Foundry, and the reason the claim above is about mechanism.
- The quickstart's "ten minutes". It has not been timed on a clean machine on each operating system.
- Adoption. No outside user has been measured.

## What Foundry is not

- Not a prompt library. If you want a large catalogue to copy from, ECC is the larger one.
- Not multi-harness. It targets Claude Code only. Use ECC if you need Cursor, Codex or Gemini adapters.
- Not a replacement for superpowers, Anthropic's first-party plugins or your own `CLAUDE.md`. It
  composes with them.
- Not a model, a hosted service or a telemetry product. It has no telemetry.
- Not affiliated with Anthropic.
- Not for you if you need more than one maintainer behind a tool: it has one.

## Weaknesses, stated plainly

- **Single maintainer.** The project has a bus factor of one.
- **Linux-only CI today.** Windows and macOS are named in the mission and are not yet tested in CI.
- **Adoption is unproven.** Nobody outside the project has been measured using it.
- **Not in the official directory.** Installation takes a marketplace add that superpowers does not need.
- **Larger surface to maintain** than a small methodology, while Claude Code's plugin schema keeps changing.

If those weigh more than a runtime gate does for you, start with superpowers and come back when a
rule you wrote in a prompt keeps being ignored.

## Next

[Install it](/foundry/en/start/installation/), or read the [quickstart](/foundry/en/start/quickstart/).
