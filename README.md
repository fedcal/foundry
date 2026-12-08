<div align="center">

# Foundry

**Rules applied, not suggested.**

Foundry is a set of Claude Code plugins. Its hooks enforce a fixed set of gates: a completion
claim with no passing test, build or lint run is denied, and a handoff between agents that fails
its JSON Schema is rejected.

[Limits](https://fedcal.github.io/foundry/en/start/limits/) ·
[Documentation](https://fedcal.github.io/foundry) ·
[Quickstart](https://fedcal.github.io/foundry/en/start/quickstart/) ·
[Italiano](./README.it.md) ·
[Authoring contract](./AUTHORING.md)

[![Validate](https://github.com/fedcal/foundry/actions/workflows/validate.yml/badge.svg)](https://github.com/fedcal/foundry/actions/workflows/validate.yml)
[![Licence](https://img.shields.io/badge/licence-Apache--2.0-blue.svg)](./LICENSE)

</div>

---

> **What "applied" means, and where it stops.** Foundry enforces its own gates, listed below. It
> does not turn the text of your `CLAUDE.md` into rules. The secret and protected-path gates cover
> the Write and Edit tools and, since milestone M82 (see the [changelog](./CHANGELOG.md)), a file
> written through the shell when the command itself names the target and the content (`sed -i`, a
> heredoc, `tee`, a redirection): 55 of 55 such protected-path forms and 22 of 22 secret forms of a
> published corpus, measured on one macOS machine. A write made by a child process (`npm install`,
> a script, `make`), by another program's inline code, or through a variable is not judged, and
> Claude Code's auto and bypassPermissions modes route many edits through the shell
> ([anthropics/claude-code#89251](https://github.com/anthropics/claude-code/issues/89251), open).
> Hooks are a seatbelt, not a sandbox. Read the [Limits](https://fedcal.github.io/foundry/en/start/limits/).

## Why

Claude Code users report that a mandatory `CLAUDE.md` rule does not reliably stop the behaviour it
names ([anthropics/claude-code#65961](https://github.com/anthropics/claude-code/issues/65961)).
A prompt asks. A hook runs on every tool call or turn, whether or not the model remembers the
prompt.

## The rules Foundry applies

| Rule | Hook | What it does, and what it cannot know |
|---|---|---|
| Verify before claiming | `Stop` gate | Denies a final message that claims completion ("all tests pass", "fixed the bug", "ready to ship" and a fixed list of similar phrases) when no test, build or lint command succeeded in that turn. A bare "Done." does not trigger it. A passing lint satisfies it. It cannot tell whether the tests that ran cover the change. |
| Handoffs match a contract | `blackboard_write` and a `PostToolUse` hook | `blackboard_write` validates an artifact against its versioned JSON Schema before writing it and returns the error to the author. |
| Bounded subagent returns | `SubagentStop` gate | Rejects a subagent reply over the handoff token budget and asks for an artifact path instead. |
| No destructive commands, no secrets in files | `PreToolUse` gates | Named Bash rules (`rm-recursive-force`, `git-push-force` and others) match patterns on command text. Ten secret formats are detected on Write and Edit, and in the content a shell command writes inline (`echo`, `printf`, a heredoc). Content a shell command takes from a variable, a file or a child process is not seen. |

The tests for these gates are in [`hooks.test.mjs`](./plugins/foundry-core/test/hooks.test.mjs).
Each gate states its limits on the [Limits page](https://fedcal.github.io/foundry/en/start/limits/).

## Who it is for

- Developers who run Claude Code on a repository with tests, review the agent's work by hand
  today, and want a hook to deny an unverified "done".

## Not for

- Anyone who needs Cursor, Codex, Gemini CLI or Copilot. Foundry targets Claude Code only. Use
  [superpowers](https://github.com/obra/superpowers) or ECC for other harnesses.
- Anyone who needs a sandbox or a certified control. Use a container or a VM.
- Anyone who needs more than one maintainer behind a tool. Foundry has one.
- Anyone who wants proof that sessions produce better work. The outcome eval is designed and has
  not been run.

## Install

```bash
/plugin marketplace add fedcal/foundry
/plugin install foundry-core@foundry
/plugin install foundry-dev@foundry
/plugin enable  foundry-dev@foundry
/plugin install foundry-quality@foundry
/plugin enable  foundry-quality@foundry
```

`foundry-core` is the kernel and is enabled on install. Every other plugin ships with
`defaultEnabled: false`, so install it and then enable it, or none of its agents and skills load.
Then run `foundry.mjs init` in your project; the [quickstart](https://fedcal.github.io/foundry/en/start/quickstart/)
walks through it and shows a gate firing. Claude Code puts each plugin's `bin/` directory on the
`PATH`, so the CLI answers to `foundry.mjs`; alias it to `foundry` if you prefer.

## What you get

<!-- count-exempt -->
Three plugins carry the showcase:

```
foundry-core      kernel: gates, contracts, governed memory, orchestration, MCP server, CLI
foundry-dev       architecture, protocols, integrations, security, UX/a11y, Angular, Spring, data
foundry-quality   test strategy, contract and E2E testing, performance, observability, SRE
```

Every other plugin is an extension: research, AI, data, ops, PMO, business, economics, legal,
growth and OSS governance. Nothing was removed; the
[Extensions page](https://fedcal.github.io/foundry/en/plugins/extensions/) lists them.
Every plugin declares `dependencies: [foundry-core]`, so installing one pulls the kernel.

Foundry also keeps governed memory (an index of at most 4000 tokens by default, the rest retrieved
on demand) and prints what a configuration costs with `foundry.mjs tokens`.

## How it works

### Governed memory

```
.foundry/
├── scratch/          T0  session-local, gitignored
├── memory/facts/     T1  atomic durable facts, one file each
├── memory/INDEX.md   T1  the only file loaded by default, capped at 4000 tokens by default (`indexTokenBudget`)
├── runbooks/         T2  procedures someone will repeat
└── blackboard/       ..  validated artifacts agents hand to each other
docs/adr/             T3  architecture decisions, permanent and public
```

Facts are written through the MCP tool `memory_write`, which deduplicates, assigns ids and
maintains supersedes chains. They are read through `memory_search`, which returns only what
matches. Nothing reads the fact files directly — that is the whole point.

### Contracts between agents

```jsonc
// .foundry/blackboard/audit/appsec-reviewer.json
{
  "schema": "review.v1",
  "producedBy": "appsec-reviewer",
  "target": "src/main/java/com/acme/auth",
  "dimension": "security",
  "verdict": "block",
  "summary": "One confirmed high finding: /api/login has no rate limit or lockout.",
  "findings": [
    {
      "schema": "finding.v1",
      "producedBy": "appsec-reviewer",
      "id": "F-1",
      "severity": "high",
      "title": "No lockout or rate limit on the login endpoint",
      "summary": "Credentials can be brute-forced at full request rate.",
      "failureScenario": "An attacker sends 10k requests/min to /api/login; no lockout occurs.",
      "confidence": "high",
      "standard": "OWASP ASVS 5.0 V6 Authentication; CWE-307"
    }
  ]
}
```

A review wraps its findings; each finding stands on its own contract. `failureScenario` is required
by the schema, so a finding without one is speculation and the contract refuses it — the agent gets
the validation error back and corrects itself, with no human in the loop.

### Orchestration

Three mechanisms, chosen deliberately rather than interchangeably:

- **in-session fan-out** for 2–6 specialists you want to steer between waves;
- **dynamic workflows** (`workflows/*.js`) when the item list is discovered at runtime — audit
  sweeps, migrations, per-file review — deterministic and rerunnable;
- **headless fan-out** (`claude -p`) for CI and work larger than one session's context.

Agents that write files concurrently run with `isolation: worktree`; read-only agents never do.

## Status

Pre-1.0 and maintained by one person. The repository's own test suite held 2164 passing tests and
0 failures on 2026-12-05 (`node --test 'plugins/*/test/*.test.mjs'`, macOS, Node v26). That shows the
gates do what they are coded to do. It does not show that they improve outcomes: no outcome run
exists. CI runs on Linux, Windows and macOS.

## Requirements

- Claude Code **2.1.332**, the runtime Foundry is verified against. Only 2.1.247, 2.1.250, 2.1.330
  and 2.1.332 were ever checked, so no minimum version is claimed. Gating commands that skills
  inject while they load (`PreSkillShellCommand`) needs **2.1.332** or later; older versions run
  them ungated.
- Node.js **22+** for the kernel. There are no other runtime dependencies, and `npm install` is
  never required to use Foundry.
- Optional: [superpowers](https://github.com/obra/superpowers). Foundry delegates test-driven
  development, systematic debugging and completion verification to it, and degrades gracefully
  when it is absent.

## Contributing

Read [AUTHORING.md](./AUTHORING.md) first — it is normative, and CI enforces it. Then
[CONTRIBUTING.md](./CONTRIBUTING.md).

```bash
node scripts/validate-assets.mjs                    # every asset against AUTHORING.md
node --test 'plugins/*/test/*.test.mjs'  # unit tests, every plugin
cd site && npm ci && npm run build                  # the documentation site
```

## Licence

[Apache-2.0](./LICENSE). See [NOTICE](./NOTICE).

Foundry is an independent open source project. It is not affiliated with, endorsed by, or
sponsored by Anthropic.
