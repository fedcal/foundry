---
title: rm-recursive-force
description: "Blocks rm carrying both a recursive and a force option."
sidebar:
  order: 3
last_reviewed: "2026-12-08"
---

Blocks `rm` carrying both a recursive and a force option.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `rm-recursive-force` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

Any `rm` segment with `-r`/`-R`/`--recursive` and `-f`/`--force`, in any order, in a cluster (`-rf`) or apart, even after the operands (`rm ./build -rf`). Wrappers like `sh -c "rm -rf /"` and `$(...)` are read too.

## Example

Input:

```text
rm -rf build dist
```

Result (exit 2, stderr):

```text
Foundry gate `rm-recursive-force` blocked this command.
Recursive forced delete. Delete specific paths, or move them to a scratch directory first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"rm-recursive-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

Deletes that use another tool (`find . -delete`, `rsync --delete`, `git rm -rf` is read as `git`, not `rm`), and `rm -r` without `-f`.
