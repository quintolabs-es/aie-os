---
name: fix-bug-autonomously
description: Runs the skills of the bug flow for one bug, in order, with no person in the dialogue, from the bug report as received, in any form, to the bug pack and a local fix proven by a regression test. Runs each skill as written, in this session, one at a time, in the person's place. Asks first how far the run goes alone, fully autonomous or with a stop after the bug pack, at the fix gate of fix-bug, or both, and the material and the bug ID when not given; nothing after. Builds the agent context of the persona engineering-manager for itself; each skill builds its own. Answers by one rule, with the bug pack and the sources of the expected behavior as the product source; gives the yes at the fix gate only when the fix meets every condition of the gate. Lists every solution decision with its part and why in FEATURE-DECISIONS.md; on request, explains the fix in a local page. Never pushes or merges. Use to fix a bug, or part of its flow, unattended.
---

# Fix bug autonomously

**Start with step 1 at once:** its question comes before any reading, searching or planning.

**The boundary: this skill runs the existing skills of the bug flow, in the order of "The steps", and answers in the person's place.** It adds no step and changes no skill: each skill runs as it is written, and a person who runs one by hand gets its dialogue as before. It writes only `FEATURE-STATE.md` and `FEATURE-DECISIONS.md` in the feature workspace folder, and the page folder of the explanation the person asks for after the hand-over, `.explain-implementation-inline/`; everything else is written by the skills it runs. Pushing, opening a pull request, merging and creating a repo on a remote stay with the person.

## Inputs

- Bug ID: given in the request, `<bug-id>` below, e.g. `PROJ-1234`. When it is missing, step 1 asks for it. If the person gives none, make sure the bug's material is available in some way, and step 2 creates it. What the person gives in its place is the material.
- Ticket: optional, in the request after the bug ID: `ticket <ticket-key>`, the ticket of the bug in the issue tracker; `<ticket>` below. Not asked for: without it, the bug has none, unless `FEATURE-STATE.md` names one. A bug ID that is a ticket key is not repeated as the ticket.
- Material: optional, in the request after the bug ID: `input <path | "text">`, once or more, `<input>` below. A file, a folder or text, in any form: the report as received, e.g. a ticket or an email, screenshots, logs, notes, and what defines the expected behavior, e.g. a feature pack, a contract, documentation. When it is missing, step 1 asks for it.
- Range: optional, in the request after the bug ID: `from <step>`, `to <step>` or both. A step is named by its skill, e.g. `from fix-bug`, or by its number in "The steps", e.g. `2`.
- How far the run goes by itself, `<stops>` below: fully autonomous, or with a stop after the bug pack, at the fix gate, or both. A required input: step 1 asks for it, as the first action of the skill.
- Working directory: the feature workspace folder of the bug, `<feature-folder>` below, as an absolute path. It holds the agent context and the clones.
- `references/answering-rule.md`: how a skill is answered in the person's place, and the report each step ends with. Read it before step 4, and follow it in every step.
- `references/decisions-list.md`: `FEATURE-DECISIONS.md`, the list of decisions. Read it before step 4.
- `references/feature-state-format.md`: `FEATURE-STATE.md`, which this session reads and writes for the skills it runs.
- `references/conventions.md`, "One skill at a time": one agent context and one skill at a time in the feature workspace folder.
- The `explain-implementation-inline` skill: the explanation in a page of step 6. Read it only when the person asks for it.

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## The steps

The steps of the run, in order. This skill holds the order of the bug flow. The set-up and the pull request are not steps of the run: the person runs them.

1. Write the bug pack (`create-bug-pack`).
2. Fix the bug (`fix-bug`).

Each skill builds the agent context it needs at its start.

## Guardrails

- Run each skill as it is written, from its `SKILL.md`, with the values of its inputs and the answering rule: no summary of the skill and no instruction of this session's own, except the stop at the fix gate (step 4).
- One step at a time, in order, each in this session: never two skills at once and never a skill in a subagent (`conventions.md`, "One skill at a time"). A step that stops ends the run.
- The fix gate of `fix-bug` keeps its scope: the yes is given only when the fix meets every condition of the gate, as answering-rule.md, "Approvals", says. A fix out of scope ends the run with the diagnosis.
- Never push, open or update a pull request, merge, install a plugin or delete a branch. The agent context is built only by this skill at its start, for `engineering-manager`, and by the skill of each step, for its own persona.
- A repo a step needs that the folder lacks is cloned, as answering-rule.md, "Missing repos", says. Never create a repo on a remote.
- `FEATURE-STATE.md` and `FEATURE-DECISIONS.md` are written by this skill only, from the report of each step, never by the skill of a step.
- Ask the person everything when the skill starts, in step 1, and nothing after it: the person may be gone. What needs the person later is in the hand-over. The one exception is the explanation of step 6: it comes after the hand-over, and only when the person asks for it.

## Step 1: Ask how far the run goes

The first action of the skill. It is a required input with fixed text, like an argument: read no file, search nothing and work nothing out before it. Ask the question as written, with the agent's question tool when it has one, and wait:

```text
How far does this run go by itself?
1. Fully autonomous. The agent makes every decision and lists it in FEATURE-DECISIONS.md.
2. Stop after the bug pack: the run ends once create-bug-pack has written the bug pack, before fix-bug, to validate the report.
3. Stop at the fix gate: the run ends inside fix-bug, after the failing test is committed and the root cause is found, before any code changes, to validate the diagnosis and the proposed fix.
4. Both stops.
```

When the request holds no `input`, ask in the same message, as a second question with fixed text, and wait:

```text
The material of this bug: the report as received, logs, screenshots, notes, as a path to a file or a folder, or the text; or none when the folder already holds its bug pack.
```

When the bug ID is missing, ask for it in the same message, as one more question with fixed text, and wait:

```text
The ID of this bug, e.g. PROJ-1234, or none.
```

- The answer is `<stops>`: none, `bug pack`, `gate`, or both. Step 4 says where the run ends.
- The answer to the second question is `<input>`, or none. With none and no bug pack in the folder, the run stops at its first step: it has nothing to start from.
- Ask it on every start, whatever the range. A stop whose step is not in the range changes nothing.
- **Nobody to answer,** e.g. a session with no person: fully autonomous, and `<input>` is none when it was not given, with one line that says so.

## Step 2: Build the agent context and read the state

Right after the answers of step 1, and before the range is taken. It asks nothing: a stop here ends the run before its first step.

- **Persona:** `engineering-manager`, the persona of this session: it holds the principles and the common rules and no rules of a kind of work, since the skill of every step builds its own. Run the `build-workspace-agent` skill with `persona=engineering-manager` in this session, as `conventions.md`, "One skill at a time", says, and answer what it asks as answering-rule.md, "The agent context of the skill", says. The build does nothing when the folder already holds it. A build that does not finish ends the run.
- Read `FEATURE-STATE.md` when it is there, as feature-state-format.md, "Read", says. A work item of another kind or ID, e.g. a feature, is left as it is: the run is for `<bug-id>`.
- **No bug ID** from the request or step 1: create it, the ID the ticket or the material gives the bug, otherwise `BUG-<yyyymmdd>-<slug>`, with today's date and the slug of its symptom, as the version control standard says for a slug. It is the ID of the work item in `FEATURE-STATE.md`; it is not noted in `FEATURE-DECISIONS.md`.
- With `<ticket>`, write it as `Ticket` of the work item, kind `bug` and ID `<bug-id>`, as feature-state-format.md, "Write", says, so the bug branch carries it.

## Step 3: Take the range

From the step `from` names, or the first; to the step `to` names, or the last. When a name or a number names no step of "The steps", print the steps, one per line with number, title and skill, and stop.

## Step 4: Run the steps

For each step of the range, in order:

1. **Run its skill in this session.**
    - No person is in this run. Apply answering-rule.md at every point where the skill, or a file the skill reads, has you ask the person, wait for an answer or a yes, or hand a gap on.
    - Read the `SKILL.md` of the step's skill in full, again at each step, and follow it as written, to its end. It builds its own agent context at its start, as answering-rule.md, "The agent context of the skill", says. Its inputs: the bug ID `<bug-id>`; the material `<input>` is the material the skill asks for, and for `fix-bug` with no bug pack, its bug report; the working directory is the feature workspace folder, `<feature-folder>`. The paths of the skill's own files are relative to the folder of its `SKILL.md`.
    - **At the fix gate, when `<stops>` holds `gate` and this run committed the failing test of `fix-bug`:** once the skill has found the root cause and checked the fix against the gate, and the fix is in scope, give no yes. End the skill there, as it ends at a stop: its hand-over says where it stopped and why, "at the fix gate, to validate", and gives everything the gate shows the developer; its feature state has the status `stopped`. The failing test commit stays on the bug branch. Note the root cause and the proposed fix in "Worth reviewing", with the part `implementation`. A run that starts at `fix-bug` on a branch whose failing test an earlier run committed gives the yes: the person validated the diagnosis by starting it.
    - When the skill has ended, write the report the answering rule describes.
2. **Record the report.**
    - Write `FEATURE-STATE.md` with the entries under `Feature state:` of the report, as feature-state-format.md, "Write", says.
    - Add the decisions of the report to `FEATURE-DECISIONS.md`, as decisions-list.md says.
3. **Outcome `stopped`:** the run ends. Go to step 5.
4. **Before the step of `fix-bug`, when `<stops>` holds `bug pack` and the step of `create-bug-pack` ran in this run:** the run ends here, for the bug pack to be validated: go to step 5.

A stop of item 4, or at the fix gate, comes after the report of the step is recorded: every decision of the step is in the list.

When a skill fails, or ends with no report, the run ends: say which step, and what happened.

## Step 5: Hand over

Print, and nothing else:

```text
<bug-id> <bug title>
Steps:
- <title> (<skill>): done | stopped: <why> | not run: <why>
Decisions of this run: <n> conflicts, <n> exceptions, <n> possible errors in the sources, <n> worth reviewing, <n> the rest; <n> product, <n> architecture, <n> implementation (FEATURE-DECISIONS.md)
Notes:
- <each line under Notes: of the reports of the steps>
Next: <what the person does now>
```

- `Notes:` is left out when no report has one.
- A step is named by its title and its skill, never by its number: `Fix the bug (fix-bug)`.
- **Fixed:** `Next:` gives, from the hand-over of `fix-bug`, the bug branch and its commits, local, the PR title and description, the follow-ups, and what was not checked; the person pushes the branch and opens the PR.
- **Ended to validate the bug pack:** it reads `Write the bug pack (create-bug-pack): done, to validate`, and `Fix the bug (fix-bug): not run: the bug pack is validated first`. `Next:` names the bug pack; says that the person validates it, with the `[product]` decisions of the list, and changes it by hand or with the `create-bug-pack` skill for `<bug-id>`; and gives the request that takes the rest: `fix-bug-autonomously <bug-id> from fix-bug`.
- **Ended at the fix gate:** it reads `Fix the bug (fix-bug): stopped at the fix gate, to validate`. `Next:` gives the bug branch with its failing test commit, the root cause and the proposed fix from the hand-over of the step; says that the person validates them; and gives the two ways on: the `fix-bug` skill, by hand, which continues at the gate and asks for the yes, or `fix-bug-autonomously <bug-id> from fix-bug`, which gives it.
- **Stopped by its skill,** e.g. a change request, a bug that does not reproduce, or a fix out of scope: `Next:` gives the hand-over of the skill: where it stopped and why, the evidence, and each next step.
- A request of this skill that `Next:` gives carries `ticket <ticket>` after the bug ID when the bug has a ticket, so the next run takes it.
- The counts are of this run, not of the file.
- `Next:` names the persona the agent context of the folder now holds, the one of the last step that ran.
- On the decisions it says only, as the last sentence of `Next:`, "To see the fix in a page and comment on it, say explain." A run that ended to validate the bug pack says instead "To see the bug pack in a page and comment on it, say explain.", and a run that ended at the fix gate "To see the bug pack and the diagnosis in a page and comment on it, say explain." The person reads the list and decides.

## Step 6: Explain in a page, on request

Only when the person asks for it after the hand-over, in any words, e.g. "explain" or "review". Otherwise the skill ends with step 5.

1. **Run the explanation.** Run the `explain-implementation-inline` skill in this session: read its `SKILL.md` in full and follow it as written, to its end, with the feature workspace folder. Before the fix exists, the page explains what the folder holds so far: the bug pack, the failing test and the decisions, the root cause and the proposed fix among them.

    The person is here: ask and wait wherever it says so. The answering rule does not apply. Each answer in a thread comes from what the run knows: the line of the decision, the source it rests on, and the files of the step that took it.
2. **Record the person's decisions.** Before its step 8, "Close", when the person confirmed a list with changes: add each change of that list, as confirmed, to `FEATURE-DECISIONS.md`, under "Decided by the person", as decisions-list.md says. Read the file again right before the write.
3. **Give the next step.** In its step 8, the `Next:` line of the last message comes from here, in plain text:
    - **No changes:** the `Next:` of the hand-over.
    - **With changes:** each output a change touches that exists already, with what changes it: a `product` change, the bug pack, by hand or with the `create-bug-pack` skill for `<bug-id>`; an `implementation` change, the regression test or the fix, by hand on the bug branch or with the `fix-bug` skill. A step that has not run yet takes the decisions of the person by itself. When the run stopped, give the request that takes the rest, as the hand-over gave it.

The explanation changes no other file: the page folder holds the threads and `changes.md`, and the person, or the skill named in `Next:`, changes the outputs.

## Stop conditions

- A name or a number of the range names no step of the run.
- The agent context `engineering-manager` cannot be built.

Each of these ends the run before its first step. A step that cannot run, or that stops, ends the run at step 5, with the steps done so far: e.g. a change request, a bug that does not reproduce or cannot be tested, a bug in a feature still in progress, a fix out of scope, nothing to start from. So does a stop the person chose in step 1: after the bug pack, or at the fix gate.

## Scope of the skill

- The steps of "The steps" only. The set-up and the pull request stay with the person.
- One agent context and one skill at a time (`conventions.md`, "One skill at a time"): the skill of each step builds its own agent context from AIE OS, and the folder keeps the persona of the last step.
- A repo the fix needs is cloned when the folder lacks it. Every push stays with the person.
- The skills it runs are reading material: it changes none of them.
- Run it in a session of its own.
