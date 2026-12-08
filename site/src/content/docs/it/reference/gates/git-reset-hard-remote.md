---
title: git-reset-hard-remote
description: "Blocca git reset --hard verso un riferimento che scarta commit."
sidebar:
  order: 5
last_reviewed: "2026-12-08"
---

Blocca `git reset --hard` verso un riferimento che scarta commit.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `git-reset-hard-remote` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

`git reset --hard` con un riferimento che inizia con `origin/`, `upstream/`, `HEAD~`, `HEAD^` o `@{u`.

## Esempio

Input:

```text
git reset --hard origin/main
```

Risultato (exit 2, stderr):

```text
Foundry gate `git-reset-hard-remote` blocked this command.
Discards every local commit and working change down to that ref. Stash or branch first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"git-reset-hard-remote","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

`git reset --hard` semplice e `git reset --hard HEAD` (scartano solo lavoro non committato: pulizia ordinaria) e `git reset --hard <sha>`.
