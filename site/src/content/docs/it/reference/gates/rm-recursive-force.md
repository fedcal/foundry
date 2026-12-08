---
title: rm-recursive-force
description: "Blocca rm con un'opzione ricorsiva e una di forza insieme."
sidebar:
  order: 3
last_reviewed: "2026-12-08"
---

Blocca `rm` con un'opzione ricorsiva e una di forza insieme.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `rm-recursive-force` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

Ogni segmento `rm` con `-r`/`-R`/`--recursive` e `-f`/`--force`, in qualsiasi ordine, in un gruppo (`-rf`) o separate, anche dopo gli operandi (`rm ./build -rf`). Vengono letti anche `sh -c "rm -rf /"` e `$(...)`.

## Esempio

Input:

```text
rm -rf build dist
```

Risultato (exit 2, stderr):

```text
Foundry gate `rm-recursive-force` blocked this command.
Recursive forced delete. Delete specific paths, or move them to a scratch directory first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"rm-recursive-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Cancellazioni fatte con altri strumenti (`find . -delete`, `rsync --delete`; `git rm -rf` è letto come `git`, non `rm`) e `rm -r` senza `-f`.
