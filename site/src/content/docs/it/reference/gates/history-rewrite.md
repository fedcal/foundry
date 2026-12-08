---
title: history-rewrite
description: "Blocca gli strumenti che riscrivono l'intera storia del repository."
sidebar:
  order: 10
last_reviewed: "2026-12-08"
---

Blocca gli strumenti che riscrivono l'intera storia del repository.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `history-rewrite` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

`git filter-branch`, `git filter-repo` o la parola `bfg`.

## Esempio

Input:

```text
git filter-repo --path secrets.txt --invert-paths
```

Risultato (exit 2, stderr):

```text
Foundry gate `history-rewrite` blocked this command.
Rewrites the whole repository history. Coordinate with every collaborator first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"history-rewrite","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

`git rebase`, `git commit --amend` e `git replace`, che riscrivono meno storia.
