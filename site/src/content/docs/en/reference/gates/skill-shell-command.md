---
title: skill-shell-command
description: "Applies the Bash rules to a shell command a skill injects while it loads."
sidebar:
  order: 12
last_reviewed: "2026-12-08"
---

Applies the Bash rules to a shell command a skill injects while it loads.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny at `gate` and at `warn` |
| Override id | same id as the rule that fired |

## When it fires

On `PreSkillShellCommand` (Claude Code 2.1.332 and later), matcher `Bash` or `PowerShell`: the same script and rules as the PreToolUse gate, because PreToolUse never sees `` !`cmd` `` or a ```! block. The gate id in the metric and in the override is the rule that matched (for example `rm-recursive-force`); the message adds the skill name, cut to 80 characters of `[\w:.-]`.

## Example

Input:

```text
rm -rf build   (injected by skill "cleanup")
```

Result (exit 2, stderr):

```text
Foundry gate `rm-recursive-force` blocked a shell command that skill `cleanup` injected while loading.
Recursive forced delete. Delete specific paths, or move them to a scratch directory first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"rm-recursive-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

It can deny but never prompt: at `enforcement: "warn"` the rules would ask on PreToolUse, but here `ask` is treated as deny by Claude Code, so the message says it is a deny. Commands a skill runs later through the Bash tool go through the PreToolUse gate instead.
