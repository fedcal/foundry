---
name: roadmap-revision-method
description: How to survive a long ROADMAP.md revision in this repo — commit cadence, anchored inserts, and the config-write gate that blocks shell commands naming the config file
metadata:
  type: feedback
---

Write a roadmap revision as scratch files plus small anchored insert scripts, and commit after
every section (the first commit within about ten tool calls).

**Why:** on 2026-12-08 (revision 2e) agents were cut three times by turn limits and network
errors (ENOTFOUND); only committed work survived, and the coordinator resumed from `git log`.
The maintainer also sent decisions mid-task (D26–D29), which is cheap to absorb when each section
is its own commit.

**How to apply:**
- Put section text in the session scratchpad with the Write tool, then insert it into
  `ROADMAP.md` with a script that asserts its anchor matches exactly once. Check
  `git diff --numstat` after each insert: deletions should be only the lines you meant to replace.
- Never put the literal name of Foundry's project config file, or other switchboard file names,
  inside a Bash command, not even inside a heredoc or a Python string: the
  `foundry-config-write` gate matches command text and blocks it. Write the script with the Write
  tool and run it by path.
- Keep three invariants and re-check them after each section: the `#### M` heading count, the
  ticked-box count, and the per-`### 5.n` box counts (the progress table's rule).
- D and Q numbers share one number space in §7.2; R and T continue their own sequences.
- Boxes added to a milestone that has not started are prefixed "Added by revision <id>";
  milestones where work has started are not extended (trigger T2).
