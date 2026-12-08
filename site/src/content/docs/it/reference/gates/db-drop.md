---
title: db-drop
description: "Blocca SQL che elimina database, schema o tabelle, o svuota una tabella."
sidebar:
  order: 7
last_reviewed: "2026-12-07"
---

Blocca SQL che elimina database, schema o tabelle, o svuota una tabella.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `db-drop` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

Il testo `DROP DATABASE`, `DROP SCHEMA`, `DROP TABLE` o `TRUNCATE [TABLE] <nome>`, senza distinguere maiuscole, in qualsiasi punto del comando.

## Esempio

Input:

```text
psql "$DATABASE_URL" -c "DROP TABLE users"
```

Risultato (exit 2, stderr):

```text
Foundry gate `db-drop` blocked this command.
Destructive schema change. Route it through a reviewed migration.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"db-drop","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

`DELETE FROM t` senza `WHERE`, `DROP INDEX`, `DROP VIEW` e SQL letto da file (`psql -f drop.sql`). Un file di migrazione passato con `cat` a un comando non elencato può farlo scattare per errore.
