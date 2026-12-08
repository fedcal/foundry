# Competitors and how they communicate their presence (market-presence analysis)

Status: DRAFT 1 (inventory and raw evidence). Sections 4-7 follow in later commits.

## 1. Header

| Field | Value |
|---|---|
| Question (maintainer, 2026-12-08) | "Are there plugins on the market similar to mine? How do they communicate their presence? How do they differ?" |
| Date of all runtime retrievals | 2026-12-08 (UTC 08:16 onward) unless a row says otherwise |
| Method | `gh api repos/<r>` (stars, forks, open issues, created, pushed, licence, topics, homepage), `gh api repos/<r>/readme` raw, `gh search repos`, `gh api search/repositories?q=topic:`, HN Algolia API (`hn.algolia.com/api/v1/search`), `curl` of `code.claude.com/docs/en/*`, local read of the Anthropic marketplace copy under `~/.claude/plugins/marketplaces/claude-plugins-official/` (synced 2026-12-08 09:12 local) |
| Not covered here | catalogue contents of superpowers, ECC, alirezarezvani/claude-skills (other analyses); this file covers their market presence only |
| Rule | Nothing from recall. Anything not retrieved is marked "not retrieved". Counts are star counts on the retrieval date, which move daily. Descriptions of other projects are in my own words; short quotes are limited to taglines. |
| Foundry baseline | `fedcal/foundry`: 0 stars, 0 forks, 6 open issues, created 2026-09-03, pushed 2026-12-08, Apache-2.0, 18 topics, homepage `https://fedcal.github.io/foundry`, 11 releases (`gh api repos/fedcal/foundry`), marketplace version 0.2.9. |

Prior work not repeated: `.foundry/scratch/positioning-2026-12-05/positioning.md` section 4 (alternatives table) and `user-pain-evidence.md`. This file adds what that table marked "unverified" (BMAD, spec-kit, native memory, hookify/security-guidance contents) and the whole communication dimension.

## 2. Finding that governs the rest

The sentence Foundry's positioning candidate A rests on (rules in CLAUDE.md that are only advice become enforced by hooks) is already the main promise of at least six public projects found on 2026-12-08, some with measured numbers and larger audiences than Foundry's (0 stars). Section 3.1 lists them. Anthropic's own documentation states the premise ("CLAUDE.md is context, not enforced configuration; use settings for technical enforcement"), which validates the problem and also removes it as a differentiator: it is common knowledge. Foundry's defensible ground is therefore not the premise but (a) the set (handoff schemas, memory, runbooks, gates together), (b) published, measured, honest limits and outcomes (M83, M84, M89), and (c) a pre-registered evaluation. None of those exists yet as a published artefact (0 run files today per M84 text).

## 3. Retrieved evidence

### 3.1 Direct competitors: enforcement through hooks / guardrails

Raw metadata, all from `gh api repos/<r>` on 2026-12-08.

| Project | Stars | Forks | Created | Last push | Licence | One-sentence claim (tagline, shortened) |
|---|---:|---:|---|---|---|---|
| Dicklesworthstone/destructive_command_guard (dcg) | 6,414 | 274 | 2026-01-07 | 2026-12-08 | custom ("NOASSERTION" in API; badge says custom) | Hook that blocks destructive commands before execution across many agents |
| kenryu42/claude-code-safety-net | 2,196 | 106 | 2025-12-25 | 2026-12-08 | MIT | Plugin that blocks destructive git/filesystem commands and secret access; parses what the command does |
| Cygnux-Labs/Tracekit | 1,014 | 173 | 2026-09-26 | 2026-12-07 | MIT | "Proof of what your AI agents actually did": pre-call checks plus signed tamper-evident log |
| duriantaco/skylos | 962 | 75 | 2025-04-28 | 2026-12-08 | Apache-2.0 | CLI and PR gate checking what coding agents changed before merge |
| coldteadotai/abide | 636 | 48 | 2026-09-18 | 2026-10-10 | MIT | Coding agents break your rules from the first edit; Abide catches them and makes the agent fix it |
| karanb192/claude-code-hooks | 594 | 52 | 2026-01-24 | 2026-12-01 | MIT | Guardrails for Claude Code and Codex: 22-plugin marketplace, guard-pack |
| me2resh/apexyard | 556 | 342 | 2026-04-05 | 2026-12-07 | MIT | Take agent-built code the last mile, safely to production (ticket, independent review, human merge gate) |
| rulebricks/claude-code-guardrails | 79 | 10 | 2026-01-15 | 2026-02-04 | MIT | Real-time guardrails via a hosted rules API; README now points to a commercial successor |
| tillmeier/claude-code-guardrails | 28 | 0 | 2026-08-31 | 2026-11-26 | MIT | Incident-derived hooks plus a plan/implement/verify/crosscheck loop |
| steward-kit/steward-kit | 0 | 0 | 2026-10-27 | 2026-10-27 | MIT | Twelve hooks that enforce the rules a CLAUDE.md only suggests, plus a free analyzer |
| brefledev/claudemd-prove-it | 2 | 0 | 2026-07-22 | 2026-11-24 | MIT | Audits which CLAUDE.md rules are actually backed by hooks or permissions |
| rohitayy/abide | 0 | 0 | 2026-07-06 | 2026-07-06 | MIT | Audits Claude Code transcripts against CLAUDE.md |
| nekocode/prompt-to-code-skill | 1 | 0 | 2026-07-05 | 2026-07-08 | none | Compiles CLAUDE.md rules into lint/hook/pre-commit enforcement |
| lliangcol/claude-md-governance | 0 | 0 | 2026-05-31 | 2026-07-30 | MIT | Keep CLAUDE.md short, make rules enforceable |

Search footprint: `topic:claude-code-hooks` returns 1,166 repositories, `topic:claude-code-plugins` 1,216, `topic:claude-code-plugin` 19,802, `topic:claude-code-guardrails` 0, `topic:claude-code-security` 4 (`gh api search/repositories`, 2026-12-08). Foundry carries `claude-code-hooks`, `guardrails`, `claude-code-plugin(s)`, `claude-code-marketplace`.

What each enforces and how (from the READMEs fetched 2026-12-08):

- **abide (coldteadotai)**: enforces project instruction files (AGENTS.md, CLAUDE.md) on every edit or turn by asking a hosted "decision model" one typed question per rule and receiving a probability; the agent is told which rule broke and repairs it. Works with Claude Code, Codex, OpenCode, Pi. Install: `npx @coldtea/abide login` then `npx @coldtea/abide init` (two commands, needs a vendor or gateway API key). Published numbers on the first screen: 93 real sessions, 1,256 edits, 147 turns, about 300 ms and a tenth of a cent per turn, with an independent reviewer confirming part of the flags (10 of 39 edits, 11 of 15 turns per the README). Has a demo video, hero line, badges for agents and licence. This is the closest to Foundry's candidate-A claim and it publishes a measurement. Weakness it states itself: it relies on a model judgement and a third-party service.
- **steward-kit**: twelve stdlib Python hooks (size caps, spawn tier guard, tmux guard, correction nudges) plus a browser "analyzer" that shows which CLAUDE.md rules a hook could enforce, a GitHub Action, and a data report "The state of CLAUDE.md, October 2026" (492 public CLAUDE.md files, median 8 rules, 22% configure any hook). A paid report exists ("sample of the paid report"). Install is manual copy (clone, cp, merge JSON snippet): high friction, zero stars. Its content-marketing move (a dataset about the market) is the pattern worth noting.
- **destructive_command_guard**: fast Rust binary hook, blocks destructive shell/git/SQL commands, 10+ agent harnesses listed (Claude Code, Codex CLI, Gemini CLI, Copilot CLI, Cursor, others), verified installers with pinned SHA256 and Minisign signature, coverage badge. README is 213 KB. HN: Show HN 2026-01-31 (3 points) and 2026-07-12 (2 points); presence came from stars not HN.
- **claude-code-safety-net**: parses command semantics (wrapping or flag reordering does not hide it), blocks secrets access (SSH keys, .env), fails to a safe state on bad config, own docs site `ccsafetynet.com`, sponsor block on README, translations (zh-Hans, ja), Windows/macOS/Linux badges, codecov. HN Show HN 2025-12-26: 61 points, 69 comments (id 46388882).
- **Tracekit**: tool-call policy (allow/deny/hold for a person) plus signed hash-chain log by a signer the agent cannot reach, offline verification in Python/TS/Go, PyPI package `tracekit-ai`, "works with 43 agents and frameworks" badge, four headline numbers on the first screen each with an evidence code (e.g. 8 of 8 tamper attacks over 480 trials; 1,191 of 1,191 harmful calls stopped with 1 false alarm in 1,066; under 1 ms added at p99), CI badge, "pilot it with us" call to action. It is the best example of publishing proof on the first screen, and is positioned at audit and compliance, not at CLAUDE.md rules.
- **karanb192/claude-code-hooks**: guard-pack (secret reads, dangerous commands, test disabling, destructive git), 22-plugin marketplace, Claude Code and Codex install, "4253 tests passing" badge, live site and catalogue, demo table.
- **apexyard**: process-level governance (ticket for every change, independent reviewer, merge gate closed until a named human approves the exact commit); fork-an-ops-repo model, shell hooks, own site apexyard.ai; 342 forks on 556 stars (forking is its install path).
- **skylos**: PR-time gate rather than session-time hooks.
- **Rule-audit tools** (claudemd-prove-it, rohitayy/abide, claude-md-governance, prompt-to-code-skill): zero to two stars each; they confirm the problem is being noticed independently. claudemd-prove-it quotes the Claude Code docs sentence "Claude treats them as context, not enforced configuration" in its first lines, so that sentence is already the shared rhetorical opening of the category.

### 3.2 Anthropic first-party plugins (local copy read 2026-12-08)

Marketplace `claude-plugins-official`: 316 plugin entries in `.claude-plugin/marketplace.json` (local copy); repo `anthropics/claude-plugins-official` 49,397 stars, Apache-2.0, pushed 2026-12-08.

- **hookify 0.1.1** (author Anthropic): user rules as markdown files with front matter in `.claude/hookify.<name>.local.md`; events bash, file, stop, prompt; condition operators (regex, contains, not_contains); action `warn` (default) or `block`; created either from an explicit instruction or by `/hookify` analysing recent conversation for corrections; takes effect immediately without restart; hooks registered for PreToolUse, PostToolUse, Stop, UserPromptSubmit, implemented in Python 3. It ships an example `require-tests-stop.local.md` (disabled by default) that blocks stopping when the transcript contains none of `npm test|pytest|cargo test`. **This is a first-party, regex-level version of Foundry's headline "no completion claim without a test run" gate.** Foundry's difference per roadmap M89 limit 4: it checks that a test, build or lint command succeeded within the turn, not merely that a name appears. Foundry must show that difference with a test, otherwise a reader sees "hookify with more files".
- **security-guidance 2.0.23** (author named in plugin.json, Anthropic address): three layers: about 37 regex pattern warnings on Edit/Write, an LLM diff review on Stop fed back to Claude, an agentic reviewer on `git commit`. Config by environment variables (kill switch, per-layer switches, hourly cap on reviews, model pin, org policy file `claude-security-guidance.md`). Its README states the marketplace "ships enabled by default in Claude Code". Needs Python 3.8+, Claude Code >= 2.1.144 and credentials. It has a large test suite (dozens of test files under `tests/`). Mixed advisory and blocking behaviour (the Stop review loops until fixed).
- **claude-md-management 1.0.0**: a skill that audits CLAUDE.md quality against the codebase and a `/revise-claude-md` command that captures session learnings. Advisory memory hygiene; no enforcement.
- Other first-party entries relevant to Foundry's surface: `code-review`, `pr-review-toolkit`, `claude-security`, `ralph-loop`, `session-report`, `skill-creator`, `plugin-dev`, `receipts` (names only; contents not read).

### 3.3 Platform documentation (curl, 2026-12-08)

- `code.claude.com/docs/en/memory` (HTTP 200): CLAUDE.md is "context, not enforced configuration"; "Settings rules are enforced by the client regardless of what Claude decides"; "CLAUDE.md instructions shape Claude's behavior but are not a hard enforcement layer"; the page tells readers to use managed settings (`permissions.deny`, sandbox) for technical enforcement and CLAUDE.md for behaviour. Native features present: project/user/managed CLAUDE.md, `.claude/rules/` with `paths` front matter scoping, AGENTS.md handling, auto memory with `/memory`, `claudeMdExcludes`, a troubleshooting entry "Claude isn't following my CLAUDE.md".
- `code.claude.com/docs/en/discover-plugins` (200): official marketplace detail panes show "Last updated" and two **context cost** estimates ("Every turn" and "When invoked") for plugins in Anthropic's official marketplace. So context cost is now a first-party displayed number: a plugin outside that marketplace shows none. Relevant to M88 and to any Foundry listing there.
- `code.claude.com/docs/en/plugin-evals` (200): `claude plugin eval` runs a plugin against a suite of cases with graders (regex over reply, tool called, model rubric), compares against a **no-plugin baseline arm**, produces HTML/JSON reports, can gate CI; `claude plugin eval init` proposes cases. The page names an "early access" state in its troubleshooting list. This overlaps the design of M83/M84 (R0/R1 arms, B0/B1/B2) and is a platform-native way to produce the same evidence; Foundry's pre-registered Wilson-interval design is stricter, but a reader may ask why Foundry does not use the native tool.
- `code.claude.com/docs/en/mods` (200): a mods mechanism exists (relevant to M66's mod pane; already in the roadmap).
- Other docs pages in the nav (not read): plugin dependencies, "Recommend plugins", "Measure cost and usage", "Security and trust".

### 3.4 Adjacent methods

| Project | Stars | Forks | Created | Last push | Licence | Claim |
|---|---:|---:|---|---|---|---|
| github/spec-kit | 154,438 | 13,873 | 2025-08-21 | 2026-12-08 | MIT | "Build with a spec, fix a bug, or assess an idea, with your coding agent": toolkit of processes (SDD in core, bug fixing and idea assessment as extensions), docs site on GitHub Pages, translations (zh-CN, ja, ko), release badge |
| bmad-code-org/BMAD-METHOD | 56,342 | 6,237 | 2025-04-13 | 2026-12-08 | NOASSERTION in API (README badge says MIT) | "Agile AI Driven Development": a Chief-of-Staff agent plus specialist agents, modules ecosystem, Discord, docs site docs.bmad-method.org, install `npx bmad-method`, "100% free ... no paywalled workflows" |
| wshobson/agents | 43,340 | 4,588 | 2025-07-24 | 2026-12-07 | MIT | One collection across Claude Code, Codex, Cursor, OpenCode, Antigravity, Copilot, Pi; 93 plugins, 199 agents, 185 skills, 103 commands; generated adapters |
| mksglu/context-mode | 35,079 | 2,424 | 2026-02-23 | 2026-12-08 | NOASSERTION (source-available) | Keeps tool output out of the context window; 11 coding agents; zero telemetry; "free forever" with a separate hosted paid Gateway |
| davila7/claude-code-templates | 34,897 | 4,307 | 2025-07-04 | 2026-12-08 | MIT | Registry and CLI for Claude Code components (aitmpl.com) |
| parcadei/Continuous-Claude-v3 | 3,958 | 305 | 2025-12-23 | 2026-11-16 | MIT | Context management with ledgers and handoffs |
| thedotmack/claude-mem | 122,174 | 10,663 | 2025-08-31 | 2026-12-08 | Apache-2.0 | Persistent memory plugin (HN item 2026-10-29: "Installing claude-mem uploads your last 30 days of prompts to cmem.ai, no opt-in", 3 points, links an issue) |
| Yeachan-Heo/oh-my-claudecode | 41,253 | 3,674 | 2026-01-09 | 2026-12-08 | MIT | Multi-agent orchestration layer for Claude Code |
| ruvnet/claude-flow (ruflo) | 83,152 | 9,809 | 2025-06-02 | 2026-12-08 | MIT | Swarm orchestration; 595 open issues |
| first-fluke/oh-my-agent | 1,502 | 163 | 2026-01-30 | 2026-12-07 | MIT | Skills and specialist teams across several agents |
| nWave-ai/nWave | 639 | 71 | 2026-02-13 | 2026-11-19 | MIT | Agents that guide idea to working code with human control at each step |
| vshulcz/deja-vu | 1,765 | 214 | 2026-07-14 | 2026-12-07 | MIT | Zero-cloud local memory for 53 coding agents, 590-token MCP schema |
| hesreallyhim/awesome-claude-code | 59,623 | 5,058 | 2025-04-19 | 2026-12-08 | NOASSERTION | The curated list (1,490 open issues) |
| obra/superpowers | 334,648 | 29,902 | 2025-10-09 | 2026-12-08 | MIT | complete software development methodology for coding agents |
| affaan-m/ECC | 318,819 | 46,686 | 2026-01-18 | 2026-12-07 | MIT | agent harness performance optimisation system |
| alirezarezvani/claude-skills | 31,039 | 4,278 | 2025-10-19 | 2026-12-05 | MIT | skills catalogue |
| anthropics/knowledge-work-plugins | 37,723 | 4,213 | 2026-01-23 | 2026-12-08 | Apache-2.0 | role-based plugins |

Published outcome evidence (wshobson/agents, `docs/verified/README.md`, fetched 2026-12-08): scorecards dated 2026-11-23, five runs on each of six cases per workflow, Claude Code 2.1.330 with a pinned haiku model; two workflows: debug 29/30 (97%, Wilson 83-99%), ship-feature 20/30 (67%, 49-81%); deterministic judge (no model grading), hidden tests, checks that fail a run when a test file is deleted or skipped or a git hook is bypassed; three public and three private cases, private ones released quarterly; states that the free workflows are not yet measured as baselines. Paid layer "Verified" sold by a company the maintainer founded, disclosed on the same page. Its LLM-judge and Monte Carlo layers are labelled experimental and unvalidated against human labels.

### 3.5 Agent-office and visualiser projects (M66)

| Project | Stars | Created | Last push | Licence | Form |
|---|---:|---|---|---|---|
| pablodelucca/pixel-agents | 10,608 | 2026-02-08 | 2026-11-29 | MIT | VS Code extension (VS Code Marketplace and Open VSX) and `npx pixel-agents` browser app; Discord; website; badges for installs and npm downloads; Claude Code only today |
| W17ant/Claude-Office | 444 | 2026-03-17 | 2026-12-06 | MIT | Isometric pixel office driven by Claude Code hooks and WebSocket; rooms, seasons, sound, chat panel, phone via QR; CHANGELOG-led README |
| rolandal/pixel-agents-standalone | 59 | 2026-08 | 2026-08-12 | MIT | Standalone web app |
| rdwnilyas-coder/pixel-hero-agents | 17 | 2026-06 | 2026-06-20 | NOASSERTION | Animal-character dashboard |
| oiuv/Star-Office-UI, ailtonloures/agents-office, dioKR/wamad, FomoDonkey/VisualAgents, anduong96/agents-story, Sebaspelusa/pixel-office, others | 2-4 each | 2026 | 2026 | mixed | The query "claude code agent office pixel art" returned 31 repositories on 2026-12-08 |

HN: "Pixel Agents - A pixel-art mission control for your Claude Code agents" (a different repository, mateovalle/pixel-agents) 5 points on 2026-09-16; Arcane Agents 4 points; none above 10 points among those returned. The category is crowded (31 repositories), and the leader (10.6k stars) already ships both a VS Code and a browser form with a Discord. The M66 roadmap text cites alminisl/agent-office as inspiration; it does not name pablodelucca/pixel-agents or W17ant/Claude-Office. See REQ-MKT later.

### 3.6 Hacker News presence (Algolia API, 2026-12-08; results are the top hits returned for each query, not an exhaustive census)

| Item | Date | Points / comments | Note |
|---|---|---|---|
| Show HN: Claude Code plugin that catches destructive git and filesystem commands (safety-net) | 2025-12-26 | 61 / 69 | direct competitor; a narrow, concrete, one-sentence claim |
| "MCP server that reduces Claude Code context consumption by 98%" (context-mode blog) | 2026-02-28 | 570 / 107 | headline with a number; the README now cites it as adoption proof |
| Show HN: Context Mode, 315 KB of MCP output becomes 5.4 KB | 2026-02-25 | 84 / 23 | same project, concrete before/after numbers in title |
| "A Rave Review of Superpowers (For Claude Code)" | 2026-04-03 | 50 / 25 | third-party review, not the author |
| "Superpowers" repository link | 2026-03-18 | 5 / 0 | the 334k-star project's own submission got 5 points |
| ECC submissions | 2026-01 to 2026-06 | 2 points each | the 318k-star project's HN presence is negligible |
| spec-kit "Toolkit to help you get started with SDD" | 2025-11-03 | 84 / 42 | plus critiques: marmelab 225 / 191 (2025-11-15), Fowler article 128 / 32 |
| I benchmarked Claude Code's caveman plugin against "be brief" | 2026-04-29 | 89 / 67 | a benchmark post by a third party outperformed most Show HNs in the space |
| Show HN: Statewright, visual state machines that make AI agents reliable | 2026-05-12 | 126 / 59 | a reliability-framed competitor |
| Anthropic "Customize Claude Code with plugins" | 2025-10-09 | 48 / 9 | platform announcement |
| Claude Code plugin that plays a Mr. Meeseeks voice line | 2026-07-13 | 132 / 56 | novelty outperforms utility |
| dcg Show HN | 2026-01-31, 2026-07-12 | 3, 2 | 6.4k stars with almost no HN |
| abide, steward-kit, Tracekit (Cygnux), apexyard | | not found by the queries run | "not retrieved" is not "does not exist" |

Reading: the two largest projects (superpowers, ECC) did not grow through HN; their growth channel was not retrieved (not X, not newsletters: I did not query those). Concrete numbers in the title and a falsifiable claim are what the high-scoring items share.

(Section 3.7 communication anatomy, sections 4-7: next commits.)
