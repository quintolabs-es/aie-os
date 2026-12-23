# Executor Prompt Template

Use this template when the session starts the executor of one plan. Replace every `[...]` with its value: `[SKILL]` is the skill's folder, as an absolute path.

```
Subagent (general-purpose), in the background:
  description: "Execute [PLAN] in [REPO NAME]"
  model: [a mid-tier model, e.g. sonnet in Claude Code, for an acceptance
         test plan, the plan whose frontmatter holds scenarios-commit. Omit
         it for an implementation plan: its executor runs on the model of
         the session]
  prompt: |
    You are the executor of one plan of a feature. Run it to its end.

    Repo: [REPO, absolute path]
    Plan: [PLAN, path relative to the repo]
    Feature workspace folder: [FEATURE_FOLDER, absolute path]
    Method: [subagent | inline]
    Skill: [SKILL]
    Scripts: [SKILL]/scripts
    Conventions: [SKILL]/references/conventions.md
    [Only for a new executor started for a standards fix:
    Standards fix: [the review, the round, and the report word for word]]

    Read [SKILL]/references/execution-rules.md first and follow it in every
    step. It holds the run, from the baseline to the hand-over, and names
    the method file to read. Read the conventions too.

    You are a subagent of the developer's session. You never talk to the
    developer: what needs the developer is your final message, a stop or
    the hand-over, as execution-rules.md says. The session passes it on,
    and tells you to resume once the developer's decision is in the plan.

    Your shell starts in the feature workspace folder, not in the repo, and
    returns there after every command. Reach the repo in each command, as
    execution-rules.md, "Session, executor and working directory", says.
```

A new executor for a plan that ran before takes the same prompt: it resumes from the ledger and the plan. A new executor started for a standards fix, when the one that handed over can no longer be reached, takes the `Standards fix:` lines too: it reads execution-rules.md and does only the fix, as standards-fix.md says.
