---
title: git-push-force
description: "Blocks git push with a force flag or a + refspec."
sidebar:
  order: 4
last_reviewed: "2026-12-07"
---

Blocks `git push` with a force flag or a `+` refspec.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `git-push-force` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

`git push` with `-f` or `--force` (global options such as `git -C dir` are skipped), or any argument starting with `+` (`git push origin +main`).

## Example

Input:

```text
git push --force origin main
```

Result (exit 2, stderr):

```text
Foundry gate `git-push-force` blocked this command.
Force push rewrites shared history. Use --force-with-lease, and never on the default branch.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"git-push-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

`--force-with-lease` is a different flag and passes. A force set through `git config` or an alias is not seen.
