---
title: Foundry e superpowers
description: Un confronto requisito per requisito tra Foundry e superpowers 7.0.2, che mostra che cosa Foundry fa oggi e che cosa è pianificato, con la milestone di ciascuno.
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

Questa pagina confronta Foundry con [superpowers](https://github.com/obra/superpowers), un plugin con licenza MIT di Jesse Vincent che dà a un agente di programmazione un insieme di discipline ingegneristiche. Risponde a una sola domanda: Foundry ha assorbito ciò che fa superpowers, e a che punto è ciascuna parte oggi?

## La risposta

Foundry ha adottato come propri tutti i requisiti funzionali di superpowers. L'analisi ha letto superpowers 7.0.2 e ha registrato quindici skill, 39 meccanismi e file di supporto, e 31 requisiti, ciascuno con un id della forma `REQ-SP-nnn`. Ogni requisito ha una sola sede nella roadmap: una milestone, oppure un rifiuto dichiarato. <!-- count-exempt -->

Gran parte di quel lavoro non è ancora costruita. Al 2026-12-08, tre delle quindici skill hanno una capacità di base in Foundry e nessuno dei 31 requisiti è soddisfatto per intero. Oggi Foundry delega ancora sei discipline a superpowers quando è installato, e 211 righe sotto `plugins/` nominano una skill `superpowers:`. Eliminare quella delega è la milestone M92, e le sostituzioni proprie sono la milestone M93. <!-- count-exempt -->

## Totali per stato

Contati il 2026-12-08 con i comandi qui sotto. Rilanciali per verificare le cifre.

| Che cosa si conta | In Foundry oggi | Pianificato | Non ripreso | Totale |
|---|---|---|---|---|
| Skill (capacità di base) | 3 | 12 | 0 | 15 |
| Meccanismi e file di supporto | 3 | 22 | 14 | 39 |
| Requisiti `REQ-SP-*` (soddisfatti per intero) | 0 | 29 | 2 | 31 |
| Plugin sorelle del marketplace | 0 | 1 | 8 | 9 |

```bash
grep -c '^| REQ-SP-' docs/requirements/parity-register.md                                              # 31
grep '^| REQ-SP-' docs/requirements/parity-register.md | awk -F'|' '{print $7}' | grep -c '^ M[0-9]'  # 29 pianificati
grep '^| REQ-SP-' docs/requirements/parity-register.md | awk -F'|' '{print $7}' | grep -c '§9'        # 2 non ripresi
grep -rn 'superpowers:' plugins | wc -l                                                              # 211
```

Le cifre di skill e meccanismi vengono da `docs/research/parity/superpowers.md`, che conta le proprie tabelle con uno script. La riga delle plugin sorelle segue il registro: `episodic-memory` è rifiutato (REQ-SP-030) e `double-shot-latte` è pianificato (REQ-SP-020). "In Foundry oggi" significa che in questo repository esiste un file che realizza la capacità. "Pianificato" significa che un id di milestone in `ROADMAP.md` la prevede e non c'è ancora codice rilasciato.

## Le quindici skill <!-- count-exempt -->

Ogni riga dà la capacità in parole semplici, gli id dei requisiti di Foundry, che cosa esiste oggi e che cosa è pianificato. I nomi degli asset sotto "Pianificato" sono quelli che la roadmap assegna alla milestone.

| Skill di superpowers | Che cosa fa | Requisito | In Foundry oggi | Pianificato |
|---|---|---|---|---|
| `brainstorming` | Raccoglie l'intento, confronta gli approcci e scrive un design prima di qualsiasi codice | REQ-SP-011 | Solo raccolta dei requisiti: `plugins/foundry-pmo/skills/write-requirements/SKILL.md`. Nessun passaggio di approvazione del design. | M93: skill `shape-change`, record `design.v1`, gate di design in `guard-write` |
| `writing-plans` | Trasforma una specifica in un piano eseguibile con interfacce e passi di test | REQ-SP-012 | `plan.v1` contiene ondate, non task con interfacce. | M93: skill `write-plan`, contratto `plan.v2`, `foundry plan lint` |
| `executing-plans` | Esegue un piano in linea, tenendo un registro dello stato dei task | REQ-SP-013, REQ-SP-020 | Nessuno. | M93: workflow `execute-plan.js`, registro che sopravvive alla compattazione |
| `test-driven-development` | Prima un test che fallisce, poi il codice minimo, poi tutta la suite | REQ-SP-014, REQ-SP-032 | Una checklist ridotta: `plugins/foundry-quality/references/tdd-fallback.md`. | M93: skill `test-first`. M94: gate sull'ordine dei test |
| `systematic-debugging` | Metodo di causa radice in quattro fasi, stop dopo ripetute correzioni fallite | REQ-SP-016 | Una checklist ridotta in `plugins/foundry-quality/references/tdd-fallback.md`. | M93: skill `debug-root-cause`, record `debug.v1`, contatore di correzioni fallite |
| `verification-before-completion` | Eseguire il controllo e leggerne l'esito prima di dichiarare successo | REQ-SP-015 | L'hook Stop `plugins/foundry-core/hooks/stop-verify.mjs` | M94: ricevute, un gate configurabile, copertura dei subagent |
| `requesting-code-review` | Invia un revisore nuovo con un pacchetto della modifica | REQ-SP-017 | Solo revisori di dominio (per esempio l'agente `appsec-reviewer`). Nessun revisore generale di specifica e qualità. | M93: skill `request-review`, agente generale `code-reviewer` |
| `receiving-code-review` | Verificare i commenti, poi correggere o contestare con prove | REQ-SP-018 | Nessuno. | M93: skill `receive-review`, disposizione registrata per ogni rilievo |
| `using-git-worktrees` | Lavorare in un checkout isolato | REQ-SP-022 | `isolation: worktree` per gli agenti (`AUTHORING.md` sezione 8) e la sezione sull'isolamento di `plugins/foundry-core/skills/orchestrate/SKILL.md` | M101: prova di isolamento registrata, esecuzione dei test di base |
| `subagent-driven-development` | Un implementatore e un revisore per ogni task del piano, con un ciclo di correzione limitato | REQ-SP-019, REQ-SP-020 | `plugins/foundry-core/workflows/feature-delivery.js` esegue ondate, non cicli di revisione per task. | M93: `execute-plan.js` con ciclo di correzione limitato e salita di livello del modello |
| `dispatching-parallel-agents` | Un agente per ogni area indipendente, in parallelo | REQ-SP-021 | `plugins/foundry-core/skills/orchestrate/SKILL.md` e `plugins/foundry-core/workflows/feature-delivery.js` | M101: rifiutare una ripartizione i cui insiemi di file dichiarati si sovrappongono |
| `finishing-a-development-branch` | Una decisione fissa tra merge, pull request o scarto, dopo una suite verde | REQ-SP-023 | Solo il runbook `publish-release`, che riguarda i rilasci. | M93: skill `finish-branch` e una regola di `guard-bash` |
| `writing-skills` | Mette alla prova una skill con scenari di pressione prima del rilascio | REQ-SP-024, REQ-SP-025 | `scripts/validate-assets.mjs` controlla la struttura, non il comportamento. | M93: scenari di pressione per ogni asset di disciplina |
| `using-superpowers` | Fa controllare all'agente se esiste una skill prima di agire | REQ-SP-010, REQ-SP-027 | `plugins/foundry-core/hooks/session-start.mjs` inietta stato del progetto e runbook, non l'instradamento delle discipline. | M93: instradamento iniettato da `prompt-context.mjs`, con budget e misurato |
| `diagnosing-superpowers` | Spiega, dalla trascrizione, perché una sessione è andata male | REQ-SP-026 | Nessuno. La skill `token-budget` misura solo il costo. | M100: skill `diagnose-session` |

Tre righe hanno una capacità di base oggi: `using-git-worktrees`, `dispatching-parallel-agents` e `verification-before-completion`. I loro requisiti sono miglioramenti e restano pianificati.

## Dove la differenza meccanica è reale oggi

Una sola skill ha un meccanismo Foundry diverso per natura. `verification-before-completion` è una skill che il modello è invitato a seguire. `stop-verify.mjs` di Foundry è un hook Stop: legge la trascrizione e blocca un turno che dichiara il lavoro finito, corretto o superato quando in quel turno non è stato eseguito alcun comando di verifica. La pagina del gate è [verify-before-claiming](/foundry/it/reference/gates/verify-before-claiming/).

L'hook ha dei limiti. Controlla che un comando sia stato eseguito, non che fosse quello giusto o che sia riuscito. M94 pianifica ricevute che controllano entrambe le cose (REQ-SP-015). Le altre differenze indicate nella roadmap, come uno stop contato sulle correzioni fallite o un controllo calcolato sulla sovrapposizione dei file, sono pianificate e non esiste ancora il relativo codice.

## Hook, meccanismi e pacchettizzazione per altri ambienti

L'analisi ha censito 39 meccanismi e file di supporto. Questa tabella li raggruppa per esito.

| Gruppo | Meccanismo di superpowers | Stato in Foundry |
|---|---|---|
| Iniezione all'avvio della sessione | Un hook inietta all'avvio il testo di instradamento delle skill | Pianificato in M93 (REQ-SP-010): iniettato a ogni prompt, con budget di token e testo stabile byte per byte. Oggi `session-start.mjs` inietta stato del progetto e runbook. |
| Tecnica anti-salto | `using-superpowers` e un elenco di razionalizzazioni dicono al modello di non saltare una skill | Pianificato in M93 (REQ-SP-025): le razionalizzazioni diventano un file di dati usato da asset e gate. |
| Script di registro e di task, pacchetto di revisione, file di prompt | Script e file che eseguono piani e revisioni | Pianificato in M93 e M94. |
| Test delle skill e controlli di dimensione | Test che misurano comportamento, dimensione e struttura delle skill | Pianificato in M93 (REQ-SP-024). La valutazione di esito esistente è in `evals/outcome/`. |
| Attesa di condizioni, aggiornamento di versione | Un riferimento sull'attesa di stato e uno script di sincronizzazione delle versioni | In Foundry oggi: `plugins/foundry-quality/skills/quarantine-flaky/SKILL.md`, `plugins/foundry-quality/agents/e2e-engineer.md`, `plugins/foundry-oss/skills/version-bump/SKILL.md`. |
| Pacchettizzazione multi-ambiente | Lanciatori e iniettori per Cursor, Codex, Gemini, OpenCode, pi e Hermes | Non ripreso. Foundry è pensato per Claude Code. REQ-SP-031 (M105) conserva le lezioni: testo delle skill in vocabolario neutro. |

La roadmap riporta la tabella completa, riga per riga, nella sezione 5.14.3.

## Plugin sorelle

L'analisi ha considerato tutte le altre plugin del marketplace di superpowers. Ha letto per intero solo `episodic-memory` (versione 1.6.0). Le altre otto sono state lette solo dalla descrizione del marketplace, quindi quei giudizi poggiano su prove più deboli.

| Plugin | Che cosa fa | Stato in Foundry |
|---|---|---|
| `episodic-memory` | Indicizza le trascrizioni passate per la ricerca | Non ripreso (REQ-SP-030); vedi la sezione su ciò che non è ripreso. Il richiamo di Foundry avviene sui propri fatti curati. |
| `double-shot-latte` | Decide se l'agente deve proseguire invece di chiedere | Pianificato in M93 come condizioni di arresto deterministiche (REQ-SP-020). |
| Altre sette: controllo del browser, stile di scrittura, esperimenti di laboratorio, documentazione per sviluppare plugin, un canale di sviluppo, un gestore di sessioni, un diario privato | Browser, prosa, strumenti e diario | Non ripreso. |

## Tutti i 31 requisiti

Ogni requisito ha una sola sede. "Pianificato" significa che la milestone lo prevede e non c'è ancora codice rilasciato.

| Id | Requisito | Sede | Stato |
|---|---|---|---|
| REQ-SP-001 | I testi normativi non dichiarano più una dipendenza da superpowers | M92 | Pianificato |
| REQ-SP-002 | Nessun asset invoca una skill `superpowers:` | M92 | Pianificato |
| REQ-SP-003 | I file di ripiego vengono ritirati quando esistono le skill proprie | M92 | Pianificato |
| REQ-SP-004 | I bracci della valutazione di esito misurano Foundry senza superpowers | M84 | Pianificato |
| REQ-SP-005 | La convivenza con un superpowers installato è rilevata e configurabile | Rifiutato | Non ripreso |
| REQ-SP-006 | Sito, README e NOTICE descrivono Foundry come autosufficiente | M92 | Pianificato |
| REQ-SP-010 | L'instradamento delle discipline è iniettato, con budget e misurato | M93 | Pianificato |
| REQ-SP-011 | Una modifica che richiede un design non arriva al codice prima di un record di design approvato | M93 | Pianificato |
| REQ-SP-012 | I piani sono un contratto validato (`plan.v2`) | M93 | Pianificato |
| REQ-SP-013 | L'esecuzione del piano tiene un registro che sopravvive alla compattazione | M93 | Pianificato |
| REQ-SP-014 | Le prove di test-first sono controllate da un gate, per progetto | M94 | Pianificato |
| REQ-SP-015 | Il gate di completamento è aggiornato, configurabile e copre i subagent | M94 | Pianificato |
| REQ-SP-016 | Il debug registra le ipotesi e si ferma dopo N correzioni fallite | M93 | Pianificato |
| REQ-SP-017 | Un revisore generale lavora da un pacchetto di revisione con intervallo vincolato | M93 | Pianificato |
| REQ-SP-018 | Ogni rilievo di revisione ha una disposizione registrata | M93 | Pianificato |
| REQ-SP-019 | I cicli di correzione sono limitati, salgono di livello di modello e finiscono in un'aggiudicazione | M93 | Pianificato |
| REQ-SP-020 | Un esecutore di piani esegue i task con revisione per task e condizioni di arresto | M93 | Pianificato |
| REQ-SP-021 | La ripartizione parallela è rifiutata quando gli insiemi di file si sovrappongono | M101 | Pianificato |
| REQ-SP-022 | La creazione di un worktree registra la prova di isolamento e un'esecuzione dei test di base | M101 | Pianificato |
| REQ-SP-023 | Chiudere un branch è una decisione fissa, vincolata da prove | M93 | Pianificato |
| REQ-SP-024 | Gli asset di disciplina escono con test di pressione sul comportamento | M93 | Pianificato |
| REQ-SP-025 | Le razionalizzazioni sono un file di dati usato da asset e gate | M93 | Pianificato |
| REQ-SP-026 | Diagnosi di sessione con prove citate e oscuramento dei dati | M100 | Pianificato |
| REQ-SP-027 | Le impostazioni di disciplina stanno nel file di configurazione di Foundry, con profili | M93 | Pianificato |
| REQ-SP-028 | Le decisioni prese a nome della persona arrivano a lei e alla memoria | M93 | Pianificato |
| REQ-SP-029 | Compagno visivo per le decisioni di design | M66 | Pianificato |
| REQ-SP-030 | Richiamo facoltativo delle trascrizioni senza dipendenze a runtime | Rifiutato | Non ripreso |
| REQ-SP-031 | Gli asset di disciplina usano un lessico neutro rispetto all'ambiente | M105 | Pianificato |
| REQ-SP-032 | Controlli sulla qualità dei test (asserzioni speculari e sui mock) | M94 | Pianificato |
| REQ-SP-033 | Politica di contributo per le pull request scritte da agenti | M92 | Pianificato |
| REQ-SP-034 | I limiti pubblicati dicono che cosa le discipline non possono imporre | M89 | Pianificato |

Gli id da 007 a 009 non sono mai stati emessi dall'analisi.

## Che cosa ha Foundry che superpowers non ha

Questi elementi esistono oggi nel repository. Sono un ambito diverso, non l'affermazione che un plugin sia migliore.

- **Gate come hook.** Gli hook di guardia di Foundry (`plugins/foundry-core/hooks/guard-bash.mjs`, `plugins/foundry-core/hooks/guard-write.mjs`, `plugins/foundry-core/hooks/stop-verify.mjs`) negano un'azione nel codice invece di chiedere al modello di astenersi. Ogni gate ha una pagina di riferimento. Parti dal [riferimento dei gate](/foundry/it/reference/gates/) e dalla [pagina concettuale sui gate](/foundry/it/concepts/gates/).
- **Memoria governata.** I fatti sono salvati con un tipo e uno stato, indicizzati per primi e recuperati su richiesta. Vedi [memoria](/foundry/it/concepts/memory/).
- **Contratti tra agenti.** I passaggi di consegne sono artefatti validati, non testo libero. Vedi [contratti](/foundry/it/concepts/contracts/).
- **Plugin verticali.** Foundry include plugin per qualità, operazioni, aspetti legali, economia e altre aree che superpowers non copre.

## Che cosa non è ripreso, e perché

- **REQ-SP-005, convivenza.** Il maintainer ha deciso che Foundry non rileva, non collauda e non si configura attorno a un superpowers installato (decisione D28 della roadmap).
- **REQ-SP-030, richiamo delle trascrizioni.** Leggere le trascrizioni grezze aggiunge una superficie di privacy. Foundry richiama invece i propri record curati. La sezione 9 della roadmap lo registra come scambio rinviato deliberatamente.
- **Pacchettizzazione multi-ambiente** (nove meccanismi). Foundry è pensato per Claude Code. REQ-SP-031 mantiene portabile il lessico.
- **Principi di persuasione.** La regola di Foundry è meccanismi prima dei prompt, quindi i contrappesi derivano da dati osservati (REQ-SP-025).
- **Guida di terzi copiata.** `AUTHORING.md` vieta contenuti di terzi inclusi nel repository.
- **Diagrammi di flusso Graphviz.** Richiedono una dipendenza esterna, e il kernel non ne ha.
- **Lint degli script di shell.** Foundry non include script di shell.
- **Resa del logo.** È branding del marketplace, non una capacità.
- **Le plugin sorelle restanti.** Escono dall'ambito delle discipline, duplicano asset di Foundry o richiedono dipendenze a runtime che il kernel non ammette.

## Usare Foundry oggi senza superpowers

Foundry rileva superpowers a runtime. Quando è installato, gli asset di qualità gli delegano il lavoro. Quando manca, seguono checklist ridotte e dicono quale percorso hanno preso.

- `plugins/foundry-quality/references/tdd-fallback.md` copre test-first, debug, dichiarazioni di completamento, pianificazione e raccolta dei requisiti. È più sottile delle skill di superpowers e lo dichiara.
- `plugins/foundry-business/skills/design-role-fleet/references/brainstorm-fallback.md` copre la raccolta dei requisiti per la flotta di ruoli.

Mantieni memoria, contratti, gate e ogni verticale. Perdi la profondità dei metodi completi di test-first e debug finché M93 non rilascia le skill proprie. Le [FAQ](/foundry/it/project/faq/) rispondono alla stessa domanda in breve.

## Versioni confrontate

| Voce | Valore |
|---|---|
| superpowers | 7.0.2, letto il 2026-12-08 dalla cache dei plugin installati. Il commit non è registrato. |
| Licenza di superpowers | MIT, autore Jesse Vincent. Nessun codice di superpowers è copiato in Foundry e `NOTICE` riporta l'attribuzione. |
| Marketplace | `superpowers-marketplace`, versione dei metadati 1.0.13 |
| Foundry | `main` alla versione 0.2.10 il 2026-12-08 |
| Fonte dei requisiti | `docs/research/parity/superpowers.md` e `docs/requirements/parity-register.md` |
| Fonte della mappatura | `ROADMAP.md` sezione 5.14 |

Una versione successiva di superpowers può aggiungere capacità che questo confronto non copre.
