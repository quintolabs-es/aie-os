---
name: run-targeted-regression-tests
description: Runs the targeted regression tests of one feature on its local stack, autonomously, once its acceptance tests are written. The targeted regression tests are a small set of the acceptance tests of other features that the feature could break, selected from the diffs of its feature branches. Selects them once and keeps the selection in TARGETED-REGRESSION-TESTS.md of the feature workspace folder, never committed; a later run reuses it. Runs them, then fixes what fails in up to 3 rounds, each fix committed on the feature branch of its repo — a regression in the code of a repo the feature changes, a test whose own mechanics broke, or an assertion of a behavior the feature changes on purpose — and runs the selection and the feature's tests after each round. What still fails after the last round goes to the hand-over, with its evidence, and does not block. Asks nothing once it has its inputs. Use when the acceptance tests of a feature are written and run, or to run its targeted regression tests again after fixes.
---

# Run targeted regression tests

**The definition of done: every targeted regression test passes, or, after the last round, each one that still fails is in the hand-over with its evidence.** Speed over completeness: the selection is small, and what it misses is found later, on the whole suite.

The targeted regression tests are acceptance tests of other features, in the acceptance tests repo, that go through what this feature changes. The feature's own acceptance tests, the ones with its tag, are written and run before this skill, by the acceptance test plan; this skill runs them again only after a fix, to see that the fix broke nothing.

The skill is autonomous: it asks for its inputs when they are missing, and nothing after that. It never asks for a yes. Every fix it commits and every test it changes is listed in its hand-over, for the developer to read.

## Inputs

- Feature ID: given in the request, `<feature-id>` below. When it is missing, step 1 asks for it.
- Feature workspace folder: the working directory, `<feature folder>` below, as an absolute path.
- Feature state: `FEATURE-STATE.md` in the feature workspace folder, optional, as `references/feature-state-format.md` says; read that file before step 1. Step 1 takes from it the feature ID, the clone of the acceptance tests repo and the code repos, from `Clones` of the work item. Step 7, and any stop, write the output `Targeted regression tests`: `Path`, `TARGETED-REGRESSION-TESTS.md`; `Status`, `done` or `stopped`; `Fixes`, the commits of the fixes, per repo, as `<repo> <first>..<last>`, or `none`; `Still failing`, the number of targeted regression tests that still fail.

| File | Use |
|---|---|
| `references/selection.md` | How the targeted regression tests are selected, and the format of `TARGETED-REGRESSION-TESTS.md`. Read it before step 3. |
| `references/fix-loop.md` | How a failing test is judged and fixed, the scope of a fix, and the commits. Read it before step 5. |
| `references/conventions.md` | IDs, personas, the feature branch, commits, Markdown. Read "Folders and files", "One skill at a time" and "Feature branch" before step 1. |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Steps

### 1. Get the inputs

Read the feature state first, as "Feature state" under "Inputs" says. What it holds is not asked for again.

Ask in one message for what is still missing:

| Input | What the person gives |
|---|---|
| Feature ID | e.g. `E12-F03` |
| Acceptance tests repo | The clone of the acceptance tests repo in the feature workspace folder, `<acceptance-repo>` below |
| The role of a clone | For each clone directly in the feature workspace folder that holds the feature branch and has no role in `Clones` of the feature state: the requirements repo, the architecture repo or a code repo |

Find the code repos of the feature: the clones directly in the feature workspace folder that hold the feature branch (`git -C <clone> branch --list '*feature/*<feature-id>-*'`), other than `<acceptance-repo>`, the requirements repo and the architecture repo, by the roles above; the repo of the frontend app is a code repo. They are `<code repos>` below. Each must be on its feature branch: a clone on another branch, or with uncommitted changes, stops the skill (step 7) with what it found. Another session may be working there.

`<acceptance-repo>` must be on the feature branch too, with no uncommitted changes outside `docs/plans/`. The feature tag is the one `DEVELOPMENT.md` of `<acceptance-repo>` gives a test of the feature, e.g. `@e12-f03` for `E12-F03`; `<feature tag>` below.

**Persona:** the one of the stack of `<acceptance-repo>`, as its `DEVELOPMENT.md` shows (`conventions.md`, "Persona"). Build the agent context: run the `build-workspace-agent` skill with `repo=<acceptance-repo>` in this session, as conventions.md, "One skill at a time", says. It builds nothing when the folder already holds it. A build that does not finish stops the skill.

### 2. Check the local stack

Read `DEVELOPMENT.md` of `<acceptance-repo>`: the commands that show and check the running parts of the local stack, the command that runs tests by their ID, and the settings a run of each feature's tests needs, e.g. timeouts and the parts the stack must run.

Check, with those commands, that the local stack of this folder runs. Never start, stop or reset it: it runs the code of the clones as they are, and a change saved in a clone applies as `DEVELOPMENT.md` says. When it does not run, stop (step 7) with the command that starts it, from `DEVELOPMENT.md`. When `DEVELOPMENT.md` gives no command that runs tests by their ID, stop: the skill needs it.

### 3. Select the targeted regression tests, once

When `TARGETED-REGRESSION-TESTS.md` is in the feature workspace folder and names `<feature-id>`, take the selection it holds, and say so in one line. Never select again: the same tests run in every run of the feature, so a fix is proven on the tests that found the failure. The person deletes the file for a new selection.

Otherwise select as selection.md says, and write `TARGETED-REGRESSION-TESTS.md`. It is local: outside every repo, never committed.

A selection with no test: write the file with `None.`, go to step 7, and say why in the hand-over.

### 4. Run them

Run the targeted regression tests that the running stack can serve, with the command of `DEVELOPMENT.md` that runs tests by their ID and the settings of selection.md, "Run settings". A test whose feature needs a part the stack does not run is not run: the hand-over names it, with the part. Read the result of each test from the output of the run, and the evidence of each failure from the results the run keeps, as `DEVELOPMENT.md`, "Read the results", says, before the next run replaces them.

- **Every test passes:** go to step 7.
- **A part of the stack does not answer,** e.g. a refused connection or a timeout on every test of one part: stop (step 7) with the part and the command and its output. Never change the stack.
- **Failures:** go to step 5.

### 5. Fix, in rounds

Before the first fix, run the feature's own tests once, `<feature tag>`, with the command of `DEVELOPMENT.md` for the tests of one feature, and keep which fail: the baseline of the feature. Read the evidence of each targeted regression test that failed.

A round:

1. **Judge each failing test,** as fix-loop.md, "Judgement", says: a regression of the feature, a broken test, a behavior the feature changes on purpose, or not the feature's.
2. **Fix** each one that the judgement gives a fix, as fix-loop.md, "Fixes", says, one commit per fix, on the feature branch of its repo. Group the fixes by repo: before the fixes of a code repo, build the agent context of its stack, the `build-workspace-agent` skill with `repo=<code repo>`; before a fix in `<acceptance-repo>`, and before the next run, build the one of step 1 again. The build does nothing when the folder already holds it.
3. **Run again:** the targeted regression tests that ran in step 4, then the feature's own tests. A feature test that passed in the baseline and fails now was broken by a fix of this round: revert that fix, as fix-loop.md, "Revert", says, and run the feature's tests again.
4. **Done** when every targeted regression test passes, or when no failing test has a fix left to try.

At most 3 rounds. After the third round, or when a round fixed nothing, every targeted regression test that still fails stays as it is, failing: go to step 7. It does not block the feature.

### 6. Check each repo it changed

For each repo with a fix commit, run the command its `DEVELOPMENT.md` names to check a change, with the agent context of its stack. A check that fails because of a fix: revert the fix, as fix-loop.md, "Revert", says, and the test it fixed goes back to the failing ones. A check that fails without any fix of this skill, as on the default branch, is named in the hand-over, not fixed.

### 7. Hand over

Tell the developer, and nothing more:

```text
Targeted regression tests of <feature-id>: <n> selected (TARGETED-REGRESSION-TESTS.md, selected <date>)
Result: <n> pass, <n> fixed in <n> rounds, <n> still failing, <n> not run
Fixes:
- <repo> <commit7> <commit subject>: <the test> — <regression | broken test | changed behavior, source: <the scenario or the part of the feature pack>>
Test changes: <each change to a test of another feature, with the test, what changed and why> | none
Still failing:
- <the test> (<its feature tag>): <the judgement, or "not judged">. Expected: <…>. Actual: <…>. Evidence: <the screenshot or the failed calls, by path>
Not run: <each test, with the part of the stack it needs> | none
Reverted: <each fix that was reverted, with why> | none
Next: <what the developer does now>
```

- `Result:` is one line: the autonomous run of the feature flow takes it as the result of the step.
- With no failure left, `Next:` names the branches with new commits, to push with the rest of the feature. With failures left, it names the analysis of the failing tests, with this hand-over, and then this skill again: the same selection runs.
- At a stop, the first line is followed by `Stopped: <why>`, with the command that settles it.

Then write the feature state, as "Feature state" under "Inputs" says.

## Scope of the skill

- It writes only on the feature branches of the feature's repos, in `<acceptance-repo>` and `<code repos>`: the fixes fix-loop.md allows, and their tests. It never creates a branch, never switches one, and never pushes.
- The scenarios, the feature pack, the architecture, the designs and the plans are reading material: it never changes them.
- It never starts, stops or resets the local stack.
- It writes `TARGETED-REGRESSION-TESTS.md` once, and the work item, its own output entry and the last outcome in `FEATURE-STATE.md`. Both are local and never committed.
- The tests it changes belong to other features. Each change keeps the test covering its scenario, as the testing rules of the agent context say, and is listed under `Test changes:` of the hand-over, with its reason.
