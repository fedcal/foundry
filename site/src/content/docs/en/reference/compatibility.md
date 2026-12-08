---
title: Compatibility
description: Which Claude Code version Foundry targets, which plugin schema fields it depends on, and how to check your setup.
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

## Requirements

| Requirement | Version | What happens below it |
|---|---|---|
| Claude Code, verified | **2.1.332** | Every hook, manifest and agent field Foundry uses was checked against this binary. CI pins it |
| Claude Code, `onFailure: "block"` | **2.1.295** | Every gate entry in `hooks.json` sets it so that a crash or timeout denies the call. Behaviour below 2.1.295 is unverified: if the runtime ignores the key, a gate that crashes or outlasts its timeout lets the call through |
| Claude Code, `PreSkillShellCommand` | **2.1.332** | Below it the entry is ignored with a warning, the other hooks still load, and a shell command that a skill injects while loading runs with no hook (traced on 2.1.330; older versions were not traced) |
| Claude Code, headless `ask` | measured on **2.1.337** | In `claude -p` with `default` or `dontAsk` permission mode, every `ask` from a hook (protected path, read-before-write, connector gate) is turned into a denial. `bypassPermissions` was not measured |
| Node.js | **22 or later**, on the `node` that PATH resolves | Every hook entry runs `node` from PATH. If it cannot start, every gated call (Bash, PowerShell, Write, Edit, NotebookEdit, `mcp__*`) is blocked in every project, initialised or not; recover by disabling the plugin with `/plugin`. `foundry doctor` checks the runtime first |
| `superpowers` | optional | Today Foundry delegates some skills to it when it is installed and degrades when it is absent. This dependency is being removed |

There are no other runtime dependencies. `npm install` is never required to use Foundry: every
executable file uses only the Node.js standard library.

### Supported Node.js lines

<!-- gen:node -->
| Node line | Codename | Status on the retrieval date | End of life |
|---|---|---|---|
| `22` | Jod | maintenance LTS | 2027-04-30 |
| `24` | Krypton | maintenance LTS | 2028-04-30 |
| `26` | Lithium | active LTS | 2029-04-30 |

Foundry's floor is Node 22, the oldest line listed. Source: `scripts/data/node-lts.json`, retrieved 2026-11-30 from the Node.js release schedule (commit `6065a83`). The file expires 2027-04-22: Node 27 enters Current on 2027-04-22 and Node 22 reaches end of life on 2027-04-30; re-read the schedule before either date. CI runs every line in the table. Lines up to and including 26 follow the older schedule. From Node 27, From Node 27 onwards a new release line is branched from main once a year, in October, and receives Alpha releases for six months.
<!-- /gen:node -->

### Versions that were checked

These Claude Code versions were checked. The floors above come from the documentation or from one measurement, not from a range test:

| Version | What was checked | When |
|---|---|---|
| 2.1.247 | The plugin schema, read from the official documentation while the design was written | 2026-08-27 |
| 2.1.250 | The `AUTHORING.md` component schemas and hook contract, against the installed binary | 2026-08-28 |
| 2.1.330 | The plugin loader's handling of the unknown `PreSkillShellCommand` key, traced in the binary | Recorded in the 0.2.1 changelog |
| 2.1.332 | The 34-event hook set, against the binary and the hooks reference | 2026-11-29 |
| 2.1.332 | `AUTHORING.md` §1 re-verified against the binary: hook event enum, hook input and output schemas (`PostToolUse` `decision: "block"` and `updatedToolOutput`), the `SessionEnd` budget function, the subagent tool deny-set (`TaskOutput` removed; `propose_skills` and `WaitForMcpServers` added), and the agent, skill and manifest fields added since 2.1.250. `claude plugin validate --strict` passed on every plugin and on the marketplace | 2026-11-30 |

The header of `AUTHORING.md` states the 2.1.332 verification date and method; 2.1.250 is the earlier baseline. Versions between and
before these four were not checked.

The `PreSkillShellCommand` gate, which applies `guard-bash` to commands that skills inject while
they load, needs Claude Code **2.1.332 or later**. On older runtimes the entry is ignored with a
warning and the other hooks still load (traced on 2.1.330; earlier versions were not traced).
Injected commands stay ungated there. CI validates manifests with Claude Code 2.1.332.

## Schema fields Foundry depends on

Foundry does not use the whole plugin schema. It uses these parts, and a Claude Code version
missing any of them will not run it correctly.

| Field or feature | Where | Why Foundry needs it |
|---|---|---|
| `dependencies` in `plugin.json` | every vertical | Each vertical declares `foundry-core`, so installing one pulls the kernel |
| `bin/` added to PATH | `foundry-core` | Puts `bin/foundry.mjs` within reach. Claude Code adds the directory, not a shim, so the name on PATH is `foundry.mjs` — see [CLI](/foundry/en/reference/cli/) |
| `mcpServers` merged from `.mcp.json` | `foundry-core` | Registers the `foundry` MCP server |
| `hooks` merged from `hooks/hooks.json` | `foundry-core` | Registers the fourteen hook scripts |
| `workflows/` | `foundry-core` | Three dynamic workflows |
| `outputStyles` from `output-styles/` | `foundry-core` | Three output styles |
| `metadata` free-form object | every plugin | Carries `foundry.vertical` and `foundry.contracts` |
| `defaultEnabled` | every plugin | `true` on the kernel, `false` on every vertical |
| Agent `effort` | every agent | Effort routing is half the token economy |
| Agent `isolation: worktree` | ops, research | Parallel writers need isolated checkouts |
| Agent `memory: project` | most agents | Persistent cross-session agent memory |
| Skill `context: fork` and `agent:` | `compliance-scan` and others | Runs a skill through a named agent in its own context |
| Skill `disable-model-invocation` | `foundry-init` | User-invocable only |
| Hook `if` conditions | authoring contract | Documented for asset authors |
| `SubagentStop` hook event | `foundry-core` | The context firewall |
| `${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_PLUGIN_DATA}`, `${CLAUDE_PROJECT_DIR}` | hooks, `.mcp.json` | Path resolution |

The MCP server declares protocol version `2025-06-18` and implements `initialize`, `ping`,
`tools/list`, `tools/call`, `resources/list` and `resources/read`. It does not implement prompts,
sampling or subscriptions.

## How to check

### Claude Code

```
/help
```

The version is shown in the header. Foundry is verified against 2.1.332.

### Node.js

```bash
node --version
```

CI tests every supported Node LTS line (`scripts/data/node-lts.json`) on Linux, macOS and Windows. If this prints anything below `v22`, the CLI, the hooks and the MCP server were
not tested on your version and may fail. Nothing else in Foundry depends on Node.

### Foundry itself

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/foundry.mjs" doctor
```

`foundry` is not itself a command on PATH: Claude Code adds the plugin's `bin/` directory without
creating a shim, so the executable is `foundry.mjs`. Call it explicitly with
`node "${CLAUDE_PLUGIN_ROOT}/bin/foundry.mjs" doctor`, or alias it. If even that fails,
`foundry-core` is not installed — restart Claude Code or run `/reload-plugins`.

`foundry doctor` checks state, memory, runbooks, overrides and blackboard artifacts, and exits
non-zero if anything fails. See [CLI](/foundry/en/reference/cli/) for the full check list.

### Plugins and MCP

```
/plugin
```

Lists installed plugins and whether each is enabled. `foundry-core` should be present and enabled;
every vertical you installed should be listed with `foundry-core` satisfied as a dependency.

```
/mcp
```

Should list a server named `foundry`. If it is missing, `.mcp.json` was not merged — check that
`foundry-core` is enabled, not merely installed.

### Assets, if you are contributing

```bash
node scripts/validate-assets.mjs
```

Validates every asset against `AUTHORING.md`, including the model and effort enums and the
500-line skill body limit.

## Versioning

**Plugin versions move in lockstep** from `0.2.1`: every plugin manifest and the marketplace entry
carry the same number, and one tag `vX.Y.Z` covers the repository. Before that, versions moved
independently: `0.2.0` had `foundry-core` at `0.2.0` and the verticals at `0.1.1`. Every milestone is
a patch release; a minor release happens only when a roadmap phase is complete. Read a plugin's own
`.claude-plugin/plugin.json` when in doubt.

Every vertical declares `"dependencies": [{ "name": "foundry-core", "version": "^0.2.0" }]`. The
caret on a `0.x` version pins the **minor**, so `^0.2.0` means `>=0.2.0 <0.3.0`: a vertical pinned
to `^0.1.0` is **not** satisfied by a `0.2.0` kernel. All twelve verticals once declared `^0.1.0`
after the kernel moved to `0.2.0`, which is why the ranges are stated here explicitly.

Contracts are versioned independently of the plugins, by filename: `finding.v1`, `adr.v1` and so
on. A breaking change to a contract adds `*.v2` and leaves `*.v1` in place, so an older agent keeps
validating. `handoff.v2` is the first instance: it widened a required, closed `status` enum, which
cannot be done in place without making every consumer written against the three original values
silently take its default branch.

## Known limits

- Foundry's hook contract was re-verified against the 2.1.332 binary on 2026-11-30 (first verified
  against 2.1.250 on 2026-08-28). A newer Claude Code that changes hook payload field names — `last_assistant_message`, `transcript_path`, `worktree_path`,
  `reason`, `agent_type` — would degrade the gates that read them. A gate whose input is unreadable now denies the call (fail closed) in an initialised project and says the input was unreadable; the context and ledger hooks return no opinion.
- The `Stop` gate parses the transcript file as JSON lines. A change to that format disables the
  gate rather than breaking the session.
- Foundry registers no `WorktreeCreate` hook, so nothing links Foundry state into a worktree.
  Committed `.foundry/` content arrives through git; `.foundry/blackboard/` is gitignored and
  therefore per-worktree. `.worktreeinclude` copies file by file and skips symlinks, so a listed
  directory containing any arrives incomplete.
- Foundry is an independent open source project. It is not affiliated with, endorsed by, or
  sponsored by Anthropic, and it makes no guarantee about future Claude Code releases.
