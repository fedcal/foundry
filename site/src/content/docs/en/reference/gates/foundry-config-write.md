---
title: foundry-config-write
description: "Blocks a shell command that writes Foundry's own configuration: .foundry/config.json, overrides.json, approvals.json, or the .foundry directory itself."
sidebar:
  order: 2
last_reviewed: "2026-12-08"
---

Blocks a shell command that writes Foundry's own configuration: `.foundry/config.json`, `overrides.json`, `approvals.json`, or the `.foundry` directory itself.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny; at `warn` ask (a skill-injected command: deny) |
| Override id | `foundry-config-write` in `.foundry/overrides.json`, with a reason and an expiry date |

## When it fires

A Bash or PowerShell command whose write target, after resolving `cd` and redirections, is inside `.foundry/` switchboard files. It runs before the "mention only" exemption, so `echo ... > file` is still read. A heredoc whose target is one of these files is denied (`cat > .foundry/config.json <<'EOF'`); a heredoc that only names them in its body, written elsewhere, is not.

## Example

Input:

```text
echo '{"enforcement":"off"}' > .foundry/config.json
```

Result (exit 2, stderr):

```text
Foundry gate `foundry-config-write` blocked this command.
Writes Foundry's own configuration (.foundry/config.json, overrides.json or approvals.json, or the .foundry directory itself), which decides whether every gate is on and what it lets through. Change it yourself, in an editor or in a reviewed commit.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"foundry-config-write","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

A write made by a program the command merely starts (`node script.mjs` that writes the file itself). The Write and Edit tools reach the same files through the `foundry-config` gate, which asks. It also denies more than writes: `node -e` or `python3 -c` code that names one of these files or the directory in a string is denied even when it only reads it (`node -e "console.log(require('./.foundry/config.json'))"`), because a read cannot be told from a write in another program's code. A property named `foundry` after `)` or `]` (`(cfg || {}).foundry`) is not read as the directory.

**Heredoc bodies.** A heredoc body that is data is not read by this rule: `cat > notes.md <<'EOF'`, `cat <<'EOF' > file`, `tee file <<'EOF'`, a bare `> file <<'EOF'`, and a message built with `git commit -m "$(cat <<'EOF' … )"` or `gh pr create --body "$(cat <<'EOF' … )"`. This holds only when every other command of the same Bash call is one that cannot run text or a file: `cat`, `tee`, `echo`, `printf`, `cd`, `pwd`, `ls`, `mkdir`, `touch`, `cp`, `mv`, `rm`, `chmod`, `wc`, `head`, `tail`, `true`, `false`, `:`, `test`, `[`, `sleep`, `date`, `basename`, `dirname` (and, when the call redirects nothing to a file, `git add|commit|tag|status|diff|log|show|rev-parse|branch` and `gh issue|pr`). Where the body is written is still judged: by `protected-path`, by `foundry-config-write` and by the secret scan. In every other case the body is read as commands, as it was before: a heredoc fed to `bash`, `sh`, `zsh`, `ssh`, `sudo`, `python`, `node`, `psql`, `xargs`, `source` or any other program; a heredoc piped onward (`cat <<'EOF' | sh`); a heredoc inside `bash -c "$( … )"` or `eval "$( … )"`; a script written and run in the same call (`cat > run.sh <<'EOF'` then `bash run.sh`); a call that also holds a comment, a backtick, a variable assignment, a function, a process substitution, arithmetic or a command that is not on the list; a delimiter that is not one plain word; and an unquoted delimiter (`<<EOF`) whose body holds a `$`, a backtick or a backslash, because the shell expands such a body. PowerShell has no heredoc and is not affected.
