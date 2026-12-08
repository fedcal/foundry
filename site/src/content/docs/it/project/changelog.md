---
title: Changelog
description: Storico dei rilasci del marketplace Foundry e dei suoi tredici plugin.
sidebar:
  order: 3
last_reviewed: "2026-11-29"
---

Le versioni dei plugin avanzano in lockstep, come dichiara il
[`CHANGELOG.md`](https://github.com/fedcal/foundry/blob/main/CHANGELOG.md) canonico. I contratti
sono versionati a parte, nel nome del file. Questa pagina segue quel file; se differiscono, fa
fede il file nel repository.

## Non rilasciato

### Aggiunto

- **Pubblicare sul marketplace di Foundry è ora una parte controllata di ogni release.**
  `scripts/release-tags.mjs --check` fallisce, indicando il file, quando un `plugin.json`, la
  `metadata.version` del marketplace, il nome di una voce o l'intestazione di `CHANGELOG.md` non
  concordano, e gira in `Validate`. Il nuovo workflow `Release`, avviato da un tag `vX.Y.Z`, verifica
  che il tag sia annotato, su `main` e verde, crea i tredici tag `<plugin>--vX.Y.Z` su cui si
  risolvono gli intervalli di dipendenza (senza mai spostarne uno), crea la release GitHub dalla sola
  sezione di changelog di quella versione e installa il tag con un Claude Code fissato, in una
  directory di configurazione vuota. Nuove guide: Aggiornare Foundry (utenti) e Processo di release
  (maintainer), che dichiara anche che Foundry non è nella directory di Anthropic e perché (`bin/` in
  `foundry-core` non supera la validazione stretta per claude.ai).
- **Kit per le interviste e kit per i tester (milestone M87, solo documenti).**
  `docs/validation/interview-kit.md` contiene il questionario di selezione, il testo del consenso, il
  copione di 30 minuti e la scheda di codifica per le interviste V1 e V2. `docs/validation/results.md`
  è il formato dei risultati, solo conteggi anonimizzati. `docs/validation/tester-kit.md` e il modulo
  `tester-feedback` contengono i check-in al giorno 0 e al giorno 14 per V3 e V4. Nessuna intervista è
  stata fatta: ogni risultato è «non eseguito». Il comando `foundry gates report` richiesto da V4 è una
  modifica separata.
- **`foundry gates report`** (M87). Conta, per ogni id di gate integrato, quante volte un gate ha
  bloccato una chiamata, l'ha rimandata all'utente o è stato superato con un override, a partire dal
  log locale delle metriche. Stampa solo conteggi e id di regola, così un tester può incollarlo in
  una issue: il comando legge due campi di ogni evento (`kind`, `gate`) e nient'altro, un id di gate
  che Foundry non distribuisce viene contato sotto `other` e mai stampato, una riga malformata viene
  contata e mai stampata, e in nessun output compaiono date, percorsi o nomi di progetto, host o
  utente. Un log mancante o illeggibile è «impossibile misurare» (uscita `2`), mai «nessun gate è
  scattato»; un log vuoto è uno zero reale. `--json` rispetta la stessa lista. Non viene trasmesso
  nulla.

### Modificato

- **Limiti di turni degli agenti raddoppiati, con un minimo di 60.** Il `maxTurns` di ogni agente
  è ora il doppio del valore precedente e mai sotto 60 (40 diventa 80, 60 diventa 120, 12–30
  diventano 60). Gli specialisti incaricati di analisi su interi cataloghi si fermavano a 30–40
  turni prima di scrivere il risultato.

- **Documentazione di ingresso riposizionata: «Regole applicate, non suggerite».** Il README e la
  home ora aprono con l'insieme fisso di gate che Foundry fa rispettare e dicono dove ciascuno si
  ferma. Una nuova pagina Limiti dice che i gate su segreti e percorsi protetti coprono solo Write
  ed Edit finché non esce la milestone M82, e che gli hook sono una cintura di sicurezza, non una
  sandbox. Vetrina: `foundry-core`, `foundry-dev` e `foundry-quality`; gli altri plugin sono dietro
  una pagina Estensioni, nessuno rimosso. Fatti corretti: la CI gira su tre sistemi operativi, i
  gate `PreToolUse` falliscono in modo chiuso (pagina sicurezza) e la home italiana non dice più che
  ogni gate ha un override. «Senior» è sparito dalle descrizioni del marketplace. Le cifre dei
  concorrenti sono state tolte da Perché Foundry. Nessuna affermazione sui risultati: la
  valutazione dei risultati non è stata eseguita.

## 0.2.9, 2026-12-05

### Sicurezza

- **Settima revisione delle guardie.** Un profilo o l'installer non scrivono più le impostazioni
  attraverso un collegamento simbolico: una cartella `.claude` o un `.claude/settings.json` che sono
  un link, anche un link a impostazioni utente non ancora esistenti, vengono rifiutati prima di
  scrivere qualsiasi cosa.
- **Sesta revisione delle guardie.** Una nuova revisione del quinto giro ha trovato che, fuori da
  qualunque progetto, la CLI ripiegava sulla cartella di lavoro e la trattava come un progetto
  nuovo: così `cd ~ && foundry profile startup-mvp`, `FOUNDRY_PROJECT_DIR=$HOME foundry profile
  startup-mvp` e `scripts/install.mjs --profile startup-mvp --target ~` scrivevano regole `allow`
  e `defaultMode: acceptEdits` nel file `~/.claude/settings.json` dell'utente, ed
  `enforcement: warn` in `~/.foundry/config.json`. Ogni caso ha ora un test di regressione che
  usa una cartella home temporanea (`plugins/foundry-core/test/gate-review-6.test.mjs`).
  - Un profilo rende soltanto più severo il progetto, in ogni progetto. Né la CLI né l'installer
    aggiungono regole `allow`, impostano un `defaultMode` più permissivo o abbassano
    `enforcement`, nemmeno in un progetto nuovo, che quindi parte da `gate`. Il resto viene
    stampato come JSON perché lo applichi tu.
  - Prima di scrivere qualunque cosa, entrambi rifiutano una radice che è la cartella home
    (confrontando i percorsi reali), una radice il cui `.claude/settings.json` porta al file di
    impostazioni dell'utente, e una radice senza `.git` né `.foundry/`.
  - L'installer considera ora inizializzato un progetto quando una qualunque `.foundry/` lo
    governa, come fa la CLI.
  - Un `.foundry/install-state.json` contraffatto poteva far creare a `foundry repair --apply` file
    di Foundry con nomi che l'installer non usa mai, far cancellare a `foundry uninstall --apply`
    un agente o una skill della persona, e fargli togliere dalle impostazioni un altro plugin, un
    hook della persona o un altro server MCP. Ogni voce del registro viene ora confrontata con ciò
    che l'installer scrive (`.claude/<rel>` per un file distribuito in
    `plugins/foundry-*/<rel>`), e vengono rimossi solo plugin, hook e server MCP di Foundry.
  - Il controllo della home confronta dispositivo e inode sia con `$HOME` sia con la home
    dell'account letta dal database degli utenti, quindi un `HOME` cambiato, un hard link, un link
    simbolico o maiuscole diverse non la nascondono. Gli elenchi stampati sono l'unione con ciò che
    il progetto ha già, quindi incollarli non elimina mai un percorso protetto predefinito.
- **Quinta revisione delle guardie.** Una nuova revisione del quarto giro ha mostrato che un
  terminale non dimostra nulla: `script -q /dev/null node p.mjs profile startup-mvp --force`, con la
  CLI raggiunta tramite un link simbolico, una variabile, un glob o un carattere di escape così che
  `guard-bash` non vedesse mai `foundry profile`, dava alla CLI uno pseudo-terminale, abbassava
  `enforcement` a `warn` e scriveva regole `allow` e `defaultMode` in `settings.json`. Ora la CLI
  non ha più alcun percorso di fiducia, con test di regressione che la eseguono sotto un vero
  pseudo-terminale e con `isTTY` forzato (`plugins/foundry-core/test/gate-review-5.test.mjs`).
  - Un profilo applicato dopo l'inizializzazione rende soltanto più severo il progetto. In un
    progetto con una `.foundry/`, `foundry profile` applica la parte più severa o neutra e stampa
    il resto come il JSON esatto da impostare in `.foundry/config.json` e in
    `.claude/settings.json`, una modifica che fai tu nel tuo editor. `--force` non esiste più;
    nessuna opzione, nessun terminale e nessuna variabile d'ambiente cambia questo comportamento.
  - `foundry uninstall --apply` si rifiuta finché un `.foundry/config.json` che governa il progetto
    ha un `enforcement` diverso da `"off"` o un `lateralStrike` attivo, e li nomina uno per uno.
    Spegnerli è una modifica per cui Claude Code chiede sempre conferma, quindi la persona ha già
    detto sì prima che le guardie si spengano.
  - I rifiuti di `guard-bash` accanto alla CLI restano, ma solo come difesa in profondità.
- **Quarta revisione delle guardie.** Una nuova revisione del terzo giro ha trovato altre tre
  lacune in ciò di cui la CLI e la regola `foundry-config-write` si fidano, ciascuna ora con un test
  di regressione (`plugins/foundry-core/test/gate-review-4.test.mjs`).
  - `export -n CLAUDECODE` o `typeset +x CLAUDECODE` prima di `foundry profile` facevano credere
    alla CLI di girare fuori da Claude Code e le facevano applicare il profilo per intero. Nessuna
    variabile d'ambiente conta più: in un progetto con una `.foundry/`, tutto ciò che lo allenta
    richiede `--force` da un terminale interattivo, e lo stesso vale per
    `foundry uninstall --apply`. `guard-bash` nega inoltre, accanto alla CLI, la rimozione
    dell'export di `CLAUDECODE`, `FOUNDRY_PROFILES_DIR`, `--force` e gli involucri che creano uno
    pseudo-terminale.
  - La fusione del profilo lasciava spegnere un interruttore annidato (`growth.claimGuard: false`)
    e abbassare la `scale` da `enterprise` a `solo`, cosa che elimina la regola delle due persone, e
    chi chiamava poteva scegliere il profilo con `FOUNDRY_PROFILES_DIR` o `./profiles/`. Ora la
    fusione è un elenco di consentiti che applica solo ciò che sa classificare, confronta le
    impostazioni annidate chiave per chiave e classifica la `scale` con la matrice delle scale
    distribuita; in un progetto inizializzato vengono letti solo i profili distribuiti.
  - `cp -r evil/.foundry .`, `cp -R evil/.foundry ./`, `rsync -a evil/.foundry ./` e
    `cd evil && cp -r .foundry ..` sostituivano `config.json` e `overrides.json` senza essere
    visti. Una copia o uno spostamento dentro una cartella viene ora giudicato in
    `destinazione/nome-della-sorgente`.
- **Terza revisione delle guardie.** Una revisione del secondo giro ha trovato questi problemi,
  ciascuno ora con un test di regressione (`plugins/foundry-core/test/gate-review-3.test.mjs`).
  - La regola `foundry-config-write` negava i comandi distribuiti con Foundry stesso (`node -e` che
    legge `.foundry/blackboard/`, `mkdir -p .foundry/scratch/…`, `mkdir -p .foundry/runbooks`,
    `node -v` dentro `.foundry/`). Ora sono protetti solo `.foundry/` stessa e i suoi file
    `config.json`, `overrides.json` e `approvals.json`; un test fa passare dalla guardia ogni blocco
    di shell degli agenti, delle skill e dei comandi distribuiti che tocca `.foundry/`.
  - `foundry profile startup-mvp`, eseguito dallo strumento Bash, abbassava `enforcement` da gate a
    warn e aggiungeva regole allow e `defaultMode: acceptEdits`. Dentro Claude Code, in un progetto
    che ha già un `config.json`, un profilo ora applica solo ciò che stringe e stampa il comando per
    il resto; `--force` funziona solo da un terminale interattivo. Anche una `--scale` più bassa viene
    trattenuta, `foundry uninstall --apply` rifiuta di agire dentro Claude Code, e un comando Bash che
    svuota `CLAUDECODE` per eseguirli viene negato.
  - Un link simbolico a `.foundry/` (`ln -s .foundry f`, poi `f/overrides.json`) raggiungeva questi
    file. Ora le destinazioni vengono risolte attraverso i link simbolici sul disco, anche quelli
    che puntano a un file non ancora esistente (oltre 64 risoluzioni una destinazione conta come
    protetta), e un `ln` la cui sorgente è uno di questi file è
    negato.
  - `>|` veniva letto come una pipe, `$'\x2efoundry'` e `.fou$''ndry` non venivano decodificati, e
    `sort -o`, `ditto`, `git mv`, `ed`, `ex`, `uniq`, `split`, `cpio -p`, `base64 -o`,
    `openssl -out`, `wget -O`, `curl -o`, `tar`, `unzip`, `patch` e `git checkout`/`restore`/`apply`
    non erano trattati come scritture. Ora lo sono.
  - L'espansione delle graffe era esponenziale, e una `{a,a,…` non chiusa quadratica: più di 8
    gruppi o 256 alternative contano ora come corrispondenza, e la gestione di graffe, glob e `${`
    richiede tempo lineare.
  - `guard-write` risolveva un `file_path` relativo rispetto a ogni progetto che governa, invece che
    rispetto alla cartella di lavoro della sessione.
- **Dipendenze del sito di documentazione (Dependabot).** `site/package-lock.json` aggiornato entro i range semver e `astro` portato da 7.2.10 a 7.4.14 (stessa major, pin esatto mantenuto): undici 8.14.1, devalue 6.0.4, vite 8.4.1, zod 4.6.7, source-map-js 1.3.0, sharp 0.35.6, smol-toml 1.9.1, postcss-selector-parser 7.2.1. `npm audit` riporta 0 vulnerabilità e la build produce ancora 77 pagine. I plugin non hanno dipendenze runtime e non erano coinvolti.

- **Seconda revisione delle guardie.** Una nuova revisione delle correzioni alle guardie ha
  trovato altre quattro lacune. Ora sono tutte chiuse, ciascuna con un test di regressione
  (`plugins/foundry-core/test/gate-review-2.test.mjs`).
  - Un `.foundry/config.json` piazzato in una sottocartella diventava la radice della policy, quindi
    valevano i suoi override e i suoi `connectors.toolClasses` potevano riclassificare come `read`
    un invio su Slack. Ora combinare più cartelle `.foundry/` non indebolisce mai una guardia: vale
    l'`enforcement` e la `scale` più restrittivi; i `protectedPaths` si sommano e vengono confrontati
    con ogni progetto che governa; le classi `outward` e `irreversible` valgono da qualunque
    livello, quelle `read` e `local` solo se le elencano tutti; un override o un'attestazione in
    `approvals.json` contano solo se ce l'hanno tutti. `guard-claims` segue le stesse regole.
  - `.foundry/overrides.json` e `.foundry/approvals.json` erano scrivibili, quindi una voce piazzata
    disattivava `rm-recursive-force`. Ora sono protetti come `config.json`: conferma sempre richiesta
    su Write ed Edit, scrittura negata dalla shell.
  - `foundry-config-write` non vedeva `cd .foundry && echo … > config.json`, `cp x .foundry/` e un
    glob `conf*.json`, e negava letture come `jq . .foundry/config.json`. Ora risolve le
    destinazioni di scrittura di ogni comando in un'unica passata lineare, partendo dalla cartella
    di lavoro della sessione e seguendo `cd` in qualunque posizione, virgolette, variabili, glob,
    espansione delle graffe ed escape della shell; gli interpreti che ricevono lo script da stdin o
    da un heredoc, `find -exec`/`-delete` e `xargs` che lancia un comando di scrittura sono giudicati
    in base al fatto che il comando nomini `.foundry`.
  - **Compromesso sulla disponibilità, documentato.** Con `onFailure: "block"`, se `node` non parte,
    ogni chiamata Bash, Write, Edit e MCP è bloccata su tutta la macchina, anche nei progetti che non
    hanno mai eseguito `foundry init`. È una scelta voluta. Per uscirne si disattiva il plugin con
    `/plugin` (i comandi slash non vengono bloccati), si sistema `node` e lo si riattiva. Il
    riferimento degli hook lo spiega, e `foundry doctor` ora avvia il `node` nel PATH, quello che
    eseguono gli hook, e ne riporta per primi il percorso e la versione.
- **Correzioni dalla revisione delle guardie.** Una revisione indipendente della chiusura in caso
  di errore ha trovato quattro lacune. Ora sono tutte chiuse, ciascuna con un test di regressione
  (`plugins/foundry-core/test/gate-review.test.mjs`).
  - `guard-write` analizzava solo il primo campo di testo presente: un segreto in `text`, o nel
    `new_string` di un `Edit` accanto a un `content` estraneo, veniva scritto senza controllo. Ora
    analizza ogni campo di testo tranne il percorso e `old_string`, e nega la scrittura di uno
    strumento sconosciuto che porta un percorso ma nessun testo. `guard-claims` nega un payload il
    cui `hook_event_name` non è `PreToolUse`.
  - Il motivo dato per un input illeggibile spiegava al modello come spegnere le guardie. Ora
    rimanda la persona alla documentazione degli hook. `.foundry/config.json` è un percorso
    protetto predefinito, con conferma sempre richiesta su Write ed Edit, e la nuova regola
    `foundry-config-write` di `guard-bash` nega le scritture da shell su quel file.
  - Alcune regole di `guard-bash` richiedevano un tempo quadratico rispetto alla lunghezza del
    comando: `curl-pipe-shell`, l'analisi dei flag di `rm` e quelle PowerShell di `Remove-Item`,
    `cmd /c` e delle cancellazioni `.NET`. Un comando abbastanza lungo superava il timeout di 15 s,
    e allora la chiamata passava. Ora sono lineari. I comandi oltre 100.000 caratteri vengono negati
    senza essere letti. Ogni voce di guardia in `hooks.json` imposta `onFailure: "block"` (Claude
    Code 2.1.295 o successivo), e una guardia che va in errore nega, salvo che il progetto non sia
    inizializzato o che `enforcement` sia `off`.
  - Le guardie si fermavano al primo `.git`, quindi un clone annidato, un submodule o un
    `mkdir x/.git` le disattivavano tutte. Ora ogni `.foundry/` fino al repository più esterno
    governa la guardia: vale l'`enforcement` più restrittivo, i `protectedPaths` si sommano, e
    l'interruttore di una guardia è spento solo se lo spengono tutti. Di conseguenza, un progetto
    che non ha mai eseguito `foundry init` dentro un repository che lo ha fatto ora è sorvegliato.
- **Le guardie falliscono in chiusura su un input illeggibile.** `guard-bash`, `guard-write`,
  `connector-gate` e `guard-claims` di `foundry-growth` leggevano un payload vuoto, non
  analizzabile o non oggetto, oppure privo del campo che serve alla guardia (per esempio una
  chiamata `Bash` senza una stringa in `tool_input.command`), come «niente da bloccare» e lasciavano
  passare la chiamata. Questo valeva anche per il payload di qualunque altro strumento che importa
  gli hook di `.claude/` con una forma propria. Ora la negano, con un motivo che dice che l'input
  dell'hook era illeggibile, dopo `foundry init` e con la guardia attiva. `enforcement: "warn"`
  non attenua questo diniego. Gli hook che non sono guardie (iniezione di contesto, registri,
  telemetria, `Stop` e `SubagentStop`) restano sicuri in caso di errore, e non si bloccano più con
  un errore su JSON `null`, un array o uno scalare.
- **Canale del diniego.** Un diniego su `PreToolUse` o `PreSkillShellCommand` è ora il codice di
  uscita 2, con il motivo su stderr e nulla su stdout. Il riferimento degli hook di Claude Code
  («Exit code 2», «PreToolUse decision control») documenta che così la chiamata è bloccata e che
  stderr è il motivo letto da Claude. È anche il canale di diniego documentato da Codex, Gemini CLI,
  Qwen Code, Copilot e Devin. `ask` non cambia: codice 0 con `hookSpecificOutput`. `guard-write`
  ora analizza anche le nuove stringhe di un `Edit` in forma `edits`.


## 0.2.8, 2026-12-05

### Aggiunto

- **Tier dei connettori (M17).** `plugins/foundry-core/data/outward-tools.json` classifica i nomi
  degli strumenti MCP come `local`, `read`, `outward` o `irreversible`; un nome che la tabella non
  conosce è `outward`, e il server di Foundry è `local`. Un nuovo hook `PreToolUse` su `mcp__.*`
  (`connector-gate.mjs`) risponde `ask` per ogni chiamata outward o irreversible, anche con
  `enforcement: "warn"` (fact-0009); lo spengono solo `enforcement: "off"` o il nuovo
  `connectors.gate: false`, e `connectors.toolClasses` riclassifica uno strumento. Con
  `scale: enterprise` nega la chiamata a meno che `.foundry/approvals.json` contenga un'attestazione
  non scaduta con un approvatore diverso dal preparatore: `evaluateTier2Action()` è finalmente
  applicata. L'attestazione è un record, non un'autenticazione. Il registro delle azioni di
  `foundry-business` ha un gruppo matcher `mcp__.*` e scrive una riga per ogni chiamata outward
  eseguita tramite connettore, con nome dello strumento, server, classe, esito,
  `source: "connector"` e `approvedBy`, mai input o output della chiamata; classifica con una copia
  identica byte per byte di tabella e matcher, tenuta uguale da un test. `foundry doctor` stampa una
  riga sui tier dei connettori. Spike (Claude Code 2.1.337, 2026-12-05): un matcher `PreToolUse` regex
  scatta, e in `claude -p` sia la modalità `default` sia `dontAsk` trasformano l'`ask` dell'hook in un
  diniego riportato in `permission_denials`; `bypassPermissions` non è stato misurato.


## 0.2.7, 2026-12-05

### Aggiunto

- **Rollout del protocollo laterale, opt-in e spento (M14, parziale).** "Scan wide, strike narrow"
  viene ora iniettato dal nuovo hook `SubagentStart` `lateral-inject.mjs` solo quando
  `.foundry/config.json` imposta `lateral.enabled: true`; i sei agenti pilota non hanno più un
  blocco statico, quindi un progetto che non ha aderito non invia agli agenti alcun testo del
  protocollo (e non paga più i ~190 token della card). Aggiunge `AUTHORING.md` §9, un gate
  `lateral protocol` in `validate-assets`, `sync-lateral-card.mjs --check` in `validate.yml` e
  `--rollback`, una lista di esenzioni vuota che vincola solo con `enforceAllAgents: true`, e il
  runbook `change-lateral-protocol`. Non ancora: estensione a tutti gli 81 agenti,
  `lateralStrike: warn` e qualsiasi risultato di eval; nulla ha misurato che il protocollo aiuti.

### Corretto

- **Errore intermittente della copertura in CI su macOS.** La soglia di copertura ora si misura sulle
  tre combinazioni Linux; macOS e Windows eseguono tutti i test senza copertura, perché sui runner macOS
  Node scriveva a volte un file di copertura V8 vuoto e faceva fallire job in cui tutti i test passavano.


## 0.2.6, 2026-12-05

### Aggiunto

- **Politica di instradamento dei modelli (M68, parte 2).** `foundry models audit --json` ora emette un
  `check-result.v1` (pass, fail o could-not-measure con motivo `exit-2`; mai `review`); la vecchia forma
  JSON ad hoc non esiste più. `foundry models audit --diff <base> [--evals <file>]` elenca ogni modifica
  di `model:` o `effort:` dopo `<base>` su un agente di una classe soggetta a gate ed esce con 1 quando
  nessuna ha un'esecuzione registrata nel nuovo file di dati `model-change-evals.json` (Foundry non
  esegue alcuna eval; per ora nessuna è registrata). Il contesto di avvio sessione aggiunge una riga
  quando è attivo un override del modello (l'override dichiarativo di un profilo di scala, oppure
  `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`). `agent-classes.json` assegna a ogni agente una `independentClass`
  cieca, mai derivata dalle dichiarazioni; l'audit riporta quante differiscono e non blocca su questo.
  Una proposta di riga per la pianificazione è in `docs/proposals/m68-planning-row.md`, in attesa della
  decisione del maintainer. Nessun modello di agente è cambiato.


## 0.2.5, 2026-12-05

### Aggiunto

- **Contabilità dei token misurata e budget (M69, parziale).** `foundry usage ingest` registra eventi
  `usage` con soli conteggi da file di metriche OTLP/JSON (`claude_code.token.usage`) o, come ripiego
  non documentato osservato su una macchina il 30/11/2026, dalle trascrizioni di sessione.
  `foundry tokens` e `token_report` etichettano ogni cifra `estimated` o `measured` e stampano il
  rapporto di cache-read (`could-not-measure` senza conteggi di cache). Un hook `PostModelSwitch` solo
  registrazione scrive `model_switch`. `tokenBudgets` avvisa tramite un campo di `session_end`;
  `stop` è rifiutato dalla validazione perché nessun hook è verificato nel fermare un'ondata.
  `ai-spend-report` prezza l'uso da `pricing.json` (`<<UNPRICED>>` se assente, prezzi scaduti
  segnalati). Nessun nuovo contratto (`usage.v1`): gli eventi restano in `events.jsonl` e nessun
  record di uso attraversa un confine fra agenti. Manca: i fatti dello spike via `memory_write`, la
  domanda sull'invalidazione della cache, una prova con un collector reale.
- **Profili di scala (M16).** `foundry profile <ctx> --scale solo|sme|enterprise` scrive la nuova
  chiave `scale` di `config.json` e nient'altro: non cambia mai `enforcement` né il flag di un altro
  gate (fact-0009). La matrice del §4.9 è un dato in `profiles/scales.json` (8 dimensioni x 3 scale,
  ognuna con il proprio consumatore); `lib/scales.mjs` la risolve. Una scala non impostata vale
  `solo` ed è segnalata; una sconosciuta ripiega su `enterprise`. `sme` ed `enterprise` abilitano
  `foundry-business` per la riga di registro obbligatoria, e `doctor` fallisce se il registro è
  spento. La regola dei quattro occhi è risolta e testata su un'azione Tier 2 di fixture, ma nessun
  hook la applica prima di M17. `doctor` mostra la scala, la classe avversariale e ogni override di
  modello di `scales.json`; `models audit` esce con 1 su un override che tocca la classe
  avversariale. Nessun override viene distribuito. Non ancora: la riga di avvio sessione.
- **`pack.v2` e il loader dei pacchetti nel kernel (M12).** `pack.v2.schema.json` è il quattordicesimo
  schema: `kind` (`jurisdiction`, `tax`, `standard`), catena `parent` risolta dentro lo stesso tipo,
  `subdivisions`, edizioni e `watch`, `normative` (`guidance` non produce mai `non-compliant`:
  `boundStatus` lo limita a `partial`), `owner`, `mapsTo` (senza `source` e `sourceDate` è
  `[UNVERIFIED]` e `validate-assets` fallisce), `checks[]` eseguibili, `repoObservable`, `data` per i
  validatori, `changes` datati e il puntatore `rateTableSource`; nessuna aliquota viene mai
  distribuita. `lib/packs.mjs` trova `packs/` in ogni plugin abilitato e carica `pack.v1` invariato
  (global-baseline 40, eu 39, it 16, north-america 26, uk-apac-latam 26 controlli). Il runner esegue
  ora `glob`, `regex` e `json-path` nel processo; attendere un'assenza e non trovare nulla è `review`.
  `compliance-engine` legge i pacchetti con `foundry packs list|show|check`. `validate-assets`
  controlla ora l'enum `theme` e le chiavi sconosciute di `pack.v1`, e avvisa che
  `eu-en301549-conformance` nomina `product.desktop-app`, fatto fuori dal vocabolario §4 (vale
  sconosciuto). I pacchetti fixture di ogni tipo sono fittizi; non viene distribuito alcun contenuto
  fiscale o di standard reale.
- **Pilota "Scan wide, strike narrow", spento per default (M13, parziale).**
  - **Spike.** Le quattro domande di runtime di `ROADMAP.md` §4.1 hanno risposta, ricavata dal
    binario di Claude Code 2.1.332 e dal repository. `SubagentStart` accetta `additionalContext`.
    `blackboard_write` tiene un file per agente per wave. Il validatore non ha parole chiave
    condizionali. `SubagentStop` porta `stop_hook_active`.
  - **Aggiunti:**
    - `references/lateral-strike.md`;
    - il contratto `strike.v1`, con le regole tra campi in `lib/strike.mjs`;
    - `scripts/sync-lateral-card.mjs --check`;
    - un blocco Card condizionale in sei agenti pilota;
    - `hooks/strike-check.mjs`, con la nuova impostazione `lateralStrike: "off"` accanto a
      `lateral: { "enabled": false }`;
    - un harness di eval con un dataset congelato di 99 casi ricavati dalla storia del repository.
  - **Modificati.** `appsec-reviewer` e `test-strategist` possono chiamare `blackboard_write`.
  - **Non fatto.** Nessuna eval è stata eseguita, quindi nulla mostra che il protocollo aiuti. Le
    risposte dello spike non sono ancora salvate come fatti.
- **Registro dei modelli e audit (M68, parziale).** `plugins/foundry-core/data/models.json` registra
  alias di Claude Code, id, stato e data di ritiro, supporto all'effort, nota sul tokenizer e
  avvertenze per provider, ciascuno con `source`, `checkedOn` ed `expires`, senza prezzi.
  `foundry models audit` confronta modello ed effort dichiarati con la classe di lavoro, segnala id
  fissati deprecati o ritirati, effort non accettati e `effortLevel` a `max` (exit 0, 1 o 2).
  `validate-assets.mjs` ricava gli alias accettati dal registro. `AUTHORING.md` §2 aggiunge regole per
  `fable` (non assegnato ad alcun agente di default), `inherit`, id fissati, effort per modello e
  precedenza di `CLAUDE_CODE_SUBAGENT_MODEL(_FORCE)`. Non ancora: i fatti dello spike, `--diff`. Nessun modello o effort di agente è stato cambiato.
- **Template dei prezzi e note sulla cache.** `pricing.template.json` nomina i quattro id correnti
  (prezzi a zero); `ai-cost-controller` e `token-budget` citano lunghezze minime cacheable, moltiplicatori
  di lettura per modello e la differenza di tokenizer, letti il 2026-11-30.
- **Matrice CI: 3 sistemi operativi x 3 linee Node (M04).** `validate.yml` esegue i test unitari su
  Linux, macOS e Windows sulle linee Node LTS supportate lette da `scripts/data/node-lts.json`; il
  validatore confronta con quel file il minimo di Node documentato, e sono incluse le correzioni di
  portabilità per Windows (spawn, percorsi, espansione delle macro in `install.mjs`). Verificato qui: il
  controllo del minimo e la suite locale su macOS. Non verificato: Windows e le altre linee Node. La CI
  sulla PR in bozza #18 ha eseguito la matrice prima delle correzioni per Windows: Linux 3/3 e macOS
  verdi, Windows 0/3 con 15 fallimenti, ora corretti ma non rieseguiti. Le soglie di copertura per
  ogni gamba e il criterio `gh run list` non sono verificati.
- **Gate PowerShell (M05).** `guard-bash` e il registro delle azioni di business scattano anche per lo
  strumento `PowerShell`, con regole gemelle per cancellazione ricorsiva forzata e download passato a
  un valutatore di espressioni, e per i comandi di shell iniettati dalle skill. Verificato: test con
  fixture per il gemello di ogni gate Bash. Non verificato: la forma del payload dell'hook è stata
  letta dal binario 2.1.332; non è stata eseguita alcuna sessione PowerShell reale.
- **`foundry uninstall` e `foundry repair` (M06).** `install.mjs` registra ciò che scrive;
  `uninstall --apply` rimuove solo i file registrati e lascia quelli estranei; `repair` ripristina un
  file registrato cancellato e segnala come `drift` uno modificato, senza sovrascriverlo. Verificato
  con test, con copertura di `install.mjs` al 99,5% delle righe e al 78,7% dei rami. Non verificato su Windows.
- **Integrità degli hook e coesistenza in doctor (M07).** Ogni plugin con hook include
  `hooks/integrity.json` (SHA-256 di script, voci e librerie importate);
  `node scripts/hook-integrity.mjs --write` lo rigenera e `validate-assets` fallisce sulla deriva,
  indicando il file. `foundry doctor` aggiunge quattro righe: integrità degli hook, salute dei server
  MCP, coesistenza degli hook e file di regole, ed esce con `2` quando qualcosa non è misurabile.
  Verificato con test e con la modifica di un solo byte. Il manifest rileva le modifiche, non la
  malizia: chi può modificare un hook può riscrivere il suo manifest.
- **Gate di lettura prima della scrittura (M08).** Il primo `Write` o `Edit` su un file esistente non
  letto dalla sessione passa a conferma; i file nuovi non sono mai bloccati. I `protectedPaths`
  predefiniti ora coprono anche configurazioni di lint, formattatore e soglie di copertura, e i glob
  `**/` corrispondono anche alla radice (prima non accadeva). Verificato con test. Non verificato: il
  comportamento con versioni di Claude Code diverse dalla 2.1.332.
- **Candidati di correzione (M09).** I prompt che correggono l'agente vengono salvati come frasi
  candidate in `.foundry/scratch/corrections/` e `session-start` riporta `N candidates pending`; solo
  il `memory-curator` trasforma un candidato in fatto. Verificato con test. Il riconoscimento si basa
  su pattern: non coglie correzioni formulate diversamente e la sua precisione non è stata misurata.
- **Parser (M10).** `lib/parse/` legge CSV, INI, properties, un sottoinsieme di YAML, XML, plist,
  pbxproj, configurazione sshd (vale il primo valore, con i frammenti `Include`), CIDR e calendari,
  restituendo `could-not-measure` invece di sollevare eccezioni. Verificato: fixture con CRLF, BOM,
  input vuoto e malformato; ogni parser con almeno il 98,5% delle righe e il 93,9% dei rami. Non
  verificato: la matrice completa, né corpora reali oltre le fixture. Il lettore YAML è un
  sottoinsieme, non YAML 1.2.
- **Runner dei controlli, `check-result.v1` e copertura dei task (M11).** `lib/checks.mjs` esegue un
  controllo `scripts/*.mjs` con `execFile` e senza shell, traduce l'uscita 0/1/2 in `pass`/`fail`/
  `could-not-measure` e ogni altra terminazione (un altro codice, un crash, un timeout, un segnale,
  un output eccessivo, un errore di avvio, uno script mancante) in `could-not-measure` con un motivo,
  mai in `pass`. Un preload trasforma un errore non gestito in `crash` invece dell'uscita 1, che si
  leggerebbe come «violazioni trovate». Un controllo euristico (`heuristic: true` nella sua voce, o
  dichiarato nel suo stdout JSON) che esce con 0 è `review`, mai `pass` (ROADMAP §2.3). Il nuovo
  contratto `check-result.v1` è il tredicesimo schema, con quattro stati. `scripts/task-coverage.mjs`
  stampa coperti/totale per plugin da `references/tasks.json` e gira in CI. Solo un controllo o una
  skill coprono un task (lettura rigorosa del §2.2), quindi `foundry-business`, il catalogo di
  riferimento, è a 2/7: l'hook del registro delle azioni non conta. Ogni plugin dichiara ora
  `metadata.foundry.status`; tutti e tredici sono `stable` (ROADMAP §2.5), e `validate-assets`
  fallisce se il marcatore manca o se un plugin incubating non ha il prefisso `[incubating]`.
  Verificato con i test su macOS con Node 26.13.1, preload compreso. Non verificato: il preload e i
  percorsi di segnale e timeout su Windows e su Node 22 e 24. `claude plugin validate --strict`
  (Claude Code 2.1.332) accetta il nuovo oggetto annidato `metadata.foundry` su `foundry-core` e
  `foundry-business`.

### Modificato

- **`AUTHORING.md` riverificato su Claude Code 2.1.332.** Intestazione, eventi degli hook (elencati
  tutti e 34), blocco su `PostToolUse` (`decision: "block"` e `updatedToolOutput`: lo strumento è già
  stato eseguito), budget di `SessionEnd` (binario e documentazione non concordano; si mantiene la
  regola del binario), elenco degli strumenti negati ai subagent (`TaskOutput` rimosso; aggiunti
  `propose_skills` e `WaitForMcpServers`), nuovi campi di agenti, skill, manifest e hook con l'uso
  che ne fa Foundry, e la modalità veloce. Verificato: gli schemi nel binario e
  `claude plugin validate --strict` su ogni plugin. Non verificato: quali eventi accetta un blocco
  `hooks` di una skill.

### Corretto

- **`foundry init` scriveva quattro percorsi protetti (M08).** Ora scrive i valori predefiniti della
  libreria, così un nuovo progetto è protetto come uno senza `config.json`.

### Sicurezza

- **Gestione dei percorsi.** Il record di installazione viene scritto solo dentro la propria
  cartella. La guardia di scrittura risolve i collegamenti simbolici e confronta i percorsi senza
  distinguere maiuscole e minuscole dove il filesystem lo fa, così un percorso protetto non è
  raggiungibile tramite un alias.
- **Oscuramento delle credenziali.** Le credenziali incorporate negli URL vengono oscurate nelle
  correzioni registrate e in altro testo persistito, tramite un modulo condiviso `lib/secrets.mjs`.
- **Analisi dei comandi PowerShell.** La guardia Bash ora suddivide l'input PowerShell in istruzioni
  e ispeziona i comandi codificati prima di applicare i propri controlli; un comando codificato che non
  si può decodificare è bloccato sotto `curl-pipe-shell`, il cui messaggio è stato riformulato.
- **Manifesti di integrità.** Il controllo di integrità degli hook confronta ogni manifesto con quello
  committato in `HEAD`, e i file del controllo stesso sono fissati, così un manifesto non può essere
  riscritto per approvare la propria modifica. Nello stesso passaggio è rafforzato l'avvio dei
  processi su Windows.
- **Non verificato.** La gestione della sintassi PowerShell non è stata eseguita su un vero `pwsh`, e
  il comportamento su Windows non è verificato finché la CI non esegue la matrice.


## 0.2.4, 2026-12-05

### Aggiunto

- **Pagina «Perché Foundry» (M03).** `start/why-foundry` in inglese e in italiano, collegata da
  entrambe le home. Ogni cifra riporta la data e un link alla fonte; la pagina dichiara i punti
  deboli e i non-obiettivi di Foundry accanto al confronto con `superpowers` ed ECC.
- **Tempi del quickstart (M03).** I «dieci minuti» del quickstart sono sostituiti da tempi
  misurati per passo: macOS, 2026-11-30, Claude Code 2.1.332. I passi interattivi di `/plugin` non
  sono stati cronometrati. Le misure su Windows e Linux sono rimandate a M04.

### Modificato

- **Il README dichiara un meccanismo, non una cura (M03).** «Foundry fixes it» diventa
  un'affermazione sul meccanismo, collegata ai test degli hook che mostrano lo scatto dei gate
  `guard-bash`, `guard-write`, `subagent-firewall` e `stop-verify`. Il README ora rimanda al
  quickstart.

### Corretto

- **Numero di controlli di `foundry doctor`.** Le pagine italiane di quickstart, installazione e
  riferimento CLI indicavano dieci controlli; il comando ne esegue undici (dieci quando `config.json`
  manca o non è analizzabile, perché il controllo sui tipi viene saltato). Il riferimento CLI
  italiano ora elenca il controllo sui tipi di `config.json` che mancava. Le pagine inglesi erano
  già corrette.

### Lacune note

- L'hook `guard-claims` di `foundry-growth` salta i percorsi sotto `site/`, quindi le pagine del
  sito non vengono controllate automaticamente. Le pagine di M03 sono state verificate eseguendo
  l'hook su copie collocate sotto `growth/`.


## 0.2.3, 2026-11-30

### Aggiunto

- **Controllo dei conteggi (M02).** `scripts/validate-assets.mjs` confronta ogni numero di plugin,
  agenti, skill, hook, schemi e versioni dichiarato nei `README*.md`, nel sito di documentazione e
  in `.claude-plugin/marketplace.json` con il proprio conteggio, e fallisce indicando file e riga a
  ogni discrepanza. Contano solo le affermazioni al presente nella forma `<numero> <nome>`;
  `CHANGELOG.md`, `ROADMAP.md` e le pagine di changelog non vengono analizzati, e un commento
  `count-exempt` segnala un sottoinsieme legittimo. L'esito è pulito, deriva o non misurabile. 25
  test con fixture, tra cui «twelve plugins» contro 13.
- **Date di revisione delle pagine (M02).** Ogni pagina del sito riporta `last_reviewed` (la data
  del suo ultimo commit, non una revisione inventata), lo schema dei contenuti la richiede e il
  validatore fallisce se manca.
- **Architecture decision record (M02).** Esiste `docs/adr/`, come prometteva il livello T3 del
  README: `0001` versioni in lockstep, `0002` mappa dei plugin e regola di coerenza, `0003`
  `pack.v2`, `0004` gate di ingaggio. Ognuno è mappato su `adr.v1` e indica un comando di verifica;
  nessuno di questi comandi è ancora in CI.
- **CODEOWNERS (M02).** Voci per `plugins/*/hooks/`, `plugins/foundry-core/schemas/` e
  `plugins/*/packs/`. Con un solo maintainer indicano tutte lo stesso account: registrano
  un'intenzione e non riducono il bus factor.

### Sicurezza

- **Il `.claude/settings.json` versionato non imposta più `"defaultMode": "bypassPermissions"`.**
  Chiunque clonasse il repository e considerasse attendibile il progetto usava Claude Code senza
  alcuna richiesta di permesso, ciò che la skill `audit-agent-surface` di Foundry classifica come la
  sua segnalazione più grave. Un maintainer che vuole quella modalità può impostarla nel file
  `.claude/settings.local.json`, ignorato da git.

### Corretto

- Le pagine sulla sicurezza dicevano «Foundry è alla 0.1.0»; ora indicano la release corrente. Lo
  ha trovato il controllo dei conteggi.

## 0.2.2, 2026-11-30

### Corretto

Nove affermazioni datate nel repository erano false o prive di sostegno; ognuna ora corrisponde a ciò
che è stato letto o eseguito.

- **Soglia di Node.** README, `AUTHORING.md`, il sito, `CONTRIBUTING.md` e ogni intestazione di
  script indicavano Node 20. La CI prova solo Node 22 (`.github/workflows/validate.yml`,
  `docs.yml`), quindi la soglia è ora 22. Node 20 e 18 non sono mai stati provati. È stata rimossa
  l'affermazione che su Node 18 il kernel «non viene interpretato»: non era verificata.
- **`supply-chain-guardian`: «KEV prevale su tutto».** Sostituita con i quattro fattori della BOD
  26-04 (esposizione, KEV, automatizzabilità, impatto tecnico). Il testo ora dice che la direttiva
  vincola solo le agenzie civili federali statunitensi. La sua tabella dei termini è pubblicata come
  immagine e non è stata letta, quindi non si cita alcun termine e la tabella resta `[UNVERIFIED]`.
- **Obiettivo SLSA.** L'agente puntava a SLSA v1.0 Build L2. `evidence-verifier` lo ha confutato:
  slsa.dev segna v1.0 e v1.1 come «Retired» e v1.2 come «Approved» e corrente, con i livelli Build
  L0-L3 invariati (consultato il 2026-11-29). L'agente e il riferimento del threat model ora
  indicano v1.2.
- **Controlli dell'AI Act.** Tutti e nove i controlli `eu-aiact-*` citano il Regolamento (UE)
  2024/1689 come modificato dal Regolamento (UE) 2026/1744. `eu-aiact-literacy` segue ora l'art. 4
  modificato: misure per sostenere l'alfabetizzazione in materia di IA, nessun livello garantito. Il
  testo modificativo è stato letto da una ricerca il 2026-11-29, non da questa modifica: la nuova
  fonte non ha `checkedOn` e `lastReviewed` del pacchetto resta `null`.
- **Identità di WCAG e ASVS.** I controlli WCAG 2.2 indicano che ISO/IEC 40500:2025 è W3C WCAG 2.2
  (ISO/IEC 40500:2012, WCAG 2.0, è ritirata). I controlli ASVS fissano la 5.0.0, rilasciata il
  2025-05-30. Entrambe le fonti sono annotate senza `checkedOn`, per lo stesso motivo, e i quattro
  controlli WCAG impostano `unverifiedCitation` perché l'identità ISO non è stata letta alla fonte.
- **`spring-engineer`: `-Djdk.tracePinnedThreads=full`.** Il consiglio precedeva la JEP 491 (JDK 24).
  `evidence-verifier` lo ha confutato: la JEP 491 rimuove la proprietà e dice che impostarla «non ha
  alcun effetto»; un'esecuzione su Temurin 25.0.5.1 con il flag non ha stampato nulla mentre JFR
  registrava `jdk.VirtualThreadPinned`, e su JDK 21.0.13 il flag funzionava (consultato il
  2026-11-29). L'agente ora dà indicazioni per versione: il flag su JDK da 21 a 23, JFR
  `jdk.VirtualThreadPinned` dalla 21 in poi, e «`synchronized` blocca il carrier» limitato a JDK da
  21 a 23.
- **`sre-planner`: «Mitigare prima di diagnosticare».** Ora vale per gli incidenti di disponibilità
  senza sospetto di compromissione. Se si sospetta una compromissione, l'agente raccoglie prima le
  prove volatili (ordine di volatilità della RFC 3227) di qualsiasi riavvio, reinstallazione o
  cancellazione. L'isolamento di rete e la revoca delle credenziali possono comunque venire prima.
- **Pagine di compatibilità.** Le pagine e `AUTHORING.md` discordavano sulla provenienza
  (2026-08-27 sulla documentazione, contro 2026-08-28 sul binario). Ora elencano le quattro versioni
  mai controllate, 2.1.247, 2.1.250, 2.1.330 e 2.1.332, con ciò che è stato verificato su ciascuna, e
  non dichiarano alcun minimo. Lo stesso dicono README, installazione e authoring. La pagina italiana
  di compatibilità aveva un blocco duplicato incollato male e testo superato (un comando `foundry` sul
  PATH, `end_reason`, versioni dei plugin indipendenti): è stata ricostruita da quella inglese. La
  pagina italiana di installazione citava un evento `WorktreeCreate` che Foundry non registra.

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
