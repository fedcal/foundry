---
title: rm-recursive-force
description: "Blocca rm con un'opzione ricorsiva e una di forza insieme."
sidebar:
  order: 3
last_reviewed: "2026-12-08"
---

Blocca `rm` con un'opzione ricorsiva e una di forza insieme.

## In breve

| | |
|---|---|
| Script dell'hook | `guard-bash.mjs` |
| Registrato su | `PreToolUse` (matcher `Bash`, 15 s); `PreToolUse` (matcher `PowerShell`, 15 s); `PreSkillShellCommand` (matcher `Bash`, 15 s); `PreSkillShellCommand` (matcher `PowerShell`, 15 s) |
| Decisione | deny; con `warn` ask (comando iniettato da una skill: deny) |
| Id di override | `rm-recursive-force` in `.foundry/overrides.json`, con motivo e data di scadenza |

## Quando scatta

Ogni segmento `rm` con `-r`/`-R`/`--recursive` e `-f`/`--force`, in qualsiasi ordine, in un gruppo (`-rf`) o separate, anche dopo gli operandi (`rm ./build -rf`). Vengono letti anche `sh -c "rm -rf /"` e `$(...)`.

## Esempio

Input:

```text
rm -rf build dist
```

Risultato (exit 2, stderr):

```text
Foundry gate `rm-recursive-force` blocked this command.
Recursive forced delete. Delete specific paths, or move them to a scratch directory first.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"rm-recursive-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

## Cosa non intercetta

Cancellazioni fatte con altri strumenti (`find . -delete`, `rsync --delete`; `git rm -rf` è letto come `git`, non `rm`) e `rm -r` senza `-f`. Nel codice di un altro programma `rm` è visto solo dove è una parola a sé: `os.system("rm -rf build")`, attaccato alla chiamata, non è visto, mentre `cmd = "rm -rf build"` sì.

**Corpi degli heredoc.** Il corpo di un heredoc che è un dato non viene letto da questa regola: `cat > notes.md <<'EOF'`, `cat <<'EOF' > file`, `tee file <<'EOF'`, una redirezione senza comando `> file <<'EOF'`, e un messaggio costruito con `git commit -m "$(cat <<'EOF' … )"` o `gh pr create --body "$(cat <<'EOF' … )"`. Vale solo quando ogni altro comando della stessa chiamata Bash è uno che non può eseguire testo o un file: `cat`, `tee`, `echo`, `printf`, `cd`, `pwd`, `ls`, `mkdir`, `touch`, `cp`, `mv`, `rm`, `chmod`, `wc`, `head`, `tail`, `true`, `false`, `:`, `test`, `[`, `sleep`, `date`, `basename`, `dirname` (e, quando la chiamata non redirige nulla su un file, `git add|commit|tag|status|diff|log|show|rev-parse|branch` e `gh issue|pr`). Dove il corpo viene scritto resta giudicato: da `protected-path`, da `foundry-config-write` e dalla scansione dei segreti. In ogni altro caso il corpo è letto come comandi, come prima: un heredoc passato a `bash`, `sh`, `zsh`, `ssh`, `sudo`, `python`, `node`, `psql`, `xargs`, `source` o a qualunque altro programma; un heredoc mandato in pipe (`cat <<'EOF' | sh`); un heredoc dentro `bash -c "$( … )"` o `eval "$( … )"`; uno script scritto ed eseguito nella stessa chiamata (`cat > run.sh <<'EOF'` e poi `bash run.sh`); una chiamata che contiene anche un commento, un backtick, un'assegnazione di variabile, una funzione, una sostituzione di processo, aritmetica o un comando che non è nell'elenco; un delimitatore che non è una sola parola semplice; e un delimitatore senza virgolette (`<<EOF`) il cui corpo contiene `$`, un backtick o una barra rovesciata, perché la shell espande un corpo così. PowerShell non ha heredoc e non è interessato.
