---
title: skill-shell-command
description: "Applies the Bash rules to a shell command a skill injects while it loads."
sidebar:
  order: 12
last_reviewed: "2026-12-08"
---

Applies the Bash rules to a shell command a skill injects while it loads.

## At a glance

| | |
|---|---|
| Hook script | `guard-bash.mjs` |
| Registered on | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decision | deny at `gate` and at `warn` |
| Override id | same id as the rule that fired |

## When it fires

On `PreSkillShellCommand` (Claude Code 2.1.332 and later), matcher `Bash` or `PowerShell`: the same script and rules as the PreToolUse gate, because PreToolUse never sees `` !`cmd` `` or a ```! block. The gate id in the metric and in the override is the rule that matched (for example `rm-recursive-force`); the message adds the skill name, cut to 80 characters of `[\w:.-]`.

## Example

Input:

```text
rm -rf build   (injected by skill "cleanup")
```

Result (exit 2, stderr):

```text
Foundry gate `rm-recursive-force` blocked a shell command that skill `cleanup` injected while loading.
Recursive forced delete. Delete specific paths, or move them to a scratch directory first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"rm-recursive-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Does not catch

It can deny but never prompt: at `enforcement: "warn"` the rules would ask on PreToolUse, but here `ask` is treated as deny by Claude Code, so the message says it is a deny. Commands a skill runs later through the Bash tool go through the PreToolUse gate instead.

**Heredoc bodies.** A heredoc body that is data is not read by this rule: `cat > notes.md <<'EOF'`, `cat <<'EOF' > file`, `tee file <<'EOF'`, a bare `> file <<'EOF'`, and a message built with `git commit -m "$(cat <<'EOF' … )"` or `gh pr create --body "$(cat <<'EOF' … )"`. This holds only when every other command of the same Bash call is one that cannot run text or a file: `cat`, `tee`, `echo`, `printf`, `cd`, `pwd`, `ls`, `mkdir`, `touch`, `cp`, `mv`, `rm`, `chmod`, `wc`, `head`, `tail`, `true`, `false`, `:`, `test`, `[`, `sleep`, `date`, `basename`, `dirname` (and, when the call redirects nothing to a file, `git add|commit|tag|status|diff|log|show|rev-parse|branch` and `gh issue|pr`). Where the body is written is still judged: by `protected-path`, by `foundry-config-write` and by the secret scan. In every other case the body is read as commands, as it was before: a heredoc fed to `bash`, `sh`, `zsh`, `ssh`, `sudo`, `python`, `node`, `psql`, `xargs`, `source` or any other program; a heredoc piped onward (`cat <<'EOF' | sh`); a heredoc inside `bash -c "$( … )"` or `eval "$( … )"`; a script written and run in the same call (`cat > run.sh <<'EOF'` then `bash run.sh`); a call that also holds a comment, a backtick, a variable assignment, a function, a process substitution, arithmetic or a command that is not on the list; a delimiter that is not one plain word; and an unquoted delimiter (`<<EOF`) whose body holds a `$`, a backtick or a backslash, because the shell expands such a body. PowerShell has no heredoc and is not affected.
