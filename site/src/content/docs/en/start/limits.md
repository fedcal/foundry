---
title: Limits
description: What Foundry's gates enforce, what they cannot see, the known ways around them, and what Foundry is not. Read it before you rely on a gate.
sidebar:
  order: 5
last_reviewed: "2026-12-05"
---

Foundry applies a fixed set of rules through Claude Code hooks. This page states where those rules
stop. The list of bypass classes was last reviewed on 2026-12-05; the security fixes in commits
`fdbe3cf`, `c1ea8c2` and `e42bd85` that day show that the surface is still being closed.

## Which rules are applied

Foundry enforces its own gates: the completion-claim gate, the destructive-command rules, the
secret detectors, the protected-path escalation, the subagent return budget and contract validation
on `blackboard_write`. It does not turn arbitrary text in your `CLAUDE.md`, a skill or a rules
file into an enforced rule. A few gates are configurable (`protectedPaths`, `connectors.toolClasses`
and overrides); the rest are fixed. [Gates](/foundry/en/concepts/gates/) lists each one.

## File writes through the shell: what is judged, and what is not

Claude Code's auto and bypassPermissions modes route many edits through Bash
([anthropics/claude-code#89251](https://github.com/anthropics/claude-code/issues/89251), open),
where a hook on the Write and Edit tools never fires. Since milestone M82 on the
[roadmap](https://github.com/fedcal/foundry/blob/main/ROADMAP.md), the secret and protected-path
checks also judge a shell write **when its target and its content can be read from the command
string**: a redirection, `tee`, `sed -i`, `perl -i`, `cp`, `mv`, `install`, `dd of=`, a heredoc,
`echo` or `printf`, with `cd`, quotes and globs resolved, and the PowerShell write cmdlets.

This was measured on a corpus of 126 forms, labelled before any run, on 2026-12-07 on one macOS
machine: 55 of 55 judgeable protected-path forms escalate and 22 of 22 judgeable secret forms are
denied (0 and 0 before the change). The Linux and Windows legs of the test matrix had not run when
this was written.

It is not judged when the command string does not say what is written:

- **A child process.** `npm install`, `make`, a script, an interpreter running a file
  (`node scripts/gen-workflows.js`), a container. No hook sees what they write.
- **Another program's inline code**, such as `python3 -c`, `node -e`, `awk`, `find -exec`,
  `xargs` or `eval`.
- **A target or content held in a variable or produced by a command**, such as `> "$OUT"` or
  `echo "$CONTENT" > file`.
- **Files that are not named**: a recursive copy, an archive, a patch, a rename of a directory.
- **PowerShell** forms other than the write cmdlets and redirections, such as
  `[IO.File]::WriteAllText(…)` or `Invoke-WebRequest -OutFile`.

[Gates](/foundry/en/concepts/gates/) lists all 36 residual forms of the corpus. The read-before-write
rule is not applied to shell writes.

## Known bypass classes

Each limit below names where the behaviour is documented.

- **Pattern matching on raw text.** The Bash rules match patterns on the command string, not a
  parsed shell. A variable, an alias, a heredoc or other indirection can evade a rule, and prose
  that looks like a command can trigger one. This was seen when a shell heredoc that contained
  a destructive-command example was blocked by `rm-recursive-force`. See [Gates](/foundry/en/concepts/gates/).
- **Skill-injected commands.** Commands a skill injects while it loads run ungated on Claude Code
  older than 2.1.332. Injected commands that run through PowerShell on Windows are not gated today.
  See [Hooks](/foundry/en/reference/hooks/).
- **The completion-claim gate is narrow.** It fires only on a fixed list of claim phrases, so a
  bare "Done." passes. It accepts any test, build or lint command that did not return an error in
  that turn, so a passing lint satisfies it. It reads at most the last 400 transcript lines, and it
  abstains when the transcript cannot be read. It cannot tell whether the tests that ran cover the
  change. See [Gates](/foundry/en/concepts/gates/).
- **The secret gate covers ten formats.** Files ending `.example`, `.sample` or `.template` are
  skipped, three AWS documentation values are allowlisted, and `secretScan: false` turns every
  detector off. A secret in another format passes.
- **Gates can be disabled by design.** `enforcement: off` and `.foundry/overrides.json` exist on
  purpose. A user switching off their own gates is documented behaviour.
- **If `node` cannot start, every gated call is blocked.** The gates run `node` from your `PATH`.
  [Hooks](/foundry/en/reference/hooks/) describes the recovery.
- **Child processes.** A process that a command starts can write files that no hook sees.

Hooks are a seatbelt, not a sandbox. If you need isolation, run Claude Code in a container or a
virtual machine.

## What Foundry is not

- **Not a sandbox.** See the bypass classes above.
- **Not a measurement of better work.** The outcome evaluation is designed and has not been run.
  This site makes no claim that Foundry produces better, faster or safer results.
- **Not multi-harness.** It targets Claude Code only. For Cursor, Codex or Gemini CLI, use ECC or
  [superpowers](https://github.com/obra/superpowers).
- **Not a prompt library.** For a large catalogue to copy from, ECC is larger.
- **Not a replacement** for superpowers, Anthropic's plugins or your `CLAUDE.md`. It composes with them.
- **Not a certifier.** No pack, check or agent says "compliant". They report evidence or `undetermined`.
- **Not hosted, and no telemetry.** Nothing leaves your machine.
- **Not backed by a team.** One maintainer maintains it, so the bus factor is one.
- **Not affiliated with Anthropic.**
