---
title: skill-shell-command
description: "Applica le regole Bash a un comando di shell che una skill inietta mentre si carica."
sidebar:
  order: 12
last_reviewed: "2026-12-08"
---

Applica le regole Bash a un comando di shell che una skill inietta mentre si carica.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (Matcher `Bash`, 15 s); `PreToolUse` (Matcher `PowerShell`, 15 s); `PreSkillShellCommand` (Matcher `Bash`, 15 s); `PreSkillShellCommand` (Matcher `PowerShell`, 15 s) |
| Decisione | deny con `gate` e con `warn` |
| Id di override | same id as the rule that fired |

## Quando scatta

Su `PreSkillShellCommand` (Claude Code 2.1.332 e successivi), matcher `Bash` o `PowerShell`: stesso script e stesse regole del gate PreToolUse, perché PreToolUse non vede mai `` !`cmd` `` né un blocco ```!. L'id del gate nella metrica e nell'override è la regola scattata (per esempio `rm-recursive-force`); il messaggio aggiunge il nome della skill, tagliato a 80 caratteri di `[\w:.-]`.

## Esempio

Input:

```text
rm -rf build   (injected by skill "cleanup")
```

Risultato (exit 2, stderr):

```text
Foundry gate `rm-recursive-force` blocked a shell command that skill `cleanup` injected while loading.
Recursive forced delete. Delete specific paths, or move them to a scratch directory first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"rm-recursive-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Può negare ma mai chiedere: con `enforcement: "warn"` le regole chiederebbero su PreToolUse, ma qui Claude Code tratta `ask` come deny, e il messaggio dice che è un deny. I comandi che una skill esegue più tardi con lo strumento Bash passano dal gate PreToolUse.
