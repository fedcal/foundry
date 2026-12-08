# Proposal: repository "About" text

Status: proposal, not applied. A maintainer applies it by hand; this change does not call `gh`.

## Proposed description

```text
Claude Code plugins whose hooks enforce a fixed set of gates: no completion claim without a passing test, build or lint run, schema-checked agent handoffs, secret and protected-path guards. 13 plugins, 81 agents, 84 skills, governed memory and an MCP server. Not foundry-rs.
```

Length: 274 characters (GitHub allows 350).

## What changed against the current text

The current description (read with `gh repo view fedcal/foundry --json description` on 2026-12-08)
is accurate: 13 plugins, 81 agents and 84 skills match the tree. The only change is the closing
"Not foundry-rs." It separates this repository from
[foundry-rs/foundry](https://github.com/foundry-rs/foundry), the Ethereum toolkit that shares the
name (recorded as R25 in `ROADMAP.md`).

## Counts: re-check on every release

```bash
ls plugins | wc -l
ls -d plugins/*/agents/* | wc -l
ls -d plugins/*/skills/* | wc -l
```

## Unchanged settings

- Homepage: `https://fedcal.github.io/foundry`
- Topics: the 18 current ones.
- Licence: Apache-2.0.

## Command that applies it

Run by a maintainer, after review:

```bash
gh repo edit fedcal/foundry --description "<the text above>"
```
