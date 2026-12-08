---
title: foundry-core
description: Il kernel — memoria governata, contratti di I/O, hook di guardia, il server MCP di Foundry e la CLI foundry.
sidebar:
  order: 1
last_reviewed: "2026-11-30"
---

`foundry-core` è l'unico plugin obbligatorio. Ogni altro plugin Foundry dichiara
`dependencies: [foundry-core]`, quindi installando una qualsiasi verticale il kernel arriva con
essa.

Non contiene competenza di dominio. Contiene il meccanismo su cui le verticali si appoggiano: i
livelli di memoria, i quindici schemi JSON che gli agenti si passano, gli hook che bloccano le
affermazioni non verificate e i ritorni sovradimensionati dei subagent, il server MCP che rende
economico il recupero della memoria, e la riga di comando `foundry`.

## Abilitarlo

<!-- gen:enable:start -->
Installalo con le due righe qui sotto. `foundry-core` ha `defaultEnabled: true`, quindi `/plugin enable` non serve; poi riavvia Claude Code o esegui `/reload-plugins`.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-core@foundry
```
<!-- gen:enable:end -->

## Quando installarlo

Sempre — è obbligatorio. La domanda vera è che cosa installare *accanto* a esso. Se vuoi soltanto
memoria, contratti e gate, installa `foundry-core` da solo: è utile con zero verticali. Ogni
verticale aggiunta costa token di discovery all'avvio della sessione, quindi vanno aggiunte in modo
deliberato e non installando `full`.

## Quando non usarlo

- Se non vuoi che nessun hook blocchi mai una chiamata a uno strumento, non installarlo. I gate
  sono il punto centrale; disattivandoli tutti resta poco. Vedi
  [Hook](/foundry/it/reference/hooks/) per il percorso di override per singolo gate e per
  l'impostazione `enforcement: off`.
- Non gestisce le dipendenze, non esegue i test e non fa deploy. Registra, valida e blocca.

## Agenti

<!-- gen:agents:start -->
| Agente | Modello | Effort | Turni max | Strumenti | Note |
|---|---|---|---|---|---|
| `context-broker` | `haiku` | `low` | 12 | tutti gli strumenti |  |
| `foundry-orchestrator` | `opus` | `high` | 60 | tutti gli strumenti | memory: project |
| `memory-curator` | `haiku` | `low` | 15 | tutti gli strumenti | memory: project |
| `runbook-author` | `sonnet` | `medium` | 20 | tutti gli strumenti | memory: project |

| Agente | Quando usarlo | Scrive |
|---|---|---|
| `context-broker` | Use before planning or implementing when you would otherwise read many files to orient yourself. | `handoff.v2` → `.foundry/blackboard/context/context-broker.json` |
| `foundry-orchestrator` | Use when a task needs more than one specialist, when work can be parallelised across independent areas, or when the user asks for a full delivery, audit or research cycle. Coordinates specialists, enforces contracts between waves and keeps the parent context small. | `handoff.v2` → `.foundry/blackboard/<wave>/orchestrator.json` |
| `memory-curator` | Use at the end of a working session, before compaction, or when the memory index has grown past its budget. The caller must extract the candidates first; this agent cannot see the session. | `fact.v1` tramite `memory_write` |
| `runbook-author` | Use immediately after finishing a task that was error-prone or that someone will have to repeat, and whenever an existing runbook proved wrong or incomplete. Put the commands actually run, their output and the failed attempts into the dispatch prompt; this agent cannot see the session. | `.foundry/runbooks/<slug>.md` |
<!-- gen:agents:end -->

## Skill

<!-- gen:skills:start -->
| Skill | Invocazione | Esempio |
|---|---|---|
| `audit-agent-surface` | `/foundry-core:audit-agent-surface [--scope user\|project\|all] [--fix] [--json]` | `/foundry-core:audit-agent-surface --scope project --json` |
| `contracts` | `/foundry-core:contracts list \| validate <schema> <path> \| new <name>` | `/foundry-core:contracts validate adr.v1 .foundry/blackboard/w1/solution-architect.json` |
| `foundry-init` | `/foundry-core:foundry-init [profile]` | `/foundry-core:foundry-init angular-spring-enterprise` |
| `handoff` | `/foundry-core:handoff` (nessun argomento) | `/foundry-core:handoff` |
| `memory` | `/foundry-core:memory capture \| recall <query> \| prune \| index` | `/foundry-core:memory recall retry policy` |
| `orchestrate` | `/foundry-core:orchestrate [playbook] [goal]` | `/foundry-core:orchestrate feature-delivery "add CSV export to the orders page"` |
| `runbook` | `/foundry-core:runbook list \| get <slug> \| write <slug>` | `/foundry-core:runbook get publish-release` |
| `token-budget` | `/foundry-core:token-budget [report \| plan \| audit]` | `/foundry-core:token-budget report` |

| Skill | Quando usarlo | Input → output |
|---|---|---|
| `audit-agent-surface` | Use before trusting a machine with autonomous work, after installing a plugin or MCP server from anywhere, when permission mode has been loosened, or as a periodic check. Not for auditing application code, dependencies or infrastructure. | agent configuration -> finding.v1[] + review.v1 |
| `contracts` | Use when writing to the blackboard, when a contract validation error appears, or when designing a new agent's output. | artifact -> validation result |
| `foundry-init` | Use when a project has no .foundry directory yet, when `foundry doctor` reports missing state, or when the user asks to set up Foundry here. | project -> .foundry state |
| `handoff` | Use when finishing a delegated task, ending a wave, or pausing work that someone else will resume. | work -> handoff.v2 |
| `memory` | Use when a decision or constraint has just been established, when you need to know what was decided before, or when the memory index exceeds its token budget. | session -> fact.v1 |
| `orchestrate` | Use when a task needs several specialists working in parallel with gates between stages, or when the user asks to orchestrate, fan out, or run a full cycle. | goal -> plan.v1 -> handoff.v2 per wave |
| `runbook` | Use BEFORE starting any recurring or error-prone task (deploy, release, migration, incident, audit), and immediately AFTER finishing one that someone will repeat. | procedure -> .foundry/runbooks/<slug>.md |
| `token-budget` | Use when a session feels expensive, before starting long work, or when the user asks about cost, token usage or context pressure. | project -> token report |

| Skill | Modello | Effort | Invocata da | Strumenti | Agente dichiarato | Fork |
|---|---|---|---|---|---|---|
| `audit-agent-surface` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti |  | no |
| `contracts` | `haiku` | `low` | tu o Claude | tutti gli strumenti |  | no |
| `foundry-init` | ereditato | ereditato | solo tu | tutti gli strumenti |  | no |
| `handoff` | `haiku` | `low` | tu o Claude | tutti gli strumenti |  | no |
| `memory` | ereditato | ereditato | tu o Claude | tutti gli strumenti |  | no |
| `orchestrate` | ereditato | ereditato | tu o Claude | tutti gli strumenti |  | no |
| `runbook` | ereditato | ereditato | tu o Claude | tutti gli strumenti |  | no |
| `token-budget` | `haiku` | `low` | tu o Claude | tutti gli strumenti |  | no |

Claude Code legge `agent` insieme a `context: fork`. Dove la colonna Fork dice no, la skill nomina l'agente soltanto nel proprio testo.
<!-- gen:skills:end -->

## Hook

<!-- gen:hooks:start -->
| Evento | Matcher | Script | Timeout | In caso di errore | Cosa fa |
|---|---|---|---|---|---|
| `SessionStart` | `startup\|resume\|clear\|compact\|fork` | `session-start.mjs` | 15 s |  | Inietta l'indice di memoria, l'elenco dei runbook, il numero di candidati di correzione in attesa, gli override di modello attivi e branch, file modificati e ultimo commit. |
| `UserPromptSubmit` | (ogni occorrenza) | `prompt-context.mjs` | 20 s |  | Recupera solo i fatti che corrispondono al prompt e segnala il runbook il cui trigger corrisponde; basato su parole chiave e offline. |
| `PreToolUse` | `Bash` | `guard-bash.mjs` | 15 s | `block` | Blocca i comandi che distruggono lavoro o storia; ogni blocco nomina la regola e la via d'uscita documentata. |
| `PreToolUse` | `PowerShell` | `guard-bash.mjs` | 15 s | `block` | Blocca i comandi che distruggono lavoro o storia; ogni blocco nomina la regola e la via d'uscita documentata. |
| `PreToolUse` | `Write\|Edit\|NotebookEdit` | `guard-write.mjs` | 15 s | `block` | Tre gate sulle scritture: nega le credenziali scritte in file tracciati, chiede conferma sui percorsi protetti, chiede conferma alla prima scrittura su un file esistente che la sessione non ha mai letto. |
| `PreToolUse` | `mcp__.*` | `connector-gate.mjs` | 15 s | `block` | Chiede conferma prima di uno strumento MCP che `data/outward-tools.json` classifica `outward` o `irreversible`; un nome non presente nella tabella conta come outward. |
| `PreSkillShellCommand` | `Bash` | `guard-bash.mjs` | 15 s | `block` | Blocca i comandi che distruggono lavoro o storia; ogni blocco nomina la regola e la via d'uscita documentata. |
| `PreSkillShellCommand` | `PowerShell` | `guard-bash.mjs` | 15 s | `block` | Blocca i comandi che distruggono lavoro o storia; ogni blocco nomina la regola e la via d'uscita documentata. |
| `PostToolUse` | `Write\|Edit` | `validate-contract.mjs` | 20 s |  | Valida un file scritto sotto `.foundry/blackboard/` rispetto al suo contratto e riporta gli errori all'agente. |
| `PostToolUse` | `Read\|Grep\|Write\|Edit\|NotebookEdit` | `track-read.mjs` | 10 s |  | Registra quali file la sessione ha letto o scritto, per il gate read-before-write. Non stampa nulla e non blocca mai. |
| `SubagentStart` | (ogni occorrenza) | `lateral-inject.mjs` | 10 s |  | Inietta la card "Scan wide, strike narrow" nei subagent pilota quando `lateral.enabled` è `true`; altrimenti tace. |
| `SubagentStop` | (ogni occorrenza) | `subagent-firewall.mjs` | 15 s |  | Misura il riepilogo restituito da un subagent e lo rimanda a scrivere un artefatto quando è troppo lungo. |
| `SubagentStop` | (ogni occorrenza) | `strike-check.mjs` | 10 s |  | Verifica che un agente pilota chiuda la risposta con una riga `STRIKE:`; non fa nulla con `lateralStrike: "off"`. |
| `Stop` | (ogni occorrenza) | `stop-verify.mjs` | 25 s |  | Nega un turno che dichiara il lavoro finito o funzionante quando in quel turno nessun comando di verifica è terminato con successo. |
| `PreCompact` | (ogni occorrenza) | `precompact-persist.mjs` | 20 s |  | Orienta il riassunto di compattazione a conservare ciò che la sessione ha imparato; non blocca. |
| `SessionEnd` | (ogni occorrenza) | `session-end.mjs` | 5 s |  | Registra una riga di telemetria in locale; nessuna rete. |
| `PostModelSwitch` | (ogni occorrenza) | `model-switch.mjs` | 5 s |  | Registra una metrica `model_switch`; non blocca e non stampa mai. |
<!-- gen:hooks:end -->

## Che cos'altro contiene

### Contratti

Quattordici file JSON Schema 2020-12 in `plugins/foundry-core/schemas/`: `fact.v1`, `finding.v1`,
`adr.v1`, `plan.v1`, `requirement.v1`, `risk.v1`, `estimate.v1`, `compliance-check.v1`,
`review.v1`, `handoff.v1`, `handoff.v2`, `tracker-item.v1`, `check-result.v1`, `pack.v2`, `strike.v1`. L'elenco completo dei campi è in
[Contratti](/foundry/it/reference/contracts/).

### Hook

Quattordici script di hook collegati tramite `hooks/hooks.json` su dieci eventi: `SessionStart`, `UserPromptSubmit`,
`PreToolUse` (Bash e Write/Edit/NotebookEdit), `PostToolUse`, `SubagentStart`, `SubagentStop`, `Stop`,
`PreCompact`, `SessionEnd` e `PostModelSwitch`. Vedi [Hook](/foundry/it/reference/hooks/).

### Server MCP

`mcp/server.mjs`, registrato come server `foundry` tramite `.mcp.json`. Stdio, JSON-RPC 2.0,
protocollo `2025-06-18`, zero dipendenze. Nove strumenti e un elenco di risorse. Vedi
[Strumenti MCP](/foundry/it/reference/mcp/).

### CLI

`bin/foundry.mjs`, disponibile su PATH come `foundry` una volta installato il plugin. Vedi
[CLI](/foundry/it/reference/cli/).

### Workflow

Workflow dinamici in `workflows/`, per il lavoro il cui elenco di elementi si conosce solo a
runtime.

| Workflow | `meta.name` | Fasi | Quando usarlo |
|---|---|---|---|
| `feature-delivery.js` | `foundry-feature-delivery` | Analysis, Implementation, Convergence | Una funzionalità che tocca architettura, frontend, backend e dati, dove le parti possono essere costruite in parallelo una volta concordati i contratti. |
| `audit-sweep.js` | `foundry-audit-sweep` | Scope, Audit, Verify, Synthesise | Audit di codebase in cui l'elenco degli elementi si scopre a runtime e ogni risultato deve sopravvivere a un tentativo di confutazione. |
| `compliance-sweep.js` | `foundry-compliance-sweep` | Profile, Assess, Report | Analisi dei gap di conformità in cui ogni controllo viene valutato su evidenze reali anziché presunte. |

I file di workflow girano nel runtime dei workflow di Claude Code: `Date.now()`, `new Date()` e
`Math.random()` sollevano un'eccezione, quindi i timestamp vanno passati tramite `args`.

### Playbook

Definizioni dichiarative di ondate in YAML dentro `playbooks/`, usate dalla skill `orchestrate` e
dall'agente `foundry-orchestrator`.

| Playbook | Ondate | Gate applicati |
|---|---|---|
| `feature-delivery.yaml` | `analysis`, `implementation`, `convergence` | tutti gli artefatti validi; requisiti con criteri di accettazione; ogni minaccia con una mitigazione e un test; test scritti prima dell'implementazione; il comando di test del progetto passa; nessun criterio di accettazione simulato |
| `audit.yaml` | `scope`, `audit`, `verify`, … | ambito delimitato; ogni risultato ha uno scenario di fallimento; avanzano solo i risultati non confutati |

Il playbook di audit esegue `evidence-verifier` per ogni risultato con `opus`/`xhigh` e due lenti
(confutazione, raggiungibilità), e in caso di evidenza ambigua ricade su *refuted*.

### Stili di output

| Stile | Registro |
|---|---|
| `Foundry Senior Engineer` | Diretto, prima l'evidenza, esplicito su incertezze e compromessi. |
| `Foundry Analyst` | Mostra il modello, separa i fatti dalle assunzioni, dichiara che cosa cambierebbe la conclusione. |
| `Foundry PMO` | Stato rispetto al piano, rischi con un responsabile, previsioni come intervalli, cattive notizie subito. |

## Configurazione

`foundry init` scrive `.foundry/config.json`. I valori predefiniti, come implementati in
`plugins/foundry-core/lib/foundry.mjs`:

| Chiave | Predefinito | Effetto |
|---|---|---|
| `enforcement` | `gate` | `gate` blocca, `warn` degrada i dinieghi a una richiesta all'utente, `off` disattiva del tutto le guardie. |
| `indexTokenBudget` | `4000` | Tetto rigido su `.foundry/memory/INDEX.md`; i fatti oltre budget vengono omessi dall'indice, non cancellati. |
| `handoffSummaryTokenBudget` | `300` | Obiettivo per il riassunto restituito da un subagent. Il gate `SubagentStop` nega al triplo di questo valore. |
| `secretScan` | `true` | Attiva i pattern di credenziali nella guardia in scrittura. |
| `verifyOnStop` | `true` | Attiva il gate `verify-before-claiming`. |
| `protectedPaths` | `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `db/migrations/**` | Le scritture qui vengono escalate all'utente. |
| `memoryRetrieval` | `{ maxFacts: 8, minScore: 1 }` | Predefiniti per `memory_search`. |

## Limiti

- I conteggi di token sono stime a circa quattro caratteri per token, non output di un tokenizer.
  Bastano per far rispettare i budget; per il consumo fatturato usa `/cost` e `/usage`.
- `memory_search` è punteggio per parole chiave, non ricerca semantica. Un fatto il cui titolo usa
  parole diverse dalla tua query può non emergere.
- Il gate `Stop` legge le ultime 400 righe del trascritto. Un comando di verifica eseguito molto
  prima in un turno lunghissimo può non essere visto.
