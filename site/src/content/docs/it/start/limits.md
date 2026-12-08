---
title: Limiti
description: Che cosa fanno rispettare i gate di Foundry, che cosa non vedono, i modi noti per aggirarli e che cosa Foundry non è. Leggila prima di fare affidamento su un gate.
sidebar:
  order: 5
last_reviewed: "2026-12-05"
---

Foundry applica un insieme fisso di regole tramite gli hook di Claude Code. Questa pagina dice dove
quelle regole si fermano. L'elenco delle classi di aggiramento è stato rivisto l'ultima volta il
2026-12-05; le correzioni di sicurezza dei commit `fdbe3cf`, `c1ea8c2` e `e42bd85` di quel giorno
mostrano che la superficie si sta ancora chiudendo.

## Quali regole sono applicate

Foundry fa rispettare i propri gate: il gate sulle dichiarazioni di completamento, le regole sui
comandi distruttivi, i rilevatori di segreti, l'escalation sui percorsi protetti, il budget di
risposta dei subagenti e la validazione dei contratti in `blackboard_write`. Non trasforma testo
arbitrario del tuo `CLAUDE.md`, di una skill o di un file di regole in una regola applicata. Pochi
gate sono configurabili (`protectedPaths`, `connectors.toolClasses` e gli override); gli altri sono
fissi. I [Gate](/foundry/it/concepts/gates/) li elencano tutti.

## Scritture di file tramite la shell: che cosa è giudicato e che cosa no

Le modalità auto e bypassPermissions di Claude Code instradano molte modifiche tramite Bash
([anthropics/claude-code#89251](https://github.com/anthropics/claude-code/issues/89251), aperta),
dove un hook sugli strumenti Write ed Edit non scatta mai. Dalla milestone M82 della
[roadmap](https://github.com/fedcal/foundry/blob/main/ROADMAP.md), i controlli sui segreti e sui
percorsi protetti giudicano anche una scrittura da shell **quando la destinazione e il contenuto si
leggono dalla stringa del comando**: una redirezione, `tee`, `sed -i`, `perl -i`, `cp`, `mv`,
`install`, `dd of=`, un heredoc, `echo` o `printf`, con `cd`, virgolette e glob risolti, e i cmdlet
di scrittura di PowerShell.

È stato misurato su un corpus di 126 forme, etichettate prima di qualsiasi esecuzione, il
2026-12-07 su una sola macchina macOS: 55 su 55 forme giudicabili su percorso protetto risalgono e
22 su 22 forme giudicabili con segreto sono negate (0 e 0 prima della modifica). Le esecuzioni su
Linux e Windows della matrice di test non erano ancora avvenute quando questa pagina è stata
scritta.

Non è giudicata quando la stringa del comando non dice che cosa viene scritto:

- **Un processo figlio.** `npm install`, `make`, uno script, un interprete che esegue un file
  (`node scripts/gen-workflows.js`), un container. Nessun hook vede che cosa scrivono.
- **Il codice in linea di un altro programma**, come `python3 -c`, `node -e`, `awk`,
  `find -exec`, `xargs` o `eval`.
- **Una destinazione o un contenuto tenuti in una variabile o prodotti da un comando**, come
  `> "$OUT"` o `echo "$CONTENT" > file`.
- **File non nominati**: una copia ricorsiva, un archivio, una patch, la rinomina di una directory.
- **Forme PowerShell** diverse dai cmdlet di scrittura e dalle redirezioni, come
  `[IO.File]::WriteAllText(…)` o `Invoke-WebRequest -OutFile`.

I [Gate](/foundry/it/concepts/gates/) elencano tutte le 36 forme residue del corpus. La regola
read-before-write non si applica alle scritture da shell.

## Classi di aggiramento note

Ogni limite indica dove il comportamento è documentato.

- **Pattern sul testo grezzo.** Le regole Bash cercano pattern nella stringa del comando, non in una
  shell analizzata. Una variabile, un alias, un heredoc o un'altra indirezione possono eluderle, e
  una prosa che somiglia a un comando può attivarle. È successo quando un heredoc di shell con
  dentro un esempio di comando distruttivo è stato bloccato da `rm-recursive-force`. Vedi i
  [Gate](/foundry/it/concepts/gates/).
- **Comandi iniettati dalle skill.** I comandi che una skill inietta mentre si carica girano senza
  gate su Claude Code precedente alla 2.1.332. I comandi iniettati che girano tramite PowerShell su
  Windows oggi non sono sottoposti a gate. Vedi gli [Hook](/foundry/it/reference/hooks/).
- **Il gate sulle dichiarazioni di completamento è stretto.** Scatta solo su un elenco fisso di
  frasi, quindi un semplice «Done.» passa. Accetta qualsiasi comando di test, build o lint che nel
  turno non abbia restituito un errore, quindi un lint riuscito lo soddisfa. Legge al massimo le
  ultime 400 righe del trascritto e si astiene quando il trascritto non è leggibile. Non può sapere
  se i test eseguiti coprono la modifica. Vedi i [Gate](/foundry/it/concepts/gates/).
- **Il gate sui segreti copre dieci formati.** I file che finiscono in `.example`, `.sample` o
  `.template` sono saltati, tre valori di documentazione AWS sono ammessi e `secretScan: false`
  spegne tutti i rilevatori. Un segreto in un altro formato passa.
- **I gate si possono disattivare, per scelta.** `enforcement: off` e `.foundry/overrides.json`
  esistono apposta. Un utente che spegne i propri gate è un comportamento documentato.
- **Se `node` non parte, ogni chiamata sottoposta a gate viene bloccata.** I gate eseguono `node`
  dal tuo `PATH`. Gli [Hook](/foundry/it/reference/hooks/) descrivono il ripristino.
- **Processi figli.** Un processo avviato da un comando può scrivere file che nessun hook vede.

Gli hook sono una cintura di sicurezza, non una sandbox. Se ti serve isolamento, esegui Claude Code
in un container o in una macchina virtuale.

## Che cosa Foundry non è

- **Non è una sandbox.** Vedi le classi di aggiramento qui sopra.
- **Non è una misura di lavoro migliore.** La valutazione dei risultati è progettata e non è stata
  eseguita. Questo sito non afferma che Foundry dia risultati migliori, più rapidi o più sicuri.
- **Non è multi-harness.** Funziona solo con Claude Code. Per Cursor, Codex o Gemini CLI usa ECC o
  [superpowers](https://github.com/obra/superpowers).
- **Non è una libreria di prompt.** Per un catalogo ampio da cui copiare, ECC è più grande.
- **Non sostituisce** superpowers, i plugin di Anthropic o il tuo `CLAUDE.md`. Si compone con loro.
- **Non è un certificatore.** Nessun pacchetto, controllo o agente dice «conforme». Riportano
  evidenze oppure `undetermined`.
- **Non è ospitato e non ha telemetria.** Nulla lascia la tua macchina.
- **Non ha un team alle spalle.** Lo mantiene una sola persona, quindi il bus factor è uno.
- **Non è affiliato ad Anthropic.**
