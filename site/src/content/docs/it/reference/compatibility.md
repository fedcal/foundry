---
title: Compatibilità
description: Quale versione di Claude Code prende di mira Foundry, quali campi dello schema dei plugin usa e come verificare la propria installazione.
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

## Requisiti

| Requisito | Versione | Cosa succede sotto |
|---|---|---|
| Claude Code, verificato | **2.1.332** | Ogni hook, manifest e campo di agente usato da Foundry è stato controllato su questo binario. La CI lo fissa |
| Claude Code, `onFailure: "block"` | **2.1.295** | Ogni voce di gate in `hooks.json` lo imposta, così un crash o un timeout nega la chiamata. Il comportamento sotto 2.1.295 non è verificato: se il runtime ignora la chiave, un gate che va in crash o supera il timeout lascia passare la chiamata |
| Claude Code, `PreSkillShellCommand` | **2.1.332** | Sotto questa versione la voce viene ignorata con un avviso, gli altri hook si caricano comunque e un comando di shell iniettato da una skill durante il caricamento gira senza alcun hook (tracciato su 2.1.330; le versioni precedenti non sono state tracciate) |
| Claude Code, `ask` in headless | misurato su **2.1.337** | In `claude -p` con modalità di permessi `default` o `dontAsk`, ogni `ask` di un hook (percorso protetto, read-before-write, gate dei connettori) diventa un rifiuto. `bypassPermissions` non è stato misurato |
| Node.js | **22 o successiva**, sul `node` che il PATH risolve | Ogni voce di hook esegue `node` dal PATH. Se non parte, ogni chiamata soggetta a gate (Bash, PowerShell, Write, Edit, NotebookEdit, `mcp__*`) è bloccata in ogni progetto, inizializzato o no; per recuperare disabilita il plugin con `/plugin`. `foundry doctor` controlla prima il runtime |
| `superpowers` | facoltativo | Oggi Foundry delega alcune skill a `superpowers` quando è installato e degrada se manca. Questa dipendenza sta per essere rimossa |

Non ci sono altre dipendenze a runtime. `npm install` non è mai necessario per usare Foundry: ogni
file eseguibile usa soltanto la libreria standard di Node.js.

### Linee di Node.js supportate

<!-- gen:node -->
| Linea Node | Nome in codice | Stato alla data di rilevazione | Fine vita |
|---|---|---|---|
| `22` | Jod | LTS in manutenzione | 2027-04-30 |
| `24` | Krypton | LTS in manutenzione | 2028-04-30 |
| `26` | Lithium | LTS attiva | 2029-04-30 |

Il minimo di Foundry è Node 22, la linea più vecchia elencata. Fonte: `scripts/data/node-lts.json`, rilevato il 2026-11-30 dal calendario di rilascio di Node.js (commit `6065a83`). Il file scade il 2027-04-22: Node 27 entra in Current il 2027-04-22 e Node 22 raggiunge la fine vita il 2027-04-30; rileggi il calendario prima di quelle date. La CI esegue ogni linea della tabella. Le linee fino alla 26 inclusa seguono il calendario precedente. Da Node 27 una nuova linea nasce ogni anno a ottobre e resta 36 mesi dalla prima release Current alla fine vita.
<!-- /gen:node -->

### Versioni controllate

Queste versioni di Claude Code sono state controllate. I minimi indicati sopra vengono dalla documentazione o da una sola misura, non da una prova su un intervallo:

| Versione | Che cosa è stato controllato | Quando |
|---|---|---|
| 2.1.247 | Lo schema dei plugin, letto dalla documentazione ufficiale mentre si scriveva il progetto | 2026-08-27 |
| 2.1.250 | Gli schemi dei componenti e il contratto degli hook di `AUTHORING.md`, sul binario installato | 2026-08-28 |
| 2.1.330 | Come il loader dei plugin tratta la chiave sconosciuta `PreSkillShellCommand`, tracciato nel binario | Registrato nel changelog della 0.2.1 |
| 2.1.332 | I 34 eventi degli hook, sul binario e sul riferimento degli hook | 2026-11-29 |
| 2.1.332 | §1 di `AUTHORING.md` riverificato sul binario: l'enumerazione degli eventi, gli schemi di input e di output degli hook (`decision: "block"` e `updatedToolOutput` su `PostToolUse`), la funzione del budget di `SessionEnd`, l'insieme degli strumenti negati ai subagent (`TaskOutput` rimosso; aggiunti `propose_skills` e `WaitForMcpServers`) e i campi di agenti, skill e manifest aggiunti dopo la 2.1.250. `claude plugin validate --strict` è passato su ogni plugin e sul marketplace | 2026-11-30 |

L'intestazione di `AUTHORING.md` riporta la data e il metodo di verifica della 2.1.332; la 2.1.250 è la base precedente. Le
versioni intermedie e quelle precedenti a queste quattro non sono state controllate.

Il gate `PreSkillShellCommand`, che applica `guard-bash` ai comandi che le skill iniettano mentre si
caricano, richiede Claude Code **2.1.332 o successivo**. Sui runtime più vecchi la voce viene
ignorata con un avviso e gli altri hook si caricano comunque (verificato sulla 2.1.330; le versioni
precedenti non sono state tracciate). Lì i comandi iniettati restano senza gate. La CI valida i
manifest con Claude Code 2.1.332.

## Campi dello schema da cui Foundry dipende

Foundry non usa tutto lo schema dei plugin. Usa queste parti, e una versione di Claude Code priva di
una di esse non lo eseguirà correttamente.

| Campo o funzionalità | Dove | Perché serve a Foundry |
|---|---|---|
| `dependencies` in `plugin.json` | ogni verticale | Ogni verticale dichiara `foundry-core`, quindi installandone una arriva il kernel |
| `bin/` aggiunto al PATH | `foundry-core` | Porta `bin/foundry.mjs` a portata di mano. Claude Code aggiunge la directory, non uno shim, quindi il nome sul PATH è `foundry.mjs` — vedi [CLI](/foundry/it/reference/cli/) |
| `mcpServers` fuso da `.mcp.json` | `foundry-core` | Registra il server MCP `foundry` |
| `hooks` fusi da `hooks/hooks.json` | `foundry-core` | Registra i dodici script di hook |
| `workflows/` | `foundry-core` | Tre workflow dinamici |
| `outputStyles` da `output-styles/` | `foundry-core` | Tre stili di output |
| Oggetto libero `metadata` | ogni plugin | Porta `foundry.vertical` e `foundry.contracts` |
| `defaultEnabled` | ogni plugin | `true` sul kernel, `false` su ogni verticale |
| `effort` degli agenti | ogni agente | L'instradamento per effort è metà dell'economia dei token |
| `isolation: worktree` sugli agenti | ops, research | Chi scrive in parallelo ha bisogno di checkout isolati |
| `memory: project` sugli agenti | quasi tutti | Memoria di agente persistente fra sessioni |
| `context: fork` e `agent:` sulle skill | `compliance-scan` e altre | Esegue una skill attraverso un agente nominato nel proprio contesto |
| `disable-model-invocation` sulle skill | `foundry-init` | Invocabile solo dall'utente |
| Condizioni `if` degli hook | contratto di authoring | Documentate per chi scrive asset |
| Evento hook `SubagentStop` | `foundry-core` | Il firewall di contesto |
| `${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_PLUGIN_DATA}`, `${CLAUDE_PROJECT_DIR}` | hook, `.mcp.json` | Risoluzione dei percorsi |

Il server MCP dichiara la versione di protocollo `2025-06-18` e implementa `initialize`, `ping`,
`tools/list`, `tools/call`, `resources/list` e `resources/read`. Non implementa prompt, sampling né
sottoscrizioni.

## Come verificare

### Claude Code

```
/help
```

La versione è mostrata nell'intestazione. Foundry è verificato sulla 2.1.332.

### Node.js

```bash
node --version
```

La CI prova ogni linea LTS di Node supportata (`scripts/data/node-lts.json`) su Linux, macOS e Windows. Se stampa qualcosa sotto `v22`, la CLI, gli hook e il server MCP non sono stati
provati sulla tua versione e potrebbero fallire. Nient'altro in Foundry dipende da Node.

### Foundry stesso

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/foundry.mjs" doctor
```

`foundry` non è di per sé un comando sul PATH: Claude Code aggiunge la directory `bin/` del plugin
senza creare uno shim, quindi l'eseguibile è `foundry.mjs`. Chiamalo esplicitamente con
`node "${CLAUDE_PLUGIN_ROOT}/bin/foundry.mjs" doctor`, oppure crea un alias. Se anche questo
fallisce, `foundry-core` non è installato — riavvia Claude Code o esegui `/reload-plugins`.

`foundry doctor` verifica stato, memoria, runbook, override e artefatti della blackboard, ed esce con
codice diverso da zero se qualcosa fallisce. L'elenco completo dei controlli è in
[CLI](/foundry/it/reference/cli/).

### Plugin e MCP

```
/plugin
```

Elenca i plugin installati e se ciascuno è abilitato. `foundry-core` dev'essere presente e
abilitato; ogni verticale installata dev'essere elencata con `foundry-core` soddisfatto come
dipendenza.

```
/mcp
```

Deve elencare un server chiamato `foundry`. Se manca, `.mcp.json` non è stato fuso — verifica che
`foundry-core` sia abilitato e non solo installato.

### Asset, se stai contribuendo

```bash
node scripts/validate-assets.mjs
```

Valida ogni asset rispetto a `AUTHORING.md`, inclusi gli enum di modello ed effort e il limite di
500 righe per il corpo delle skill.

## Versionamento

**Le versioni dei plugin si muovono in lockstep** dalla `0.2.1`: ogni manifest di plugin e la voce
del marketplace riportano lo stesso numero, e un solo tag `vX.Y.Z` copre il repository. Prima le
versioni avanzavano in modo indipendente: la `0.2.0` aveva `foundry-core` alla `0.2.0` e le verticali
alla `0.1.1`. Ogni traguardo è un rilascio di patch; un rilascio minor avviene solo quando una fase
della roadmap è completata. In caso di dubbio leggi il `.claude-plugin/plugin.json` del plugin.

Ogni verticale dichiara `"dependencies": [{ "name": "foundry-core", "version": "^0.2.0" }]`. Il
caret su una versione `0.x` fissa il **minore**, quindi `^0.2.0` significa `>=0.2.0 <0.3.0`: una
verticale fissata a `^0.1.0` **non** è soddisfatta da un kernel `0.2.0`. Tutte e dodici le
verticali hanno dichiarato `^0.1.0` per un certo tempo dopo che il kernel era passato alla
`0.2.0`, ed è per questo che qui i range sono scritti in modo esplicito.

I contratti sono versionati indipendentemente dai plugin, nel nome del file: `finding.v1`, `adr.v1`
e così via. Un cambiamento rompente a un contratto aggiunge `*.v2` e lascia `*.v1` al suo posto,
così un agente più vecchio continua a validare. `handoff.v2` è il primo caso: ha allargato un enum
`status` obbligatorio e chiuso, cosa che non si può fare sul posto senza che ogni consumatore
scritto sui tre valori originali prenda in silenzio il suo ramo di default.

## Limiti noti

- Il contratto degli hook di Foundry è stato riverificato sul binario della 2.1.332 il 2026-11-30
  (la prima verifica, sulla 2.1.250, è del 2026-08-28). Una versione più recente di Claude Code che
  cambiasse i nomi dei campi nel payload degli hook — `last_assistant_message`, `transcript_path`,
  `worktree_path`, `reason`, `agent_type` — degraderebbe in silenzio i gate che li leggono, poiché un
  hook di gate che non riesce a leggere il proprio input ora nega la chiamata (fail closed) in un progetto inizializzato e dice che l'input era illeggibile; gli hook di contesto e di registro non esprimono alcun parere.
- Il gate `Stop` analizza il file di trascritto come righe JSON. Un cambiamento a quel formato
  disattiva il gate anziché rompere la sessione.
- Foundry non registra alcun hook `WorktreeCreate`, quindi nulla collega lo stato di Foundry dentro
  un worktree. Il contenuto di `.foundry/` che è committato arriva tramite git; `.foundry/blackboard/`
  è gitignorato e quindi per-worktree. `.worktreeinclude` copia file per file e salta i symlink,
  perciò una directory elencata che ne contenga arriva incompleta.
- Foundry è un progetto open source indipendente. Non è affiliato ad Anthropic, non è approvato né
  sponsorizzato da Anthropic, e non offre alcuna garanzia sulle release future di Claude Code.
