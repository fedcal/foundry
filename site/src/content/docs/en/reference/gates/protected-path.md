---
title: protected-path
description: "Asks you to confirm a write to CI workflows, lockfiles, applied migrations, or the lint, formatter and coverage configs."
sidebar:
  order: 15
last_reviewed: "2026-12-07"
---

Asks you to confirm a write to CI workflows, lockfiles, applied migrations, or the lint, formatter and coverage configs.

## At a glance

| | |
|---|---|
| Hook script | `guard-write.mjs` |
| Registered on | `PreToolUse` (matcher `Write|Edit|NotebookEdit`, 15 s) |
| Decision | ask at `gate` and at `warn` |
| Override id | `protected-path` in `.foundry/overrides.json`, with a reason and an expiry date |
| Config switch | `protectedPaths: []` |

## When it fires

The target path, resolved against every governing `.foundry/` root and through symlinks, matches a glob of `protectedPaths` in `.foundry/config.json`. Matching is case-folded on macOS and Windows. The default list is `DEFAULT_PROTECTED_PATHS` in `lib/foundry.mjs`: `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `db/migrations/**`, the three `.foundry/*.json` switchboard files, and the lint, formatter and coverage-threshold config files (`**/.eslintrc*`, `**/eslint.config.*`, `**/ruff.toml`, `**/.prettierrc*`, `**/biome.json`, `**/.coveragerc`, `**/jest.config.*`, `**/vitest.config.*` and others).

## Example

Input:

```text
Write .github/workflows/ci.yml
```

Result (exit 0, stdout):

```text
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"ask","permissionDecisionReason":"`.github/workflows/ci.yml` matches the protected pattern `.github/workflows/**`.\nChanges here affect CI, dependency integrity, applied migrations or the checks that judge the code (lint, format, coverage thresholds). Confirm this is intended."}}
```

## Does not catch

A `protectedPaths` set in `config.json` replaces the default list, it does not extend it. Manifests such as `package.json` and `pyproject.toml` are not listed on purpose. Writes made through Bash (`sed -i`, `tee`) are not seen by this gate.
