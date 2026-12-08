---
title: git-reset-hard-remote
description: "Blocks git reset --hard to a ref that discards commits."
sidebar:
  order: 5
last_reviewed: "2026-12-07"
---

Blocks `git reset --hard` to a ref that discards commits.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `git-reset-hard-remote` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

`git reset --hard` whose ref starts with `origin/`, `upstream/`, `HEAD~`, `HEAD^` or `@{u`.

## Example

Input:

```text
git reset --hard origin/main
```

Result (exit 2, stderr):

```text
Foundry gate `git-reset-hard-remote` blocked this command.
Discards every local commit and working change down to that ref. Stash or branch first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"git-reset-hard-remote","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

Bare `git reset --hard` and `git reset --hard HEAD` (they discard only uncommitted work and are ordinary cleanup), and `git reset --hard <sha>`.
