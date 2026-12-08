---
title: foundry-config-write
description: "Blocks a shell command that writes Foundry's own configuration: .foundry/config.json, overrides.json, approvals.json, or the .foundry directory itself."
sidebar:
  order: 2
last_reviewed: "2026-12-08"
---

Blocks a shell command that writes Foundry's own configuration: `.foundry/config.json`, `overrides.json`, `approvals.json`, or the `.foundry` directory itself.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `foundry-config-write` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

A Bash or PowerShell command whose write target, after resolving `cd` and redirections, is inside `.foundry/` switchboard files. It runs before the "mention only" exemption, so `echo ... > file` is still read.

## Example

Input:

```text
echo '{"enforcement":"off"}' > .foundry/config.json
```

Result (exit 2, stderr):

```text
Foundry gate `foundry-config-write` blocked this command.
Writes Foundry's own configuration (.foundry/config.json, overrides.json or approvals.json, or the .foundry directory itself), which decides whether every gate is on and what it lets through. Change it yourself, in an editor or in a reviewed commit.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"foundry-config-write","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

A write made by a program the command merely starts (`node script.mjs` that writes the file itself). The Write and Edit tools reach the same files through the `foundry-config` gate, which asks.
