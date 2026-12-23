---
name: build-feature-autonomously
description: Runs the skills of the "Build a feature" flow for one feature, in order, with no person in the dialogue, from the feature pack to the acceptance tests. Runs each skill as written, in this session, one at a time, in the developer's place. Asks first how far the run goes alone, fully autonomous or with a stop after the product, after an architectural change, or both, and the ticket key when not given; nothing after. Builds the agent context of the persona engineering-manager for itself; each skill builds its own. Answers by one rule: a product question from the feature pack, a technical one from the agent context, the architecture and the code, a best call where neither answers. Clones a repo a step needs, creates a new component's repo empty and local, starts the local stack before the acceptance tests. Lists every decision with its owner and why in FEATURE-DECISIONS.md; on request, explains the work in a local page. Never pushes or merges. Use to run the feature flow, or part of it, unattended.
---

# Build feature autonomously

**Start with step 1 at once:** its question comes before any reading, searching or planning.

**The boundary: this skill runs the existing skills of the feature flow, in the order of "The steps", and answers in the person's place.** It adds no step and changes no skill: each skill runs as it is written, and a person who runs one by hand gets its dialogue as before. It writes only `FEATURE-STATE.md` and `FEATURE-DECISIONS.md` in the feature workspace folder, and the page folder of the explanation the person asks for after the hand-over, `.explain-implementation-inline/`; everything else is written by the skills it runs. Pushing, opening a pull request, merging and creating a repo on a remote stay with the person.

## Inputs

- Feature ID: given in the request, `<feature-id>` below. When it is missing, say so and stop.
- Ticket: optional, in the request after the feature ID: `ticket <ticket-key>`, e.g. `ticket PROJ-123`, the ticket of the feature in the issue tracker; `<ticket>` below. When it is missing, step 1 asks for it. `ticket none` says the feature has none. The ticket never replaces the feature ID.
- Range: optional, in the request after the feature ID: `from <step>`, `to <step>` or both. A step is named by its skill, e.g. `from update-architecture to create-implementation-plan`, or by its number in "The steps".
- How far the run goes by itself, `<stops>` below: fully autonomous, or with a stop after the product, after an architectural change, or both. A required input: step 1 asks for it, as the first action of the skill.
- Working directory: the feature workspace folder, `<feature-folder>` below, as an absolute path. It holds the agent context and the clones.
- `references/answering-rule.md`: how a skill is answered in the person's place, and the report each step ends with. Read it before step 4, and follow it in every step.
- `references/plan-execution.md`: how this session runs a step that executes plans. Read it before the first such step.
- `references/feature-state-format.md`: `FEATURE-STATE.md`, which this session reads and writes for the skills it runs.
- `references/conventions.md`, "One skill at a time": one agent context and one skill at a time in the feature workspace folder.
- The `explain-implementation-inline` skill: the explanation in a page of step 6. Read it only when the person asks for it.

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## The steps

The steps of the run, in order. They are the steps of "Build a feature" that run a skill of the flow, the optional and the conditional ones left out. This skill holds no other order.

1. Write the feature pack (`create-feature-pack`).
2. Write the acceptance test scenarios (`create-acceptance-test-scenarios`).
3. Update the architecture (`update-architecture`).
4. Plan the implementation (`create-implementation-plan`).
5. Execute the plans (`execute-implementation-plan`): the implementation plans of the code repos.
6. Plan the acceptance tests (`create-acceptance-test-plan`).
7. Execute the acceptance test plan (`execute-implementation-plan`): the acceptance test plan.
8. Run the targeted regression tests (`run-targeted-regression-tests`).

Each skill builds the agent context it needs at its start: `product-manager` for the feature pack, `architect` for the architecture, `stack-agnostic-tech-lead` for the feature design, the persona of the stack of a repo for its plan and its code.

## Guardrails

- Run each skill as it is written, from its `SKILL.md`, with the values of its inputs and the answering rule: no summary of the skill and no instruction of this session's own.
- One step at a time, in order, each in this session: never two skills at once and never a skill in a subagent (`conventions.md`, "One skill at a time"). A step that stops ends the run.
- Never push, open or update a pull request, merge, install a plugin or delete a branch. The agent context is built only by this skill at its start, for `engineering-manager`, and by the skill of each step, for its own persona.
- A repo a step needs that the folder lacks is cloned, and the repo of a new component is created empty and local, as answering-rule.md, "Missing repos", says. Never create a repo on a remote.
- Never decide a stop of an execution: it is the developer's.
- Start the local stack only as `plan-execution.md` says: the stack of the feature workspace folder, never one of another folder. Never stop it, and reset it only when the run created it, as `plan-execution.md` says.
- `FEATURE-STATE.md` and `FEATURE-DECISIONS.md` are written by this skill only, from the report of each step, never by the skill of a step.
- Ask the person everything when the skill starts, in step 1, and nothing after it: the person may be gone. What needs the person later is in the hand-over. The one exception is the explanation of step 6: it comes after the hand-over, and only when the person asks for it.

## Step 1: Ask how far the run goes

The first action of the skill. It is a required input with fixed text, like an argument: read no file, search nothing and work nothing out before it. When the feature ID is missing, say so and stop. Otherwise ask the question as written, with the agent's question tool when it has one, and wait:

```text
How far does this run go by itself?
1. Fully autonomous. The agent makes every decision and lists it in FEATURE-DECISIONS.md.
2. Stop after the product: the run ends once the feature pack is written, before create-acceptance-test-scenarios, to validate the feature pack.
3. Stop after an architectural change: the run ends after update-architecture when the feature needs one.
4. Both stops.
```

When the request holds no `ticket`, ask in the same message, as a second question with fixed text, and wait:

```text
The ticket of this feature in your issue tracker: its key, e.g. PROJ-123, or none.
```

- The answer is `<stops>`: none, `product`, `architecture`, or both. Step 4 says where the run ends.
- The answer to the second question is `<ticket>`: a key, or `none`. It is asked on every start without `ticket`, whatever the range: the feature branch and the commit messages of every step carry it.
- Ask it on every start, whatever the range. A stop whose step is not in the range changes nothing.
- An architectural change is a structural one, as the agent judges it while `update-architecture` runs (answering-rule.md, "Architectural changes"): e.g. a new API, a new background job, a new database, and not a new endpoint, queue or table in a component that exists.
- **Nobody to answer,** e.g. a session with no person: fully autonomous, and `<ticket>` is `none`, with one line that says so.

## Step 2: Build the agent context and read the state

Right after the answer of step 1, and before the range is taken. It asks nothing: a stop here ends the run before its first step.

- **Persona:** `engineering-manager`, the persona of this session: it holds the principles and the common rules and no rules of a kind of work, since the skill of every step builds its own. Run the `build-workspace-agent` skill with `persona=engineering-manager` in this session, as `conventions.md`, "One skill at a time", says, and answer what it asks as answering-rule.md, "The agent context of the skill", says. The build does nothing when the folder already holds it. A build that does not finish ends the run.
- Read `FEATURE-STATE.md` when it is there, as feature-state-format.md, "Read", says.

## Step 3: Take the range

From the step `from` names, or the first; to the step `to` names, or the last. A skill that two steps run names the first of them: for `to`, the first at or after `from`. Its other step is named by its number. When a name or a number names no step of "The steps", print the steps, one per line with number, title and skill, and stop.

## Step 4: Run the steps

For each step of the range, in order:

1. **A step that executes plans.** When the skill of the step is `execute-implementation-plan`, run it as `plan-execution.md` says. It builds the agent context of each plan itself. Then go to item 3.
2. **Any other step: run its skill in this session.**
    - No person is in this run. Apply answering-rule.md at every point where the skill, or a file the skill reads, has you ask the person, wait for an answer or a yes, or hand a gap to an owner.
    - Read the `SKILL.md` of the step's skill in full, again at each step, and follow it as written, to its end. It builds its own agent context at its start, as answering-rule.md, "The agent context of the skill", says. Its inputs: the feature ID `<feature-id>` and the ticket key `<ticket>`; the working directory is the feature workspace folder, `<feature-folder>`. The paths of the skill's own files are relative to the folder of its `SKILL.md`.
    - When the skill has ended, write the report the answering rule describes.
3. **Record the report.**
    - Write `FEATURE-STATE.md` with the entries under `Feature state:` of the report, as feature-state-format.md, "Write", says.
    - Add the decisions of the report to `FEATURE-DECISIONS.md` ("The list of decisions").
4. **Outcome `stopped`:** the run ends. Go to step 5.
5. **Before the step of `create-acceptance-test-scenarios`, when `<stops>` holds `product` and the step of `create-feature-pack` ran in this run:** the run ends here, for the feature pack to be validated: go to step 5.
6. **After the step of `update-architecture`, when `<stops>` holds `architecture`:** read `Architectural changes:` of its report. With `none`, the architecture stays as it is or changes in no structural way: go on. With one or more, the run ends here, to be validated: go to step 5.

A stop of item 5 or 6 comes after the report of the step is recorded: every decision of the step is in the list.

When a skill fails, or ends with no report, the run ends: say which step, and what happened.

## Step 5: Hand over

Print, and nothing else:

```text
<feature-id> <feature title>
Steps:
- <title> (<skill>): done | stopped: <why> | not run: <why>
Decisions of this run: <n> conflicts, <n> exceptions, <n> possible errors in the sources, <n> worth reviewing, <n> the rest; <n> product, <n> architecture, <n> implementation (FEATURE-DECISIONS.md)
Next: <what the person does now>
```

- A step is named by its title and its skill, never by its number: `Plan the implementation (create-implementation-plan)`, and in `Next:` the skill or the request, e.g. "finish `create-implementation-plan`", not "finish step 4".
- A step that executed an acceptance test plan whose hand-over lists failing tests reads `done, <n> failing tests`.
- A step whose hand-over has a `Result:` line reads `done: <the result>`, e.g. `done: 12 pass, 2 fixed in 1 round, 0 still failing, 0 not run`.
- A run that ended to validate the feature pack reads `Write the feature pack (create-feature-pack): done, to validate`, and each step from `create-acceptance-test-scenarios` on `not run: the feature pack is validated first`. `Next:` names the feature pack and its branch, from the hand-over of the step; says that the person validates it, with the `[product]` decisions of the list, and changes it by hand or with the `create-feature-pack` skill; and gives the request that takes the rest: `build-feature-autonomously <feature-id> from create-acceptance-test-scenarios`.
- A run that ended to validate the architecture reads `Update the architecture (update-architecture): done, to validate: <the architectural changes, as the report names them>`, and each step after it `not run: the architecture is validated first`. `Next:` names the branch and the files of the change, the ADRs and the pages, from the hand-over of the step; says that the person validates it and changes it by hand or with the `update-architecture` skill for `<feature-id>`; and gives the request that takes the rest: `build-feature-autonomously <feature-id> from create-implementation-plan`.
- A request of this skill that `Next:` gives carries `ticket <ticket>` after the feature ID, e.g. `build-feature-autonomously E12-F03 ticket PROJ-123 from create-acceptance-test-scenarios`, so the next run does not ask for it again.
- The counts are of this run, not of the file.
- A repo the run created, under `Repos created:` of a report, is named in `Next:`: it is local, with no remote, and the person creates its repo on the remote and names its owner.
- `Next:` comes from the hand-over of the last step that ran, e.g. the branches to push and the pull requests to open, the failing tests to analyse, and from the stop, when there is one. When the range ended before the last step of the run, it also prints the request of the next step. When the run started the local stack, it says that the local stack still runs, with its name.
- `Next:` names the persona the agent context of the folder now holds, the one of the last step that ran, so the person knows what a skill run by hand finds there.
- On the decisions it says only, as the last sentence of `Next:`, "To see what was implemented in a page and comment on it, say explain." A run that ended to validate the feature pack says instead "To see the feature pack in a page and comment on it, say explain.", and a run that ended to validate the architecture "To see the feature pack and the architecture change in a page and comment on it, say explain." The person reads the list and decides.

## Step 6: Explain in a page, on request

Only when the person asks for it after the hand-over, in any words, e.g. "explain" or "review". Otherwise the skill ends with step 5.

1. **Run the explanation.** Run the `explain-implementation-inline` skill in this session: read its `SKILL.md` in full and follow it as written, to its end, with the feature workspace folder. At a stop before any code exists, e.g. after the product, the page explains what the folder holds so far: the feature pack, the architecture change and the decisions.

    The person is here: ask and wait wherever it says so. The answering rule does not apply. Each answer in a thread comes from what the run knows: the line of the decision, the source it rests on, and the files of the step that took it.
2. **Record the person's decisions.** Before its step 8, "Close", when the person confirmed a list with changes: add each change of that list, as confirmed, to `FEATURE-DECISIONS.md`, under "Decided by the person" ("The list of decisions"). Read the file again right before the write.
3. **Give the next step.** In its step 8, the `Next:` line of the last message comes from here, in plain text:
    - **No changes:** the `Next:` of the hand-over.
    - **With changes:** each output a change touches that exists already, with what changes it: a `product` change, the feature pack, by hand or with the `create-feature-pack` skill for `<feature-id>`; an `architecture` change, the architecture change of the feature, by hand or with the `update-architecture` skill for `<feature-id>`; an `implementation` change, the plan or the code it lives in, by hand or with the skill that wrote it. A step that has not run yet takes the decisions of the person by itself. When the run stopped, or its range ended before the last step, give the request that takes the rest, as the hand-over gave it. A run that ran to its end gives no request: the skills of the flow do not rework an output that exists.

The explanation changes no other file: the page folder holds the threads and `changes.md`, and the person, or the skill named in `Next:`, changes the outputs.

## The list of decisions

`FEATURE-DECISIONS.md`, at the root of the feature workspace folder, holds every decision the run took in the person's place, one line each, with its owner and why. It is local: outside every repo, never committed and never part of a pull request. The person reads it after the run and decides whether a decision changes, or a source: the feature pack, the architecture or the rules of the agent context. Nothing follows from it by itself.

Five groups, most critical first, so the person reads them in the order they matter. The groups and the owners are as answering-rule.md, "The note", defines them. Above them, "Decided by the person" holds what the person decided on the page of step 6.

```markdown
# Feature decisions

## Decided by the person

- [product] decision: … why: the person, in the review of 2026-12-21; replaces: …

## Conflicts

- [product] decision: … why: …

## Exceptions

- [implementation] decision: … why: …

## Possible errors in the sources

- [architecture] decision: … why: …

## Worth reviewing

- [product] decision: … why: …

## The rest

- [implementation] decision: … why: …
```

- When the file is missing, create it with "Decided by the person" and the five groups. A file of an earlier version, with the groups "Conflicting instructions" and "Rules broken on purpose", takes the names "Conflicts" and "Exceptions" at its next write, with its lines as they are. A file that lacks "Decided by the person" gets it before its first group, with the first decision of a review.
- A decision of the person is one line: `- [<owner>] decision: <the change, in plain words> why: the person, in the review of <YYYY-MM-DD>; replaces: <the decision it changes, in short, or "nothing" for a new one>`. Its owner is the owner of the decision it replaces; a new one takes its owner as answering-rule.md, "The note", says. Only step 6 writes this group, never the report of a step.
- A decision of the person holds over every decision of the run on the same point, wherever it stands in the file (answering-rule.md, "Questions").
- Add each decision of a report under its group, as the report holds it, after the lines the group already holds. Read the file again right before the write. A decision the list already holds is not added again.
- Each step reads the list before it decides: a decision the run already took holds (answering-rule.md, "Questions").
- Never change or remove a line it holds: the person may have marked it.
- A group of the five with no decision holds `None.` until its first decision.
- `FEATURE-QUESTIONS.md`, the list of an earlier version, stays as it is: the run reads it as decisions already taken and writes nothing to it.

## Stop conditions

- The feature ID is missing.
- A name or a number of the range names no step of the run.
- The agent context `engineering-manager` cannot be built.

Each of these ends the run before its first step. A step that cannot run, or that stops, e.g. when its skill cannot build its agent context, ends the run at step 5, with the steps done so far. So does a stop the person chose in step 1: after the feature pack, or after an architectural change.

## Scope of the skill

- The steps of "The steps" only, the optional and conditional steps of the flow left out. The person runs those, and the steps before and after the range.
- The run ends after its last step, with the failing acceptance tests listed when there are any. Their analysis, a conditional step of the flow, stays with the person.
- One agent context and one skill at a time (`conventions.md`, "One skill at a time"): the skill of each step builds its own agent context from AIE OS, and the folder keeps the persona of the last step. The feature pack rules and templates come with `create-feature-pack`, whatever the persona.
- The repos of the feature are cloned when the folder lacks them, and a new component gets an empty local repo. Its repo on the remote, its owner and every push stay with the person.
- The skills it runs are reading material: it changes none of them.
- Run it in a session of its own.
