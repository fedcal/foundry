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
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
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

**Heredoc bodies.** A heredoc body that is data is not read by this rule: `cat > notes.md <<'EOF'`, `cat <<'EOF' > file`, `tee file <<'EOF'`, a bare `> file <<'EOF'`, and a message built with `git commit -m "$(cat <<'EOF' … )"` or `gh pr create --body "$(cat <<'EOF' … )"`. This holds only when every other command of the same Bash call is one that cannot run text or a file: `cat`, `tee`, `echo`, `printf`, `cd`, `pwd`, `ls`, `mkdir`, `touch`, `cp`, `mv`, `rm`, `chmod`, `wc`, `head`, `tail`, `true`, `false`, `:`, `test`, `[`, `sleep`, `date`, `basename`, `dirname` (and, when the call redirects nothing to a file, `git add|commit|tag|status|diff|log|show|rev-parse|branch` and `gh issue|pr`). Where the body is written is still judged: by `protected-path`, by `foundry-config-write` and by the secret scan. In every other case the body is read as commands, as it was before: a heredoc fed to `bash`, `sh`, `zsh`, `ssh`, `sudo`, `python`, `node`, `psql`, `xargs`, `source` or any other program; a heredoc piped onward (`cat <<'EOF' | sh`); a heredoc inside `bash -c "$( … )"` or `eval "$( … )"`; a script written and run in the same call (`cat > run.sh <<'EOF'` then `bash run.sh`); a call that also holds a comment, a backtick, a variable assignment, a function, a process substitution, arithmetic or a command that is not on the list; a delimiter that is not one plain word; and an unquoted delimiter (`<<EOF`) whose body holds a `$`, a backtick or a backslash, because the shell expands such a body. PowerShell has no heredoc and is not affected.
