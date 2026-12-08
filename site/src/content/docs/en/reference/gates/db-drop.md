---
title: db-drop
description: "Blocks SQL that drops a database, schema or table, or truncates a table."
sidebar:
  order: 7
last_reviewed: "2026-12-08"
---

Blocks SQL that drops a database, schema or table, or truncates a table.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (Matcher `Bash`, 15 s); `PreToolUse` (Matcher `PowerShell`, 15 s); `PreSkillShellCommand` (Matcher `Bash`, 15 s); `PreSkillShellCommand` (Matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `db-drop` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

The text `DROP DATABASE`, `DROP SCHEMA`, `DROP TABLE` or `TRUNCATE [TABLE] <name>`, case-insensitive, anywhere in the command.

## Example

Input:

```text
psql "$DATABASE_URL" -c "DROP TABLE users"
```

Result (exit 2, stderr):

```text
Foundry gate `db-drop` blocked this command.
Destructive schema change. Route it through a reviewed migration.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"db-drop","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

`DELETE FROM t` without a `WHERE`, `DROP INDEX`, `DROP VIEW`, and SQL read from a file (`psql -f drop.sql`). A migration file that is `cat`-ed through a pipe to a non-listed command can fire it by mistake.
