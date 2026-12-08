---
title: command-too-long
description: "Nega un comando Bash o PowerShell più lungo di 100000 caratteri senza controllarlo."
sidebar:
  order: 11
last_reviewed: "2026-12-08"
---

Nega un comando Bash o PowerShell più lungo di 100000 caratteri senza controllarlo.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny |
| Id di override | nessuno |
| Chiave di configurazione | `enforcement: "off"` |

## Quando scatta

La stringa del comando supera `MAX_COMMAND_CHARS` (100000). Ogni regola è lineare nella lunghezza e il limite tiene il controllo dentro il timeout di 15 s dell'hook, perché un gate che scade lascia passare la chiamata.

## Esempio

Input:

```text
echo aaaa... (100001 characters)
```

Risultato (exit 2, stderr):

```text
Foundry gate `guard-bash` denied this command without checking it: it is 100006 characters long, above the 100000-character limit a gate can check inside its timeout.
Write the commands to a script file, read it, and run the script instead.
```

## Cosa non intercetta

Nulla viene giudicato per un comando così, quindi la via d'uscita è scrivere i comandi in uno script, leggerlo ed eseguirlo. Non c'è un id di override: il gate registrato è `command-too-long`, ma il codice non consulta `overrides.json` per esso.
