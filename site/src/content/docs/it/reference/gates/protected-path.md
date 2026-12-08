---
title: protected-path
description: "Chiede conferma per una scrittura su workflow CI, lockfile, migrazioni applicate o configurazioni di lint, formatter e coverage."
sidebar:
  order: 15
last_reviewed: "2026-12-07"
---

Chiede conferma per una scrittura su workflow CI, lockfile, migrazioni applicate o configurazioni di lint, formatter e coverage.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-write.mjs` |
| Registrato su | `PreToolUse` (matcher `Write|Edit|NotebookEdit`, 15 s) |
| Decisione | ask con `gate` e con `warn` |
| Id di override | `protected-path` in `.foundry/overrides.json`, con motivo e data di scadenza |
| Chiave di configurazione | `protectedPaths: []` |

## Quando scatta

Il percorso di destinazione, risolto rispetto a ogni radice `.foundry/` che governa e attraverso i symlink, corrisponde a un glob di `protectedPaths` in `.foundry/config.json`. Il confronto ignora le maiuscole su macOS e Windows. L'elenco predefinito è `DEFAULT_PROTECTED_PATHS` in `lib/foundry.mjs`: `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `db/migrations/**`, i tre file `.foundry/*.json` dello switchboard e i file di configurazione di lint, formatter e soglie di coverage (`**/.eslintrc*`, `**/eslint.config.*`, `**/ruff.toml`, `**/.prettierrc*`, `**/biome.json`, `**/.coveragerc`, `**/jest.config.*`, `**/vitest.config.*` e altri).

## Esempio

Input:

```text
Write .github/workflows/ci.yml
```

Risultato (exit 0, stdout):

```text
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"ask","permissionDecisionReason":"`.github/workflows/ci.yml` matches the protected pattern `.github/workflows/**`.\nChanges here affect CI, dependency integrity, applied migrations or the checks that judge the code (lint, format, coverage thresholds). Confirm this is intended."}}
```

## Cosa non intercetta

Un `protectedPaths` in `config.json` sostituisce l'elenco predefinito, non lo estende. I manifest come `package.json` e `pyproject.toml` non sono elencati di proposito. Le scritture fatte con Bash (`sed -i`, `tee`) non sono viste da questo gate.
