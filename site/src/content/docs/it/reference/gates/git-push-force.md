---
title: git-push-force
description: "Blocca git push con un flag di forza o un refspec con +."
sidebar:
  order: 4
last_reviewed: "2026-12-08"
---

Blocca `git push` con un flag di forza o un refspec con `+`.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (Matcher `Bash`, 15 s); `PreToolUse` (Matcher `PowerShell`, 15 s); `PreSkillShellCommand` (Matcher `Bash`, 15 s); `PreSkillShellCommand` (Matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `git-push-force` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

`git push` con `-f` o `--force` (le opzioni globali come `git -C dir` vengono saltate), o un argomento che inizia con `+` (`git push origin +main`).

## Esempio

Input:

```text
git push --force origin main
```

Risultato (exit 2, stderr):

```text
Foundry gate `git-push-force` blocked this command.
Force push rewrites shared history. Use --force-with-lease, and never on the default branch.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"git-push-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

`--force-with-lease` è un flag diverso e passa. Una forzatura impostata con `git config` o con un alias non viene vista.
