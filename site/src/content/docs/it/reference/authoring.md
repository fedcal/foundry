---
title: Scrivere asset
description: Una lettura discorsiva delle regole che ogni agente, skill, hook e workflow di Foundry deve rispettare — la CI le fa rispettare.
sidebar:
  order: 5
last_reviewed: "2026-11-30"
---

:::note[La fonte normativa è il file, non questa pagina]
[`AUTHORING.md`](https://github.com/fedcal/foundry/blob/main/AUTHORING.md) nella radice del
repository è normativo, e `scripts/validate-assets.mjs` lo fa rispettare in CI. Questa pagina lo
spiega; dove le due cose divergono, vince il file.
:::

`AUTHORING.md` è stato verificato sul binario di Claude Code installato, non sulla documentazione,
il **2026-08-28** per Claude Code **2.1.250**. L'insieme degli eventi degli hook è stato
riverificato il **2026-11-29** sul binario della 2.1.332. Non scrivere asset basandoti sul ricordo di
schemi più vecchi.

## Le sette regole non negoziabili

| # | Regola | Perché |
|---|---|---|
| 1 | **Solo inglese** in ogni asset — agenti, skill, hook, comandi, workflow, commenti nel codice. | La documentazione per l'utente è bilingue e vive in `site/`, mai dentro i plugin. |
| 2 | **Nessun contenuto di terze parti incorporato.** | Tutto qui è lavoro originale sotto licenza Apache-2.0. |
| 3 | **Non duplicare mai `superpowers`.** Se una capacità esiste lì, invocala. | Reimplementare la disciplina TDD o la metodologia di debugging produce due versioni sottilmente diverse della stessa idea. |
| 4 | **Niente GSD.** Nulla può referenziare, richiedere o reimplementare `gsd-*`. | |
| 5 | **Zero dipendenze a runtime.** Node.js ≥ 22, solo libreria standard. | `npm install` non è mai necessario per usare Foundry. |
| 6 | **Multipiattaforma.** *Forma exec* degli hook (`command` + `args`), mai pipeline di shell. | Gli hook devono girare senza modifiche su Linux, macOS e Windows. |
| 7 | **Niente riempitivo generico.** Un asset che si applicherebbe a qualunque progetto senza modifiche è un difetto. | Ogni asset nomina file, comandi, soglie, standard o modalità di guasto concreti. |

## Frontmatter di un agente

```yaml
---
name: kebab-case-unique          # required, no ':' (reserved for plugin namespacing)
description: <when Claude should delegate here>   # required, decides routing
tools: Read, Grep, Glob, Bash    # omit to inherit all
disallowedTools: Write, Edit     # applied before tools resolution
model: sonnet                    # sonnet|opus|haiku|fable|<full id>|inherit
effort: medium                   # low|medium|high|xhigh|max
maxTurns: 20
permissionMode: default          # default|acceptEdits|auto|dontAsk|plan|bypassPermissions
skills: [skill-a, skill-b]       # preloaded into the agent context at startup
mcpServers: [foundry]            # scoped to this agent only
memory: project                  # user|project|local
background: false
isolation: worktree              # temporary git worktree, isolated checkout
color: cyan
hooks: { ... }                   # agent-scoped hooks
---
```

`description` è la chiave di instradamento. Decide se Claude delegherà qui, quindi va scritta come
*quando usarlo e quando no*, non come un titolo di ruolo.

### Strumenti negati ai subagent

I subagent si annidano fino a tre livelli sotto la conversazione principale e comunicano con
`SendMessage`. Al limite di profondità lo strumento `Agent` viene rimosso. Questi strumenti sono
**sempre** negati ai subagent, quindi non scrivere mai un agente che dipenda da essi:

`AskUserQuestion`, `EndConversation`, `EnterPlanMode`, `ExitPlanMode`, `propose_skills`,
`ScheduleWakeup`, `WaitForMcpServers`, `Workflow`.

`TaskOutput` è stato rimosso del tutto da Claude Code (2.1.332); il file di output di un task in
background si legge con `Read`.

Limita esplicitamente la profondità con `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`.

## Frontmatter di una skill

```yaml
---
name: kebab-case
description: <what it does AND when to use it>   # this is the retrieval key
allowed-tools: Read Grep Glob                    # space-separated; restricts and pre-approves
disallowed-tools: Write Edit
disable-model-invocation: true                   # user-invocable only (/name)
user-invocable: true
argument-hint: "[path] [--fix]"
context: fork                                    # run the skill in its own subagent context
agent: <agent-name>                              # run through a specific agent
model: haiku
effort: low
paths: ["src/**"]                                # scope the skill to matching paths
metadata: { foundry.vertical: dev, foundry.io: "input->output" }
license: Apache-2.0
---
```

Il corpo di `SKILL.md` **deve restare sotto le 500 righe** — `validate-assets.mjs` fa fallire la
build a 501. Tutto ciò che è più lungo va in `references/*.md`, `scripts/` o `templates/` e viene
caricato solo su richiesta. Questa è la divulgazione progressiva, ed è la differenza fra una skill
che costa 400 token soltanto per essere considerata e una che ne costa 4000.

## Instradamento di modello ed effort

Dichiara `model:` ed `effort:` su **ogni** agente. Discostarsi richiede una riga di giustificazione
nel corpo dell'agente.

| Lavoro | model | effort |
|---|---|---|
| Estrazione, classificazione, formattazione, generazione di indici, triage di lint | `haiku` | `low` |
| Implementazione, revisione, scrittura di test, refactoring, documentazione | `sonnet` | `medium` |
| Architettura, threat modelling, analisi legale, modellazione economica, sintesi finale | `opus` | `high` |
| Verifica avversariale di un risultato ad alto impatto | `opus` | `xhigh` |

### Il firewall di contesto è obbligatorio

Qualunque agente che legga molto — ricerca, audit, scansione — DEVE:

1. scrivere il proprio output completo in `.foundry/blackboard/<wave>/<agent>.json`, e
2. restituire al chiamante **solo** il percorso dell'artefatto più un riassunto di **al massimo 300
   token**.

Restituire riversamenti di file al contesto del chiamante è un difetto, e il gate `SubagentStop` lo
fa rispettare al triplo del budget configurato. Vedi [Hook](/foundry/it/reference/hooks/).

## Il modello di memoria

Quattro livelli. Non inventarne un quinto.

| Livello | Percorso | Durata | Git |
|---|---|---|---|
| T0 scratch | `.foundry/scratch/<sessione>/` | sessione | ignorato |
| T1 fatti | `.foundry/memory/facts/<id>.md` | progetto | tracciato |
| T2 runbook | `.foundry/runbooks/<slug>.md` | progetto | tracciato |
| T3 decisioni | `docs/adr/NNNN-<slug>.md` | per sempre | tracciato |

Il corpo di un fatto è al massimo 120 parole. I fatti di tipo `decision` e `risk` devono includere
una riga `**Why:**` e una `**How to apply:**` — `foundry doctor` fallisce se non ci sono. Collega i
fatti correlati con `[[fact-id]]`.

`.foundry/memory/INDEX.md` è generato, è l'**unico** file di memoria caricato nel contesto per
impostazione predefinita, ed è limitato rigidamente a 4000 token. Tutto il resto viene recuperato su
richiesta tramite il server MCP `foundry`.

**Non** scrivere mai la memoria a mano da un agente. Chiama `memory_write`, che deduplica, assegna
gli id e mantiene le catene di `supersedes`.

## Contratti di I/O

Ogni agente dichiara, alla lettera, nel proprio corpo:

```
## Input contract
`<schema-id>` — <what it needs>

## Output contract
`<schema-id>` — written to `.foundry/blackboard/<wave>/<agent>.json`
```

Gli schemi sono elencati in [Contratti](/foundry/it/reference/contracts/). Rompere uno schema
significa aggiungere `*.v2`, mai modificare `*.v1`.

## Hook

Foundry usa questi eventi, dei 34 disponibili in Claude Code 2.1.332 (la 2.1.250 ne aveva 31;
`PreSkillShellCommand`, `PreModelSwitch` e `PostModelSwitch` sono nuovi):

| Evento | Bloccante | Bersaglio del matcher |
|---|---|---|
| `SessionStart` | no | `startup`, `resume`, `clear`, `compact`, `fork` |
| `UserPromptSubmit` | sì | — |
| `PreSkillShellCommand` | sì — solo deny | strumento che esegue il comando: `Bash`, `PowerShell` |
| `PreToolUse` | sì | nome dello strumento |
| `PreModelSwitch` | sì | nome canonico del modello di destinazione |
| `PostModelSwitch` | no | nome canonico del modello di destinazione |
| `PostToolUse` | no | nome dello strumento |
| `PostToolUseFailure` | no | nome dello strumento |
| `PostToolBatch` | sì | — |
| `PermissionRequest` | tramite decisione | nome dello strumento |
| `SubagentStart` / `SubagentStop` | stop: sì | tipo di agente |
| `Stop` | sì | — |
| `PreCompact` / `PostCompact` | pre: sì | `manual`, `auto` |
| `TaskCreated` / `TaskCompleted` | sì | — |
| `InstructionsLoaded` | no | motivo del caricamento |
| `FileChanged` | no | nomi di file letterali |
| `WorktreeCreate` | sì | — |
| `SessionEnd` | no | motivo di chiusura |

**`PreToolUse` non vede i comandi iniettati dalle skill.** Un comando shell che una skill esegue
mentre viene caricata (`` !`cmd` `` nel suo Markdown) attiva `PreSkillShellCommand`, mai
`PreToolUse`: un gate su `Bash` registrato solo su `PreToolUse` viene quindi aggirato da qualsiasi
skill installata che inietti quel comando. Registra ogni gate su `Bash` su entrambi gli eventi. Su
`PreSkillShellCommand` la risposta usa il formato di `PreToolUse`, ma solo `deny` ha senso: lì
Claude Code tratta `ask`, `defer` e qualsiasi `updatedInput` come `deny`. Prima di Claude Code
2.1.332 l'evento non esiste e i comandi iniettati girano senza alcun hook.

Forma di una voce, sempre in forma exec:

```json
{
  "hooks": {
    "PreToolUse": [{
      "matcher": "Bash",
      "hooks": [{
        "type": "command",
        "if": "Bash(git push *)",
        "statusMessage": "Foundry: checking push safety",
        "timeout": 20,
        "command": "node",
        "args": ["${CLAUDE_PLUGIN_ROOT}/hooks/guard-bash.mjs"]
      }]
    }]
  }
}
```

Contratto di output su stdout:

```json
{ "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "allow|deny|ask|defer",
    "permissionDecisionReason": "...",
    "additionalContext": "...",
    "updatedInput": { }
} }
```

Budget che contano: gli hook `SessionEnd` condividono **1,5 s** fra tutti i plugin, e il `timeout`
dichiarato da un plugin non lo alza (tracciato nel binario della 2.1.332; il riferimento degli hook
dice che un timeout per hook lo porta fino a 60 s, il che vale solo per gli hook dei file di
impostazioni); `UserPromptSubmit` ha un timeout di 30 s e ogni prompt lo paga. Su `PostToolUse`,
`decision: "block"` spiega al modello perché un risultato è inaccettabile ma non può annullare la
chiamata, che è già stata eseguita. Foundry distribuisce solo hook `command` e imposta
`onFailure: "block"` su ogni voce di guardia, quindi un errore o un timeout bloccano; ogni guardia
intercetta i propri errori e resta in silenzio prima di `foundry init`. Il prezzo: se `node` stesso
non parte, ogni chiamata sorvegliata è bloccata su tutta la macchina; per uscirne si disattiva il
plugin con `/plugin`, e `foundry doctor` controlla per primo il `node` nel PATH. Quando più cartelle
`.foundry/` governano un progetto, una guardia le combina con `gatePolicy()` in modo che nessun
livello possa indebolirla: valori più restrittivi, unione dei percorsi protetti e delle classi di
strumenti verso l'esterno, e override, approvazioni o classificazioni `read` solo se ce l'hanno
tutti i livelli. Uscire con 0 senza stdout significa *nessuna opinione*.

Un **diniego** su `PreToolUse` o `PreSkillShellCommand` è il codice di uscita 2, con il motivo su
stderr e nulla su stdout (dal 2026-12-05): il riferimento degli hook dice che un hook che esce con 2
«routes the same way as `"deny"`», con stderr come motivo, ed è il canale di diniego documentato
anche dagli altri strumenti che importano gli hook di `.claude/`. `ask` resta sul JSON qui sopra con
codice 0. Una guardia **fallisce in chiusura**: dopo `foundry init` e con la guardia attiva, un
payload vuoto, non analizzabile o non oggetto, oppure privo del campo che la guardia legge, viene
negato con un motivo che dice che l'input dell'hook era illeggibile. `enforcement: "warn"` non
attenua questo diniego. Gli hook che non sono guardie restano sicuri in caso di errore.

In `claude -p` headless, sia la modalità di permesso `default` sia `dontAsk` trasformano un `ask` di
`PreToolUse` in un diniego la cui motivazione arriva al modello (misurato su Claude Code 2.1.337,
2026-12-05; `bypassPermissions` non misurato), quindi la motivazione di un `ask` deve leggersi anche
come diniego e dire come procedere. I matcher sono espressioni regolari: nello stesso spike `^Rea.*`
è scattato su `Read`.

## Workflow

JavaScript semplice con `await` di livello superiore, che inizia con un `meta` di soli letterali:

```js
export const meta = {
  name: 'foundry-feature-delivery',
  description: 'Wave-based delivery: analysis -> implementation -> convergence',
  phases: [{ title: 'Analysis' }, { title: 'Implementation' }, { title: 'Convergence' }],
}
```

Disponibili: `agent(prompt, opts)`, `parallel(thunks)`, `pipeline(items, ...stages)`,
`phase(title)`, `log(msg)`, `args`, `budget`, `workflow(nameOrRef, args)`.

`Date.now()`, `new Date()` e `Math.random()` **sollevano un'eccezione**. Passa i timestamp tramite
`args`.

Preferisci `pipeline()` a `parallel()`: usa una barriera solo quando una fase ha davvero bisogno di
tutti i risultati precedenti in una volta.

## Variabili di sostituzione

| Variabile | Si risolve in | Da usare per |
|---|---|---|
| `${CLAUDE_PLUGIN_ROOT}` | directory di installazione del plugin | script, schemi e template inclusi |
| `${CLAUDE_PLUGIN_DATA}` | `~/.claude/plugins/data/{id}/`, sopravvive agli aggiornamenti | cache, stato generato |
| `${CLAUDE_PROJECT_DIR}` | radice del progetto; nei worktree resta al checkout principale | percorsi locali al progetto |
| `${CLAUDE_SKILL_DIR}` | la directory della skill stessa | script referenziati in `allowed-tools` |
| `${user_config.KEY}` | valore di `userConfig` del plugin | endpoint e percorsi configurabili |

Nei worktree `${CLAUDE_PROJECT_DIR}` **non** segue il worktree. Leggi invece `cwd` dallo stdin
dell'hook: è ciò che fa `projectRoot()` in `lib/foundry.mjs`.

## Nomenclatura

| Elemento | Convenzione | Esempio |
|---|---|---|
| Plugin | `foundry-<verticale>` | `foundry-dev` |
| Agenti | `<dominio>-<ruolo>` | `angular-architect`, `gdpr-analyst`, `cost-engineer` |
| Skill | `<verbo>-<oggetto>` o `<dominio>-<artefatto>` | `design-api-contract`, `adr-write` |
| Comandi e skill invocabili dall'utente | `/foundry-<verticale>:<nome>` | `/foundry-legal:compliance-scan` |
| File di blackboard | `.foundry/blackboard/<wave>/<agent>.json` | |
| Schemi | `<sostantivo>.v<major>.schema.json` | `finding.v1.schema.json` |

## Interoperabilità con `superpowers`

Una dipendenza debole, rilevata a runtime, mai presunta.

| Necessità | Delegare a |
|---|---|
| Disciplina test-first | `superpowers:test-driven-development` |
| Individuare la causa radice di un guasto | `superpowers:systematic-debugging` |
| Trasformare un'idea in una specifica | `superpowers:brainstorming` |
| Trasformare una specifica in un piano | `superpowers:writing-plans` |
| Chiedere e ricevere revisione | `superpowers:requesting-code-review`, `superpowers:receiving-code-review` |
| Dichiarare il completamento | `superpowers:verification-before-completion` |

Il pattern da usare dentro una skill:

> If the `superpowers` plugin is installed, invoke `superpowers:test-driven-development` and follow
> it. If it is not, apply the reduced checklist in `references/tdd-fallback.md`.

## Worktree e parallelismo

- Un agente che scrive file mentre altri agenti scrivono file DEVE dichiarare
  `isolation: worktree`.
- I worktree finiscono in `.claude/worktrees/<nome>/`. I file ignorati da git ma necessari lì dentro
  vanno elencati in `.worktreeinclude` nella radice del repository. Il runtime copia quelle voci
  **una per una e salta i symlink**, perciò una directory che ne contenga arriva incompleta: elenca
  file veri, e verifica.
- **Foundry non registra alcun hook `WorktreeCreate`.** L'evento esiste e un hook su di esso può
  preparare l'ambiente (un'uscita non-zero annulla la creazione), ma nulla collega automaticamente
  lo stato di Foundry dentro un worktree. Il contenuto di `.foundry/` che è committato arriva
  tramite git; `.foundry/blackboard/` è gitignorato e quindi per-worktree, perciò un artefatto
  scritto dentro un worktree è invisibile al checkout principale.
- `${CLAUDE_PROJECT_DIR}` non segue un worktree: risolvi la radice del progetto dal campo `cwd`
  sullo stdin dell'hook, come fa ogni hook di Foundry.
- Gli agenti di sola lettura — audit, ricerca, revisione — **non** devono usare i worktree. È puro
  sovraccarico.

## Il protocollo laterale è opt-in

"Scan wide, strike narrow" viene distribuito **spento**. Nessun file di agente ne contiene il testo:
una copia statica costerebbe token a ogni esecuzione di un progetto che non l'ha chiesta. Quando
`.foundry/config.json` imposta `lateral.enabled` a `true`, l'hook `SubagentStart`
`lateral-inject.mjs` invia la Card di dieci righe ai sei agenti pilota elencati in
`plugins/foundry-core/data/lateral-pilot.json`. Se la chiave è assente, `false` o malformata, non
invia nulla. Nulla ha ancora misurato che il protocollo aiuti.

- `validate-assets` e `node scripts/sync-lateral-card.mjs --check` falliscono se un file di agente
  contiene un blocco statico.
- `scripts/lateral-exempt.json` elenca gli agenti che non ricevono mai la Card, ciascuno con un
  motivo non vuoto. Vincola l'intero elenco solo se il manifesto pilota imposta
  `enforceAllAgents: true`; viene distribuito `false`.
- Per tornare indietro, imposta `lateral.enabled` a `false`. Cambiare il default è un traguardo
  separato (M67) che richiede dati misurati da progetti reali.

## L'asticella di qualità

Un asset viene rilasciato solo se valgono tutte queste condizioni:

- [ ] Nomina artefatti **concreti**: percorsi di file reali, comandi reali, chiavi di configurazione
      reali.
- [ ] Dichiara **quando non usarlo** e che cosa deliberatamente non copre.
- [ ] Definisce criteri di uscita **misurabili** — soglie, conteggi, gate — non "fallo bene".
- [ ] Dichiara `model:` ed `effort:` e rispetta la tabella di instradamento.
- [ ] Dichiara i contratti di input e output (agenti), o la divulgazione progressiva (skill).
- [ ] Degrada con grazia quando una dipendenza facoltativa — `superpowers`, un server MCP, una CLI
      come `gh` — è assente: rileva, dichiara, prosegui.
- [ ] Il corpo è di 500 righe o meno; il materiale più lungo vive in `references/`.
- [ ] Cita lo standard che applica quando ne esiste uno: un numero di SC WCAG 2.2, un id di
      controllo OWASP ASVS, una clausola ISO, un articolo del GDPR, un numero di RFC.

## Verificare il proprio lavoro

```bash
node scripts/validate-assets.mjs
```

Il validatore controlla il manifesto del marketplace, ogni `plugin.json`, il frontmatter di agenti e
skill, gli enum di modello ed effort, il limite di 500 righe per le skill, e cerca testo italiano
finito dentro un asset. Gira in CI e ci si aspetta che passi con zero errori.
