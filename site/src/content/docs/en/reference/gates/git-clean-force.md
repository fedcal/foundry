---
title: git-clean-force
description: "Blocks git clean that deletes untracked or ignored files."
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

Blocks `git clean` that deletes untracked or ignored files.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (Matcher `Bash`, 15 s); `PreToolUse` (Matcher `PowerShell`, 15 s); `PreSkillShellCommand` (Matcher `Bash`, 15 s); `PreSkillShellCommand` (Matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `git-clean-force` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

`git clean` with `-d`, `-f`, `-x`, `-X` or `--force`. A dry run (`-n`, `--dry-run`) or `--interactive` never fires, because the message tells you to run `git clean -n` first.

## Example

Input:

```text
git clean -fdx
```

Result (exit 2, stderr):

```text
Foundry gate `git-clean-force` blocked this command.
Deletes untracked and ignored files, including .env files. List them with `git clean -n` first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"git-clean-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

`git checkout -- .` and `git restore .`, which discard tracked changes.
