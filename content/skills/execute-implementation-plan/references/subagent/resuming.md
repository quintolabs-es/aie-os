# Resuming From an Existing Ledger

Part of the subagent method. This plan's workspace
already has a ledger at `<workspace>/progress.md`.

If the ledger's first line names your plan file, tasks with a `Task <N>:
complete` line are DONE — do not re-dispatch them; resume at the first
task without one. A task whose last line is a fix round is mid-loop:
resume the loop at the next round. A task with a `Task <N>: started`
line and no complete line was in flight when its executor ended: resume
it as [execution-rules.md](../execution-rules.md), "Resume", "A task in
flight", says. A ledger whose first line names a
different plan file is another plan's progress: leave it in
place and start your own, fresh.

A ledger seeded from the plan's `## Evidence`, and a task that stopped with
a WIP commit, resume as [execution-rules.md](../execution-rules.md), "Resume", says.
