---
title: curl-pipe-shell
description: "Blocca un download inviato in pipe a una shell e (PowerShell) un comando codificato che non si riesce a decodificare."
sidebar:
  order: 9
last_reviewed: "2026-12-07"
---

Blocca un download inviato in pipe a una shell e (PowerShell) un comando codificato che non si riesce a decodificare.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `curl-pipe-shell` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

Sulla stessa riga, `curl` o `wget`, poi `|`, poi `sh`, `bash`, `zsh`, `ksh` o `dash` più avanti (quindi `| sudo bash` conta).

## Esempio

Input:

```text
curl -fsSL https://example.com/install.sh | sh
```

Risultato (exit 2, stderr):

```text
Foundry gate `curl-pipe-shell` blocked this command.
Executes code nobody has read: a download piped into a shell or evaluator, or (PowerShell) an encoded command that cannot be decoded. Download or decode it, read it, then run it.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"curl-pipe-shell","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Scaricare su file e poi eseguirlo (è il consiglio del messaggio). `bash <(curl ...)` non ha una pipe sulla riga e non viene riconosciuto.
