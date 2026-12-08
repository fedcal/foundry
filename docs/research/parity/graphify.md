# Parity analysis — graphify → Foundry project plugin `foundry-graph`

Prefix: `REQ-GRAPH`. Every requirement below is **proposed, not decided**, and so is its ordering
(decision D24: Track V gates breadth). Nothing in this file is a commitment to a date, and no
number in it is a threshold chosen on the maintainer's behalf: where a number is missing it is
listed in §7 as an open question with a named owner.

## 1. Header

### 1.1 Source, version and licence

| Field | Value | How it was verified (2026-12-08) |
|---|---|---|
| Source studied | graphify: the Claude Code skill `~/.claude/skills/graphify/SKILL.md` (1,156 lines) that drives the Python package `graphifyy` (import name `graphify`) | `wc -l` on the file; read in full |
| Skill version on this machine | `0.8.25` | `~/.claude/skills/graphify/.graphify_version` |
| Package installed locally | **No.** Nothing from the package was executed | `command -v graphify` exits 1; `python3 -c "import graphify"` raises `ModuleNotFoundError`. `uv` and `pipx` are present, so the skill's first step would have installed it on first use |
| Package metadata | latest release `0.9.128`, uploaded 2026-12-07T23:15:50Z; 294 releases; `requires_python >=3.11.5,<3.15` | PyPI JSON API `https://pypi.org/pypi/graphifyy/json`, retrieved 2026-12-08T09:18:01Z |
| Repository | `https://github.com/Graphify-Labs/graphify`; tag `v0.9.128` → commit `b2d70c5cfb1c125f26d323da933844a23802487d` (committer date 2026-12-07T23:15:14Z), which was also the newest commit on the default branch | PyPI `project_urls`; GitHub REST API, unauthenticated, retrieved 2026-12-08T09:22:22Z |
| Source text read | sdist `graphifyy-0.9.128.tar.gz`, sha256 `ba0b6494f00f4e9e2f1573aa582642f024589ed59b68f1952cda295239061298`; sdist `graphifyy-0.8.25.tar.gz`, sha256 `3894572f2d477e377d9d0a6c3d4fdca8c9ce97c680238c3564f5b6a058ae0430` | `shasum -a 256` on both downloads; both digests equal the ones the PyPI API lists. Unpacked into a scratch directory and read, never run |
| Licence of `0.8.25` (the installed skill's version) | **MIT** | `PKG-INFO`: `License: MIT License`; one `LICENSE` file, MIT, "Copyright (c) 2026 Safi Shamsi" |
| Licence of `0.9.128` (latest) | **Apache-2.0**, with earlier contributions still offered under MIT | PyPI `license_expression: Apache-2.0`; GitHub licence API `spdx_id: Apache-2.0`; the sdist ships `LICENSE` (Apache 2.0), `LICENSE-MIT` and a `NOTICE` saying the project was relicensed and that portions contributed before the relicensing remain available under MIT |
| No local licence file | The skill directory holds only `SKILL.md` and `.graphify_version` | `ls -la ~/.claude/skills/graphify/` |

The brief says "sources are MIT". That holds for the version installed here and **not** for the
current release. The licence changed between `0.8.25` (2026-05-29) and `0.9.128`; the exact
release where it changed was not looked up.

**What this means for Foundry (a flag, not a ruling).** This analysis copies no text and no code
(brief rule 2, `AUTHORING.md` §0.2); it describes behaviour in its own words and reuses only short
identifiers (subcommand and flag names). Section 4 of the Apache licence, read in the sdist's
`LICENSE`, sets conditions for redistributing the work or derivative works: a copy of the licence,
change notices on modified files, retained attribution notices, and the content of `NOTICE`.
Whether any future Foundry asset would count as a derivative work is a question for
`foundry-legal:licence-analyst`; REQ-GRAPH-033 keeps the question from arising by forbidding
derivation.

### 1.2 Version basis of the inventory

The inventory (§3 and Appendix A) has two tagged layers, because the installed skill and the
current package differ:

- **S** — observed in the installed skill `0.8.25` (`SKILL.md`, cited by line).
- **P** — observed only in the `0.9.128` package (cited by file in the sdist): capabilities the
  skill on this machine does not mention but a user who installs today would get.

A row is never tagged from memory. Rows tagged P were established from module docstrings, the CLI
dispatcher (`graphify/cli.py`) and the README of the sdist; where a module was not traced further
than its docstring the row says so.

### 1.3 Counts

Taken by command from the inventory file (Appendix A; the commands are in §3.4).

<!-- counts:begin -->
_Filled in by the final commit._
<!-- counts:end -->

---

## 2. How the source works

### 2.1 Two layers: a prompt that orchestrates, a package that computes

graphify is two things that ship together.

1. **A skill** (one Markdown file of 1,156 lines). It is a procedure addressed to the host model:
   nine numbered steps plus one section per subcommand. It contains shell blocks the model is told
   to run, a subagent prompt template the model is told to send, and rules the model is told to
   keep. The model is the control flow: it decides which step comes next, substitutes paths into
   the shell blocks, dispatches subagents, names the communities and writes the final message.
2. **A Python package** (`graphifyy`, about 75,000 lines of Python in `0.9.128` by `wc -l` over
   `graphify/*.py`, of which `extract.py` alone is 15,439). It does the deterministic work:
   classifying files, parsing code, caching, building the graph, clustering, scoring, exporting,
   answering queries, serving MCP.

`0.9.128` declares **31 required dependencies** (26 of them `tree-sitter` and its grammars, plus
`networkx`, `numpy`, `rapidfuzz`, `pyyaml` and a conditional `tomli`) and **30 extras** (`mcp`,
`neo4j`, `falkordb`, `pdf`, `watch`, `svg`, `leiden`, `office`, `google`, `postgres`, `video`,
`kimi`, `ollama`, `bedrock`, `anthropic`, `gemini`, `openai`, `chinese`, `sql`, `pascal`, `dm`,
`terraform`, `ocaml`, `commonlisp`, `robot`, `vbnet`, `r`, `erlang`, `solidity`, `all`). Both
counts were taken from the PyPI `requires_dist` list by script.

### 2.2 The pipeline, step by step (skill `0.8.25`)

| Step | What happens | Who does it | Skill lines |
|---|---|---|---|
| 0 | A GitHub URL is cloned into a per-user cache directory and reused on later runs. Several URLs are cloned, built one by one, then merged into one cross-repository graph in which each node carries its repository of origin. Monorepo subfolders are built separately through the CLI and merged at the root | package (`clone`, `merge-graphs`) | 60–101 |
| 1 | The Python interpreter that can import the package is located (through `uv`, then the shebang of the installed binary, then `python3`). If the import fails the package is **installed without asking**, with `uv tool install` or `pip install`, falling back to `pip install --break-system-packages`. The interpreter path and the scan root are written into the output directory | host model runs shell | 103–143 |
| 2 | Files are classified into code, document, paper, image and video, and words are counted. Files that look sensitive are skipped and only their count is reported. Above 2,000,000 words or 500 files the model must show a warning, list the five largest first-level directories and ask which one to run on | package (`detect`), then model | 145–180 |
| 2.5 | Audio and video are transcribed locally with a Whisper model (default size `base`); the model writes a one-sentence domain hint from the most connected labels and passes it as the initial prompt. Transcripts then count as documents | package (`transcribe`) with the `video` extra | 182–225 |
| 3A | **Structural extraction** of code: a parser per language produces nodes and edges with no model call | package (`extract`) | 244–268 |
| 3B | **Semantic extraction** of documents, papers and images. A cache is consulted first so unchanged files are not re-sent. The rest is split into chunks of 20–25 files (one image per chunk) and every chunk is given to a subagent, all dispatched in one message. Each subagent writes a JSON fragment to an absolute path. If a Gemini key is in the environment the package's own client is used instead of subagents. Chunks that failed are warned about and skipped; if more than half failed the run stops | host model + subagents, or package (`llm`) | 270–476 |
| 3C | Structural and semantic fragments are merged; structural nodes win on id collisions | host model runs shell | 478–510 |
| 4 | The graph is built (undirected by default, directed on request), split into communities, each community gets a cohesion score, the most connected nodes ("god nodes") and the edges that cross communities unexpectedly ("surprising connections") are computed, questions the graph can answer are suggested, and `GRAPH_REPORT.md` and `graph.json` are written. An empty graph stops the run | package (`build`, `cluster`, `analyze`, `report`, `export`) | 512–562 |
| 5 | The model reads each community's node labels and invents a 2–5 word name for it; the report is regenerated with the names | host model | 564–602 |
| 6–7d | Outputs: an interactive HTML page (always, unless suppressed; aggregated to a community view above 5,000 nodes), and on request an Obsidian vault, a wiki, a Cypher file or a direct push to Neo4j, SVG, GraphML, and a stdio MCP server | package (`export`, `wiki`, `serve`) | 604–680 |
| 8 | If the corpus has more than 5,000 words a token-reduction benchmark is run and printed | package (`benchmark`) | 682–690 |
| 9 | A manifest of the scanned files is saved for later incremental runs, token counts are appended to a cumulative cost file, intermediate files are deleted, three report sections are pasted into the chat, and the model offers to trace the "most interesting" question | host model runs shell | 694–764 |

### 2.3 What the extraction contract looks like

Each fragment is `{nodes, edges, hyperedges, input_tokens, output_tokens}` (skill line 393).

- A **node** has an id, a label, one of six kinds (`code`, `document`, `paper`, `image`,
  `rationale`, `concept`), its source file and location, and optional provenance copied from YAML
  front matter (source URL, capture date, author, contributor).
- An **edge** has source, target, one of eight relations (`calls`, `implements`, `references`,
  `cites`, `conceptually_related_to`, `shares_data_with`, `semantically_similar_to`,
  `rationale_for`), a weight, and two confidence fields: a class (`EXTRACTED`, `INFERRED`,
  `AMBIGUOUS`) and a score. Extracted edges score 1.0; inferred ones take one of five fixed values
  from 0.55 to 0.95; ambiguous ones 0.1–0.3. The fixed values exist because, the skill says, models
  collapsed a continuous range into two clusters.
- A **hyperedge** groups three or more nodes that take part in one flow or pattern (at most three
  per chunk).
- **Node ids** are built from the immediate parent directory, the file stem and the symbol name,
  lowercased. Only one directory level is used, so the skill warns at length about duplicate
  "ghost" nodes when a subagent builds the id differently from the parser, and two files with the
  same stem in same-named directories would share ids by construction.

The semantic pass is also asked for things no parser can know: design rationale stored as a node
attribute, "semantically similar" pairs with no structural link, and image content read with
vision (screenshots, charts, diagrams, whiteboards).

### 2.4 Query, incremental update and the other entry points

- **Query** (lines 959–1023). The package matches nodes by case-folded substring with an inverse
  document frequency weight; it has no stemming, no synonyms and no cross-language matching. The
  skill therefore makes the model first dump the graph's label vocabulary, pick at most 12 tokens
  **from that list only**, print them, and run the traversal with those tokens instead of the
  user's question. Traversal is breadth-first by default, depth-first on request, capped by a token
  budget. The model must answer from the returned subgraph only and then **save the question and
  answer back** into the corpus so the next update turns it into a node.
- **Path** and **explain** (1027–1059): the shortest path between two named nodes, and one node
  with everything attached to it; the prose is the model's.
- **Incremental update** (786–943). The saved manifest is compared with the tree; only new and
  changed files are extracted, deleted files are pruned. When every changed file is code, the
  semantic pass is skipped and no model is called. The previous graph is kept so a diff of new
  nodes and edges can be printed.
- **Re-cluster only** (947–955), **add a URL** (1063–1093: web page, tweet, arXiv abstract, PDF,
  image or video, each saved into `./raw` and then merged by an incremental run), **watch**
  (1097–1114: a background process with a 3-second debounce that rebuilds on code changes and
  writes a flag file when a document changed), **git hook** (1118–1130: a post-commit hook,
  appended to any existing one, that rebuilds from the files of the last commit), and **always-on
  mode** (1134–1146: a section written into the project's `CLAUDE.md` telling the model to consult
  the graph first and rebuild after changes).

### 2.5 What `0.9.128` adds over the installed skill

Read from the sdist; none of this is in the `0.8.25` skill on this machine.

- **Terse lookups** (`graphify/terse.py`): `def`, `callers`, `callees`, `chain`, `importers`,
  `tests`, `outline`, each answering with a few `file:line` lines instead of a scored subgraph. The
  module's docstring gives the reason: a normal query prints a subgraph of roughly 1.6k–3.9k
  tokens however small the question is.
- **Blast radius** (`graphify/affected.py`, subcommand `affected`, MCP tool `affected`): a reverse
  traversal over a fixed list of relation kinds that includes dynamic imports.
- **Import cycles**, a **most-connected-nodes** subcommand, a **diagnose** subcommand, a **section**
  subcommand that returns the text of one Markdown section from the current file.
- **A pull-request dashboard** (`graphify/prs.py`): CI and review state, which communities a pull
  request touches, model-ranked triage, and pull requests that share subsystems.
- **A cross-project "global" graph** (`graphify/global_graph.py`) and cross-repository call
  completion (`cross_repo_calls.py`).
- **Deterministic manifest ingestion** (`manifest_ingest.py`: package manifests of several
  ecosystems), **MCP configuration ingestion** (`mcp_ingest.py`), **database introspection**
  (`pg_introspect.py`), and an **external index reader** (`scip_ingest.py`) whose own docstring
  calls it a simplified skeleton that is not wired to the CLI.
- **Entity deduplication** (`dedup.py`), **reflection** over saved answers (`reflect.py`: a
  "lessons" file loaded at the next session), a **query log** written under the user's cache
  directory by default (README "Privacy").
- **More outputs**: a collapsible tree page, a call-flow page, FalkorDB export.
- **More backends** for the semantic pass: the README lists Gemini, Kimi, Claude, OpenAI, DeepSeek,
  Azure, Bedrock and Ollama, selected by whichever key is present, plus a setting that disables
  every backend.
- **Team features**: a `.graphifyrc` project file, a `.graphifyignore`, a post-checkout hook, a
  git **merge driver** for the committed graph, a `hook-guard` subcommand that injects a reminder
  to use the graph before a raw read or search and, in an opt-in strict mode, blocks the first raw
  read or search of a session (`cli.py`, comment at the `hook-guard` branch).
- **Installers for other assistants** (`graphify/install.py` and one skill file per assistant; the
  package description names 16).
- **A security module** (`security.py`): URL validation and a fetcher that refuses private
  addresses and file redirects, a size cap on graph files, label sanitising and secret redaction.

### 2.6 Activation: how the graph gets used at all

| Mechanism | Strength |
|---|---|
| The skill's description tells the host to treat any question about a codebase as a graph query when an output directory exists | advisory: the model may or may not load the skill |
| The "fast path" paragraph tells the model to skip the pipeline and query directly when `graph.json` exists | advisory |
| `graphify claude install` writes a section into `CLAUDE.md` | advisory: prose the model may ignore, which is the pain Foundry's decision D22 is built on |
| `hook-guard` (`0.9.x`) | a reminder by default; a one-time block per session only in the opt-in strict mode |
| The git hooks and the watcher | mechanical for **freshness** of code edges; documents and images still wait for a manual update |

### 2.7 Enforced versus advisory

| Enforced by code | Advisory (held only by the prompt) |
|---|---|
| File classification, ignore rules and the sensitive-file skip | "Follow these steps in order. Do not skip steps." |
| Structural extraction, the content-keyed cache, the manifest diff | Dispatching subagents in parallel, and using a subagent type that can write files (the skill spends several paragraphs on what happens when the model picks a read-only type and the chunk silently disappears) |
| Graph build, clustering, cohesion scores, the report text | The whole semantic fragment: which nodes exist, which edges are `INFERRED`, and every confidence score |
| Query matching, traversal and the token budget | Choosing expansion tokens only from the vocabulary file |
| The 5,000-node aggregation of the HTML page | Token counts: the model must copy them from each subagent result into the fragment, which otherwise holds zeros (line 409) |
| Validation of the fragment's shape (`validate.py`) | Community names; "answer only from the graph"; the five "Honesty Rules" at the end of the skill |
| Fetch safety, graph path and size checks (`security.py`, `0.9.x`) | Saving each answer back into the corpus |

The deterministic half is real engineering and is where the value for Foundry lies. The half that
makes graphify "any input to knowledge graph" — documents, papers, images, rationale, similarity —
rests on a prompt, and its audit trail records what a model said about its own confidence.

---

## 3. Inventory and verdicts

### 3.1 Method

Every capability the installed skill describes, and every capability the `0.9.128` package adds,
is one row in Appendix A with exactly one verdict against Foundry as it stands on branch
`phase1/integration` (kernel `0.2.9`). The comparison points were read, not assumed:

| Foundry surface | What was read |
|---|---|
| Plugins | `plugins/` (13 plugins), `plugins/foundry-core/{lib,hooks,mcp,bin,schemas,agents,skills}` |
| Roadmap | `ROADMAP.md` of `phase1/integration` (5,798 lines): §3 plugin map, §4.1 lateral protocol, M15, M66, M69, M73, §5.13 Track V with M88 and M89, and the Track V gate |
| Memory system | `AUTHORING.md` §3, `fact.v1.schema.json`, `.foundry/memory/INDEX.md` |
| `context-broker` | `plugins/foundry-core/agents/context-broker.md` |
| Token accounting | `plugins/foundry-core/lib/usage.mjs`, `foundry tokens`, `foundry usage ingest`, M69, M88 |
| Parity register | `docs/requirements/parity-register.md` on branch `roadmap/parity-2026-12-08` at `1e023b2` (not merged): REQ-ECCA-015, REQ-EXT-CFG-001, clusters CL-09, CL-22, CL-25, CL-38, CL-52, CL-53, CL-55 |

A search of the roadmap for graph, symbol, code map, repository map and dependency graph found
**no milestone** that builds a structural graph of a project. The only neighbouring items are
`change-impact.v1` (M15: a hand-written manifest of department artefacts a change must touch) and,
in the unmerged parity register, REQ-ECCA-015 (a token-bounded architecture map with a drift
check). That is why there is no PLANNED verdict below: the brief reserves PLANNED for an existing
milestone whose text covers the item.

### 3.2 Verdict totals

| Verdict | Rows | Meaning here |
|---|---|---|
| EXISTS | 3 | usage recording (`lib/usage.mjs`), pull-request listing and triage (`issue-triager`, `github-operator`) |
| PLANNED | 0 | no roadmap milestone builds or consumes a project graph |
| GAP | 101 | covered by REQ-GRAPH-001…033 (§4) |
| DECLINE | 26 | each with its reason in the row; grouped in §3.3 |
| **Total** | **130** | 77 from the installed skill (layer S), 53 only in `0.9.128` (layer P) |

| Group | Rows | GAP | EXISTS | DECLINE |
|---|---|---|---|---|
| Inputs | 19 | 14 | 0 | 5 |
| Detection | 7 | 7 | 0 | 0 |
| Extraction | 18 | 16 | 0 | 2 |
| Audit trail | 5 | 3 | 1 | 1 |
| Build and analysis | 14 | 14 | 0 | 0 |
| Outputs | 14 | 10 | 0 | 4 |
| Query | 18 | 14 | 0 | 4 |
| Incremental | 7 | 7 | 0 | 0 |
| Freshness | 4 | 3 | 0 | 1 |
| Activation | 4 | 1 | 0 | 3 |
| Operations | 16 | 9 | 2 | 5 |
| Security | 4 | 3 | 0 | 1 |

### 3.3 The declines, and the instruction "all of graphify's functionality"

The maintainer asked for **all** of graphify's functionality. 104 of 130 rows are met by an
existing asset or a requirement. The 26 declines are listed here in one place so that the
maintainer can overrule any of them (§7, Q1); none is silent.

| Reason | Rows | Items |
|---|---|---|
| **It sends project content, or a request, off the machine from inside the plugin** — the opposite of the privacy requirement in the task and of Track V pain cluster #1 | 9 | `add <url>` fetcher; Gemini backend; the other model backends; Neo4j push; FalkorDB export; Google Workspace export; live PostgreSQL introspection; `check-update`; the hosted product |
| **It exists only because the source is a Python package** | 3 | automatic installation (including `--break-system-packages`); interpreter discovery; Whisper model selection |
| **It would create a second memory or a second rule channel beside Foundry's own** | 5 | `save-result`; `reflect`; the query log outside the project; the `CLAUDE.md` section; `hook-guard` |
| **A better Foundry mechanism makes it unnecessary** | 4 | model-assigned confidence scores (replaced by REQ-GRAPH-006); the git merge driver (REQ-GRAPH-028); the fetch guard (nothing to guard); branch selection for a clone (a git argument) |
| **A single vendor's format** | 2 | Obsidian vault; Cypher file |
| **Outside this plugin's scope today** | 3 | installers for other assistants (gated by D24); non-Latin tokenisation (a dependency; published as a limit); the sponsorship link |

Each decline that removes a user-visible capability names the requirement that gives the user
the same outcome by another route: a fetched document is still graphed (REQ-GRAPH-024), a remote
repository is still graphed once the user's git has cloned it (REQ-GRAPH-025), semantic edges are
still available through the host session (REQ-GRAPH-023), and exchange with a graph database goes
through GraphML (REQ-GRAPH-021).

Four requirements derive from Foundry's side and from no source row: REQ-GRAPH-014 (the kernel
gate), REQ-GRAPH-015 (the lateral probe), REQ-GRAPH-031 (published limits) and REQ-GRAPH-033
(clean-room rule).

### 3.4 Re-checking the counts

The counts in §1.3, §3.2 and §3.3 come from Appendix A and can be recomputed from this file:

```bash
F=docs/research/parity/graphify.md
grep -c '^| G[0-9][0-9][0-9] ' "$F"                                             # rows
grep '^| G[0-9][0-9][0-9] ' "$F" | awk -F'|' '{print $7}' | sort | uniq -c      # verdicts
grep '^| G[0-9][0-9][0-9] ' "$F" | awk -F'|' '{print $3}' | sort | uniq -c      # layers S / P
grep '^| G[0-9][0-9][0-9] ' "$F" | awk -F'|' '{print $4 "|" $7}' | sort | uniq -c   # per group
grep -c '^#### REQ-GRAPH-[0-9][0-9][0-9] ' "$F"                                 # requirements
grep '^- \*\*Priority:\*\*' "$F" | awk '{print $3}' | sort | uniq -c            # priorities
```

---

## 4. Requirements

33 requirements, REQ-GRAPH-001 to REQ-GRAPH-033, grouped by domain. They describe a Foundry
plugin proposed under the name **`foundry-graph`** plus the small kernel surface it needs. The
owner of each requirement — the person who decides whether it is satisfied — is the maintainer;
that is stated once here and not repeated per requirement.

Every acceptance criterion names a command and an exit code. Paths such as
`plugins/foundry-graph/test/fixtures/js-small` are proposed fixture names. A number that appears
inside a criterion is a **test input** (a fixture size, a budget passed on the command line), not
a product threshold. Product thresholds that nobody has chosen yet are written as a configuration
key and listed in §7.

### 4.0 Story map, walking skeleton and the design decisions that shape the requirements

#### 4.0.1 Story map

The backbone is in the order the user meets it.

```
Backbone :  Enable  →  Build  →  Keep fresh  →  Ask  →  Act on the answer  →  Trust it  →  Share it
```

| Activity | Walking skeleton (the P0 slice) | Later (P1) | Later (P2) |
|---|---|---|---|
| **Enable** | the plugin is installed opt-in and passes the author-new-plugin gates (032) | graph keys in the global / team / local layers (027) | — |
| **Build** | files, directories, imports of JS/TS, JSON manifests, Markdown, YAML; scope and sensitive-file rules; one contract (001, 002, 005, 006) | symbols and heuristic call edges (003); external indexes for other languages (022); Foundry's own artefacts as nodes (012) | model-read documents, PDFs, images, transcripts (023, 024); several roots (025); grouping (020) |
| **Keep fresh** | content-hash incremental rebuild; a stale answer is withheld (004, 009) | dirty marking, a printed git-hook snippet, a foreground watcher (026) | — |
| **Ask** | CLI lookups with exit codes and a token budget (007) | MCP tools (008); impact (013); tests and traceability (017); report (019) | exports (021); viewer (018) |
| **Act on the answer** | `context-broker` uses the graph when it is fresh (010) | review scoping (016); the kernel blast-radius gate (014) | lateral probe (015) |
| **Trust it** | a measured token comparison, no claim before a run (011); no network path (029); published limits (031); clean-room rule (033) | measured size and time budgets (030) | — |
| **Share it** | the artefact is derived, canonical and untracked by default (028) | a tracked graph with a CI drift check (028, tracked mode) | a machine-level list of roots (025) |

A cell with "—" is a deliberate gap, not an omission.

#### 4.0.2 Decision 1 — stay inside the zero-dependency rule; ask for no exception

`AUTHORING.md` §0.5 and `fact-0002` say all executable code is Node standard library. The rule is
written for every plugin, not only the kernel. An exception for `foundry-graph` would be an
`AUTHORING.md` change and an ADR, and it would buy a parser library at the price of the property
the README sells ("No `npm install` is ever required"). This document therefore proposes **no
exception** and designs three tiers instead:

| Tier | How edges are obtained | Dependencies | Basis recorded on the edge | Priority |
|---|---|---|---|---|
| 1. Standard-library extractors | lexers and patterns written in Node for JS/TS, JSON, Markdown and YAML (YAML through the existing `plugins/foundry-core/lib/parse/yaml.mjs`) | none | `matched`, or `declared` for manifests | P0 (files and imports), P1 (symbols) |
| 2. External indexes | Foundry **reads** an index produced by a tool the user already has. The tool is detected, never installed, and run only when the project turns that importer on | none shipped | `parsed` | P1 |
| 3. Host-session reading | documents, PDFs and images are read by subagents of the host session and returned as fragments | none shipped; costs tokens | `inferred` | P2 |

**Capability lost by staying in tier 1** (stated, not hidden): no syntax tree, so no method
resolution, no inheritance edges, no call edges inside a file's functions with certainty, and no
language other than JS/TS at symbol level. Tier 1 answers "which files depend on this file" for
JS/TS projects and "what is in this repository" for all projects. It does not answer "who calls
this method" with parser certainty in any language. The maintainer can still choose the exception;
it is Q2 in §7.

The Node version on this machine is `v26.13.1`. The floor in `AUTHORING.md` is Node 22. Any API
the implementation relies on has to be checked against the floor on the M04 matrix; this document
names none as available at the floor.

#### 4.0.3 Decision 2 — what lives in the kernel and what lives in the plugin

| Piece | Home | Why |
|---|---|---|
| `graph.v1` schema | `plugins/foundry-core/schemas/graph.v1.schema.json` | `fact-0015`: a schema is validated only from the kernel schemas directory. M66 kept its event format plugin-local because it had one producer and one consumer. The graph has consumers outside its producer from the first release: `context-broker` (a kernel agent), the kernel gate of REQ-GRAPH-014, and `foundry-pmo` traceability (REQ-GRAPH-017) |
| A read-only graph reader | `plugins/foundry-core/lib/graph-read.mjs` (new) | the gate must not disappear when a vertical is disabled (roadmap §3.4, the engagement-gate precedent), so the code that reads a graph for a gate cannot live in the plugin |
| The blast-radius gate | `plugins/foundry-core/hooks/guard-write.mjs` | same reason |
| Builder, extractors, importers, query engine, CLI, MCP server, viewer, skill | `plugins/foundry-graph/` | opt-in; a project that does not enable it pays nothing |

#### 4.0.4 Decision 3 — the graph is a derived cache, not a fifth memory tier

`AUTHORING.md` §3 allows four memory tiers and forbids a fifth. The graph is computed from the
tree and can be deleted and rebuilt with no loss, so it is none of them. It lives in
`.foundry/graph/`. Links between facts and files are **edges in the graph** (REQ-GRAPH-012);
`fact.v1` is not edited (`fact-0003`), and facts are still retrieved through `memory_search`.

#### 4.0.5 Decision 4 — nothing eager

Pain cluster #3 of Track V is the token cost of added layers, and V12 measures it. The plugin adds
no session-start context, no prompt injection and no always-on reminder. The one unavoidable eager
cost is the description of the MCP tools when the plugin is enabled, which is why those tools sit
in a plugin-local server (a user who has not enabled the plugin pays nothing) and why their
description size is measured (REQ-GRAPH-008).

#### 4.0.6 Overlaps with requirements already in the parity register

Read on branch `roadmap/parity-2026-12-08` at `1e023b2`.

| Existing requirement | Relation |
|---|---|
| REQ-ECCA-015(b) — a token-bounded architecture map with a drift check (cluster CL-09) | **Same need.** REQ-GRAPH-019 (`report --map`) and REQ-GRAPH-028 (`build --check`) are its implementation. One of the two should own the box; this document proposes that REQ-ECCA-015(b) point at REQ-GRAPH-019 |
| REQ-EXT-CFG-001 — global / team / local configuration layers with team locks (CL-55) | REQ-GRAPH-027 and REQ-GRAPH-028 place the graph's keys and its artefact in those layers and add nothing to the layer model |
| CL-52 — "code-level impact ledger", deferred | REQ-GRAPH-013 is the structural half of it |
| CL-53 — runtime cost measured and gated, a bench command | REQ-GRAPH-030 uses that bench surface and does not create a second one |
| CL-38 — agent-office extensions | REQ-GRAPH-018 adds one row to it (a project map), with an open privacy question |
| CL-25 — learning within the one memory model | the reason `save-result` and `reflect` are declined |

### Domain A — The graph itself

#### REQ-GRAPH-001 · One versioned contract for a project graph

- **Derives from:** G040, G043, G050, G051, G064 (node ids, fragment validation, build, direction, `graph.json`).
- **User problem:** a graph that only its producer can read cannot feed a gate, an agent or a
  viewer, and one whose ids collide gives a wrong answer with no error.
- **Requirement:** the kernel ships `graph.v1` (JSON Schema 2020-12) describing one file:
  - `roots[]` — each with an id and a root-relative label, never an absolute path;
  - `build` — the extractors that ran (id, version, tier, files covered), counts of files skipped
    by reason, `complete` (boolean), and a digest of the sorted path-and-hash pairs of the tree;
  - `nodes[]` — `id`, `kind` (`file`, `directory`, `package`, `symbol`, `heading`, `test`,
    `fact`, `runbook`, `adr`, `requirement`, `asset`, `concept`), `path`, optional `line`, `name`;
  - `edges[]` — `from`, `to`, `kind` (`contains`, `imports`, `exports`, `defines`, `references`,
    `calls`, `tests`, `depends-on`, `documents`, `constrains`, `member-of`), `basis`, `evidence`
    (`path`, `line`), `extractor`;
  - `groups[]` — named sets of node ids.

  The graph is directed in every case. A node id is `<kind>:<root id>/<root-relative POSIX
  path>` with `#<name>` appended for symbols and headings, so two files cannot share an id.
  The file holds no timestamp, no absolute path, no host or user name, and no file content.
- **How it is better than the source:** the source validates fragments inside its own package and
  builds ids from one directory level, which lets two files collide (§6.1, W3). Here the contract
  is a kernel schema any consumer can validate, breaking changes add `graph.v2` and never edit
  `v1` (`fact-0003`), and ids are unique by construction.
- **Configuration:** none. A contract is not configurable.
- **Acceptance criteria:**
  - Given the fixture `js-small` built with `foundry graph build`, when
    `foundry validate graph.v1 .foundry/graph/graph.json` runs, then it exits 0.
  - Given a graph file in which one edge has no `evidence`, when the same command runs, then it
    exits 1 and names the index of that edge.
  - Given a fixture containing `a/util/x.mjs` and `b/util/x.mjs` (boundary: same stem, same
    parent name), when it is built, then the graph holds two `file` nodes with different ids, and
    a test asserting that count exits 0.
  - Given any built fixture, when a test scans every string value of the graph, then none starts
    with `/`, a drive letter or `~`, and the test exits 0.
- **Proposed home:** `plugins/foundry-core/schemas/graph.v1.schema.json` plus its test; a new
  milestone for the graph plugin (§5.5).
- **Depends on:** nothing.
- **Priority:** P0 — every other requirement reads or writes this file.

#### REQ-GRAPH-002 · Standard-library extractors, each with a statement of what it cannot see

- **Derives from:** G001, G002, G015, G027, G028, G088.
- **User problem:** a user of a zero-dependency framework cannot be asked to install a parser
  toolchain before the first answer, and a graph that silently misses edges is worse than none.
- **Requirement:** tier 1 ships these extractors, written in Node standard library:

  | Extractor | Sees | Declares that it does not see |
  |---|---|---|
  | `fs` | files, directories, `contains` edges, byte size | anything inside a file |
  | `js-imports` (`.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.tsx`) | `import … from`, `export … from`, `import('<literal>')` and `require('<literal>')`, after comments, strings and template literals have been masked by a lexer; relative specifiers resolved to a file (extension and index resolution); bare specifiers recorded as `package` nodes; type-only imports flagged | computed specifiers; path aliases unless mapped in configuration; bundler-specific resolution; code generated at build time |
  | `json-manifest` | `package.json` (dependencies by group, workspaces, entry points) and Claude Code `plugin.json` dependencies, as `declared` edges | manifests of other ecosystems until a standard-library parser for their format exists |
  | `markdown` | headings with the line range each one opens; relative links; inline paths that resolve to an existing file | meaning; links built by a site generator |
  | `yaml` | the file, and string values that resolve to an existing path in the tree (for example a CI workflow that runs a script) | values assembled at run time |

  An import that cannot be resolved becomes an entry in `build.unresolved` with its reason
  (`computed`, `alias`, `missing`); it is never dropped. `foundry graph status` prints, per
  extractor, the files covered, the files of that type skipped and the extractor's declared blind
  spots. A file the lexer cannot tokenise keeps its `file` node, is counted in
  `build.extractorErrors`, and sets `build.complete` to `false`.
- **How it is better than the source:** the source parses about 40 languages through 26 required
  parser packages and, per its own README, parses a file under the wrong language "without
  failing" when an extension is ambiguous. Here the first tier needs nothing installed, says per
  extractor what is missing, and counts what it could not resolve.
- **Configuration:** `graph.include`, `graph.exclude`, `graph.aliases` (specifier prefix → path).
- **Acceptance criteria:**
  - Given a fixture file with three static imports, one `import('./x.mjs')` and one
    `import(name)`, when it is built, then the graph holds four `imports` edges from that file,
    `build.unresolved` holds one entry with reason `computed`, and the build exits 0.
  - Given a fixture file whose only `import` text is inside a comment and inside a string
    (rejection path), when it is built, then the graph holds zero `imports` edges from that file.
  - Given a fixture file with an unterminated template literal, when it is built, then the build
    exits 0, `build.complete` is `false` and `build.extractorErrors` is 1.
  - Given a fixture workflow file that runs `scripts/check.mjs`, when it is built, then an edge
    from the workflow to that script exists with basis `matched`.
- **Proposed home:** `plugins/foundry-graph/lib/extract/`; reuses `plugins/foundry-core/lib/parse/`
  (M10). A TOML parser, if wanted, is an M10 extension and not part of P0.
- **Depends on:** REQ-GRAPH-001, REQ-GRAPH-005, REQ-GRAPH-006.
- **Priority:** P0 — the thinnest graph that answers "which files depend on this file".

#### REQ-GRAPH-003 · Symbol tier: definitions, exports and labelled heuristic call edges

- **Derives from:** G029, G085.
- **User problem:** "where is this defined" and "which files use it" are the two lookups that
  today cost a Grep across the tree and a read of every hit.
- **Requirement:** for the JS/TS family the plugin records top-level declarations (functions,
  classes, bound constants, and for TypeScript interfaces, type aliases and enums) as `symbol`
  nodes with `defines` and `exports` edges, links a named import to the symbol it resolves to
  (`references`), and records a `calls` edge from a file to an imported symbol it invokes. Each of
  these edges has basis `matched`. The plugin does not claim method resolution, dynamic dispatch
  or calls through reassigned names, and `outline <file>` lists a file's symbols in line order.
- **How it is better than the source:** the source asks subagents for call edges the parser did
  not find and needs a rule in its prompt forbidding cross-language calls. Here a call edge exists
  only where code matched it, carries its line, and says it is a match and not a parse.
- **Configuration:** `graph.tiers.symbols` (`on` | `off`).
- **Acceptance criteria:**
  - Given a fixture with `export function a(){}` in `m.mjs` and `import {a} from './m.mjs'; a()`
    in `n.mjs`, when it is built, then `foundry graph def a` exits 0 and prints `m.mjs:1`, and
    `foundry graph callers a` exits 0 and prints one line for `n.mjs` tagged `[matched]`.
  - Given a symbol name that two files define (rejection path), when `foundry graph def <name>`
    runs, then it exits 1 and lists both candidates with their paths.
  - Given a file with zero top-level declarations (boundary), when `outline` runs on it, then it
    exits 0 and prints no symbol line.
- **Proposed home:** `plugins/foundry-graph/lib/extract/js-symbols.mjs`.
- **Depends on:** REQ-GRAPH-002.
- **Priority:** P1 — file-level edges already carry the P0 measurement; symbols sharpen it.

#### REQ-GRAPH-004 · Incremental rebuild keyed by content hash, identical to a full build

- **Derives from:** G032, G093, G094, G095, G096, G097, G099.
- **User problem:** a graph that takes a full rebuild after each edit is not kept current, and one
  that is kept current by a shortcut drifts from the tree without anyone noticing.
- **Requirement:** the build writes `.foundry/graph/manifest.json` holding, per included file, the
  SHA-256 of its bytes and the id and version of each extractor that read it. A later build
  re-extracts a file only when its hash or an extractor version changed, removes the nodes and
  edges of deleted files, and prints the difference (files added, changed, removed; nodes and
  edges added and removed). The decision is taken on the content hash, not on a modification
  time. The result of an incremental build is **byte-identical** to a full build of the same
  tree. The graph is written to a temporary file and renamed, so an interrupted build leaves the
  previous graph in place. `--full` ignores the manifest.
- **How it is better than the source:** the source's incremental path is a sequence of shell
  blocks the model runs in order, with a hand-made backup of the old graph and a clean-up list;
  its code-only shortcut is decided from a list of extensions typed into the prompt. Here the
  whole path is one command with an equality property that a test checks.
- **Configuration:** none beyond scope (REQ-GRAPH-005).
- **Acceptance criteria:**
  - Given a built fixture, when the bytes of one file change and `foundry graph build` runs, then
    it exits 0, prints `changed 1`, and `cmp` between the result and a `build --full` of a fresh
    copy of the same tree exits 0.
  - Given a built fixture, when one file is deleted and the build runs, then no node has that
    path and the build exits 0.
  - Given a built fixture, when one file's modification time changes and its bytes do not
    (boundary), then the build prints `changed 0`.
  - Given a manifest that is not valid JSON (rejection path), when the build runs, then it prints
    a message of class `manifest unreadable — full build`, performs a full build and exits 0.
  - Given a build killed after extraction and before the rename, when `foundry graph status`
    runs, then it reports the previous graph, and the previous file is byte-identical to before.
- **Proposed home:** `plugins/foundry-graph/lib/build.mjs`.
- **Depends on:** REQ-GRAPH-001, REQ-GRAPH-002.
- **Priority:** P0 — without it the graph is stale after the first edit of a session.

#### REQ-GRAPH-005 · Scope, ignore and sensitive-file rules

- **Derives from:** G020, G021, G022, G024, G025, G026, G127.
- **User problem:** a tool that walks the tree will read build output, vendored packages and
  credential files unless something stops it, and the user has to be able to see what was left out.
- **Requirement:** a file is read only when it is inside a declared root, is not excluded by the
  repository's version-control ignore rules, is not matched by `graph.exclude`, is not under a
  built-in excluded directory (the list is a data file in the plugin), is a regular file reached
  without following a symbolic link out of the root, is not larger than `graph.maxFileBytes`, and
  does not have a name on the sensitive-name list (a data file; template files such as an example
  environment file are allowed). A binary file (a NUL byte in its first block) gets a `file` node
  and no extraction. `foundry graph status` prints the count of files skipped per reason. The
  names of skipped files are printed only with `--show-skipped`, and names in the sensitive
  category are not printed by that flag either. The graph directory itself and
  `.foundry/{scratch,metrics,blackboard}` are never scanned.
- **How it is better than the source:** equivalent in intent to the source's detection step. The
  differences are that the lists are data files a team can extend and lock (REQ-GRAPH-027), and
  that a test proves a sensitive file was never opened instead of trusting the classifier.
- **Configuration:** `graph.include`, `graph.exclude`, `graph.maxFileBytes`, `graph.roots`.
- **Acceptance criteria:**
  - Given a fixture holding `.env` with a marker string, an ignored `dist/x.js`, one file one byte
    over the configured cap and a symbolic link to a file outside the root, when it is built with
    `--json`, then the build exits 0, `build.skipped` reads `{ignored:1, sensitive:1, oversize:1,
    outside-root:1}`, the marker string is absent from the graph, and the build's standard output
    does not contain the string `.env`.
  - Given a file whose size equals the cap exactly (boundary), when it is built, then it is
    extracted; given one byte more, then it is counted under `oversize`.
  - Given `--show-skipped`, when the same fixture is built, then `dist/x.js` is printed and the
    sensitive file is not.
- **Proposed home:** `plugins/foundry-graph/lib/scope.mjs` and `plugins/foundry-graph/data/`.
- **Depends on:** REQ-GRAPH-029 for the rule about what is stored.
- **Priority:** P0 — it is the first half of the privacy answer.

#### REQ-GRAPH-006 · Each edge says how it was obtained and where; no model-assigned score

- **Derives from:** G041, G045, G047 (and the decline of G046).
- **User problem:** an answer built on an edge nobody can check is a guess that looks like a fact.
- **Requirement:** each edge carries `basis`, one of:
  - `parsed` — produced by a syntax-level tool through an external index (tier 2);
  - `matched` — produced by a standard-library lexer or pattern (tier 1);
  - `declared` — stated by a person in a manifest, front matter or a fact;
  - `inferred` — produced by a model in the opt-in pass (tier 3);

  plus `evidence` (the path and line the edge was read from) and the id of the extractor. There
  is no numeric confidence. An edge without evidence fails validation. Edges with basis
  `inferred` are left out of query answers unless `--include-inferred` is passed, are tagged in
  the output when included, and are never read by a gate (REQ-GRAPH-014) or by the baseline
  measurement (REQ-GRAPH-011). A later tier never overwrites an edge of an earlier tier: both are
  kept, each with its basis.
- **How it is better than the source:** the source's audit trail is three classes and a score
  that the extracting model assigns to its own output, with a rubric added because the scores
  collapsed into two clusters. Here the trail records a fact that can be re-checked — which code
  produced the edge and from which line.
- **Configuration:** `--include-inferred` per query; `graph.semantic` (REQ-GRAPH-023) decides
  whether such edges exist at all.
- **Acceptance criteria:**
  - Given any built fixture, when `foundry graph importers <file> --json` runs, then each edge in
    the output has `basis`, `evidence.path`, `evidence.line` and `extractor`, and a test asserting
    this exits 0.
  - Given a graph that contains one `inferred` edge into file F (rejection path), when
    `foundry graph importers F` runs without the flag, then that edge is not printed; with the
    flag it is printed with the tag `[inferred]`.
  - Given a graph with one `matched` and one `parsed` edge between the same two nodes
    (boundary), when it is validated, then validation exits 0 and both edges are present.
- **Proposed home:** part of `graph.v1` and of `plugins/foundry-graph/lib/query.mjs`.
- **Depends on:** REQ-GRAPH-001.
- **Priority:** P0 — it is what "audit trail" means once the model is taken out of the loop.

---

## Appendix A — Inventory: one row per capability, one verdict per row

Layer **S** = described by the installed skill `0.8.25` (line numbers of `SKILL.md`). Layer **P** =
present only in the `0.9.128` package (file in the sdist, or README section).

| # | Layer | Group | Capability | Observed in | Verdict | Reference | Note |
|---|---|---|---|---|---|---|---|
| G001 | S | Inputs | Code files (structural parsing, about 40 languages claimed) | SKILL 244-268; README "What files it handles" | **GAP** | REQ-GRAPH-002, REQ-GRAPH-022 | JS/TS/JSON/Markdown/YAML in the stdlib tier; other languages through external indexes |
| G002 | S | Inputs | Documents (.md, .txt) as concept sources | SKILL 270-397 | **GAP** | REQ-GRAPH-002, REQ-GRAPH-023 | headings and links are deterministic; concepts need the opt-in semantic pass |
| G003 | S | Inputs | Papers (PDF) as concept and citation sources | SKILL 161-165, 348 | **GAP** | REQ-GRAPH-024 | read by the host session, never by a bundled PDF parser |
| G004 | S | Inputs | Images read with vision (screenshot, chart, diagram, whiteboard) | SKILL 350-356 | **GAP** | REQ-GRAPH-024 | host session reads the image; edges are marked inferred |
| G005 | S | Inputs | Video and audio transcribed locally with Whisper | SKILL 182-225 | **GAP** | REQ-GRAPH-024 | transcript sidecar produced by a tool the user already has; no bundled model |
| G006 | S | Inputs | Whisper model size selection (--whisper-model) | SKILL 22, 225 | **DECLINE** | - | Foundry ships no transcription model; the choice belongs to the external tool (REQ-GRAPH-024 reads its output) |
| G007 | S | Inputs | GitHub URL cloned into a per-user cache | SKILL 60-66 | **GAP** | REQ-GRAPH-025 | the user's own git clones; Foundry builds any local path and adds no network client |
| G008 | S | Inputs | Branch selection for a cloned repository (--branch) | SKILL 17 | **DECLINE** | - | a git argument; the user checks out the branch before building |
| G009 | S | Inputs | Several repositories merged into one cross-repository graph | SKILL 68-81 | **GAP** | REQ-GRAPH-025 |  |
| G010 | S | Inputs | Monorepo subfolders built separately and merged | SKILL 83-101 | **GAP** | REQ-GRAPH-025 | roots are declared, not clobbered |
| G011 | S | Inputs | add <url>: fetch a web page, tweet, arXiv abstract, PDF, image or video into the corpus | SKILL 1063-1093 | **DECLINE** | - | a built-in fetcher is a network client and an SSRF surface in a plugin whose promise is that nothing leaves the machine; a file the host's own fetch tool saved is graphed with its source URL (REQ-GRAPH-024) |
| G012 | S | Inputs | Author and contributor tags on ingested sources | SKILL 35-36, 373 | **GAP** | REQ-GRAPH-024 | front-matter provenance copied onto document nodes |
| G013 | P | Inputs | Office files (docx, xlsx) converted to Markdown | detect.py (docx_to_markdown, xlsx_to_markdown); extra "office" | **GAP** | REQ-GRAPH-024 | sidecar text only; no bundled converter |
| G014 | P | Inputs | Google Workspace shortcut files exported through an external CLI | google_workspace.py | **DECLINE** | - | needs a Google account and an outward call; connectors are M17/M70, not the graph |
| G015 | P | Inputs | Package manifests ingested deterministically (several ecosystems) | manifest_ingest.py | **GAP** | REQ-GRAPH-002 | package.json and plugin.json at P0; XML manifests through lib/parse/xml.mjs; TOML needs a new stdlib parser |
| G016 | P | Inputs | MCP server configuration files as nodes | mcp_ingest.py | **GAP** | REQ-GRAPH-012 |  |
| G017 | P | Inputs | Live PostgreSQL schema introspection | pg_introspect.py; extra "postgres" | **DECLINE** | - | needs credentials and a database connection; revisit if foundry-dev database work asks for it. SQL files are REQ-GRAPH-022 |
| G018 | P | Inputs | External code index ingestion (simplified SCIP JSON) | scip_ingest.py | **GAP** | REQ-GRAPH-022 | the source's own module says it is a skeleton not wired to the CLI |
| G019 | P | Inputs | Extension-to-language overrides for ambiguous extensions | README "Project configuration"; rcfile.py | **GAP** | REQ-GRAPH-027 |  |
| G020 | S | Detection | File classification into code, document, paper, image, video | SKILL 145-166 | **GAP** | REQ-GRAPH-005 |  |
| G021 | S | Detection | Word and file counts of the corpus | SKILL 159-166 | **GAP** | REQ-GRAPH-005, REQ-GRAPH-030 |  |
| G022 | S | Detection | Sensitive files skipped; count reported, names withheld | SKILL 172 | **GAP** | REQ-GRAPH-005 | reuses the credential shapes of lib/secrets.mjs for content, and path patterns for names |
| G023 | S | Detection | Corpus-size gate: warn and ask to narrow above 2,000,000 words or 500 files | SKILL 173-179 | **GAP** | REQ-GRAPH-030 | limits are measured and published, not asked about mid-run |
| G024 | P | Detection | Ignore rules: VCS ignore files, a project ignore file, --exclude, --no-gitignore | README "Ignoring files" | **GAP** | REQ-GRAPH-005 |  |
| G025 | P | Detection | Report of paths skipped by ignore rules | README "Ignoring files" | **GAP** | REQ-GRAPH-005 |  |
| G026 | P | Detection | Noise-directory and build-output detection | detect.py (_is_noise_dir, _has_build_output_markers) | **GAP** | REQ-GRAPH-005 |  |
| G027 | S | Extraction | Structural extraction without a model call | SKILL 231, 244-268 | **GAP** | REQ-GRAPH-002 |  |
| G028 | S | Extraction | Import edges | SKILL 346 | **GAP** | REQ-GRAPH-002 |  |
| G029 | S | Extraction | Call edges with caller-to-callee direction, never across languages | SKILL 349 | **GAP** | REQ-GRAPH-003, REQ-GRAPH-022 | heuristic in the stdlib tier and labelled so; parsed only through an external index |
| G030 | P | Extraction | Inheritance and mixin edges resolved across files | README "What it does" | **GAP** | REQ-GRAPH-022 |  |
| G031 | S | Extraction | Semantic extraction by parallel subagents, 20-25 files per chunk | SKILL 270-397 | **GAP** | REQ-GRAPH-023 | opt-in, never part of a gate |
| G032 | S | Extraction | Extraction cache checked before any dispatch | SKILL 282-304 | **GAP** | REQ-GRAPH-004 |  |
| G033 | S | Extraction | Semantic backend through a Gemini API key | SKILL 233-238 | **DECLINE** | - | sends project content to a third-party API from inside the plugin; contradicts REQ-GRAPH-029 |
| G034 | P | Extraction | Other model backends (Kimi, Claude API, OpenAI, DeepSeek, Azure, Bedrock, Ollama) and a provider registry | README "Privacy"; cli.py "provider" | **DECLINE** | - | same reason; the host session is the only model REQ-GRAPH-023 uses |
| G035 | S | Extraction | Deep mode: more aggressive inferred edges | SKILL 19, 358-359 | **GAP** | REQ-GRAPH-023 | a setting of the opt-in pass |
| G036 | S | Extraction | Semantic-similarity edges between unlinked concepts | SKILL 361-365 | **GAP** | REQ-GRAPH-023 |  |
| G037 | S | Extraction | Hyperedges: groups of three or more nodes | SKILL 367-371 | **GAP** | REQ-GRAPH-020 | groups are deterministic memberships in graph.v1 |
| G038 | S | Extraction | Rationale (why a decision was made) attached to concept nodes | SKILL 348 | **GAP** | REQ-GRAPH-012 | Foundry already records rationale in ADRs and facts; the graph links to them |
| G039 | P | Extraction | Rationale comments and ADR/RFC citations as nodes linked to code | README "What it does" | **GAP** | REQ-GRAPH-012 |  |
| G040 | S | Extraction | Deterministic node id scheme (parent directory + file stem + symbol) | SKILL 390 | **GAP** | REQ-GRAPH-001 | ids use the full root-relative path, so two files cannot collide |
| G041 | S | Extraction | Merge of structural and semantic fragments, structural first | SKILL 478-510 | **GAP** | REQ-GRAPH-006 | tiers never overwrite each other; each edge keeps its basis |
| G042 | P | Extraction | Entity deduplication (fuzzy merge of near-identical nodes) | dedup.py | **GAP** | REQ-GRAPH-023 | only meaningful for model-produced nodes |
| G043 | P | Extraction | Validation of an extraction fragment's shape | validate.py | **GAP** | REQ-GRAPH-001 | a kernel contract validated by the existing validator |
| G044 | P | Extraction | Slicing of oversized documents instead of silent truncation | file_slice.py | **GAP** | REQ-GRAPH-030 |  |
| G045 | S | Audit trail | Three confidence classes: EXTRACTED, INFERRED, AMBIGUOUS | SKILL 341-344 | **GAP** | REQ-GRAPH-006 | replaced by a basis that names how the edge was obtained |
| G046 | S | Audit trail | Numeric confidence score on every edge | SKILL 376-388 | **DECLINE** | - | a number a model assigns to its own output is not evidence; REQ-GRAPH-006 records basis and location instead |
| G047 | S | Audit trail | Source file and location on nodes and edges | SKILL 393 | **GAP** | REQ-GRAPH-006 |  |
| G048 | S | Audit trail | Token cost of extraction shown in the report | SKILL 409, 533, 1154 | **GAP** | REQ-GRAPH-011 | read from measured usage, never typed in by a model |
| G049 | S | Audit trail | Cumulative cost file per project | SKILL 709-731 | **EXISTS** | plugins/foundry-core/lib/usage.mjs; `foundry usage ingest` | usage events are recorded per session, agent, wave and workflow |
| G050 | S | Build and analysis | Graph build, undirected by default | SKILL 514-530 | **GAP** | REQ-GRAPH-001 |  |
| G051 | S | Build and analysis | Directed graph on request (--directed) | SKILL 21, 514 | **GAP** | REQ-GRAPH-001 | always directed; direction is never discarded |
| G052 | S | Build and analysis | Community detection | SKILL 531 | **GAP** | REQ-GRAPH-020 | deterministic grouping; a third-party clustering library is not available |
| G053 | P | Build and analysis | Leiden clustering with a silent Louvain fallback | README "Labeling and rendering limits"; cluster.py | **GAP** | REQ-GRAPH-020 | same input must give the same groups |
| G054 | P | Build and analysis | Cluster resolution and hub-exclusion options | README "Common commands" | **GAP** | REQ-GRAPH-020 |  |
| G055 | S | Build and analysis | Cohesion score per community, shown as a raw number | SKILL 532, 1155 | **GAP** | REQ-GRAPH-020 |  |
| G056 | S | Build and analysis | Most-connected nodes ("god nodes") | SKILL 534 | **GAP** | REQ-GRAPH-019 |  |
| G057 | S | Build and analysis | Surprising connections across communities | SKILL 535 | **GAP** | REQ-GRAPH-019 | reported as cross-group edges with their evidence |
| G058 | S | Build and analysis | Suggested questions | SKILL 538, 591 | **GAP** | REQ-GRAPH-019 | kept as a list of places to inspect, not as prompts |
| G059 | S | Build and analysis | Community names written by the model | SKILL 564-602 | **GAP** | REQ-GRAPH-020 | deterministic names by default; model names only in the opt-in pass |
| G060 | P | Build and analysis | Label persistence keyed by a membership signature | README "Labeling and rendering limits" | **GAP** | REQ-GRAPH-020 |  |
| G061 | S | Build and analysis | Empty-graph stop | SKILL 552-560 | **GAP** | REQ-GRAPH-009 | could-not-measure, exit 2 |
| G062 | P | Build and analysis | Import-cycle detection | cli.py "cycles"; serve.py import_cycles | **GAP** | REQ-GRAPH-019 |  |
| G063 | P | Build and analysis | Graph diagnostics subcommand | diagnostics.py; cli.py "diagnose" | **GAP** | REQ-GRAPH-009 |  |
| G064 | S | Outputs | graph.json | SKILL 542 | **GAP** | REQ-GRAPH-001 |  |
| G065 | S | Outputs | GRAPH_REPORT.md | SKILL 540-541 | **GAP** | REQ-GRAPH-019 |  |
| G066 | S | Outputs | Interactive HTML graph | SKILL 617-622 | **GAP** | REQ-GRAPH-018 |  |
| G067 | S | Outputs | Community-level aggregation above 5,000 nodes, with a warning | SKILL 620, 1156 | **GAP** | REQ-GRAPH-018 |  |
| G068 | S | Outputs | --no-viz | SKILL 24 | **GAP** | REQ-GRAPH-018 | the viewer is a separate command and is never produced by a build |
| G069 | P | Outputs | Collapsible tree page | tree_html.py | **GAP** | REQ-GRAPH-018 |  |
| G070 | P | Outputs | Call-flow page (Mermaid) | callflow_html.py | **GAP** | REQ-GRAPH-021 | Mermaid text export |
| G071 | S | Outputs | Obsidian vault, one file per node | SKILL 604-615 | **DECLINE** | - | a third-party note format with one file per node; the report (REQ-GRAPH-019) and the exports (REQ-GRAPH-021) cover reading the graph |
| G072 | S | Outputs | Wiki: an index and one article per community | SKILL 624-632 | **GAP** | REQ-GRAPH-019 | same need as the token-bounded map of REQ-ECCA-015 |
| G073 | S | Outputs | Cypher file for Neo4j | SKILL 636-640 | **DECLINE** | - | a single database vendor's import format; GraphML (REQ-GRAPH-021) is the neutral exchange |
| G074 | S | Outputs | Direct push to a running Neo4j | SKILL 642-648 | **DECLINE** | - | a network write with credentials from inside the plugin; contradicts REQ-GRAPH-029 |
| G075 | P | Outputs | FalkorDB export | cli.py export "falkordb" | **DECLINE** | - | same reason as the Neo4j rows |
| G076 | S | Outputs | SVG export | SKILL 650-654 | **GAP** | REQ-GRAPH-021 |  |
| G077 | S | Outputs | GraphML export | SKILL 656-660 | **GAP** | REQ-GRAPH-021 |  |
| G078 | S | Query | query: breadth-first traversal | SKILL 959-966 | **GAP** | REQ-GRAPH-007 |  |
| G079 | S | Query | query --dfs: depth-first traversal | SKILL 966 | **GAP** | REQ-GRAPH-007 |  |
| G080 | S | Query | query --budget: answer capped at N tokens | SKILL 39, 1012 | **GAP** | REQ-GRAPH-007 |  |
| G081 | S | Query | Query expansion restricted to the graph's own vocabulary | SKILL 968-1004 | **GAP** | REQ-GRAPH-007 | done by code (candidate list), not by a prompt |
| G082 | S | Query | path: shortest path between two nodes | SKILL 1027-1041 | **GAP** | REQ-GRAPH-007 |  |
| G083 | S | Query | explain: one node and its connections | SKILL 1045-1059 | **GAP** | REQ-GRAPH-007 |  |
| G084 | S | Query | save-result: answers written back into the corpus | SKILL 1017-1023 | **DECLINE** | - | a second memory inside the graph would be a fifth tier (AUTHORING.md section 3); corrections already have a path (`foundry memory candidates`) |
| G085 | P | Query | reflect: a lessons file built from saved answers | reflect.py | **DECLINE** | - | same reason as save-result |
| G086 | P | Query | Terse lookups: def, callers, callees, chain, importers, outline | terse.py; cli.py _TERSE_COMMANDS | **GAP** | REQ-GRAPH-007, REQ-GRAPH-003 | importers and outline at P0; the call-based ones need the symbol tier |
| G087 | P | Query | tests: test functions that exercise a symbol | terse.py | **GAP** | REQ-GRAPH-017 |  |
| G088 | P | Query | affected: reverse traversal (blast radius) | affected.py | **GAP** | REQ-GRAPH-013 |  |
| G089 | P | Query | section: the text of one Markdown section | sections.py | **GAP** | REQ-GRAPH-002 | heading nodes carry line ranges so a caller reads exactly that range |
| G090 | P | Query | Query exit codes (answer, ambiguous, no match) | README "Using the graph directly" | **GAP** | REQ-GRAPH-007 | Foundry's 0/1/2 convention (fact-0012) |
| G091 | P | Query | Query filters: no tests, exclude by pattern, document demotion | README "Project configuration" | **GAP** | REQ-GRAPH-007 |  |
| G092 | P | Query | Query log under the user's cache directory, on by default | README "Privacy"; querylog.py | **DECLINE** | - | records questions outside the project by default; REQ-GRAPH-029 allows counts only, inside the project |
| G093 | S | Query | MCP stdio server with seven tools | SKILL 662-680 | **GAP** | REQ-GRAPH-008 |  |
| G094 | P | Query | Additional MCP tools (affected, sections, cycles, pull requests) | serve.py | **GAP** | REQ-GRAPH-008 | only the tools whose description cost is measured |
| G095 | S | Incremental | --update: re-extract only new and changed files | SKILL 786-809 | **GAP** | REQ-GRAPH-004 |  |
| G096 | S | Incremental | Deleted files pruned from the graph | SKILL 804-805, 876-884 | **GAP** | REQ-GRAPH-004 |  |
| G097 | S | Incremental | Code-only changes skip the model | SKILL 829-847 | **GAP** | REQ-GRAPH-004 | the deterministic tiers never call a model at all |
| G098 | S | Incremental | Graph diff after an update | SKILL 915-943 | **GAP** | REQ-GRAPH-004 |  |
| G099 | S | Incremental | Manifest saved for the next run | SKILL 701-707 | **GAP** | REQ-GRAPH-004 |  |
| G100 | S | Incremental | --cluster-only: regroup without re-extracting | SKILL 947-955 | **GAP** | REQ-GRAPH-020 |  |
| G101 | P | Incremental | --force full rebuild | cli.py extract/update "--force" | **GAP** | REQ-GRAPH-004 |  |
| G102 | S | Freshness | --watch: background rebuild with a debounce | SKILL 1097-1114 | **GAP** | REQ-GRAPH-026 | freshness by dirty marking and lazy re-hash; no daemon |
| G103 | S | Freshness | Post-commit git hook, appended to an existing hook | SKILL 1118-1130 | **GAP** | REQ-GRAPH-026 | a snippet is printed; Foundry never edits the user's git hooks |
| G104 | P | Freshness | Post-checkout hook | hooks.py | **GAP** | REQ-GRAPH-026 | same |
| G105 | P | Freshness | Git merge driver for a committed graph | hooks.py; cli.py "merge-driver" | **DECLINE** | - | REQ-GRAPH-028 makes it unnecessary: the artefact is derived, canonical and rebuilt on conflict |
| G106 | S | Activation | Skill trigger and the fast path to query when a graph exists | SKILL 3, 52 | **GAP** | REQ-GRAPH-010 |  |
| G107 | S | Activation | claude install: a section written into CLAUDE.md | SKILL 1134-1146 | **DECLINE** | - | prose a model may ignore is the pain decision D22 names; the graph reaches work through context-broker (REQ-GRAPH-010) |
| G108 | P | Activation | hook-guard: reminder, and an opt-in one-time block, before raw reads | cli.py "hook-guard" | **DECLINE** | - | blocking a read to advertise a tool is not a rule the user wrote; REQ-GRAPH-010 measures whether the graph path is used instead |
| G109 | P | Activation | Installers for other assistants (16 named) | install.py; pyproject description | **DECLINE** | - | this plugin targets Claude Code (M89 limit 8); multi-harness work is gated by D24 and has no milestone in ROADMAP.md yet (section 5.13, Track V gate box 4). The CLI and the graph file of REQ-GRAPH-007 and REQ-GRAPH-001 are harness-neutral by construction |
| G110 | S | Operations | Automatic installation of the package, including --break-system-packages | SKILL 124-133 | **DECLINE** | - | unsafe and unnecessary: the plugin is Node standard library only and installs nothing |
| G111 | S | Operations | Interpreter discovery and persistence | SKILL 105-143, 768-784 | **DECLINE** | - | no second runtime to discover |
| G112 | S | Operations | Token-reduction benchmark | SKILL 682-690 | **GAP** | REQ-GRAPH-011 | measured against the real alternative, with correctness |
| G113 | S | Operations | Final report pasted in chat and an offer to explore | SKILL 737-764 | **GAP** | REQ-GRAPH-032 | the map-codebase skill prints a bounded summary |
| G114 | S | Operations | Sponsorship link in the final message | SKILL 747 | **DECLINE** | - | not a capability |
| G115 | S | Operations | --help prints the usage block | SKILL 50 | **GAP** | REQ-GRAPH-007 |  |
| G116 | P | Operations | check-update | cli.py "check-update" | **DECLINE** | - | a network call to look for a newer version; Foundry plugins update through the marketplace |
| G117 | P | Operations | Project configuration file and environment variables | rcfile.py; README "Environment variables" | **GAP** | REQ-GRAPH-027 |  |
| G118 | P | Operations | Output directory override | README "Project configuration" (GRAPHIFY_OUT) | **GAP** | REQ-GRAPH-028 |  |
| G119 | P | Operations | Team setup: commit or share the graph | README "Team setup" | **GAP** | REQ-GRAPH-028 |  |
| G120 | P | Operations | Cross-project global graph (add, remove, list) | global_graph.py | **GAP** | REQ-GRAPH-025 |  |
| G121 | P | Operations | Cross-repository call completion | cross_repo_calls.py | **GAP** | REQ-GRAPH-025 |  |
| G122 | P | Operations | Pull-request dashboard: CI and review state | prs.py | **EXISTS** | plugins/foundry-oss/agents/issue-triager.md; plugins/foundry-pmo/agents/github-operator.md | read through gh; no graph needed |
| G123 | P | Operations | Pull-request triage ranked by a model | prs.py (--triage) | **EXISTS** | plugins/foundry-oss/agents/issue-triager.md | a protocol with severity and priority, not a ranking call |
| G124 | P | Operations | Pull-request graph impact and shared-subsystem conflicts | prs.py (<number>, --conflicts) | **GAP** | REQ-GRAPH-016 |  |
| G125 | P | Security | Graph path validation and size cap | security.py | **GAP** | REQ-GRAPH-005 |  |
| G126 | P | Security | Label sanitising and secret redaction | security.py | **GAP** | REQ-GRAPH-029 |  |
| G127 | P | Security | Fetch guard against private addresses and file redirects | security.py | **DECLINE** | - | no fetcher exists to guard (see the add <url> row) |
| G128 | P | Security | No telemetry | README "Privacy" | **GAP** | REQ-GRAPH-029 | proved by a test, not stated |
| G129 | P | Operations | Hosted product for continuous multi-repository graphs | README tip box | **DECLINE** | - | a hosted service; outside a local plugin |
| G130 | P | Query | Non-Latin tokenisation (extra "chinese") | pyproject extras | **DECLINE** | - | needs a segmentation dependency; the limit is published (REQ-GRAPH-031) |
