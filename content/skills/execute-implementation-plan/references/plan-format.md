# Plan Format

How the plan of one repo is written: the implementation plan of a code repo, or the acceptance test plan of the acceptance tests repo. The `create-implementation-plan` and `create-acceptance-test-plan` skills hand this file by path to the writer of one plan, a subagent per plan or, in an agent that cannot start subagents, the session itself, with the absolute path of `<repo>`, the feature ID, the branch and, on a revisit, the number of the last complete task. Follow it as written.

When the dispatch says the plan is an acceptance test plan, the section "Acceptance test plan" changes what it names. Read that section before writing.

## Overview

Write the implementation plan for an engineer who has not seen this codebase or this design. Assume they write idiomatic code in the project's language once they know the exact interface and the exact test, and that they will make a reasonable choice wherever the plan leaves one open. What they cannot know is what was decided: which files, which names and signatures, which values from the design, which tests prove each task. Document those. Give them the whole plan as bite-sized tasks. DRY. YAGNI. TDD. Frequent commits.

## Inputs and output

- The design is the BC design, `docs/plans/<feature-id>-design.md` in `<repo>`. Read it and every file it names by path.
- The plan is saved to `docs/plans/<feature-id>.md` in `<repo>`.
- When the dispatch gives a design path and a plan path, use those paths here and in the frontmatter and the header of the plan.
- One plan per repo. The BC design is one subsystem: do not split it into several plans.
- Verification commands come from `DEVELOPMENT.md` of `<repo>`. When the `Constraints` of the BC design decide a command that `DEVELOPMENT.md` lacks, Task 1 writes it there. In a repo with no commits, Task 1 creates the skeleton and the whole `DEVELOPMENT.md` from the decisions.
- A provider with a hand-written contract file gets a task that proves the code matches the file, with the command from `DEVELOPMENT.md` or the one the BC design decides.
- Write only the plan. Do not create a branch and do not commit. Do not ask for an execution method and do not start one: the developer reviews the plan after the reply.

## File Structure

Before defining tasks, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure - but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.

This structure informs the task decomposition. Each task should produce self-contained changes that make sense independently.

## Task Right-Sizing

A task is the smallest unit that carries its own test cycle and is worth a
fresh reviewer's gate. When drawing task boundaries: fold setup,
configuration, scaffolding, and documentation steps into the task whose
deliverable needs them; split only where a reviewer could meaningfully
reject one task while approving its neighbor. Each task ends with an
independently testable deliverable.

## Step Granularity

**Each step is one action with a checkable result:**

- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step

## Plan Document Header

**Every plan MUST start with this frontmatter and this header.** `persona` is the persona of the stack of `<repo>`, as `conventions.md`, "Persona", says, e.g. `typescript-backend-developer`: the agent context the code of this plan is written under. Take it from the personas AIE OS lists; when none fits the stack, `developer`. Replace `<feature-id>`, `<repo name>`, `<feature-branch>` and `<feature-ref>` with their values, as `conventions.md`, "Version control", says, e.g. `feature/PROJ-123-E12-F03-customer-credit-limit` and `PROJ-123 E12-F03` with a ticket:

```markdown
---
feature: <feature-id>
repo: <repo name>
branch: <feature-branch>
design: docs/plans/<feature-id>-design.md
persona: <persona>
status: draft
---

# [Feature Name] Implementation Plan

> **For agentic workers:** execute this plan with the `execute-implementation-plan` skill, in a session started in the feature workspace folder, task by task. Steps use checkbox (`- [ ]`) syntax; execution does not tick them, its record is `## Evidence`.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

**Design:** docs/plans/<feature-id>-design.md [the plan argues from the design, so the
design travels with it; executors read both]

## Global Constraints

[The `Constraints` of the BC design and its project-wide requirements —
version floors, dependency limits, naming and copy rules, platform
requirements — one line each, with exact values copied verbatim from the
design. Every task's requirements implicitly include this section.]

Commit messages: `<feature-ref>: <outcome>`. Stage files by path.

Contract: [the Contract block, see below]

## Review Focus

[The five input classes or failure modes the design implies but no task's
tests exercise that are most likely to bite a person using this software
— one line each, naming the input or condition and the behavior a
reasonable person would expect, most likely first. The design is a vision
document: it says what the software must do, not everything it will
meet, and its silence on an input is not permission for that input to
break the program. Write the list here, once, with the design in front of
you. Then, for each line, add the test that pins it to the task that
owns the code, in that task's own step style.]

## Evidence

## Rulings

---
```

`## Evidence` and `## Rulings` stay empty: execution fills them. They sit before `### Task 1`. No section comes after the last task.

### The Contract block

Global Constraints hold one Contract block, with this wording:

`Contract: <what this repo provides, as the Contract section of the BC design lists it>. A change beyond what the Contract section agrees is a side effect outside this repo: no ruling; commit <feature-ref>: WIP task <n>, contract change; write Stop: contract — <what> — <why> to the ledger and to ## Rulings; report.`

The block reads `Contract: None.` when the repo provides nothing.

## Task Structure

Each task heading is `### Task <n>: <outcome>`, with the English word "Task". The lines `Implements:` and `Applies:` come before `Files:`.

````markdown
### Task N: [Outcome]

Implements: [the part of the feature pack this task implements, quoted or linked]
Applies: [the decisions of the BC design it applies, e.g. D1, D3]

**Files:**
- Create: `exact/path/to/file.ts`
- Modify: `exact/path/to/existing.ts:123-145`
- Test: `tests/exact/path/to/file.test.ts`

**Interfaces:**
- Consumes: [what this task uses from earlier tasks — exact signatures]
- Produces: [what later tasks rely on — exact function names, parameter
  and return types. A task's implementer sees only their own task; this
  block is how they learn the names and types neighboring tasks use.]

- [ ] **Step 1: Write the failing test**

```typescript
test("specific behavior", () => {
  const result = fn(input);
  expect(result).toEqual(expected);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/path/file.test.ts -t "specific behavior"`
Expected: FAIL with "fn is not defined"

- [ ] **Step 3: Implement `fn(input: InputType): ResultType` in `exact/path/to/file.ts`**

One line on the approach when the signature and the test leave a choice
(which library call, which data structure); a code block only for an
algorithm they do not determine.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/path/file.test.ts -t "specific behavior"`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/file.test.ts src/path/file.ts
git commit -m "<feature-ref>: <outcome>"
```
````

## What a Step Contains

A step is done when the implementer can write exactly one reasonable thing
from it. That is the whole requirement: unambiguous, not complete. Each kind
of step carries what makes it unambiguous and nothing more:

- **A test step:** the test's name and its assertions, as code, with the
  design's exact values in them.
- **A code step:** the exact signature (name, parameters, return type), the
  file it lives in, and the specific values the design pins. The implementer
  writes the body. A body appears only for an algorithm the signature and
  tests do not determine, or for exact copy the design fixes.
- **A verification step:** the command to run and the output that means it
  passed.
- **A reference to another task:** that task's Interfaces block says what
  to use; the plan does not repeat that task's code.

A plan is the set of decisions the implementer cannot make alone. A plan
longer than the code it describes has written the code instead. Lines that
decide nothing ("TBD", "handle edge cases", "add appropriate validation",
"write tests for the above", a type or function no task defines) are the
opposite failure, and the self-review catches both.

## Self-Review

After writing the complete plan, look at the design with fresh eyes and check the plan against it. This is a checklist you run yourself — not a subagent dispatch.

**1. Design coverage:** Skim each section/requirement in the design. Can you point to a task that implements it? List any gaps.

**2. Step scan:** Every step must let the implementer write exactly one reasonable thing, and no step may carry more than that: a line that decides nothing is a gap, a function body the signature and tests already determine is a transcript. Fix both.

**3. Type consistency:** Do the types, method signatures, and property names you used in later tasks match what you defined in earlier tasks? A function called `clearLayers()` in Task 3 but `clearFullLayers()` in Task 7 is a bug.

**4. Review Focus:** For each input class or failure mode the design implies, is there a task whose tests exercise it? The five uncovered ones most likely to bite a person go in the Review Focus section, and each line there gets its test added to the owning task. An empty section means you checked and found none, not that you skipped the check.

**5. Proportion:** Compare the plan's length to the design's. A plan several times longer than the design it implements is a transcript of the program, not a plan. If code blocks are most of the document, replace bodies with signatures, test names and assertions, and check that each step is still unambiguous.

**6. Format:** The frontmatter and the header are complete. Global Constraints hold the commit message line and the Contract block. `## Evidence` and `## Rulings` are empty and sit before `### Task 1`. Each task has its `Implements:` and `Applies:` lines. No section comes after the last task.

If you find issues, fix them inline. No need to re-review — just fix and move on. If you find a design requirement with no task, add the task.

## Acceptance test plan

When the dispatch says the plan is an acceptance test plan, this section changes the format above. What it does not name holds as written.

The acceptance tests prove the acceptance test scenarios from outside the product, each through its entry point, on the local stack. The product is expected to hold the behavior: a test is expected to pass the first time it runs. The plan writes one test per scenario and runs them all. A test that fails for a reason other than its own code is a result: it is recorded with its evidence, and the run goes on. Analysing the results and fixing what they show is not the plan's: once the fixes are in, a revisit of the plan adds a new final check that runs the tests again.

### What changes

- **The design** is the test design, `docs/plans/<feature-id>-design.md` in `<repo>`. Read it and the files its `## Reading material` names: the scenarios, `DEVELOPMENT.md` and the harness, the screens and the API contract documents. Their paths are relative to the feature workspace folder, the parent folder of `<repo>`. The clones of the code repos are listed so that no task changes them: write no test from their code.
- **The header.** The title is `# [Feature Name] Acceptance Test Plan`. `branch` is the branch the dispatch gives. The frontmatter adds `scenarios-commit: <commit>` between `design` and `persona`; `create-acceptance-test-plan` fills it when the developer approves the plan. **Tech Stack** names the harness. The **Goal:** line starts with `Acceptance tests`, e.g. `Acceptance tests of the 4 automated scenarios of E12-F03, on the local stack.`
- **No failing test first.** A task writes the tests of its batch, runs them and expects a pass. The steps "Write the failing test" and "Run it to make sure it fails" do not apply.
- **The scenarios are the boundary.** One test per automated scenario, with the values the scenario names, in plain test code in the technology of the harness. No test for a not-automated case, and none beyond the scenarios.
- **A task per batch, not per scenario.** The test design puts the automated scenarios in batches: 3 to 6 scenarios whose tests share a test file and its fixtures. Fewer than 3 only when no other scenario shares that file. A batch is the unit of "Task Right-Sizing": one implementer writes its tests, one command runs them, one reviewer checks its diff. A task per scenario starts a fresh implementer and a fresh reviewer for each test, and each of them reads the same harness and the same test file again.
- **Predict no result by running.** Run no test and no tool while writing the plan. An expected result comes from `DEVELOPMENT.md`, the documentation of the tool or a decision of the test design.
- **No task changes `DEVELOPMENT.md`, the harness, the scenarios or the product.** A command the test design decides is used as the design gives it.

### Tasks

- **Task 1: The local stack runs the feature.** One step per address of the test design's reading material: the command and the output that means the address answers. Use the health check that `DEVELOPMENT.md` gives for the address, with the result it expects. When it gives none, use `curl -s -o /dev/null -w '%{http_code}\n' <address>`, expected to print a status code other than `000`, which curl prints when nothing answers. It has no `Files:` block and no commit step.
- **One task per batch of the test design,** in the structure below. The batches come in the order of their first scenario, and the scenarios of a batch in the order of the scenarios. Each automated scenario is in exactly one task. The task carries the steps of each of its scenarios and where each entry point is described, so its brief stands alone: an implementer and a reviewer see only the brief.
- **The last task: Final check.** It has no `Files:` block and no commit step. Its three steps:
    1. Run the command that runs the acceptance tests of the feature. Expected: every test of the feature runs, and every test that fails or is skipped is a failing test the plan records. Name no count: one test can give several results.
    2. Run the command `DEVELOPMENT.md` names to check a change. Expected: passes.
    3. Run `git diff --stat <scenarios-commit> -- <scenarios>`, with the placeholder `<scenarios-commit>` left in the command, never replaced by a commit: execution takes it from the plan's frontmatter, the commit of the repo when the plan was last approved, so the step holds after a revisit. Expected: no output, or output that this task records in its own `Scenarios changed (Task <n>):` line. `<scenarios>` is the path of the scenarios from the repo root.
- `Implements:` of Task 1 and of the last task reads `every automated scenario of the feature`.

A batch task, here with two scenarios; a batch holds 3 to 6:

````markdown
### Task N: [Batch name, as the test design names it]

Implements: the scenarios "[scenario name]", "[scenario name]"
Applies: [the decisions of the test design it applies, e.g. D1 to D6]

**Files:**
- Create: `exact/path/to/new/folder/index.ts` [only what `DEVELOPMENT.md` requires for a new folder or package in the layout of the harness]
- Test: `exact/path/to/file.spec.ts`

**Interfaces:**
- Consumes: [the fixtures and helpers of the harness and of earlier tasks — exact names]
- Produces: [the fixtures and helpers later tasks rely on — exact names, and what each gives]

#### Scenario "[scenario name, exactly as the scenarios write it]"

**Scenario:** [the steps of the scenario, copied from the scenarios word for word, as a quote]

**Entry point:** [UI or API, with the screen or the operation, and the path of the screens or of the API contract document that describes it]

- [ ] **Step 1: Write the test `"test name"` in `exact/path/to/file.spec.ts`, after `"test before"`**

```typescript
test("test name", async ({ fixture }) => {
  // ...
  expect(/* ... */);
});
```

[The name of the test, its data, its action through the entry point and its assertions, as code, with the exact values of the scenario. When the test design orders the tests of the file, the step title names where the test goes: after the test that comes just before it in that order, one in the file or written by an earlier step or task, or first in the file. The implementer puts the test there, not at the end of the file. Without that order, the title ends at the file. A fixture or a helper that the test needs and the harness lacks is written in this step, in a file of the tests of the feature that the test design decides, never in a file of the harness.]

#### Scenario "[scenario name]"

**Scenario:** [...]

**Entry point:** [...]

- [ ] **Step 2: Write the test `"other test name"` in `exact/path/to/file.spec.ts`, after `"test name"`**

[...]

- [ ] **Step 3: Run the tests of the batch**

Run: `[the command that runs the tests of this batch only, from the batch line of the test design]`
Expected: PASS for each test. A failure is judged as the Failure judgement block says.

- [ ] **Step 4: Check the change**

Run: `[the command DEVELOPMENT.md names to check a change]`
Expected: passes.

- [ ] **Step 5: Commit**

```bash
git add exact/path/to/file.spec.ts
git commit -m "<feature-ref>: acceptance tests, [batch name]"
```
````

The `#### Scenario` headings carry no word "Task": they stay inside the brief of their task.

### Global Constraints

Global Constraints hold, in this order: the `Constraints` of the test design, one line each; the commit message line; `Contract: None.`; and the six blocks below. Copy the blocks with their wording. Replace only the `{{...}}` placeholders. A placeholder in angle brackets is filled by execution, and stays.

```markdown
Commit messages: `{{feature-id}}: acceptance tests, <batch name>`, for the commit of a task. Stage files by path.

Contract: None.

Baseline commands: `{{the command DEVELOPMENT.md names to check a change}}`. Execution runs only this command before Task 1. The acceptance tests run in the tasks.

Test cycle: a task writes the tests of the scenarios of its batch, runs them with one command and expects a pass. No failing run comes first: the product is expected to hold the behavior. A task runs only the tests of its batch, never the whole suite: the tests of the feature run together in the last task. While it writes the tests, a task checks only the files it changes, with `{{the commands DEVELOPMENT.md gives to lint and format one file, or "no check per file" when it gives none}}`. It runs `{{the command DEVELOPMENT.md names to check a change}}` itself once, after the tests of its batch ran and before its commit, never once per test. A fix, in a task or after a review, changes the test, runs the tests it changed again, and runs the check of a change again before its commit. A test that fails for a reason other than its own code is recorded, not fixed: this plan writes and runs the tests, and the analysis of what fails is a later step. Wherever the methods ask for the whole suite or a green suite, e.g. in a fix after the final review, the suite is the tests of the feature, run with the command of the first step of the last task, never the tests of other features, and a green suite means no failure outside the failing tests the plan records.

Check tasks: Task 1 and the last task change no file and have no commit. In both methods the executor runs their steps itself and compares each output with its `Expected:` line, with no implementer, no reviewer and no `task-done`. `<scenarios-commit>` in a step is the `scenarios-commit` of the plan's frontmatter. When every step matches, it writes `Task <n>: complete (checks: <command> → <result>; <command> → <result>)` to the ledger, one pair per step. A wrong test that the last task finds is fixed as the Failure judgement block says: by the executor in the inline method, by one implementer with its task review in the subagent method. The last task then runs again from its first step.

Scenarios: the tests prove the scenarios of `{{the path of the scenarios from the repo root}}` as written. No ruling changes what a scenario asserts: its values, its entry point or its expected result. No test is added beyond the scenarios. A case the scenarios lack, one a review asks for or sets aside included, gets no test and no ruling: the executor writes `Scenario to consider: <case>` to the ledger and to the plan's `## Rulings` in the same message, and the hand-over lists it, for the developer. No task changes the scenarios, the harness, `DEVELOPMENT.md` or the product.

Failure judgement: a failing test is judged once, to tell a wrong test from every other failure. The test is ruled out first: its locators, waits and data hold, and the evidence shows the answer of the product at the entry point, on the screen or in the request and the response. When the harness keeps neither, repeat the action of the test through the harness and record the request and the response. The code of the product is not read. Take the first case that fits:

- A wrong test, e.g. a locator, a wait or its own data: fixed in its task and run again, before its commit. A test that an earlier task committed: fixed with a ruling, in a commit `{{feature-id}}: acceptance tests, fix <scenario name>`. A test fix that needs a choice: a ruling, when the choice leaves what the scenario asserts unchanged. One test gets at most three attempts: a third attempt without progress makes it the last case below.
- The local stack, the harness or the test data out of reach: nothing answers, e.g. a refused connection, a timeout, or a step of Task 1 whose output differs from its `Expected:` line. An answer the scenario does not expect, an error status included, is the last case below: `Stop: local stack — <what does not answer> — <the command and its result>`. Execution never starts, stops or changes the local stack. Settled by the developer, who brings the local stack up as `DEVELOPMENT.md` says. Execution then runs again. A task that stopped with a WIP commit keeps its WIP tests, runs them again and skips its commit step when nothing is left to commit.
- Any other failure: the product does not do what the scenario says or answers other than its API contract, the scenario contradicts the screens or the API contract or cannot run through its entry point as written, the scenario depends on behavior the scenarios and the screens leave open, or a third attempt at the test made no progress. No stop and no ruling: the test stays as the scenario says, failing. The task records it as the Failing test report block says, commits and is complete, and the run goes on. The test of a recorded failing test that still fails gets no new number: it gets a `still fails` line, as the Failing test report block says, and its task names that failing test in its completion line or its `checks:` line. Which of these it is, and its fix, belong to the analysis of the results.

The last task runs every step. A test that fails or is skipped in its first step and is not a recorded failing test (Failing test report) is judged as above, a skipped test as a failing one: a wrong test is fixed and the last task runs again from its first step; any other failure is recorded, and the step then matches. Output from its git check means the scenarios changed since the plan was approved: the executor writes `Scenarios changed (Task <n>): <the output>`, with `<n>` the number of the last task, to the ledger and to the plan's `## Evidence` in the same message, and the step then matches.

An implementer subagent reports failing tests as DONE_WITH_CONCERNS, with one line of the Failing test report block per failing test in its report file, and a stop as BLOCKED, with its reason. It writes neither to the ledger nor to the plan.

Failing test report: the executor writes a failing test to the ledger and to the plan's `## Evidence` in the same message, numbered in the plan: `Failing test <k>: "<scenario name>". Test: <the test and its file>. Entry point: <UI and the screen, or API and the operation>. Expected: <what the scenario says, with its values>. Actual: <what the product did, or what each attempt tried>. Evidence: <a screenshot, or the request and the response>.` In the subagent method the executor writes each line when the implementer reports it, then goes on to the task review, which checks that the test is not wrong. The evidence step puts it after the completion line of its task. No commit stages the plan. The completion line of its task names each failing test of the batch. In the inline method the executor appends that line itself, since `task-done` records only a passing run: `Task <n>: complete (commits <base7>..<head7>, tests: <command> → 2 failed, failing tests <k>, <m>)`. In the subagent method the line reads `Task <n>: complete (commits <base7>..<head7>, review clean, failing tests <k>, <m>)`. With one failing test it reads `failing test <k>`. A failing test found outside its own task, in the last task or in a fix after the final review, is recorded the same way, with no completion line of its own: the last task names it in its `checks:` line. A recorded failing test is a `Failing test <k>:` line of `## Evidence` with no later closing line for it; a `Product bug <k>:` line, from a plan written with an earlier version, counts the same. A new failing test takes the next number after the highest of both, also when its test failed before under a number that is closed now. When a later run finds the test of a recorded failing test still failing, the executor writes `Failing test <k>: still fails (Task <n>). Test: <the test and its file>. Actual: <what the product did in this run>. Evidence: <...>` the same way: it does not close the failing test, and its analysis reads its first line with its latest `still fails` line. A closing line keeps the prefix of the line it closes, e.g. `Product bug <k>: passes (...)`, and is written the same way: `Failing test <k>: passes (<command> → <result>)`, when any later run finds the test of a recorded failing test passing; `Failing test <k>: removed (Task <n>)`, when Task <n>, whose `Implements:` line names failing test <k>, removes its test; a `fixed` line, from an earlier version, closes too. A task whose `Implements:` line names failing test <k> and that changes or renames its test closes it with `passes` once its test passes. The hand-over lists, by number and scenario, every recorded failing test, and the `Scenarios changed (Task <n>):` line of the last task, when it wrote one. While a failing test is recorded or that line is there, its `Next:` line names as the next step the analysis of the failing tests and the changed scenarios that `## Evidence` of the plan records, in place of the push and the PR, which come after the analysis.
```

### Review Focus

`## Review Focus` lists what the test runs do not prove and the final reviewer checks deliberately, one line each, most likely first. Name the scenario and the risk, e.g.:

- a test that checks less than its scenario, or more;
- a test that leaves the entry point of its scenario;
- a value other than the one the scenario names;
- a test that depends on the data of another test;
- a fixed sleep where the harness offers a wait;
- a tag `DEVELOPMENT.md` does not require, or a requirement ID in a test.

No test is added for a line of this section.

### Self-review

The checks of "Self-Review" hold, with these changes:

- **Design coverage** reads the scenarios too: each automated scenario is in exactly one task, the batch the test design gives it, and no not-automated case is in one. A batch holds 3 to 6 scenarios, fewer only when no other scenario shares its test file. The batches come in the order of their first scenario.
- **Review Focus:** no test was added for a line of the section.
- **Format:** Global Constraints hold `Contract: None.` and the six blocks, with every `{{...}}` placeholder replaced. Task 1 checks each address. Each batch task has one run step for its tests, one check step and one commit. When the test design orders the tests of a file, each step that writes a test names where it goes. The last task is the final check.

### A revisit

"A revisit" holds, with these changes:

- New work goes into new batch tasks, as the test design batches it: a scenario the test design adds; a changed, renamed or removed scenario whose task is complete, whose test changes to the scenario as written, is renamed after it or is removed; a committed test that the test design decides to fix. One task can hold several of these when their tests share a test file.
- A task of a plan written with an earlier version, one task per scenario, counts as a batch of one scenario. A complete one stays as it is. One that is not complete gets the step "Check the change" before its commit.
- A task that changes, renames or removes the test of a recorded failing test (Failing test report) names it in its `Implements:` line, e.g. `Implements: the scenario "A new credit limit is saved"; failing test 2`.
- Failing tests to run again, with no change of the test design, add no task other than the final check of the last bullet.
- In Global Constraints, the six blocks take the wording of this section, with their placeholders replaced, also in a plan written with an earlier version. The Constraints lines follow the test design, the commit message line and `Contract: None.` stay, and a Baseline block that execution wrote (`These tests fail on the base branch: ...`) stays as it is.
- The final check stays the last task, in the wording of this section. When the earlier final check is complete, add a new one after the new tasks. A final check that is not complete is written again in that wording, moves after the new tasks and takes the next number: the one exception to "Renumber nothing".

## A revisit

When the dispatch gives k, the number of the last complete task, the plan exists and execution has started:

- Tasks 1 to k are complete. Keep their headings, text and interfaces verbatim.
- Keep `## Evidence` and `## Rulings` verbatim.
- Renumber nothing.
- A task stopped with a WIP commit keeps its number and gets, as its first step, what to do with the WIP code: keep it, change it or revert it, as the BC design decides.
- Plan only the remaining work.

## Reply

Save the plan, self-review it, and reply with the plan path and the self-review result. Nothing else.
