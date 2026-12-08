---
title: chmod-777
description: "Blocca chmod 777."
sidebar:
  order: 8
last_reviewed: "2026-12-08"
---

Blocca `chmod 777`.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (Matcher `Bash`, 15 s); `PreToolUse` (Matcher `PowerShell`, 15 s); `PreSkillShellCommand` (Matcher `Bash`, 15 s); `PreSkillShellCommand` (Matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `chmod-777` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

`chmod` con flag opzionali e modo `777` o `0777`.

## Esempio

Input:

```text
chmod -R 777 /srv/app
```

Risultato (exit 2, stderr):

```text
Foundry gate `chmod-777` blocked this command.
World-writable permissions. Grant the narrowest mode that works.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"chmod-777","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Modi simbolici (`chmod a+rwx`, `chmod o+w`) e modi come `666`.
