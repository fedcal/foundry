# Parity analysis — graphify → Foundry project plugin `foundry-graph`

> Status: draft in progress (sections are added and committed one at a time).
> Prefix: `REQ-GRAPH`. Requirements are proposed, not decided, for ordering (Track V gate, D24).

## 1. Header

| Field | Value (verified 2026-12-08) |
|---|---|
| Source studied | graphify — Claude Code skill `~/.claude/skills/graphify/SKILL.md` (1,156 lines, `.graphify_version` = `0.8.25`) driving the Python package `graphifyy` (import name `graphify`) |
| Package not installed locally | `graphify` is not on PATH on this machine; nothing was executed from the package |
| Package metadata | PyPI JSON API `https://pypi.org/pypi/graphifyy/json`, retrieved 2026-12-08T09:18:01Z: latest `0.9.128` (uploaded 2026-12-07T23:15:50Z), 294 releases, `requires_python >=3.11.5,<3.15` |
| Repository (from PyPI `project_urls`) | `https://github.com/Graphify-Labs/graphify` |
| Licence of 0.8.25 (the installed skill version) | **MIT** — sdist `graphifyy-0.8.25.tar.gz` (sha256 `3894572f…0ae0430`), `PKG-INFO` `License: MIT License`, single `LICENSE` file (MIT) |
| Licence of 0.9.128 (latest) | **Apache-2.0** — `license_expression: Apache-2.0`; sdist (sha256 `ba0b6494…9061298`) ships `LICENSE` (Apache 2.0), `LICENSE-MIT` and a `NOTICE` stating the project was relicensed and that portions contributed earlier remain under MIT |
| Consequence for Foundry | No code or text is copied (brief rule 2), so neither licence's obligations are triggered. If any future Foundry asset were to *derive* from 0.9.x source, Apache-2.0 §4 (NOTICE retention, change notices) would apply — recorded as a rule in §4 (REQ-GRAPH-019) |
