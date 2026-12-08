---
title: skill-shell-command
description: "Applica le regole Bash a un comando di shell che una skill inietta mentre si carica."
sidebar:
  order: 12
last_reviewed: "2026-12-08"
---

Applica le regole Bash a un comando di shell che una skill inietta mentre si carica.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny con `gate` e con `warn` |
| Id di override | same id as the rule that fired |

## Quando scatta

Su `PreSkillShellCommand` (Claude Code 2.1.332 e successivi), matcher `Bash` o `PowerShell`: stesso script e stesse regole del gate PreToolUse, perché PreToolUse non vede mai `` !`cmd` `` né un blocco ```!. L'id del gate nella metrica e nell'override è la regola scattata (per esempio `rm-recursive-force`); il messaggio aggiunge il nome della skill, tagliato a 80 caratteri di `[\w:.-]`.

## Esempio

Input:

```text
rm -rf build   (injected by skill "cleanup")
```

Risultato (exit 2, stderr):

```text
Foundry gate `rm-recursive-force` blocked a shell command that skill `cleanup` injected while loading.
Recursive forced delete. Delete specific paths, or move them to a scratch directory first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"rm-recursive-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Può negare ma mai chiedere: con `enforcement: "warn"` le regole chiederebbero su PreToolUse, ma qui Claude Code tratta `ask` come deny, e il messaggio dice che è un deny. I comandi che una skill esegue più tardi con lo strumento Bash passano dal gate PreToolUse.

**Corpi degli heredoc.** Il corpo di un heredoc che è un dato non viene letto da questa regola: `cat > notes.md <<'EOF'`, `cat <<'EOF' > file`, `tee file <<'EOF'`, una redirezione senza comando `> file <<'EOF'`, e un messaggio costruito con `git commit -m "$(cat <<'EOF' … )"` o `gh pr create --body "$(cat <<'EOF' … )"`. Vale solo quando ogni altro comando della stessa chiamata Bash è uno che non può eseguire testo o un file: `cat`, `tee`, `echo`, `printf`, `cd`, `pwd`, `ls`, `mkdir`, `touch`, `cp`, `mv`, `rm`, `chmod`, `wc`, `head`, `tail`, `true`, `false`, `:`, `test`, `[`, `sleep`, `date`, `basename`, `dirname` (e, quando la chiamata non redirige nulla su un file, `git add|commit|tag|status|diff|log|show|rev-parse|branch` e `gh issue|pr`). Dove il corpo viene scritto resta giudicato: da `protected-path`, da `foundry-config-write` e dalla scansione dei segreti. In ogni altro caso il corpo è letto come comandi, come prima: un heredoc passato a `bash`, `sh`, `zsh`, `ssh`, `sudo`, `python`, `node`, `psql`, `xargs`, `source` o a qualunque altro programma; un heredoc mandato in pipe (`cat <<'EOF' | sh`); un heredoc dentro `bash -c "$( … )"` o `eval "$( … )"`; uno script scritto ed eseguito nella stessa chiamata (`cat > run.sh <<'EOF'` e poi `bash run.sh`); una chiamata che contiene anche un commento, un backtick, un'assegnazione di variabile, una funzione, una sostituzione di processo, aritmetica o un comando che non è nell'elenco; un delimitatore che non è una sola parola semplice; e un delimitatore senza virgolette (`<<EOF`) il cui corpo contiene `$`, un backtick o una barra rovesciata, perché la shell espande un corpo così. PowerShell non ha heredoc e non è interessato.
