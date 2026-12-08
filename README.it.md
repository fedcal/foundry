<div align="center">

# Foundry

**Regole applicate, non suggerite.**

Foundry è un insieme di plugin per Claude Code. I suoi hook fanno rispettare un insieme fisso di
gate: una dichiarazione di completamento senza un test, una build o un lint andati a buon fine
viene negata, e un passaggio di consegne fra agenti che non rispetta il suo JSON Schema viene
rifiutato.

[Limiti](https://fedcal.github.io/foundry/it/start/limits/) ·
[Documentazione](https://fedcal.github.io/foundry/it/) ·
[Guida rapida](https://fedcal.github.io/foundry/it/start/quickstart/) ·
[English](./README.md) ·
[Contratto di authoring](./AUTHORING.md)

[![Validate](https://github.com/fedcal/foundry/actions/workflows/validate.yml/badge.svg)](https://github.com/fedcal/foundry/actions/workflows/validate.yml)
[![Licenza](https://img.shields.io/badge/licenza-Apache--2.0-blue.svg)](./LICENSE)

</div>

---

> **Che cosa significa «applicate», e dove finisce.** Foundry fa rispettare i propri gate,
> elencati qui sotto. Non trasforma il testo del tuo `CLAUDE.md` in regole. I gate sui
> segreti e sui percorsi protetti coprono gli strumenti Write ed Edit e, dalla milestone M82 (vedi
> il [changelog](./CHANGELOG.md)), un file scritto tramite la shell quando il comando stesso nomina
> la destinazione e il contenuto (`sed -i`, un heredoc, `tee`, una redirezione): 55 su 55 di queste
> forme su percorso protetto e 22 su 22 forme con segreto di un corpus pubblicato, misurate su una
> sola macchina macOS. Una scrittura fatta da un processo figlio (`npm install`, uno script,
> `make`), dal codice in linea di un altro programma o tramite una variabile non è giudicata, e le
> modalità auto e bypassPermissions di Claude Code instradano molte modifiche tramite la shell
> ([anthropics/claude-code#89251](https://github.com/anthropics/claude-code/issues/89251), aperta).
> Gli hook sono una cintura di sicurezza, non una sandbox. Leggi i [Limiti](https://fedcal.github.io/foundry/it/start/limits/).

## Perché

Gli utenti di Claude Code segnalano che una regola obbligatoria in `CLAUDE.md` non sopprime in modo
affidabile il comportamento che nomina
([anthropics/claude-code#65961](https://github.com/anthropics/claude-code/issues/65961)).
Un prompt chiede. Un hook gira a ogni chiamata di strumento o a ogni turno, che il modello si
ricordi o no del prompt.

## Le regole che Foundry applica

| Regola | Hook | Che cosa fa, e che cosa non può sapere |
|---|---|---|
| Verificare prima di dichiarare | Gate `Stop` | Nega un messaggio finale che dichiara il lavoro completo («all tests pass», «fixed the bug», «ready to ship» e un elenco fisso di frasi simili) quando nel turno nessun comando di test, build o lint è andato a buon fine. Un semplice «Done.» non lo attiva. Un lint riuscito lo soddisfa. Non può sapere se i test eseguiti coprono la modifica. |
| I passaggi di consegne rispettano un contratto | `blackboard_write` e un hook `PostToolUse` | `blackboard_write` valida un artefatto contro il suo JSON Schema versionato prima di scriverlo e rimanda l'errore all'autore. |
| Risposte dei subagenti limitate | Gate `SubagentStop` | Rifiuta la risposta di un subagente oltre il budget di token di handoff e chiede invece il percorso di un artefatto. |
| Niente comandi distruttivi, niente segreti nei file | Gate `PreToolUse` | Regole Bash nominate (`rm-recursive-force`, `git-push-force` e altre) cercano pattern nel testo del comando. Dieci formati di segreto sono rilevati su Write ed Edit, e nel contenuto che un comando di shell scrive in linea (`echo`, `printf`, un heredoc). Il contenuto che un comando di shell prende da una variabile, da un file o da un processo figlio non è visto. |

I test di questi gate sono in [`hooks.test.mjs`](./plugins/foundry-core/test/hooks.test.mjs).
Ogni gate dichiara i propri limiti nella [pagina Limiti](https://fedcal.github.io/foundry/it/start/limits/).

## Per chi è

- Per chi usa Claude Code su un repository con test, oggi rivede a mano il lavoro dell'agente e
  vuole che un hook neghi un «fatto» non verificato.

## Per chi non è

- Per chi usa Cursor, Codex, Gemini CLI o Copilot. Foundry funziona solo con Claude Code. Per gli
  altri harness usa [superpowers](https://github.com/obra/superpowers) o ECC.
- Per chi ha bisogno di una sandbox o di un controllo certificato. Usa un container o una VM.
- Per chi vuole più di un manutentore dietro uno strumento. Foundry ne ha uno solo.
- Per chi cerca la prova che le sessioni producano lavoro migliore. La valutazione dei risultati è
  progettata e non è mai stata eseguita.

## Installazione

```bash
/plugin marketplace add fedcal/foundry
/plugin install foundry-core@foundry
/plugin install foundry-dev@foundry
/plugin enable  foundry-dev@foundry
/plugin install foundry-quality@foundry
/plugin enable  foundry-quality@foundry
```

`foundry-core` è il kernel e si abilita da solo all'installazione. Ogni altro plugin è distribuito
con `defaultEnabled: false`: installalo e poi abilitalo, altrimenti nessuno dei suoi agenti e delle
sue skill viene caricato. Poi esegui `foundry.mjs init` nel tuo progetto; la
[guida rapida](https://fedcal.github.io/foundry/it/start/quickstart/) lo percorre e mostra un gate
che scatta. Claude Code mette la cartella `bin/` di ogni plugin nel `PATH`, quindi la CLI risponde
a `foundry.mjs`; crea un alias `foundry` se preferisci.

## Che cosa contiene

<!-- count-exempt -->
Tre plugin formano la vetrina:

```
foundry-core      kernel: gate, contratti, memoria governata, orchestrazione, server MCP, CLI
foundry-dev       architettura, protocolli, integrazioni, sicurezza, UX/a11y, Angular, Spring, dati
foundry-quality   strategia di test, contract e E2E testing, performance, osservabilità, SRE
```

Ogni altro plugin è un'estensione: ricerca, AI, dati, ops, PMO, business, economia, legale,
growth e governance OSS. Non è stato rimosso nulla; la
[pagina Estensioni](https://fedcal.github.io/foundry/it/plugins/extensions/) li elenca.
Ogni plugin dichiara `dependencies: [foundry-core]`, quindi installandone uno arriva anche il kernel.

Foundry gestisce anche la memoria governata (un indice di al massimo 4000 token di default, il resto
si recupera su richiesta) e stampa quanto costa una configurazione con `foundry.mjs tokens`.

## Come funziona

### Memoria governata

```
.foundry/
├── scratch/          T0  locale alla sessione, in gitignore
├── memory/facts/     T1  fatti atomici e durevoli, un file ciascuno
├── memory/INDEX.md   T1  l'unico file caricato di default, tetto di 4000 token di default (`indexTokenBudget`)
├── runbooks/         T2  procedure che qualcuno ripeterà
└── blackboard/       ..  artefatti validati che gli agenti si passano
docs/adr/             T3  decisioni architetturali, permanenti e pubbliche
```

I fatti si scrivono con lo strumento MCP `memory_write`, che deduplica, assegna gli id e mantiene
le catene di supersedes. Si leggono con `memory_search`, che restituisce solo ciò che serve.
Nessuno legge direttamente i file dei fatti: è esattamente questo il punto.

### Contratti fra agenti

```jsonc
// .foundry/blackboard/audit/appsec-reviewer.json
{
  "schema": "review.v1",
  "producedBy": "appsec-reviewer",
  "target": "src/main/java/com/acme/auth",
  "dimension": "security",
  "verdict": "block",
  "summary": "Un finding alto confermato: /api/login non ha rate limit né blocco account.",
  "findings": [
    {
      "schema": "finding.v1",
      "producedBy": "appsec-reviewer",
      "id": "F-1",
      "severity": "high",
      "title": "Nessun blocco né rate limit sull'endpoint di login",
      "summary": "Le credenziali si possono forzare a piena velocità di richiesta.",
      "failureScenario": "Un attaccante invia 10k richieste/min a /api/login e non scatta alcun blocco.",
      "confidence": "high",
      "standard": "OWASP ASVS 5.0 V6 Authentication; CWE-307"
    }
  ]
}
```

Una review avvolge i propri finding, e ogni finding regge sul proprio contratto. `failureScenario` è
obbligatorio nello schema: un finding che non ce l'ha è una supposizione e il contratto lo rifiuta —
l'agente riceve l'errore di validazione e si autocorregge, senza che debba intervenire una persona.

### Orchestrazione

Tre meccanismi, scelti deliberatamente e non intercambiabili:

- **fan-out in sessione** per 2–6 specialisti che vuoi guidare fra un'ondata e l'altra;
- **workflow dinamici** (`workflows/*.js`) quando l'elenco degli elementi si scopre a runtime —
  audit massivi, migrazioni, review file per file — deterministici e rieseguibili;
- **fan-out headless** (`claude -p`) per la CI e per lavori più grandi del contesto di una sessione.

Gli agenti che scrivono file in parallelo girano con `isolation: worktree`; quelli in sola lettura mai.

## Stato

Pre-1.0, mantenuto da una sola persona. La suite di test del repository contava 2164 test superati
e 0 falliti il 2026-12-05 (`node --test 'plugins/*/test/*.test.mjs'`, macOS, Node v26). Dice che i
gate fanno ciò per cui sono scritti. Non dice che migliorino i risultati: non esiste alcuna prova
sui risultati. La CI gira su Linux, Windows e macOS.

## Requisiti

- Claude Code **2.1.332**, il runtime rispetto al quale Foundry è verificato. Sono state controllate
  solo la 2.1.247, la 2.1.250, la 2.1.330 e la 2.1.332, quindi non si dichiara alcuna versione
  minima. Il gate sui comandi che le skill iniettano mentre si caricano (`PreSkillShellCommand`)
  richiede la **2.1.332** o successiva; sulle versioni più vecchie quei comandi girano senza gate.
- Node.js **22+** per il kernel. Nessun'altra dipendenza a runtime, e `npm install` non serve mai
  per usare Foundry.
- Facoltativo: [superpowers](https://github.com/obra/superpowers). Foundry gli delega sviluppo
  guidato dai test, debugging sistematico e verifica del completamento, e degrada in modo pulito
  quando non è presente.

## Contribuire

Leggi prima [AUTHORING.md](./AUTHORING.md): è normativo e la CI lo fa rispettare. Poi
[CONTRIBUTING.md](./CONTRIBUTING.md).

```bash
node scripts/validate-assets.mjs                    # ogni asset rispetto ad AUTHORING.md
node --test 'plugins/*/test/*.test.mjs'  # test unitari, tutti i plugin
cd site && npm ci && npm run build                  # il sito di documentazione
```

## Licenza

[Apache-2.0](./LICENSE). Vedi [NOTICE](./NOTICE).

Foundry è un progetto open source indipendente. Non è affiliato, approvato o sponsorizzato da Anthropic.
