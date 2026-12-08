---
title: chmod-777
description: "Blocks chmod 777."
sidebar:
  order: 8
last_reviewed: "2026-12-08"
---

Blocks `chmod 777`.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (Matcher `Bash`, 15 s); `PreToolUse` (Matcher `PowerShell`, 15 s); `PreSkillShellCommand` (Matcher `Bash`, 15 s); `PreSkillShellCommand` (Matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `chmod-777` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

`chmod` with optional flags and the mode `777` or `0777`.

## Example

Input:

```text
chmod -R 777 /srv/app
```

Result (exit 2, stderr):

```text
Foundry gate `chmod-777` blocked this command.
World-writable permissions. Grant the narrowest mode that works.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"chmod-777","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

Symbolic modes (`chmod a+rwx`, `chmod o+w`) and modes such as `666`.
