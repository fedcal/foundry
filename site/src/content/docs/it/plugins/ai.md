---
title: foundry-ai
description: Sistemi LLM e generazione augmentata da retrieval — progettazione di agenti, costruzione di pipeline RAG, misurazione della qualità con suite di valutazione, e hardening dei prompt per la produzione.
sidebar:
  order: 2.1
last_reviewed: "2026-09-03"
---

`foundry-ai` porta disciplina nei sistemi LLM: pipeline di retrieval misurate su un set di query
etichettate prima che qualsiasi prompt tocchi la generazione, topologie di agenti progettate
per i modi di fallimento prima che un singolo strumento sia esposto, suite di valutazione che
misurano invece di opinionare, e prompt versionati e testati come codice sorgente.

Non insegna la scrittura di prompt per esempi. Foundry è opinionata sulla misurazione e sui gate,
non su quale stile di istruzione vince in una leaderboard pubblica; ogni raccomandazione è
fondata sul sistema effettivamente testato, non su benchmark pubblici su dati diversi.

## Abilitarlo

<!-- gen:enable:start -->
Installalo e abilitalo con le tre righe qui sotto. Il plugin ha `defaultEnabled: false`: finché non esegui `/plugin enable` non carica nulla, e dipende da `foundry-core`, che l'installazione porta con sé. Poi riavvia Claude Code o esegui `/reload-plugins`.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-ai@foundry
/plugin enable foundry-ai@foundry
```
<!-- gen:enable:end -->

## Quando installarlo

- Un sistema RAG restituisce risposte sbagliate o mancanti, e hai bisogno di dividere retrieval da
  generazione per trovare quale metà è rotta.
- Stai progettando un agente LLM e vuoi che la topologia, i budget, gli strumenti e le condizioni
  di terminazione siano ingegnerizzate prima che il modello veda un prompt.
- Un cambio di prompt sta per andare in produzione e hai bisogno di una prova che sia un
  miglioramento, non un aneddoto.
- Hai bisogno di trasformare un incidente di produzione in un test di regressione permanente.

## Quando non usarlo

- Non genera previsioni né affina il tuning di un modello. Misura e convalida.
- Il corpus è abbastanza piccolo da stare nella finestra di contesto. Mettilo nel prompt; il
  retrieval è un costo che paghi solo quando devi davvero.
- Non hai ancora traffico di produzione e nessun dato etichettato. Costruisci prima la più piccola
  suite di valutazione onesta con `build-eval-suite`; Foundry la rende ripetibile da quel momento
  in poi.

## Agenti

<!-- gen:agents:start -->
| Agente | Modello | Effort | Turni max | Strumenti | Note |
|---|---|---|---|---|---|
| `agent-architect` | `opus` | `high` | 40 | tutti gli strumenti | memory: project |
| `llm-evaluator` | `opus` | `high` | 40 | tutti gli strumenti | memory: project |
| `prompt-engineer` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |
| `rag-engineer` | `sonnet` | `medium` | 40 | tutti gli strumenti | memory: project |

| Agente | Quando usarlo | Scrive |
|---|---|---|
| `agent-architect` | Use before building an agent, when an agent loops, stalls, burns budget or corrupts state, or when someone proposes adding a second agent to fix the first. | `adr.v1` → `.foundry/blackboard/<wave>/agent-architect.json` |
| `llm-evaluator` | Use before claiming a model, prompt or pipeline change is an improvement, when quality is discussed anecdotally, when a judge score is about to be trusted, or when a release needs a quality gate. | `finding.v1` → `.foundry/blackboard/<wave>/llm-evaluator.json` |
| `prompt-engineer` | Use when writing or changing a production prompt, when output parsing fails intermittently, when a prompt is embedded as a string literal in application code, or before A/B testing a prompt change. | `review.v1` → `.foundry/blackboard/<wave>/prompt-engineer.json` |
| `rag-engineer` | Use when answers are wrong or missing from a RAG system, when designing an index, when choosing or changing an embedding model, or when someone proposes fixing retrieval quality by editing the prompt. | `review.v1` → `.foundry/blackboard/<wave>/rag-engineer.json` |
<!-- gen:agents:end -->

## Skill

<!-- gen:skills:start -->
| Skill | Invocazione | Esempio |
|---|---|---|
| `build-eval-suite` | `/foundry-ai:build-eval-suite [suite-name] [--from-traces path]` | `/foundry-ai:build-eval-suite support-bot --from-traces .foundry/traces/support-2026-11.jsonl` |
| `build-rag-pipeline` | `/foundry-ai:build-rag-pipeline [corpus-path] [--diagnose]` | `/foundry-ai:build-rag-pipeline docs/handbook --diagnose` |
| `design-agent-tools` | `/foundry-ai:design-agent-tools [agent-or-module-path]` | `/foundry-ai:design-agent-tools src/agents/billing` |
| `harden-prompt` | `/foundry-ai:harden-prompt [prompt-path-or-name]` | `/foundry-ai:harden-prompt prompts/summarise-ticket.md` |

| Skill | Quando usarlo | Input → output |
|---|---|---|
| `build-eval-suite` | Use before claiming a prompt, model or pipeline change is an improvement, when quality is argued anecdotally, before a first release of an AI feature, or when a judge score is about to be trusted as a gate. Produces evals/<suite>/ and a CI job. | requirement.v1 -> plan.v1 + evals/<suite>/ |
| `build-rag-pipeline` | Use when starting a RAG feature, when a RAG system returns wrong or empty answers, before changing an embedding model or chunker, or when someone proposes fixing retrieval by editing the prompt. Produces docs/rag/<index>.md, a versioned query set and a CI retrieval gate. | requirement.v1 -> plan.v1 + docs/rag/<index>.md |
| `design-agent-tools` | Use before giving an agent its first tool, when an agent loops, retries, misuses arguments or takes an action nobody authorised, or when adding a write capability to an existing agent. | requirement.v1 -> plan.v1 + docs/agents/<agent>-tools.md |
| `harden-prompt` | Use before changing a live prompt, when output parsing fails intermittently, when a prompt lives inline in application code, or when a model upgrade is planned. | requirement.v1 -> review.v1 + prompts/<name>/v<N>.md |

| Skill | Modello | Effort | Invocata da | Strumenti | Agente dichiarato | Fork |
|---|---|---|---|---|---|---|
| `build-eval-suite` | `opus` | `high` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `build-rag-pipeline` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `design-agent-tools` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `harden-prompt` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti |  | no |

Claude Code legge `agent` insieme a `context: fork`. Dove la colonna Fork dice no, la skill nomina l'agente soltanto nel proprio testo.
<!-- gen:skills:end -->

## Hook

<!-- gen:hooks:start -->
Questo plugin non registra hook.
<!-- gen:hooks:end -->

## Che cos'altro contiene

Le directory `references/` raggruppate in ogni skill forniscono ricette concrete: strategie di
chunking per famiglia di documento (contratti, documenti API, ticket di supporto, tabelle,
trascritti), modelli di rubric per fondatezza e aderenza alle istruzioni, controlli di distorsione
del giudice (posizione, verbosità, auto-preferenza), anatomia del prompt con esempi prima/dopo
elaborati, e casi di test di iniezione.

## Limiti

- Le metriche di retrieval sono buone solo quanto il set di query etichettate. Un set di 20 query
  scritte a mano su un corpus di 10 GB è solo un'ipotesi. Foundry applica un minimo e richiede
  query di utenti reali o un set redatto da un esperto di dominio.
- Le suite di valutazione catturano regressioni, non punti ciechi nel tuo design originale. Un
  eval che punteggia solo su elementi che hai inventato tu misura la tua immaginazione, non il
  rischio reale del tuo sistema.
- I prompt sono uno fra i cinque posti dove un sistema LLM può fallire: qualità di retrieval,
  progettazione dello strumento, gestione dello stato, il modello stesso e il prompt. Un cambio di
  prompt dell'1% non risolverà un fallimento di retrieval del 50%, e questo agente te lo dirà.
- I budget di performance e l'analisi di latenza appartengono a `foundry-quality:performance-engineer`,
  non qui. Foundry-ai è opinionata sulla qualità, non sui costi.
