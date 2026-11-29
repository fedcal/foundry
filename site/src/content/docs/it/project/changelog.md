---
title: Changelog
description: Storico dei rilasci del marketplace Foundry e dei suoi tredici plugin.
sidebar:
  order: 3
---

Le versioni dei plugin avanzano in lockstep, come dichiara il
[`CHANGELOG.md`](https://github.com/fedcal/foundry/blob/main/CHANGELOG.md) canonico. I contratti
sono versionati a parte, nel nome del file. Questa pagina segue quel file; se differiscono, fa
fede il file nel repository.

## Non rilasciato

## 0.2.1, 2026-11-29

### Versionamento

Da questo rilascio ogni manifest di plugin e la voce del marketplace riportano la stessa versione,
e un solo tag `vX.Y.Z` copre l'intero repository. Ogni traguardo è un rilascio di patch (0.2.1,
0.2.2, ... 0.2.10, ...); un rilascio minor avviene solo quando una fase della roadmap è completata.
I plugin verticali passano quindi dalla `0.1.1` alla `0.2.1`. La loro dipendenza da `foundry-core`
resta `^0.2.0`, che ogni `0.2.x` soddisfa.

### Aggiunto

- **`foundry-business`**, tredicesimo plugin: governance per un'azienda gestita come flotta di
  agenti. Fornisce meccanismi, non ruoli: tre agenti (`fleet-architect`, `decision-steward`,
  `evidence-grader`), quattro skill (`audit-agent-fleet`, `design-role-fleet`, `review-decisions`,
  `grade-evidence`), un hook e due script.
  - `hooks/action-ledger.mjs` aggiunge una riga a `.foundry/audit/actions.jsonl` per ogni azione
    verso l'esterno o irreversibile, ricavando l'attore dall'input dell'hook invece di chiedere
    all'agente di dichiararsi. Registra e non blocca mai. `.foundry/audit/` è un registro di audit,
    non un quinto livello di memoria.
  - `scripts/fleet-lint.mjs` e `scripts/review-due.mjs` usano tre codici di uscita: 0 pulito, 1
    violazioni, 2 misura impossibile.
- **`handoff.v2`** (`foundry-core`), un nuovo contratto accanto a `handoff.v1`, costruito dalla
  misura di 128 passaggi di consegne reali fra agenti. Richiede un destinatario (`to`), aggiunge gli
  stati `awaiting-reply` e `in-progress` e non richiede più `artifacts[].schema`.
- **`plugins/foundry-core/test/contracts.test.mjs`**: un'istanza conforme, diverse non conformi e
  l'audit delle parole chiave del validatore per ciascuno dei dodici contratti.

### Modificato

- I playbook `audit` e `feature-delivery`, `foundry-orchestrator`, `context-broker`, le skill
  `handoff` e `contracts` e `AUTHORING.md` §4 ora nominano `handoff.v2`.
- `tracker-item.v1` ora compare in `AUTHORING.md` §4, nella skill `contracts` e nella descrizione
  di `contract_validate`.
- Il pin del validatore di piattaforma in CI è passato da Claude Code 2.1.259 a **2.1.332**, il
  runtime rispetto al quale Foundry è verificato.
- **Compatibilità:** il gate `PreSkillShellCommand` richiede Claude Code 2.1.332 o successivo. Sui
  runtime più vecchi la voce viene ignorata con un avviso e gli altri hook si caricano comunque
  (verificato sulla 2.1.330; le versioni precedenti non sono state tracciate).

### Corretto

- **`foundry doctor` non segnala più successo per una misura vuota.** Il controllo sulla blackboard
  ora dichiara quanti artefatti ha verificato, lo dice quando non ce n'erano e elenca i file non
  verificati con il motivo di ciascuno.
- **Ogni verticale dichiarava un intervallo di `foundry-core` che il kernel rilasciato non
  soddisfaceva.** Tutti e undici fissavano `^0.1.0` mentre `foundry-core` è `0.2.0`, e secondo
  SemVer il caret su una versione `0.x` fissa la minor. Ora tutti e dodici dichiarano `^0.2.0`.
  `claude plugin validate` non lo rileva, quindi che cosa faccia il runtime con una dipendenza fuori
  intervallo resta non verificato; il difetto corretto è la dichiarazione.

### Migrazione

`handoff.v1` è invariato e resta valido; nulla deve essere spostato. Per portare un emittente alla
v2, imposta `schema` a `handoff.v2`, aggiungi `to` e mappa lo stato: un passaggio il cui mittente ha
finito la sua parte e attende il destinatario è `awaiting-reply`; uno ancora in lavorazione è
`in-progress`; `blocked` continua a significare che il mittente non può procedere.
`awaiting-reply` non poteva essere aggiunto alla v1 perché `status` è un'enumerazione obbligatoria
e chiusa: ampliarla è una modifica incompatibile e richiede un nuovo id.

## 0.2.0, 2026-09-03

Guadagnare fiducia nel codice. `foundry-core` ha avuto l'incremento di minor perché ha acquisito
una variabile d'ambiente documentata; gli altri undici plugin hanno avuto una patch perché è
cambiato solo il manifest.

### Aggiunto

- **La copertura è imposta in CI.** Il job di test fallisce, invece di avvisare, sotto il 96% di
  righe, l'82% di rami e il 94% di funzioni.
- **`FOUNDRY_PROFILES_DIR`** (`foundry-core`) fissa la directory letta da `foundry profile`, come
  `FOUNDRY_PROJECT_DIR`, così i percorsi di errore per un profilo scritto a mano si possono testare.
- **`AUTHORING.md` §1.7**, che richiede un test per ogni hook rilasciato e indica che cosa deve
  coprire il test di un hook.
- **I primi test per `guard-claims`** (`foundry-growth`): 163 test che fissano tutti e nove i punti
  del suo contratto di comportamento.

### Modificato

- Il comando di test è `node --test 'plugins/*/test/*.test.mjs'` ovunque compaia. Prima nominava
  solo `foundry-core`, quindi il codice di un intero plugin era invisibile ai controlli locali, alla
  CI e al runbook di rilascio.
- `foundry profile <sconosciuto>` ora elenca i profili esistenti e una directory dei profili mancante
  viene segnalata come tale.
- I manifest dei plugin puntano a `claude-code-plugin-manifest.json`; undici su dodici usavano un
  URL che reindirizza a un 404.
- `astro` 7.2.10, `@astrojs/starlight` 0.41.10 e `sharp` aggiornato oltre GHSA-f88m-g3jw-g9cj. Le
  cinque GitHub Actions fissate sono state aggiornate risolvendo di nuovo ogni SHA tramite l'API
  dei tag.

### Corretto

- Un dato di copertura veniva letto dalla macchina dell'autore: i test di `foundry tokens`
  ereditavano `process.env`. Ora girano con una `HOME` isolata.
- Sono state rimosse due guardie che non potevano scattare, una in `subagent-firewall` e una nel
  conteggio della superficie dei plugin della CLI.
- `scripts/validate-assets.mjs` rifiuta un byte NUL grezzo nel sorgente di un asset, che faceva
  saltare il file a GNU `grep` senza segnalarlo.

### Copertura

| | 0.1.0 | 0.2.0 |
|---|---|---|
| test | 200 | 494 |
| righe | 87,67% | 96,75% |
| rami | 70,19% | 83,04% |
| funzioni | 80,00% | 95,10% |

## 0.1.0

Prima release pubblica.

### Marketplace

Dodici plugin sotto un solo marketplace (`fedcal/foundry`), ciascuno con
`dependencies: [foundry-core]` tranne il kernel stesso. `foundry-core` è l'unico plugin con
`defaultEnabled: true`.

| Plugin | Agenti | Skill |
|---|---|---|
| `foundry-core` | 4 | 7 |
| `foundry-research` | 5 | 5 |
| `foundry-ai` | 4 | 4 |
| `foundry-data` | 4 | 4 |
| `foundry-dev` | 19 | 17 |
| `foundry-quality` | 6 | 5 |
| `foundry-ops` | 6 | 5 |
| `foundry-pmo` | 6 | 6 |
| `foundry-economics` | 5 | 5 |
| `foundry-legal` | 5 | 4 |
| `foundry-growth` | 6 | 6 |
| `foundry-oss` | 4 | 5 |

### Kernel

- **Memoria governata** su quattro livelli: scratch di sessione, fatti atomici, runbook e ADR. Per
  impostazione predefinita viene caricato solo `.foundry/memory/INDEX.md`, con tetto rigido di 4000
  token; tutto il resto è recuperato su richiesta.
- **Undici contratti** come JSON Schema 2020-12: `fact.v1`, `finding.v1`, `review.v1`, `adr.v1`,
  `plan.v1`, `requirement.v1`, `risk.v1`, `estimate.v1`, `compliance-check.v1`, `handoff.v1`,
  `tracker-item.v1`.
- **Server MCP** (`foundry`): nove strumenti — `memory_search`, `memory_write`, `memory_index`,
  `runbook_list`, `runbook_get`, `contract_validate`, `blackboard_write`, `blackboard_read`,
  `token_report` — più una risorsa per l'indice di memoria, una per i contratti e una per ogni
  runbook.
- **Nove voci di hook** su otto eventi: iniezione dello stato di sessione, richiamo mirato al
  momento del prompt, una guardia Bash con otto regole con nome, una guardia in scrittura per
  credenziali e percorsi protetti, validazione contrattuale della blackboard, il firewall di
  contesto sui subagent, il gate di verifica prima della dichiarazione, persistenza prima della
  compattazione, preparazione dei worktree e metriche di fine sessione.
- **CLI**: `foundry init`, `doctor`, `memory index|search|prune`, `tokens`, `runbooks`,
  `validate`, `profile`.
- **Tre workflow dinamici**: `foundry-feature-delivery`, `foundry-audit-sweep`,
  `foundry-compliance-sweep`.
- **Due playbook**: `feature-delivery.yaml`, `audit.yaml`.
- **Tre stili di output**: Foundry Senior Engineer, Foundry Analyst, Foundry PMO.

### Profili

Cinque profili che impostano insieme plugin, permessi e livello di enforcement:
`angular-spring-enterprise`, `oss-library`, `pa-italia`, `startup-mvp`, `full`.

### Pacchetti di giurisdizione

Cinque pacchetti, 147 controlli in totale: `global-baseline` (40), `eu` (39), `it` (16),
`north-america` (26), `uk-apac-latam` (26). Ogni pacchetto ha `lastReviewed: null` e un array
`sources` vuoto; le citazioni non sono verificate e il motore lo dichiara in ogni report.

### Governance

Tredici template OSS in `foundry-oss`, un contratto di authoring fatto rispettare in CI da
`scripts/validate-assets.mjs`, test unitari del kernel, e un sito di documentazione bilingue EN/IT.

### Limiti noti alla 0.1.0

- I pacchetti di giurisdizione non sono verificati sui testi ufficiali.
- `memory_search` è punteggio per parole chiave, non ricerca semantica.
- I valori di token sono stimati a circa quattro caratteri per token, non output di un tokenizer.
- Lo scaffolding delle pipeline riguarda solo GitHub Actions; il codice dell'infrastruttura solo
  Terraform e OpenTofu; le operazioni sul repository richiedono un `gh` autenticato.
- Gli agenti di database presuppongono PostgreSQL.

### Comportamento verificato

Verificato contro il binario di Claude Code 2.1.250 il 2026-08-28, non contro la documentazione
inclusa nelle cache. Tre conseguenze sono incorporate in questa release:

- `PreToolUse` accetta solo `allow`, `deny`, `ask` e `defer`. `escalate` viene rifiutato dallo
  schema e fallisce in apertura, quindi il gate sui percorsi protetti chiede conferma.
- `Stop` e `SubagentStop` bloccano con un `{"decision":"block","reason":…}` di primo livello, non
  con `permissionDecision`.
- I percorsi `source` del marketplace si risolvono rispetto alla radice del marketplace, quindi
  ogni voce porta il percorso completo e `metadata.pluginRoot` non viene usato.

I gate bloccanti restano silenziosi finché un progetto non esegue `foundry init`, così installare
il kernel non li arma su ogni progetto della macchina.

### Requisiti

Claude Code 2.1.x o successiva; Node.js 20 o successiva. `superpowers` facoltativo, con degradazione
graduale. Licenza Apache-2.0.
