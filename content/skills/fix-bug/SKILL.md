---
name: fix-bug
description: Fixes one bug with the developer, in one code repo, test first. Reads the bug report at the path given, whatever its structure, and asks for the information that is missing, not for a format. Reproduces the bug with a regression test at the lowest level that shows it, seen failing for the reason the report states, then finds the root cause with evidence. A gate after the diagnosis keeps the fix in scope (one repo, no contract, schema or migration change, no authentication, authorization or tenant isolation code, no architecture change, no existing test weakened, skipped or deleted); the developer approves the fix there, or the skill stops and hands over its diagnosis to the owner. Then it makes the smallest fix, runs every test and check, and commits the failing test and the fix, with a fix record as the body of the fix commit, on the bug branch the developer confirmed. Use when a developer takes a bug into a fix, or resumes one.
---

# Fix bug

**The definition of done: the regression test that failed for the reason the report states now passes, and nothing else broke.** Reproduce first, diagnose second, fix last. Nothing that is not reproduced gets a fix, unless the developer records an override for a bug that cannot be tested.

Be the developer's partner for one bug fix:

- read the report, the repo and the code before asking, and play back what is understood;
- back each claim about the cause with evidence: a test result, an output, a line of code with its path;
- bring each decision to the developer with options and a recommendation;
- keep the fix to the smallest change that makes the regression test pass.

The developer approves the fix at the gate and owns every decision. The coding and testing rules come from the agent context, the regression test of a bug fix included ("Testing" of the universal coding rules); the skill brings the process, not the rules.

## Inputs

- Bug report: the local path of a bug pack or of any report, a folder or a file, given in the request; `<report>` below. When it is missing, step 1 asks for it.
- Branch: a required input. Step 2 suggests it; the developer confirms it or names another, as conventions.md, "Bug branch", says.
- Feature state: `FEATURE-STATE.md` in the feature workspace folder, optional, as `references/feature-state-format.md` says; read that file before step 1. Step 1 takes from it the bug report (the bug pack of the work item) and the code repo, when the work item lists exactly one clone with the role `code repo`. Step 9, and any stop, write the work item: kind `bug`, the ID, the title and the bug pack, when it is one; and the output `Bug fix, <clone>`: its branch; `Commits`, the commits of the branch as `<first>..<last>`; and its status, `committed` once step 8 commits the fix, or `stopped`.

| File | Use |
|---|---|
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the developer approves the fix at the gate. Read it before step 3. |
| `references/fix-guide.md` | The process guidance: what a report needs, the baseline, the test level, the evidence, the root cause, the gate, the blast radius, the fix record. Read it before step 3. |
| `references/conventions.md` | IDs, the bug branch, commits, PRs, Markdown. Read "Bug branch" before step 2. |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Steps

### 1. Get the inputs

Read the feature state first, as "Feature state" under "Inputs" says. What it holds is not asked for again.

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Bug report | The path of the bug pack or the report, e.g. a folder with `bug.md` and `assets/`, or a file with the text of a ticket |
| Code repo | The local path of the repo where the bug shows, `<repo>` below |
| Material | Optional: the paths of what defines the expected behavior, e.g. a feature pack, a contract, documentation, and of the architecture of `<repo>` |

Check that each path exists. When a clone is missing, name the repo to clone, by its role for a shared repo, and ask for the path once it is cloned.

Read the bug ID and the title in the report, e.g. `id` and `title` in the frontmatter of `bug.md`. When the report has none, ask for them (conventions.md, "IDs"). A bug ID with characters other than letters, digits and `-`: propose one with only those, and wait for the developer to confirm it.

The bug must be in a feature that is done. When the developer says the feature is still in progress, say that the fix goes on its feature branch (conventions.md, "Feature branch"), and stop.

**Persona:** the one of the stack of `<repo>`, as its `DEVELOPMENT.md` shows (`conventions.md`, "Persona"). Build the agent context: run the `build-workspace-agent` skill with `repo=<repo>` in this session, as conventions.md, "One skill at a time", says. It builds nothing when the folder already holds it. The agent context gives the coding and testing rules of the fix. A build that does not finish stops the skill. A technology of `<repo>` AIE OS has no rules for: say so; its code follows the universal coding rules only.

### 2. Confirm the bug branch

Suggest the branch in `<repo>` and wait for the developer to confirm it or name another, as conventions.md, "Bug branch", says. Nothing is written before. Then:

- **A branch to continue:** switch to it and bring it up to date as "Bug branch" says. Read the report and `<repo>` as step 3 says, and play back the branch's commits. Then:
    - **Failing test commits only:** run the baseline again (step 4), the regression test included. When it still fails for the stated reason, work continues at step 5. When it passes, or fails for another reason, e.g. after the default branch was merged in, show it: the bug may already be fixed on the default branch. The developer decides how to continue.
    - **A fix commit too:** run the baseline at the last failing test commit (`git -C <repo> switch --detach <commit>`, then switch back to the branch), and work continues at step 7, the check.
- **A branch to create:** read on the up-to-date default branch. The branch is created right before the first write, whichever step makes it.

### 3. Read and play back

Read `CLAUDE.md` or `AGENTS.md`, `README.md` and `DEVELOPMENT.md` of `<repo>` when they exist: the test, lint and scan commands, the test setup, the conventions. Then read the report, every file it holds, `bug.md` first when there is one, images and logs included, and the sources of the expected behavior when given.

Check the reported version against `<repo>`: that it exists there, and that the evidence matches its code, e.g. the files and lines of a stack trace. A mismatch is a question for the developer: which code ran when the bug occurred.

Play back in a few lines: the observed behavior, the expected behavior and its source, the steps and their start, the environment and version, what is missing, and conflicts (quote both sides). Ask for what reproduction needs and the report does not give, as fix-guide.md, "What a report needs", says: the information, never a format. Get a correction or a yes before going deeper.

When the expected behavior has no source and is not plain correctness, it is a change request, not a bug: say so, name its owner, e.g. the Product Manager, and stop.

### 4. Reproduce with a failing test

1. Run the baseline, as fix-guide.md, "Baseline", says: the repo's tests and checks, once, before anything changes. Record what already fails.
2. Choose the test level as "Testing" of the agent context says and fix-guide.md, "Test level", explains. When the level is not obvious, propose it with a recommendation; the developer decides.
3. Create the branch when it is new, as conventions.md, "Bug branch", says. Write the regression test, named after the behavior that must hold: it follows the steps to reproduce through the chosen interface and asserts the expected behavior.
4. Run it. It must fail, and its failure must show the observed behavior of the report (fix-guide.md, "Evidence"). A setup failure, an import error or a missing fixture reproduces nothing: correct the test, not the code.
5. When it passes, this test does not reproduce the bug: try another start, or the next level up within `<repo>`. When the report lacks what reproduction needs, ask for it. When the bug shows only on the whole system, across repos, it needs an acceptance test: stop and hand over (step 9) to the owner of the acceptance tests. When nothing reproduces the bug, stop and hand over (step 9) what was tried, at which level, with which result, and what is missing, for the reporter. A test that did not reproduce the bug is not committed: remove it, and name it in the hand-over.
6. Show the developer the test and its failure. Apply their changes, and commit the test alone after their explicit yes, as conventions.md, "Bug failing test commit", says.

When the developer decides the bug cannot be tested, as "Testing" of the agent context allows, record the override with its justification for the fix record, and continue at step 5 with the evidence the report gives: there is no regression test and no failing test commit. The gate shows the override.

### 5. Find the root cause and pass the gate

Trace from the failing test to the cause, as fix-guide.md, "Root cause", says, with evidence for each step. When the cause is not found, stop and hand over (step 9) what was ruled out.

Check the fix the cause needs against the gate (fix-guide.md, "The gate"). Then show the developer:

- the reproduction: the test, its level and its failure;
- the root cause, with its evidence;
- the proposed fix: the files and what changes in each. A change to the regression test of this branch, e.g. when the root cause shows it asserts a wrong value, is part of the proposal, with its reason;
- the unit test that pins the cause, or why there is none (fix-guide.md, "Test level");
- the blast radius (fix-guide.md, "Blast radius");
- what the baseline could not run, and the static checks that cannot run here (fix-guide.md, "Baseline");
- the follow-ups found so far, each with its owner;
- the gate: each condition and whether the fix meets it.

**In scope:** settle every open choice of the proposal first, e.g. between two ways to handle a message or the text of a log line, each as a question with options and a recommendation. Then wait for the developer's explicit yes on the proposed fix. A change to the proposal is shown again.

**Out of scope:** stop and hand over the diagnosis (step 9), with what puts the fix out of scope and the owner of the change, as fix-guide.md, "The gate", names it.

### 6. Fix

When a unit test pins the cause (fix-guide.md, "Test level"), write it first, see it fail for the cause found, show it, and commit it after the developer's explicit yes, as conventions.md, "Bug failing test commit", says. Then make the change the developer approved, following the coding rules of the agent context and the patterns of `<repo>`. Solve the root cause, not the symptom. Code around the fix that breaks a rule of the agent context stays as it is, e.g. a function without type annotations: name it as a follow-up. Anything beyond the approved fix, e.g. a refactoring, a second bug, a data repair, is not done: note it as a follow-up for the fix record.

### 7. Check

1. Run the regression test and any unit test that pins the cause: each passes. With an override there is none: skip this item.
2. Run every test, lint and scan of the baseline: each passes, or fails exactly as in the baseline. Never change a test that already failed there. A static check the repo or the rules name that cannot run here goes under `Not checked:` of the fix record, with the reason.
3. A new failure: the fix is not done. Correct it within the approved fix, or, when that needs more than the developer approved, go back to the gate with the new evidence.

### 8. Commit the fix

Write the fix record, as fix-guide.md, "Fix record", says, and commit the files of the fix alone, with the message conventions.md, "Bug fix commit", names and the fix record as its body, a trailer only after it. Pass the message on standard input:

```bash
git -C <repo> add -- <files of the fix>
git -C <repo> commit -F - -- <files of the fix>
```

### 9. Hand over

Tell the developer:

- **When fixed:** the branch and its commits, local; the regression test and its level, or the override; the PR title and description, as conventions.md, "Bug PR title" and "Bug PR description", say; the follow-ups and the gaps for other owners, each with its owner; what was not checked.
- **When stopped:** where it stopped and why, the evidence, the root cause when found, what puts the fix out of scope, and the owner of each next step. A failing test commit stays on the branch: it is the reproduction, for the owner who takes the fix on.

Then write the feature state, as "Feature state" under "Inputs" says.

## Scope of the skill

- The report, the sources of the expected behavior, the architecture and the files of the agent context are reading material: the skill never changes them. A correction they need goes to their owner.
- The skill writes only in `<repo>`, on the bug branch: the regression test, a unit test that pins the cause, and the fix. A test committed before the bug branch is changed only as the gate allows: it keeps covering its scenario.
- The person clones repos, pushes and opens PRs.
- Besides that, it writes only the work item, its own entries and the last outcome in `FEATURE-STATE.md` of the feature workspace folder ("Feature state" under "Inputs"), never committed.
