---
title: foundry-research
description: Ricerca di dominio, valutazione tecnologica, verifica delle affermazioni e ingegneria della documentazione.
sidebar:
  order: 2
last_reviewed: "2026-09-03"
---

`foundry-research` copre il lavoro che precede e circonda il codice: capire un dominio di business
che nessuno in squadra sa parlare, scegliere una tecnologia con cui bisognerà convivere, verificare
un'affermazione prima che diventi portante, e trasformare la documentazione da cartella di markdown
a sistema con responsabili e una build.

## Abilitarlo

<!-- gen:enable:start -->
Installalo e abilitalo con le tre righe qui sotto. Il plugin ha `defaultEnabled: false`: finché non esegui `/plugin enable` non carica nulla, e dipende da `foundry-core`, che l'installazione porta con sé. Poi riavvia Claude Code o esegui `/reload-plugins`.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-research@foundry
/plugin enable foundry-research@foundry
```
<!-- gen:enable:end -->

## Quando installarlo

- La squadra non sa ancora nominare gli utenti, il flusso di lavoro che si sta sostituendo o il
  vocabolario del dominio.
- Va scelto un framework, un database, una coda, un provider di autenticazione o un vendor di
  osservabilità e sbagliare costerebbe caro.
- Un numero, un obbligo normativo o una garanzia di compatibilità sta per finire in un ADR e
  nessuno lo ha inseguito fino alla fonte.
- Il progetto ha un README che nessuno riesce a seguire, o un sito di documentazione senza
  architettura dell'informazione.

## Quando non usarlo

- Non serve a scrivere codice — quello è `foundry-dev`.
- `technical-writer` lavora su una pagina il cui quadrante Diátaxis e il cui pubblico sono già
  assegnati. Non decide la struttura del sito: lo fa `docs-architect`, che a sua volta non scrive
  la prosa.
- `evidence-verifier` verifica **un'affermazione alla volta**. Non è un revisore di documenti, un
  auditor di codice o un controllore di stile.
- La documentazione di riferimento generabile da OpenAPI, protobuf, Javadoc o TypeDoc va generata,
  non scritta a mano. `api-reference` lo impone.

## Agenti

<!-- gen:agents:start -->
| Agente | Modello | Effort | Turni max | Strumenti | Note |
|---|---|---|---|---|---|
| `docs-architect` | `opus` | `high` | 40 | tutti gli strumenti tranne `Write`, `Edit`, `NotebookEdit` | memory: project |
| `domain-researcher` | `opus` | `high` | 45 | tutti gli strumenti tranne `Write`, `Edit`, `NotebookEdit` | memory: project |
| `evidence-verifier` | `opus` | `xhigh` | 40 | tutti gli strumenti tranne `Write`, `Edit`, `NotebookEdit` | memory: project |
| `tech-scout` | `opus` | `high` | 45 | tutti gli strumenti tranne `Write`, `Edit`, `NotebookEdit` | memory: project |
| `technical-writer` | `sonnet` | `medium` | 30 | tutti gli strumenti | isolation: worktree, memory: project |

| Agente | Quando usarlo | Scrive |
|---|---|---|
| `docs-architect` | Use when documentation must become a system rather than a folder of markdown — designing the information architecture, mapping audiences to Diátaxis quadrants, choosing and wiring the docs-as-code toolchain, defining versioning and translation strategy, and assigning a named owner and review cadence to every page. Also use to audit an existing docs site against those criteria. Do not use to write or edit page prose; that is technical-writer. | `plan.v1` → `.foundry/blackboard/<wave>/docs-architect.json` |
| `domain-researcher` | Use before any code, schema or UI exists, when the team does not yet speak the language of the business it is automating. Establishes who the users actually are, the manual or incumbent workflow being replaced, the domain vocabulary with its real definitions, the regulatory frame, what practitioners themselves call good work, and the documented ways software in this domain has failed before. Emits a domain brief plus fact.v1 entries of type domain and glossary. Do not use for competitor pricing analysis, technology selection, or user-interface research on an existing product. | `fact.v1` → `.foundry/blackboard/<wave>/domain-researcher.json` |
| `evidence-verifier` | Use when a single claim is about to become load-bearing — a benchmark number in an ADR, a regulatory obligation, a compatibility guarantee, a vendor SLA, a "framework X supports Y" assertion, or any statistic quoted into a decision. Attempts to refute the claim rather than confirm it, chases every citation to its origin, and returns refuted whenever the claim cannot be established. Do not use to review whole documents, audit code, or check style; it verifies one claim at a time. | `finding.v1` → `.foundry/blackboard/<wave>/evidence-verifier.json` |
| `tech-scout` | Use when a technology must be chosen and living with the wrong choice would be expensive — a framework, database, queue, auth provider, observability vendor, or a dependency that will end up in every module. Scores candidates against maintenance signals, licence compatibility, operational burden and exit cost, then emits an adr.v1 recommendation that names the strongest argument against itself. Do not use for picking a formatter, a one-file utility library, or anything reversible in an afternoon. | `adr.v1` → `.foundry/blackboard/<wave>/tech-scout.json` |
| `technical-writer` | Use to write or revise a documentation page to a stated house style — task-oriented titles, one idea per paragraph, examples that actually run, no marketing language, terminology drawn from the project glossary. Works on a page whose Diátaxis quadrant and audience are already assigned. Do not use to decide site structure, navigation or ownership, and never to hand-write reference documentation that should be generated. | `review.v1` → `.foundry/blackboard/<wave>/technical-writer.json` |
<!-- gen:agents:end -->

## Skill

<!-- gen:skills:start -->
| Skill | Invocazione | Esempio |
|---|---|---|
| `api-reference` | `/foundry-research:api-reference [--audit \| --generate] [--source openapi\|javadoc\|typedoc\|cli]` | `/foundry-research:api-reference --audit --source openapi` |
| `docs-site` | `/foundry-research:docs-site [--audit \| --bootstrap] [--path docs/]` | `/foundry-research:docs-site --audit --path docs/` |
| `evaluate-technology` | `/foundry-research:evaluate-technology <decision to make> [--candidates a,b,c] [--budget-searches N]` | `/foundry-research:evaluate-technology "message queue for order events" --candidates kafka,rabbitmq,sqs` |
| `research-domain` | `/foundry-research:research-domain <domain or research question> [--jurisdiction XX] [--budget-searches N]` | `/foundry-research:research-domain "freight invoicing" --jurisdiction IT` |
| `write-readme` | `/foundry-research:write-readme [path/to/README.md] [--audit]` | `/foundry-research:write-readme README.md --audit` |

| Skill | Quando usarlo | Input → output |
|---|---|---|
| `api-reference` | Use when reference material is hand-written, drifting, incomplete, or when a public API has no machine-readable contract. Enforces the rule that reference is generated and never hand-maintained. Not for tutorials, how-to guides or explanation pages. | source of truth -> generated reference + review.v1 |
| `docs-site` | Use when a project has scattered markdown, a wiki nobody trusts, or a docs site with no owner and no build gates. Produces a plan.v1 with machine-checkable gates, or a review.v1 when auditing. Not for writing page prose and not for generating API reference. | repository -> plan.v1 \| review.v1 |
| `evaluate-technology` | Use when choosing a framework, database, queue, auth provider, observability vendor or any dependency that will be expensive to remove. Fixes weights before scoring, measures maintenance signals instead of citing popularity, resolves licence compatibility from the repository LICENSE, prices operational burden and exit cost in days, then attacks its own result. Not for reversible choices like a formatter or a one-file utility. | requirement.v1 -> adr.v1 + fact.v1[constraint] |
| `research-domain` | Use when the team cannot name the users, the workflow being replaced, or the domain vocabulary. Fixes the questions first, searches several distinct angles, records every claim with a source tier and two dates, resolves contradictions by rule, and synthesises a domain brief plus fact.v1 entries of type domain and glossary. Not for competitor analysis, pricing, or usability research on an existing product. | research question -> domain brief + fact.v1[] |
| `write-readme` | Use when a project has no README, a README that is a wall of badges and marketing, or one where a newcomer cannot get a working result. Includes an anti-pattern list and a measurable first-success gate. Not for full documentation sites and not for API reference. | repository -> README.md + review.v1 |

| Skill | Modello | Effort | Invocata da | Strumenti | Agente dichiarato | Fork |
|---|---|---|---|---|---|---|
| `api-reference` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti |  | no |
| `docs-site` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti |  | no |
| `evaluate-technology` | `opus` | `high` | tu o Claude | Strumenti vietati: `Write`, `Edit`, `NotebookEdit` |  | no |
| `research-domain` | `opus` | `high` | tu o Claude | Strumenti vietati: `Write`, `Edit`, `NotebookEdit` | `foundry-research:domain-researcher` | sì |
| `write-readme` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |

Claude Code legge `agent` insieme a `context: fork`. Dove la colonna Fork dice no, la skill nomina l'agente soltanto nel proprio testo.
<!-- gen:skills:end -->

## Hook

<!-- gen:hooks:start -->
Questo plugin non registra hook.
<!-- gen:hooks:end -->

## Limiti

- La ricerca sul web dipende dagli strumenti che la sessione ha davvero. Senza accesso alla rete
  questi agenti si riducono a ciò che c'è nel repository e lo dichiarano, invece di inventare fonti.
- `evidence-verifier` restituisce `refuted` quando un'affermazione non è dimostrabile. È
  deliberato: un'affermazione non verificabile e una falsa ricevono lo stesso trattamento, il che
  ogni tanto respingerà qualcosa che per caso era vero.
