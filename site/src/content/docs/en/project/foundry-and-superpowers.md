---
title: Foundry and superpowers
description: A requirement-by-requirement comparison of Foundry with superpowers 7.0.2, showing what Foundry does today and what is planned, with the milestone for each.
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

This page compares Foundry with [superpowers](https://github.com/obra/superpowers), an MIT-licensed plugin by Jesse Vincent that gives a coding agent a set of engineering disciplines. It answers one question: has Foundry taken over what superpowers does, and where is each part today?

## The answer

Foundry has adopted every functional requirement of superpowers as its own requirement. The analysis read superpowers 7.0.2 and recorded fifteen skills, 39 mechanisms and supporting files, and 31 requirements, each with an id of the form `REQ-SP-nnn`. Each requirement has one home in the roadmap: a milestone, or a stated decline. <!-- count-exempt -->

Most of that work is not built yet. As of 2026-12-08, three of the fifteen skills have a base capability in Foundry, and none of the 31 requirements is fully met. Today Foundry still delegates six disciplines to superpowers when it is installed, and 211 lines under `plugins/` name a `superpowers:` skill. Removing that delegation is milestone M92, and the owned replacements are milestone M93. <!-- count-exempt -->

## Status totals

Counted on 2026-12-08 with the commands below. Re-run them to check the figures.

| What is counted | In Foundry today | Planned | Not carried over | Total |
|---|---|---|---|---|
| Skills (base capability) | 3 | 12 | 0 | 15 |
| Mechanisms and supporting files | 3 | 22 | 14 | 39 |
| Requirements `REQ-SP-*` (fully met) | 0 | 29 | 2 | 31 |
| Sister plugins in the marketplace | 0 | 1 | 8 | 9 |

```bash
grep -c '^| REQ-SP-' docs/requirements/parity-register.md                                              # 31
grep '^| REQ-SP-' docs/requirements/parity-register.md | awk -F'|' '{print $7}' | grep -c '^ M[0-9]'  # 29 planned
grep '^| REQ-SP-' docs/requirements/parity-register.md | awk -F'|' '{print $7}' | grep -c '§9'        # 2 not carried over
grep -rn 'superpowers:' plugins | wc -l                                                              # 211
```

The skill and mechanism figures come from `docs/research/parity/superpowers.md`, which counts its own tables with a script. The sister-plugin row follows the register: `episodic-memory` is declined (REQ-SP-030) and `double-shot-latte` is planned (REQ-SP-020). "In Foundry today" means a file exists in this repository that does the capability. "Planned" means a milestone id in `ROADMAP.md` carries it and no code ships yet.

## The fifteen skills <!-- count-exempt -->

Each row gives the capability in plain words, the Foundry requirement ids, what exists today, and what is planned. Asset names under "Planned" are those the roadmap gives for the milestone.

| superpowers skill | What it does | Requirement | In Foundry today | Planned |
|---|---|---|---|---|
| `brainstorming` | Elicits intent, compares approaches and writes a design before any code | REQ-SP-011 | Requirement elicitation only: `plugins/foundry-pmo/skills/write-requirements/SKILL.md`. No design-approval step. | M93: `shape-change` skill, `design.v1` record, design gate in `guard-write` |
| `writing-plans` | Turns a spec into an executable plan with interfaces and test steps | REQ-SP-012 | `plan.v1` holds waves, not tasks with interfaces. | M93: `write-plan` skill, `plan.v2` contract, `foundry plan lint` |
| `executing-plans` | Runs a plan inline, keeping a ledger of task state | REQ-SP-013, REQ-SP-020 | None. | M93: `execute-plan.js` workflow, ledger that survives compaction |
| `test-driven-development` | Failing test first, minimal code, whole suite after | REQ-SP-014, REQ-SP-032 | A reduced checklist: `plugins/foundry-quality/references/tdd-fallback.md`. | M93: `test-first` skill. M94: test-order evidence gate |
| `systematic-debugging` | Four-phase root-cause method, stop after repeated failed fixes | REQ-SP-016 | A reduced checklist in `plugins/foundry-quality/references/tdd-fallback.md`. | M93: `debug-root-cause` skill, `debug.v1` record, failed-fix counter |
| `verification-before-completion` | Run the check and read the output before claiming success | REQ-SP-015 | The Stop hook `plugins/foundry-core/hooks/stop-verify.mjs` | M94: receipts, a configurable gate, subagent coverage |
| `requesting-code-review` | Dispatches a fresh reviewer with a package of the change | REQ-SP-017 | Domain reviewers only (for example the `appsec-reviewer` agent). No general spec and quality reviewer. | M93: `request-review` skill, general `code-reviewer` agent |
| `receiving-code-review` | Verify feedback, then fix or push back with evidence | REQ-SP-018 | None. | M93: `receive-review` skill, recorded disposition per finding |
| `using-git-worktrees` | Work in an isolated checkout | REQ-SP-022 | `isolation: worktree` for agents (`AUTHORING.md` section 8) and the isolation section of `plugins/foundry-core/skills/orchestrate/SKILL.md` | M101: recorded isolation proof, baseline test run |
| `subagent-driven-development` | An implementer and a reviewer per plan task, with a capped fix loop | REQ-SP-019, REQ-SP-020 | `plugins/foundry-core/workflows/feature-delivery.js` runs waves, not per-task review loops. | M93: `execute-plan.js` with capped fix loop and model-tier escalation |
| `dispatching-parallel-agents` | One agent per independent area, run in parallel | REQ-SP-021 | `plugins/foundry-core/skills/orchestrate/SKILL.md` and `plugins/foundry-core/workflows/feature-delivery.js` | M101: refuse a fan-out whose declared file sets overlap |
| `finishing-a-development-branch` | A fixed decision for merge, pull request or discard, after a green suite | REQ-SP-023 | Only the `publish-release` runbook, which covers releases. | M93: `finish-branch` skill and a `guard-bash` rule |
| `writing-skills` | Tests a skill with pressure scenarios before it ships | REQ-SP-024, REQ-SP-025 | `scripts/validate-assets.mjs` checks structure, not behaviour. | M93: pressure scenarios per discipline asset |
| `using-superpowers` | Makes the agent check for a skill before acting | REQ-SP-010, REQ-SP-027 | `plugins/foundry-core/hooks/session-start.mjs` injects project state and runbooks, not discipline routing. | M93: routing injected by `prompt-context.mjs`, budgeted and measured |
| `diagnosing-superpowers` | Explains from a session transcript why a session went wrong | REQ-SP-026 | None. The `token-budget` skill measures cost only. | M100: `diagnose-session` skill |

Three rows have a base capability today: `using-git-worktrees`, `dispatching-parallel-agents` and `verification-before-completion`. Their requirements are enhancements and are still planned.

## Where the mechanical difference is real today

Only one skill has a Foundry mechanism that differs in kind. `verification-before-completion` is a skill the model is asked to follow. Foundry's `stop-verify.mjs` is a Stop hook: it reads the transcript and blocks a turn that claims the work is done, fixed or passing when no verification command ran in that turn. The gate page is [verify-before-claiming](/foundry/en/reference/gates/verify-before-claiming/).

The hook has limits. It checks that a command ran, not that the command was the right one or that it passed. M94 plans receipts that check both (REQ-SP-015). Other differences named in the roadmap, such as a counted failed-fix stop or a computed file-overlap check, are planned, and no code for them exists yet.

## Hooks, mechanisms and harness packaging

The analysis inventoried 39 mechanisms and supporting files. This table groups them by what happens to each.

| Group | superpowers mechanism | Foundry status |
|---|---|---|
| Session-start injection | A hook injects the skill-routing text at session start | Planned in M93 (REQ-SP-010): injected per prompt, with a token budget and a byte-stable text. Today `session-start.mjs` injects project state and runbooks. |
| Anti-skip technique | `using-superpowers` and a rationalisation list tell the model not to skip a skill | Planned in M93 (REQ-SP-025): the rationalisations become a data file used by assets and by gates. |
| Ledger and task scripts, review package, prompt files | Scripts and files that run plans and reviews | Planned in M93 and M94. |
| Skill testing and size checks | Tests that measure skill behaviour, size and layout | Planned in M93 (REQ-SP-024). The existing outcome eval is in `evals/outcome/`. |
| Waiting on conditions, version bump | A reference on waiting for state, and a version-sync script | In Foundry today: `plugins/foundry-quality/skills/quarantine-flaky/SKILL.md`, `plugins/foundry-quality/agents/e2e-engineer.md`, `plugins/foundry-oss/skills/version-bump/SKILL.md`. |
| Multi-harness packaging | Launchers and injectors for Cursor, Codex, Gemini, OpenCode, pi and Hermes | Not carried over. Foundry targets Claude Code. REQ-SP-031 (M105) keeps the lessons: skill text in neutral wording. |

The roadmap records the full table, row by row, in section 5.14.3.

## Sister plugins

The analysis covered the nine other plugins in the superpowers marketplace. It read only `episodic-memory` (version 1.6.0) in full. The other eight were read from the marketplace description alone, so those verdicts rest on less evidence.

| Plugin | What it does | Foundry status |
|---|---|---|
| `episodic-memory` | Indexes past transcripts for search | Not carried over (REQ-SP-030); see the section on what is not carried over. Foundry's own recall is over its curated facts. |
| `double-shot-latte` | Decides whether the agent should continue instead of asking | Planned in M93 as deterministic stop conditions (REQ-SP-020). |
| Seven others: browser control, writing style, lab experiments, plugin-development docs, a development channel, a session driver, a private journal | Browser, prose, tooling and journaling | Not carried over. |

## All 31 requirements

Each requirement has one home. "Planned" means the milestone carries it and no code ships yet.

| Id | Requirement | Home | Status |
|---|---|---|---|
| REQ-SP-001 | Normative texts no longer declare a superpowers dependency | M92 | Planned |
| REQ-SP-002 | No asset invokes a `superpowers:` skill | M92 | Planned |
| REQ-SP-003 | Fallback files are retired once owned skills exist | M92 | Planned |
| REQ-SP-004 | Outcome-eval arms measure Foundry without superpowers | M84 | Planned |
| REQ-SP-005 | Coexistence with an installed superpowers is detected and configurable | Declined | Not carried over |
| REQ-SP-006 | Site, README and NOTICE describe Foundry as self-contained | M92 | Planned |
| REQ-SP-010 | Discipline routing is injected, budgeted and measured | M93 | Planned |
| REQ-SP-011 | A change needing design cannot reach code before an approved design record | M93 | Planned |
| REQ-SP-012 | Plans are a validated contract (`plan.v2`) | M93 | Planned |
| REQ-SP-013 | Plan execution keeps a ledger that survives compaction | M93 | Planned |
| REQ-SP-014 | Test-first evidence is checked by a gate, per project | M94 | Planned |
| REQ-SP-015 | The completion gate is fresh, configurable and covers subagents | M94 | Planned |
| REQ-SP-016 | Debugging records hypotheses and stops after N failed fixes | M93 | Planned |
| REQ-SP-017 | A general reviewer works from a range-guarded review package | M93 | Planned |
| REQ-SP-018 | Every review finding gets a recorded disposition | M93 | Planned |
| REQ-SP-019 | Fix loops are capped, escalate by model tier, end in adjudication | M93 | Planned |
| REQ-SP-020 | A plan executor runs tasks with per-task review and stop conditions | M93 | Planned |
| REQ-SP-021 | Parallel fan-out is refused when file sets overlap | M101 | Planned |
| REQ-SP-022 | Worktree creation records isolation proof and a baseline test run | M101 | Planned |
| REQ-SP-023 | Finishing a branch is a fixed, evidence-gated decision | M93 | Planned |
| REQ-SP-024 | Discipline assets ship with behavioural pressure tests | M93 | Planned |
| REQ-SP-025 | Rationalisations are a data file used by assets and gates | M93 | Planned |
| REQ-SP-026 | Session diagnosis with cited evidence and redaction | M100 | Planned |
| REQ-SP-027 | Discipline settings live in the Foundry configuration file, with profiles | M93 | Planned |
| REQ-SP-028 | Rulings made on the human's behalf reach the human and memory | M93 | Planned |
| REQ-SP-029 | Visual companion for design decisions | M66 | Planned |
| REQ-SP-030 | Optional transcript recall without runtime dependencies | Declined | Not carried over |
| REQ-SP-031 | Discipline assets are harness-neutral in wording | M105 | Planned |
| REQ-SP-032 | Test-quality checks (mirror and mock assertions) | M94 | Planned |
| REQ-SP-033 | Contribution policy for agent-authored pull requests | M92 | Planned |
| REQ-SP-034 | Published limits name what the disciplines cannot enforce | M89 | Planned |

The ids 007 to 009 were never issued by the analysis.

## What Foundry has that superpowers does not

These exist in the repository today. They are different scope, not a claim that one plugin is better.

- **Gates as hooks.** Foundry's guard hooks (`plugins/foundry-core/hooks/guard-bash.mjs`, `plugins/foundry-core/hooks/guard-write.mjs`, `plugins/foundry-core/hooks/stop-verify.mjs`) deny an action in code instead of asking the model to refrain. Each gate has a reference page. Start from the [gate reference](/foundry/en/reference/gates/) and the [gates concept page](/foundry/en/concepts/gates/).
- **Governed memory.** Facts are stored with a type and a status, indexed first and retrieved on demand. See [memory](/foundry/en/concepts/memory/).
- **Contracts between agents.** Handoffs are validated artifacts, not free text. See [contracts](/foundry/en/concepts/contracts/).
- **Vertical plugins.** Foundry ships plugins for quality, operations, legal, economics and other areas that superpowers does not cover.

## What is not carried over, and why

- **REQ-SP-005, coexistence.** The maintainer decided Foundry does not detect, test or configure itself around an installed superpowers (roadmap D28).
- **REQ-SP-030, transcript recall.** Reading raw transcripts adds a privacy surface. Foundry recalls over its own curated records instead. Roadmap section 9 records it as a deliberately deferred trade.
- **Multi-harness packaging** (nine mechanisms). Foundry targets Claude Code. REQ-SP-031 keeps the wording portable.
- **Persuasion principles.** Foundry's rule is mechanisms over prompts, so counters come from observed data (REQ-SP-025).
- **Vendored vendor guidance.** `AUTHORING.md` forbids vendored third-party content.
- **Graphviz flowcharts.** They need an external dependency, and the kernel has none.
- **Shell lint.** Foundry ships no shell scripts.
- **Logo rendering.** It is marketplace branding, not a capability.
- **Seven sister plugins.** They fall outside the discipline scope, duplicate Foundry assets, or need runtime dependencies the kernel does not allow.

## Using Foundry without superpowers today

Foundry detects superpowers at run time. When it is installed, the quality assets delegate to it. When it is absent, they follow reduced checklists and say which path they took.

- `plugins/foundry-quality/references/tdd-fallback.md` covers test-first, debugging, completion claims, and planning and elicitation. It is thinner than the superpowers skills and says so.
- `plugins/foundry-business/skills/design-role-fleet/references/brainstorm-fallback.md` covers elicitation for the role fleet.

You keep memory, contracts, gates and every vertical. You lose the depth of the full test-first and debugging methods until M93 ships the owned skills. The [FAQ](/foundry/en/project/faq/) answers the same question briefly.

## Versions compared

| Item | Value |
|---|---|
| superpowers | 7.0.2, read on 2026-12-08 from the installed plugin cache. The commit is not recorded. |
| superpowers licence | MIT, author Jesse Vincent. No superpowers code is copied into Foundry, and `NOTICE` carries the attribution. |
| Marketplace | `superpowers-marketplace`, metadata version 1.0.13 |
| Foundry | `main` at version 0.2.10 on 2026-12-08 |
| Source of the requirements | `docs/research/parity/superpowers.md` and `docs/requirements/parity-register.md` |
| Source of the mapping | `ROADMAP.md` section 5.14 |

A later superpowers release can add capabilities this comparison does not cover.
