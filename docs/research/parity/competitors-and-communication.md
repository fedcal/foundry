# Competitors and how they communicate their presence (market-presence analysis)

Status: DRAFT 2 (evidence, communication anatomy, differences). Matrix, requirements and weaknesses follow in the next commits.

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


### 3.7 Anatomy of how each project communicates presence

Release cadence from `gh api repos/<r>/releases?per_page=100` on 2026-12-08 (the API page cap is 100, so "100" means "at least 100"). "none" means no GitHub Releases object; it does not mean no versions (tags or package versions may exist, not checked).

| Project | Releases (count, latest, date) | Site or docs | Community link | Install, as the README gives it | First-screen devices |
|---|---|---|---|---|---|
| Foundry (fedcal/foundry) | 11, v0.2.9, 2026-12-05 (first 2026-09-03) | GitHub Pages site, EN and IT; Limits page linked in the nav line | GitHub Discussions enabled; no chat server found | `/plugin marketplace add fedcal/foundry` then three `/plugin install` lines (core, dev, quality); 4 commands | Hero "Rules applied, not suggested.", one-paragraph definition, a boxed "what applied means and where it stops" caveat, 2 badges (validate CI, licence), no demo, no numbers |
| abide | none | none beyond README and vendor site | none | `npx @coldtea/abide login`, `npx @coldtea/abide init`; 2 commands plus a paid or gateway API key | tagline, a bold line with four numbers, measurement footnote, demo video, SVG screenshots, badge for 4 agents and MIT |
| destructive_command_guard | 81, v0.18.1, 2026-12-06 (first 2026-01-12) | docs folder | none found | scripted installer with pinned SHA256 and Minisign verification; PowerShell variant | one-paragraph claim with a long list of agents, coverage and licence badges, illustration, TL;DR "problem / solution" |
| claude-code-safety-net | 100 or more, v2.9.2, 2026-12-08 | own domain ccsafetynet.com with docs and per-agent install pages | sponsors block | per-agent install pages (many agents listed with logos) | demo video at the top, CI, coverage, version, three OS badges, languages, sponsor strip |
| Tracekit | 22, v1.8.2, 2026-12-03 | README-centred; PyPI | "Pilot it with us" and Contribute | `pip` package, 5-second try | banner, bold one-paragraph claim, four evidence-coded numbers in a table, CI, licence, "43 agents and frameworks" badge, section nav |
| karanb192/claude-code-hooks | none | live site and catalogue | none | 2 commands for Claude Code (`/plugin marketplace add`, `/plugin install guard-pack@...`), 2 for Codex | stars, licence, CI and "4253 tests passing" badges, demo table |
| apexyard | 41, v5.10.1, 2026-10-24 | apexyard.ai | none found | fork the ops repo | logo, bold hero line, release, licence, site and stars badges |
| context-mode | 100 or more, v2.2.9, 2026-12-08 | contextmode.ai with a stats page | Discord | package install, 11 agents | bold claim, star and npm download counts "read 2026-12-08" with a stats.json, HN points quoted with a link, benchmark table, hosted paid tier disclosed |
| github/spec-kit | 100 or more, v1.4.8, 2026-12-04 | github.github.io/spec-kit | Discussions | `specify` CLI | logo, process table "choose your process", translations |
| BMAD-METHOD | 49, v7.2.1, 2026-12-07 | docs.bmad-method.org | Discord | `npx bmad-method` | banner, "Why" bullets including an explicit "truly open, not a funnel" line |
| wshobson/agents | none | docs folder | Discussions | `/plugin marketplace add wshobson/agents` then `/plugin install ...`; also make targets per harness | counts (93 plugins, 199 agents, 185 skills, 103 commands), harness matrix, a dated "Verified" scorecard with intervals, disclosure of the commercial layer |
| obra/superpowers | 17, v7.0.2, 2026-11-03 | none found in the metadata (homepage field not retrieved in the table) | none found | per-harness install notes | not re-read here (see other analyses) |
| affaan-m/ECC | 19, v2.2.3, 2026-10-01 | not retrieved | not retrieved | not re-read here | 118 KB README |
| pixel-agents | 9, v1.6.0, 2026-11-10 | pixel-agents.com | Discord, Discussions | `npx pixel-agents` or the VS Code extension; Open VSX; npm | version, installs, npm downloads, stars, licence, Discord badges; screenshot of the office |
| Claude-Office | 2, v1.3.0, 2026-11-16 | README only | none | npm scripts | "what's new" section, GIFs per feature, QR code for phone |
| Anthropic official | repo has no Releases; plugins carry versions | claude.ai/plugins directory, `/plugin > Discover`, docs pages | n/a | `/plugin install <name>@claude-plugins-official` (marketplace enabled by default per the security-guidance README) | the directory shows last-updated and a context-cost estimate per plugin |

Patterns, each observed in at least two rows:

1. **A number on the first screen with a method footnote** (abide, Tracekit, context-mode, wshobson). The numbers are specific (counts of sessions, trials, bytes, p99), not adjectives. Foundry has no number on its first screen.
2. **A demo asset in the first scroll** (abide video, safety-net video, karanb192 demo table, Claude-Office GIFs, pixel-agents screenshot). Foundry has none; M86 plans one at 30 seconds.
3. **One-sentence scope that names the harm**: "blocks destructive git and filesystem commands" (safety-net), "proof of what your agents did" (Tracekit). Narrow claims won the highest-scoring Show HN among the guardrail projects (61 points) while broad toolkits got 2 to 5.
4. **Two-command install or fewer** (abide, karanb192, pixel-agents `npx`). Foundry needs four; steward-kit needs a manual merge and has 0 stars.
5. **Adoption evidence quoted on the README itself with date and source** (context-mode: "read 2026-12-08", HN points with link). A reader can check it.
6. **Disclosure of a commercial layer next to the free one** (wshobson/agents, context-mode, rulebricks). Absent from the others; Foundry has none and says nothing either way.
7. **Own domain or a docs site** for the leaders in the narrow guardrail niche (ccsafetynet.com, apexyard.ai, contextmode.ai, pixel-agents.com). Foundry has a GitHub Pages site, EN and IT, which is a strength (bilingual) and a limit (no own domain).
8. **A dataset or benchmark that is itself content** (steward-kit "state of CLAUDE.md", 492 files; wshobson scorecards; context-mode benchmark table; the third-party caveman benchmark post, 89 points). Evidence artefacts are the most shareable assets in the set.
9. **Directory and list presence**: awesome-claude-code lists 281 entries; claude-code-safety-net appears there (2 matches in the README), superpowers appears (2); no match for abide, steward-kit, dcg, Tracekit, apexyard, context-mode, pixel-agents, Claude-Office, wshobson, spec-kit, BMAD, ECC, or Foundry in the README text fetched (string search on 2026-12-08; names in different spellings could be missed). So the largest projects reached 30k to 300k stars without that list.
10. **Presence is not HN.** The two largest projects (superpowers, ECC) have 2 to 5 point HN items. Their growth channel was not found by this research and must not be guessed. The honest conclusion: Foundry cannot copy a channel that was not observed.

#### Directory mechanics read at runtime (2026-12-08)

- Anthropic: `anthropics/claude-plugins-official` README says the repo now hosts only Anthropic's own plugins, third-party plugins are submitted at `claude.ai/directory/manage`, `marketplace.json` is being phased out for third parties, and pull requests there are not monitored. So the route for Foundry is the submission form; the terms of that form were not read (it needs a sign-in; not retrieved).
- awesome-claude-code `CONTRIBUTING.md`: a resource qualifies if at least 14 days old with continued commits, or has 100 stars; one recommendation at a time; must use the web issue form; no formal review process; the maintainer says users usually come before listing. Foundry (created 2026-09-03, active) meets the age rule; whether it was ever submitted was not retrieved.
- Official docs: plugin detail panes show a context-cost estimate only for plugins in Anthropic's official marketplace (docs page `discover-plugins`).

#### Name collision signal (for the maintainer; trademark and registry clearance are foundry-legal's)

`gh search repos foundry --sort stars` on 2026-12-08: `foundry-rs/foundry` (Ethereum toolkit) 10,799 stars is the top software hit after a course repository; `npm view` equivalent (`curl registry.npmjs.org/foundry`) returned HTTP 200 (a package of that name exists). Anthropic's own security-guidance README names "Foundry" five times as a cloud provider for Claude (Microsoft's), so within Claude Code documentation "Foundry" already means something else. `gh search repos "foundry claude code"` returned small repositories only (0 to 1 stars). This is a search-crowding cost for the life of the project (positioning.md recorded the name as settled on 2026-12-05; this adds a finding, it does not reopen the decision).

## 4. How Foundry differs, stated from the evidence

### 4.1 Where Foundry is different in a way a competitor reading this would have to give something up to follow

- **Schema-checked handoffs between agents** and **governed memory with contracts** are not features of any direct competitor read in 3.1 (their READMEs do not mention them; this is absence in the text fetched, not a proof of absence). Rung of the durability ladder: structural (a contract system the competitor would have to adopt across its own components). The cost is that it matters only to users running multi-agent work; no evidence yet says that is the larger share.
- **Published, pre-registered evaluation with the option of a null or negative result** (M83, M84). wshobson publishes intervals but only on its own paid workflows; abide publishes a replay of 93 sessions in its own repositories; Tracekit publishes attack trials. None of those is a pre-registered A/B with a no-tool arm that may conclude "within noise". Foundry has not run any of it: 0 run files in `evals/` today (`ls evals/runs` fails, 2026-12-08).
- **Honest limits as a first-class page** (M89, README caveat). Competitors state limits less prominently; this is a real trust device but it is also a promise of work not done.
- **Zero runtime dependencies in the kernel** (repo convention in CLAUDE.md) against Python plus pip (security-guidance), npm (abide, BMAD), Rust binary (dcg), hosted service (abide, rulebricks, context-mode Gateway).

### 4.2 Where Foundry is not different, or is behind

- **The completion-gate idea** appears first-party as a hookify example rule (disabled by default, text match on the transcript). Foundry's stricter check (command succeeded in the turn) is an implementation difference, not a category difference, and it is bounded by M89 limit 4.
- **Rule enforcement from CLAUDE.md text** is done by abide (model judge, published numbers, 636 stars in 80 days), steward-kit (twelve hooks plus analyzer plus a dataset), claudemd-prove-it (audit mapping). Foundry explicitly does not compile CLAUDE.md into rules (README). Whether that is a feature (determinism, no model call) or a gap is open, see REQ-MKT-005.
- **Destructive command and secret guards** are the most crowded niche: dcg (6.4k), safety-net (2.2k), karanb192 guard-pack, Tracekit, Gryph, parry-guard, agent-guard (3 of those from awesome-claude-code entries; stars not retrieved). Foundry's bash guard is one of several hundred such hooks, and a Show HN there scored 61 points once and 2 to 3 points repeatedly.
- **Reach**: dcg, abide, safety-net, wshobson, Tracekit (43 agents and frameworks per its badge) run on many harnesses; Foundry is Claude Code only by declared limit.
- **Presence**: 0 stars, 0 forks against 28 to 334,648 stars for every project listed. Presence, not capability, is the gap in this section.
- **Scale of assets**: Foundry's own count (13 plugins, 81 agents, 84 skills per the repo description) is below ECC and wshobson in breadth and above every guardrail project; breadth is not Foundry's argument and the research does not suggest it should become one.
