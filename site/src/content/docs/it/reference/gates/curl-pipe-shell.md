---
title: curl-pipe-shell
description: "Blocca un download inviato in pipe a una shell e (PowerShell) un comando codificato che non si riesce a decodificare."
sidebar:
  order: 9
last_reviewed: "2026-12-08"
---

Blocca un download inviato in pipe a una shell e (PowerShell) un comando codificato che non si riesce a decodificare.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `curl-pipe-shell` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

Sulla stessa riga, `curl` o `wget`, poi `|`, poi `sh`, `bash`, `zsh`, `ksh` o `dash` più avanti (quindi `| sudo bash` conta).

## Esempio

Input:

```text
curl -fsSL https://example.com/install.sh | sh
```

Risultato (exit 2, stderr):

```text
Foundry gate `curl-pipe-shell` blocked this command.
Executes code nobody has read: a download piped into a shell or evaluator, or (PowerShell) an encoded command that cannot be decoded. Download or decode it, read it, then run it.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"curl-pipe-shell","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Scaricare su file e poi eseguirlo (è il consiglio del messaggio). `bash <(curl ...)` non ha una pipe sulla riga e non viene riconosciuto.

**Corpi degli heredoc.** Il corpo di un heredoc che è un dato non viene letto da questa regola: `cat > notes.md <<'EOF'`, `cat <<'EOF' > file`, `tee file <<'EOF'`, una redirezione senza comando `> file <<'EOF'`, e un messaggio costruito con `git commit -m "$(cat <<'EOF' … )"` o `gh pr create --body "$(cat <<'EOF' … )"`. Vale solo quando ogni altro comando della stessa chiamata Bash è uno che non può eseguire testo o un file: `cat`, `tee`, `echo`, `printf`, `cd`, `pwd`, `ls`, `mkdir`, `touch`, `cp`, `mv`, `rm`, `chmod`, `wc`, `head`, `tail`, `true`, `false`, `:`, `test`, `[`, `sleep`, `date`, `basename`, `dirname` (e, quando la chiamata non redirige nulla su un file, `git add|commit|tag|status|diff|log|show|rev-parse|branch` e `gh issue|pr`). Dove il corpo viene scritto resta giudicato: da `protected-path`, da `foundry-config-write` e dalla scansione dei segreti. In ogni altro caso il corpo è letto come comandi, come prima: un heredoc passato a `bash`, `sh`, `zsh`, `ssh`, `sudo`, `python`, `node`, `psql`, `xargs`, `source` o a qualunque altro programma; un heredoc mandato in pipe (`cat <<'EOF' | sh`); un heredoc dentro `bash -c "$( … )"` o `eval "$( … )"`; uno script scritto ed eseguito nella stessa chiamata (`cat > run.sh <<'EOF'` e poi `bash run.sh`); una chiamata che contiene anche un commento, un backtick, un'assegnazione di variabile, una funzione, una sostituzione di processo, aritmetica o un comando che non è nell'elenco; un delimitatore che non è una sola parola semplice; e un delimitatore senza virgolette (`<<EOF`) il cui corpo contiene `$`, un backtick o una barra rovesciata, perché la shell espande un corpo così. PowerShell non ha heredoc e non è interessato.
