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
