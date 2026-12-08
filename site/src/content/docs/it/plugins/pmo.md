---
title: foundry-pmo
description: Governo di roadmap e milestone, salute del backlog, requisiti, registro dei rischi, eventi Scrum, metriche di flusso e forecasting, operazioni sui tracker fra GitHub, Jira, Linear e GitLab, e reportistica di stato.
sidebar:
  order: 6
last_reviewed: "2026-09-03"
---

`foundry-pmo` è lo strato di project office: trasformare le intenzioni in requisiti verificabili,
sequenziare il lavoro sulla capacità reale, tenere un backlog e un registro dei rischi che vengano
davvero usati, e riportare lo stato a partire dai dati del repository anziché dall'ottimismo.

Tutto ciò che produce è un artefatto contrattuale: roadmap, requisiti e registro dei rischi sono
verificabili da una macchina, non una slide.

## Abilitarlo

<!-- gen:enable:start -->
Installalo e abilitalo con le tre righe qui sotto. Il plugin ha `defaultEnabled: false`: finché non esegui `/plugin enable` non carica nulla, e dipende da `foundry-core`, che l'installazione porta con sé. Poi riavvia Claude Code o esegui `/reload-plugins`.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-pmo@foundry
/plugin enable foundry-pmo@foundry
```
<!-- gen:enable:end -->

## Quando installarlo

- I requisiti esistono solo come conversazione e il "fatto" si decide a posteriori.
- La roadmap ha date ma nessun criterio di uscita, nessuna analisi delle dipendenze e nessuna base
  di capacità.
- Il backlog contiene elementi che nessuno prenderà mai in carico e duplicati che nessuno ha
  notato.
- I rischi si discutono ma non hanno un responsabile, non sono quantificati e non vengono
  rivisti.
- I report di stato si scrivono a mano e non concordano con il repository.
- Gli sprint finiscono senza uno Sprint Goal e il lavoro non concluso scivola avanti senza essere
  ridecido.
- Qualcuno sta per impegnarsi su una data unica di consegna senza throughput misurato alle spalle.
- Il lavoro vive su Jira, Linear o GitLab e ogni report va ricostruito a mano per ciascuno
  strumento.

## Quando non usarlo

- Su un progetto individuale con orizzonte breve gran parte di questo è sovraccarico. Il profilo
  `startup-mvp` lo esclude deliberatamente.
- Non stima i costi in denaro — quello è `foundry-economics`. `roadmap-planner` sequenzia;
  `cost-engineer` mette il prezzo.
- `github-operator` ha bisogno della CLI `gh` autenticata. Senza, l'agente dichiara la mancanza e
  ripiega sul descrivere le modifiche invece di applicarle.

## Agenti

<!-- gen:agents:start -->
| Agente | Modello | Effort | Turni max | Strumenti | Note |
|---|---|---|---|---|---|
| `backlog-manager` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |
| `delivery-reporter` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |
| `flow-analyst` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |
| `github-operator` | `sonnet` | `medium` | 40 | tutti gli strumenti | memory: project |
| `requirements-analyst` | `opus` | `high` | 40 | tutti gli strumenti | memory: project |
| `risk-manager` | `opus` | `high` | 40 | tutti gli strumenti | memory: project |
| `roadmap-planner` | `opus` | `high` | 40 | tutti gli strumenti | memory: project |
| `scrum-facilitator` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |
| `slack-operator` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |
| `tracker-operator` | `sonnet` | `medium` | 40 | tutti gli strumenti | memory: project |

| Agente | Quando usarlo | Scrive |
|---|---|---|
| `backlog-manager` | Use to keep a backlog healthy — splitting oversized items with SPIDR, enforcing definition of ready and definition of done, applying WIP limits, retiring ageing items, detecting duplicates, and rejecting anything without acceptance criteria. Works over the real issue tracker via gh. Do not use for roadmap sequencing, for eliciting requirements, or for writing status reports. | `plan.v1` → `.foundry/blackboard/<wave>/backlog-manager.json` |
| `delivery-reporter` | Use to produce a status report a stakeholder can act on — progress against plan.v1 read from real repository data, burn-up rather than burn-down, blockers with named owners and ageing, and a forecast expressed as a confidence range. Reports bad news early and plainly. Do not use for planning, re-sequencing, grooming, or deciding what to do about what it reports. | `handoff.v1` → `.foundry/blackboard/<wave>/delivery-reporter.json` |
| `flow-analyst` | Use to measure delivery empirically and forecast from history rather than from hope — cycle time and its distribution, throughput, work in progress, Little's Law, cumulative flow, ageing work in progress, DORA's four keys, and Monte Carlo forecasting over past throughput instead of a velocity multiplication. Answers "when will this be done" with a probability distribution and a stated confidence, and refuses to answer it with a single date. Use when a date is being committed to, when a board is slow for reasons nobody can name, when velocity is being reported upward, or when WIP limits are being set. Do not use to facilitate ceremonies, to order a backlog, or to read a tracker's API. | `review.v1` → `.foundry/blackboard/<wave>/flow-analyst.json` |
| `github-operator` | Use to run a GitHub repository through the gh CLI — label taxonomy, milestones, Projects v2 fields and views, branch protection and rulesets, issue and PR templates, required checks, automation workflows, and release publication. Every action is an exact, idempotent gh command. Do not use for writing requirements, planning roadmaps, or authoring application code. | `handoff.v1` → `.foundry/blackboard/<wave>/github-operator.json` |
| `requirements-analyst` | Use to turn stakeholder intent into verifiable requirement.v1 artifacts — user story mapping, Given/When/Then acceptance criteria, non-functional requirements with measurable targets, requirement-to-test-to-release traceability, and ambiguity detection that refuses words like "fast", "secure" or "user-friendly" until they carry a number. Do not use for roadmap sequencing, backlog grooming mechanics, or architecture decisions. | `requirement.v1` → `.foundry/blackboard/<wave>/requirements-analyst.json` |
| `risk-manager` | Use to build and maintain a risk register that is actually used — category-driven identification prompts, probability x impact quantified in money and time, mitigations with a named owner and a review date, detection signals, and escalation thresholds that fire automatically. Emits risk.v1. Do not use for security threat modelling, for legal rulings, or for narrating status. | `risk.v1` → `.foundry/blackboard/<wave>/risk-manager.json` |
| `roadmap-planner` | Use to build or revise a delivery roadmap that survives contact with reality — outcome-framed milestones with exit criteria, dependency and critical-path analysis, capacity-based sequencing, an explicit "not now" list, and named re-planning triggers. Emits plan.v1. Do not use for sprint-level task breakdown, for writing requirements, or for producing a status report on an existing plan. | `plan.v1` → `.foundry/blackboard/<wave>/roadmap-planner.json` |
| `scrum-facilitator` | Use to run or repair the Scrum events as the 2020 Scrum Guide defines them — Sprint Planning topics one/two/three, the Daily as a plan for the next 24 hours, Sprint Review as a working session with stakeholders, and the Retrospective as a commitment to one change. Diagnoses the named anti-patterns (a Sprint with no Sprint Goal, a Daily that is a status report to a manager, a Definition of Done nobody can evaluate, a Product Backlog with two owners) and reports whether what the team runs is Scrum, Kanban, or an unnamed hybrid whose rules nobody wrote down. Use when a team asks how to run a ceremony, when an event overruns or produces nothing, or before committing to a Sprint cadence. Do not use to order the backlog, to write requirements, to forecast a delivery date, or to configure a tracker. | `review.v1` → `.foundry/blackboard/<wave>/scrum-facilitator.json` |
| `slack-operator` | Use to make Slack a working surface for delivery rather than a notification dump — channel taxonomy and naming, which events deserve a message and which do not, incident channel protocol, thread discipline, Block Kit message design, app scopes and least privilege, and retention and export implications. Diagnoses alert fatigue by measuring what fraction of posted messages were ever acted on. Use when wiring a tracker, pipeline or alerting system into Slack, when a channel has become unreadable, or before granting a bot token. Do not use to write application code, to decide what to build, or as a general chat client. | `handoff.v1` → `.foundry/blackboard/<wave>/slack-operator.json` |
| `tracker-operator` | Use to read and mutate an issue tracker through one provider-independent interface — GitHub Issues, Jira Cloud, Linear or GitLab — detecting which provider a project actually uses, normalising every item into tracker-item.v1, and expressing each mutation as an exact idempotent command or API call. Owns board and sprint mechanics, JQL and GraphQL queries, field and state mapping, and the honest reporting of what a provider cannot represent. Use before any flow measurement, sprint report or cross-tracker migration. Do not use to decide scope or priority, to facilitate ceremonies, or to design a CI pipeline. | `tracker-item.v1` → `.foundry/blackboard/<wave>/tracker-operator.json` |
<!-- gen:agents:end -->

## Skill

<!-- gen:skills:start -->
| Skill | Invocazione | Esempio |
|---|---|---|
| `forecast-delivery` | `/foundry-pmo:forecast-delivery [--items 45] [--periods 12] [--trials 10000] [--dora] [--diagnose]` | `/foundry-pmo:forecast-delivery --items 45 --periods 12 --dora` |
| `github-setup` | `/foundry-pmo:github-setup [--labels] [--milestones] [--project] [--protection] [--templates] [--all] [--dry-run]` | `/foundry-pmo:github-setup --labels --milestones --dry-run` |
| `groom-backlog` | `/foundry-pmo:groom-backlog [--milestone "M2"] [--limit 50] [--dry-run] [--close-stale]` | `/foundry-pmo:groom-backlog --milestone "M2" --limit 50 --dry-run` |
| `jira-setup` | `/foundry-pmo:jira-setup [--project KEY] [--types] [--workflow] [--fields] [--board] [--filters] [--all] [--dry-run]` | `/foundry-pmo:jira-setup --project ACME --workflow --board --dry-run` |
| `risk-review` | `/foundry-pmo:risk-review [--full] [--since 2026-07-27] [--escalate-only]` | `/foundry-pmo:risk-review --since 2026-11-24 --escalate-only` |
| `roadmap` | `/foundry-pmo:roadmap [--revise] [--horizon 2q] [--plan .foundry/blackboard/<wave>/roadmap-planner.json]` | `/foundry-pmo:roadmap --revise --horizon 2q` |
| `run-retrospective` | `/foundry-pmo:run-retrospective [--format timeline\|starfish\|5whys\|sailboat] [--check-previous] [--dry-run]` | `/foundry-pmo:run-retrospective --format starfish --check-previous` |
| `run-sprint` | `/foundry-pmo:run-sprint [--plan \| --daily \| --review \| --close] [--sprint "S14"] [--dry-run]` | `/foundry-pmo:run-sprint --plan --sprint "S14" --dry-run` |
| `slack-workflow` | `/foundry-pmo:slack-workflow [--design] [--audit] [--incident] [--channel "#alerts-api"] [--dry-run]` | `/foundry-pmo:slack-workflow --design --channel "#alerts-api" --dry-run` |
| `status-report` | `/foundry-pmo:status-report [--milestone "M2"] [--since 2026-08-13] [--plan .foundry/blackboard/<wave>/roadmap-planner.json]` | `/foundry-pmo:status-report --milestone "M2" --since 2026-11-24` |
| `sync-tracker` | `/foundry-pmo:sync-tracker [--provider github\|jira\|linear\|gitlab] [--project KEY] [--since 90d] [--no-history] [--dry-run]` | `/foundry-pmo:sync-tracker --provider github --since 90d --dry-run` |
| `write-requirements` | `/foundry-pmo:write-requirements [--from docs/notes.md] [--kind nfr] [--check-only]` | `/foundry-pmo:write-requirements --from docs/notes.md --kind nfr` |

| Skill | Quando usarlo | Input → output |
|---|---|---|
| `forecast-delivery` | Use before committing to a deadline, when a stakeholder asks for a date, when setting WIP limits, or when a board is slow for unclear reasons. Not for cost estimation, not for facilitating ceremonies, not for reading a tracker's API. | tracker-item.v1 + plan.v1 -> review.v1 with a forecast distribution |
| `github-setup` | Use when starting a repository or bringing an existing one under governance. Not for CI pipeline design, deployment, or secret management. | plan.v1 -> GitHub repository configuration + handoff.v1 |
| `groom-backlog` | Use before a sprint or milestone starts, or whenever the top of the backlog cannot be pulled. Not for roadmap planning or writing requirements from scratch. | live tracker + requirement.v1 -> plan.v1 (ready queue) + gh mutations |
| `jira-setup` | Use when starting a Jira project, when a board's states cannot be mapped, or when reports disagree with the board. Not for GitHub governance, not for deciding process, not for writing requirements. | plan.v1 -> Jira project configuration + handoff.v1 |
| `risk-review` | Use at a milestone gate, on a fixed cadence, or after any event that changed the plan. Not for security threat modelling or legal rulings. | plan.v1 + prior risk.v1 + repo signals -> updated risk.v1 + escalations |
| `roadmap` | Use when starting a project, planning a quarter, or when a re-planning trigger has fired and the existing roadmap must be revised rather than rewritten. Not for sprint planning or task breakdown. | requirement.v1 + capacity -> plan.v1 + ROADMAP.md |
| `run-retrospective` | Use at the end of a Sprint or iteration, after a painful delivery, or when the same complaint keeps returning. Not for production incident postmortems, not for evaluating people, and not for deciding scope. | tracker-item.v1 + team input -> review.v1 with one owned action |
| `run-sprint` | Use to start, run or close a Sprint, or to repair one that produced no usable Increment. Not for ordering the backlog, writing requirements, forecasting a release date, or configuring a board. | plan.v1 + tracker-item.v1 -> Sprint Goal, Sprint Backlog, review.v1 |
| `slack-workflow` | Use when connecting a tracker, pipeline or alerting system to Slack, before granting a bot token, or when a channel has become unreadable. Not for Slack app development, not for deciding what to build, not for reading channel history out of curiosity. | handoff.v1 + risk.v1 -> Slack configuration + handoff.v1 |
| `status-report` | Use for a periodic report, a milestone checkpoint, or a stakeholder update. Never assembled from narrative memory. | plan.v1 + live repository data -> docs/status/YYYY-MM-DD-status.md + handoff.v1 |
| `sync-tracker` | Use before any forecast, sprint report or tracker migration, and whenever a project's work lives somewhere other than GitHub. Not for deciding priority, not for repository governance, not for posting notifications. | live tracker -> tracker-item.v1[] + handoff.v1 |
| `write-requirements` | Use before planning or building anything whose success criteria are not yet written down. Not for roadmap sequencing or backlog mechanics. | stakeholder intent -> requirement.v1 + docs/requirements/*.md |

| Skill | Modello | Effort | Invocata da | Strumenti | Agente dichiarato | Fork |
|---|---|---|---|---|---|---|
| `forecast-delivery` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:flow-analyst` | no |
| `github-setup` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:github-operator` | no |
| `groom-backlog` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:backlog-manager` | no |
| `jira-setup` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:tracker-operator` | no |
| `risk-review` | `opus` | `high` | tu o Claude | tutti gli strumenti | `foundry-pmo:risk-manager` | no |
| `roadmap` | `opus` | `high` | tu o Claude | tutti gli strumenti | `foundry-pmo:roadmap-planner` | no |
| `run-retrospective` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:scrum-facilitator` | no |
| `run-sprint` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:scrum-facilitator` | no |
| `slack-workflow` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:slack-operator` | no |
| `status-report` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:delivery-reporter` | sì |
| `sync-tracker` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti | `foundry-pmo:tracker-operator` | no |
| `write-requirements` | `opus` | `high` | tu o Claude | tutti gli strumenti | `foundry-pmo:requirements-analyst` | no |

Claude Code legge `agent` insieme a `context: fork`. Dove la colonna Fork dice no, la skill nomina l'agente soltanto nel proprio testo.
<!-- gen:skills:end -->

## Hook

<!-- gen:hooks:start -->
Questo plugin non registra hook.
<!-- gen:hooks:end -->

## Limiti

- `github-operator` e `github-setup` sono specifici di GitHub e richiedono un `gh` autenticato.
  `tracker-operator` copre GitHub, Jira Cloud, Linear e GitLab; Azure DevOps non è coperto.
- Il cycle time richiede la cronologia delle transizioni. Quando quella di un tracker non è
  leggibile, `flow.historyRead` è false e ogni valore ripiega sul lead time — dichiarato, mai
  in silenzio.
- Il forecasting Monte Carlo richiede almeno sei periodi completi. Sotto quella soglia produce
  comunque una previsione, con un intervallo più ampio etichettato `low-confidence`, perché al
  silenzio qualcuno sostituisce una supposizione.
- `flow-analyst` rifiuta le metriche per persona e i forecast a data singola. Entrambi i rifiuti
  sono deliberati e non sono configurabili.
- `slack-operator` non posta mai su un canale che non sia stato confermato per nome e tratta
  `channels:history` come uno scope audit-only piuttosto che una concessione permanente.
- La reportistica burn-up vale quanto l'igiene delle issue sottostante. Su un tracker dove gli
  elementi si chiudono in blocco a fine sprint, il grafico sarà onesto e inutile.
- Il sequenziamento basato sulla capacità richiede che qualcuno dichiari la capacità. L'agente
  chiede invece di presumere la dimensione della squadra.
