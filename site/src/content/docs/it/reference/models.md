---
title: Modelli e routing
description: Il registro dei modelli, le regole di routing per ogni alias, i livelli di effort accettati da ciascun modello e l'audit che verifica ogni agente.
sidebar:
  order: 9
last_reviewed: "2026-11-30"
---

Foundry dichiara `model:` ed `effort:` su ogni agente. I fatti dietro queste due parole stanno in un
solo file di dati, `plugins/foundry-core/data/models.json`, letto dalle pagine del fornitore il
**2026-11-30** (Claude Code 2.1.332). Non contiene prezzi: i prezzi stanno solo in `pricing.json`, di
`foundry-economics`. Dove una fonte non chiariva un fatto, il file riporta `[UNVERIFIED]`.

## Alias (Claude Code 2.1.332, API Anthropic)

| Alias | Risolve a | Da | Nota |
|---|---|---|---|
| `opus` | `claude-opus-5-5` | 2.1.280 | uguale su tutti i provider |
| `sonnet` | `claude-sonnet-5-5` | 2.1.284 | Bedrock `bedrock-runtime` risolve a Sonnet 4.5, Bedrock Mantle a Sonnet 5 |
| `haiku` | `claude-haiku-5-5` | 2.1.293 | Haiku 4.5 su Bedrock, Google Cloud, Microsoft Foundry: **nessun effort** |
| `fable` | `claude-fable-5-2` | 2.1.321 | richiede conservazione dati a 30 giorni; l'uso forzato di tool dà 400 |

Fonte: <https://code.claude.com/docs/en/model-config> e il changelog di Claude Code, letti il 2026-11-30.

## Regole di routing

Le quattro righe di `AUTHORING.md` §2 restano: `haiku`/`low`, `sonnet`/`medium`, `opus`/`high`, e
`opus`/`xhigh` per la verifica avversariale. Nuove regole, decisione del maintainer correggibile:

- `fable` non è assegnato ad **alcun** agente di default. Si dichiara per agente, con una riga di giustificazione.
- `inherit` non è mai ammesso per la verifica avversariale.
- Un id `claude-…` fissato richiede una voce nel registro; uno ritirato fallisce l'audit.
- `CLAUDE_CODE_SUBAGENT_MODEL` **non** sovrascrive il `model:` dell'agente. Lo fa solo
  `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1`. L'ordine: parametro `model` del tool Agent, `model:` dell'agente,
  `CLAUDE_CODE_SUBAGENT_MODEL`, modello del chiamante.
- `effort: max` è valido nel frontmatter dell'agente; l'impostazione `effortLevel` accetta solo `low`,
  `medium`, `high` e `xhigh`.

## L'audit

```bash
node plugins/foundry-core/bin/foundry.mjs models audit [--json] [--agents <dir>]
```

Exit `0` pulito, `1` rilievi, `2` non misurabile (registro assente, non valido o scaduto, agente senza voce
in `agent-classes.json`, nessun agente trovato). Uno scostamento dalla classe è pulito solo se il corpo
dell'agente porta la sua giustificazione di una riga; ognuno è elencato per nome. Le classificazioni
borderline sono elencate e non cambiate senza una valutazione di `llm-evaluator`.

## Override per scala (M16)

`profiles/scales.json` può dare a ogni scala un blocco `models` che associa una classe di lavoro a
`{ model, effort, why }`, per esempio per ridurre i costi con `solo`. Nessuno viene distribuito:
abbassare una classe richiede prima una valutazione di `llm-evaluator`. Due regole valgono qualunque
cosa dica il blocco:

1. **Nessuna voce può nominare la classe di verifica avversariale**, nemmeno con i valori che ha già.
   `foundry models audit` esce con `1` su una voce del genere (`--scales <file>` controlla un altro
   file), e `foundry doctor` fallisce e non la mostra come attiva.
2. **Ogni override attivo è mostrato da `foundry doctor`** con il profilo di scala che lo ha impostato,
   accanto a modello ed effort della classe avversariale.

Gli override sono dichiarativi: nessun file di agente e nessuna impostazione vengono riscritti. Il
contesto di avvio sessione indica in una riga ogni override attivo (quello di un profilo di scala, o
`CLAUDE_CODE_SUBAGENT_MODEL_FORCE` con il suo modello) e non dice nulla quando non ce n'è.

## Output leggibile da macchina e gate del diff

```bash
node plugins/foundry-core/bin/foundry.mjs models audit --json
node plugins/foundry-core/bin/foundry.mjs models audit --diff <base> [--evals <file>] [--json]
```

`--json` stampa un `check-result.v1`: `pass` (exit 0), `fail` (exit 1) o `could-not-measure` con motivo
`exit-2` (exit 2). Ogni rilievo è una voce `measurement` in `evidence`.

`--diff <base>` confronta `model:` ed `effort:` di ogni agente con il file al riferimento git `<base>`.
Una modifica su un agente la cui classe è in `gatedClasses` di
`plugins/foundry-core/data/model-change-evals.json` (`adversarial-verification` e `architecture`) esce con
`1`, a meno che il file registri una esecuzione per lo stesso agente e la stessa modifica, con id
dell'esecuzione e versione del dataset. Il file si limita a registrare le valutazioni: Foundry non ne
esegue nessuna, e per ora non ne è registrata alcuna. Un riferimento base sconosciuto, o un agente
modificato senza classe, esce con `2`.

## Classe indipendente

Ogni agente in `agent-classes.json` ha anche `independentClass`, una seconda etichettatura cieca fatta
senza le righe di modello ed effort e prima di leggere le dichiarazioni (62 su 81 concordano con modello
ed effort dichiarati, kappa di Cohen 0,57, un solo etichettatore, non verità di riferimento). L'audit
riporta quante differiscono da `class`; non blocca mai su questo. Una riga «pianificazione» per la tabella
è proposta in `docs/proposals/m68-planning-row.md` e non è adottata.

## Cache e token

Le lunghezze minime cacheable variano per modello (da 512 token per la generazione 5.x a 4.096 per i
modelli più vecchi), anche i moltiplicatori di lettura variano, e i modelli Claude 4.7 e successivi usano
un tokenizer che produce circa il 30% di token in più per lo stesso testo. Conta con il modello che userai.
