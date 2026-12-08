---
title: Gates
description: How Foundry gates decide (deny, ask, block), what each enforcement level changes, how overrides expire, and where each gate's own reference page is.
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

A gate is a hook that inspects an action and returns a decision. Every blocking gate names the rule that fired and what to do instead, because a block with no way forward is just an obstacle. The details of each gate (hook event, exact message, override id, what it does not catch) are on [one reference page per gate](/foundry/en/reference/gates/); this page explains how they fit together.

## The gates

| Gate | Hook event | Decision | Page |
|---|---|---|---|
| Nine Bash rules: `foundry-config-write`, `rm-recursive-force`, `git-push-force`, `git-reset-hard-remote`, `git-clean-force`, `db-drop`, `chmod-777`, `curl-pipe-shell`, `history-rewrite` | `PreToolUse` on `Bash` and `PowerShell`; `PreSkillShellCommand` | deny (ask at `warn`, except skill-injected: deny) | [index](/foundry/en/reference/gates/) |
| Secret detectors (ten formats) | `PreToolUse` on `Write`, `Edit`, `NotebookEdit` | deny | [secrets](/foundry/en/reference/gates/secrets/) |
| Protected paths | same | ask | [protected-path](/foundry/en/reference/gates/protected-path/) |
| Foundry's own config files | same | ask, always | [foundry-config](/foundry/en/reference/gates/foundry-config/) |
| Read before write | same | ask | [read-before-write](/foundry/en/reference/gates/read-before-write/) |
| Connector gate | `PreToolUse` on `mcp__.*` | ask; deny under `scale: enterprise` without an approver | [connector](/foundry/en/reference/gates/connector/) |
| Completion claims | `Stop` | block | [verify-before-claiming](/foundry/en/reference/gates/verify-before-claiming/) |
| Subagent returns | `SubagentStop` | block | [subagent-firewall](/foundry/en/reference/gates/subagent-firewall/) |
| Strike trace | `SubagentStop` | context or block; ships off | [strike-check](/foundry/en/reference/gates/strike-check/) |
| Unreadable input, oversized command | `PreToolUse` | deny | [unreadable-input](/foundry/en/reference/gates/unreadable-input/), [command-too-long](/foundry/en/reference/gates/command-too-long/) |

The Bash rules are pattern matches on the command text, with a shell-aware tokenizer for `rm`, `git push`, `git reset` and `git clean`; they are not a sandbox. A destructive command hidden behind a variable or a script file is not seen. Commands that only read or print text (`grep`, `cat`, `echo`, `git log`, `git commit -m`) are exempt, unless a stage of the same pipeline is destructive.

`validate-contract.mjs` (`PostToolUse` on `Write` and `Edit`) is **not a gate**: it runs after the write and returns violations as context. The blocking path for contracts is `blackboard_write`, which validates before writing. See [Contracts](/foundry/en/concepts/contracts/).

## Fail closed, and when a gate stays silent

A gate is silent (no opinion) until the project ran `foundry init`, and under `enforcement: "off"`. Past those switches, a payload the gate cannot read is a deny, not a pass, and a gate that throws is a deny: [unreadable-input](/foundry/en/reference/gates/unreadable-input/). Nested `.git` directories and planted `.foundry/` directories cannot weaken a gate: every governing `.foundry/` votes and the strictest setting wins.

## What each enforcement level does

`enforcement` in `.foundry/config.json` is `gate` (default), `warn` or `off`.

| Gate | `gate` | `warn` | `off` |
|---|---|---|---|
| Bash rules | deny | ask (skill-injected: deny) | no opinion |
| Secret detectors | deny | deny | no opinion |
| Protected paths, `foundry-config`, `read-before-write` | ask | ask | no opinion |
| Connector gate | ask | ask | no opinion (also off with `connectors.gate: false`) |
| `verify-before-claiming` | block | block (needs `verifyOnStop`) | not run |
| Subagent firewall | block | block | not run |
| `strike-check` | by `lateralStrike` | by `lateralStrike` | not run |

At `warn` the secret detectors still deny, because a leaked credential has to be rotated, not retried. A skill-injected command cannot be asked about: Claude Code treats `ask` on `PreSkillShellCommand` as deny, and the message says so.

## Overrides

`foundry init` creates `.foundry/overrides.json`:

```json
{
  "_comment": "Each override must state why it exists and when it expires. Expired overrides stop applying.",
  "overrides": []
}
```

An entry names the gate id, a reason and an expiry date:

```json
{ "overrides": [ { "gate": "git-push-force", "reason": "Rewriting release/2.3; not shared yet", "expires": "2026-09-10" } ] }
```

- Overridable ids: the nine Bash rule ids, `protected-path` (one id for the whole list) and `read-before-write`. Secrets, `foundry-config`, `verify-before-claiming`, `subagent-firewall`, the connector gate, `command-too-long` and `unreadable-input` have no override id; each page names its config switch.
- The first entry for an id wins. An entry whose `expires` is past, or missing, does not apply: a permanent override is not expressible.
- An override counts only when every governing `.foundry/` has it active.
- Using one records `gate_override_used` with your reason. `foundry doctor` fails on expired entries still in the file.
- `overrides.json` is itself guarded: a Bash write to it is denied by `foundry-config-write` and an Edit asks via `foundry-config`, so an agent cannot grant itself an override. Edit it yourself or in a reviewed commit.

## What is recorded

Each decision appends one line to `.foundry/metrics/events.jsonl` (gitignored; nothing leaves the machine): `gate_blocked` with the gate id and tool, `gate_escalated` with the file or tool, `gate_override_used` with the reason. Count them per gate:

```bash
node plugins/foundry-core/bin/foundry.mjs gates report [--json]
```

Exit `0` when measured, `2` when the log cannot be read. A gate that fires constantly is telling you something about the work or about a rule that is wrong for this project.

## Non-blocking hooks

| Hook | Event | What it does |
|---|---|---|
| `session-start.mjs` | `SessionStart` on `startup`, `resume`, `clear`, `compact`, `fork` | Injects the memory index (cut past `indexTokenBudget`), the runbook list and a one-line git summary |
| `prompt-context.mjs` | `UserPromptSubmit` | Injects up to 5 matching facts and any triggered runbook |
| `track-read.mjs` | `PostToolUse` | Fills the read ledger for `read-before-write` |
| `lateral-inject.mjs` | `SubagentStart` | Sends the lateral protocol card to pilot agents when `lateral.enabled` is `true` |
| `precompact-persist.mjs` | `PreCompact` | Asks for unrecorded decisions to be written to memory |
| `model-switch.mjs` | `PostModelSwitch` | Records a `model_switch` metric |
| `session-end.mjs` | `SessionEnd` | Records one telemetry line (budget 1.5 s) |
