---
title: git-clean-force
description: "Blocca git clean che cancella file non tracciati o ignorati."
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

Blocca `git clean` che cancella file non tracciati o ignorati.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `git-clean-force` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

`git clean` con `-d`, `-f`, `-x`, `-X` o `--force`. Un'esecuzione a vuoto (`-n`, `--dry-run`) o `--interactive` non scatta mai, perché il messaggio stesso suggerisce `git clean -n`.

## Esempio

Input:

```text
git clean -fdx
```

Risultato (exit 2, stderr):

```text
Foundry gate `git-clean-force` blocked this command.
Deletes untracked and ignored files, including .env files. List them with `git clean -n` first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"git-clean-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

`git checkout -- .` e `git restore .`, che scartano modifiche a file tracciati.
