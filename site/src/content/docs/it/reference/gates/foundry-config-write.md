---
title: foundry-config-write
description: "Blocca un comando di shell che scrive la configurazione di Foundry: .foundry/config.json, overrides.json, approvals.json o la stessa cartella .foundry."
sidebar:
  order: 2
last_reviewed: "2026-12-08"
---

Blocca un comando di shell che scrive la configurazione di Foundry: `.foundry/config.json`, `overrides.json`, `approvals.json` o la stessa cartella `.foundry`.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (Matcher `Bash`, 15 s); `PreToolUse` (Matcher `PowerShell`, 15 s); `PreSkillShellCommand` (Matcher `Bash`, 15 s); `PreSkillShellCommand` (Matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `foundry-config-write` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

Un comando Bash o PowerShell il cui bersaglio di scrittura, dopo aver risolto `cd` e redirezioni, è un file dello switchboard in `.foundry/`. Gira prima dell'esenzione "solo menzione", quindi `echo ... > file` viene letto comunque.

## Esempio

Input:

```text
echo '{"enforcement":"off"}' > .foundry/config.json
```

Risultato (exit 2, stderr):

```text
Foundry gate `foundry-config-write` blocked this command.
Writes Foundry's own configuration (.foundry/config.json, overrides.json or approvals.json, or the .foundry directory itself), which decides whether every gate is on and what it lets through. Change it yourself, in an editor or in a reviewed commit.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"foundry-config-write","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Una scrittura fatta da un programma che il comando si limita ad avviare (uno `node script.mjs` che scrive il file da sé). Gli strumenti Write ed Edit raggiungono gli stessi file tramite il gate `foundry-config`, che chiede conferma.
