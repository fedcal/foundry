---
title: history-rewrite
description: "Blocks tools that rewrite the whole repository history."
sidebar:
  order: 10
last_reviewed: "2026-12-07"
---

Blocks tools that rewrite the whole repository history.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `history-rewrite` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

`git filter-branch`, `git filter-repo` or the word `bfg`.

## Example

Input:

```text
git filter-repo --path secrets.txt --invert-paths
```

Result (exit 2, stderr):

```text
Foundry gate `history-rewrite` blocked this command.
Rewrites the whole repository history. Coordinate with every collaborator first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"history-rewrite","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

`git rebase`, `git commit --amend` and `git replace`, which rewrite less history.
