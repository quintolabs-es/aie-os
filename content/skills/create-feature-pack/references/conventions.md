# AI SDLC Conventions

Shared by the AI SDLC skills and the review skills of AIE OS. Each skill that uses it holds its own copy in its `references/`; the copies are the same. A skill that asks for inputs, builds the agent context or reads its files, names IDs, branches or commits, or writes Markdown follows this file.

## Inputs

A skill never assumes where an input lives in another repo or how its folders and files are named there.

- Every skill starts by asking for the local path of each required input, except the feature workspace folder: the folder the agent starts from. It checks that each path exists, never how its folders are named. An input the feature state holds is not asked for ("Feature state"). `create-implementation-plan` searches the feature workspace folder first, as below, and asks only for what it did not find. `execute-implementation-plan`, given no plan path, lists the plans in `docs/plans/` of the clones in the folder, and runs none before the person picks.
- When a path does not exist, it names the repo to clone, a shared repo by its role, e.g. the requirements repo, the architecture repo or the acceptance tests repo, and asks for its local path once it is cloned. It never clones. The optional paths of a review skill are not such inputs: a listed path that does not exist is handled as `review-target.md` says.
- Everything else comes from the content at the given paths. Inside a feature pack folder, a skill reads `feature.md`, `mockup.html` and `assets/` by name; inside a bug pack folder, every file it holds, `bug.md` first when there is one. It never reads the folder's own name or its parents. The acceptance test scenarios are written at `scenarios/<feature-id>.md` in the acceptance tests repo; a skill that reads them asks for their path, or takes it from the feature state.
- IDs, slugs and branches are never derived from folder names.
- Before it asks, `create-implementation-plan` searches the feature workspace folder. It never uses an input that the search found before the person confirms it. A clone is a git repo directly in the feature workspace folder. A shared clone is the clone that plays the role of the requirements repo, the architecture repo or the acceptance tests repo: the skill asks the person which clone plays each role, or names its guess and asks the person to confirm it. A code repo candidate is any other clone. The feature pack is the folder in the clone of the requirements repo whose `feature.md` has the given ID in its `id:` field. The architecture input is the root of the clone of the architecture repo; the skill picks the documents when it reads the architecture. When a search finds nothing, or more than one match, the skill asks for that input.
- Code repos and the acceptance tests repo are cloned inside the feature workspace folder. `create-implementation-plan` and `create-acceptance-test-plan` check this: the execution of a plan runs from the feature workspace folder and takes the repo of the plan as a clone directly in it.

## IDs

The epic ID, the feature ID, the bug ID and the ticket key, the slug, and how a given ID is matched, are in the version control rules of the agent context ("Version control"). The skills add one ID of their own:

| Item | Format | Example |
|---|---|---|
| Requirement | `R-<n>` inside `feature.md` | `R-3` |

Write an ID as the `id:` field of `feature.md` writes it.

A requirement is defined by a top-level list item `- R-<n>: <requirement>` under `## Requirements not in the mockup` in `feature.md`. Numbers start at 1, with no leading zeros. Once merged, an ID stays stable: a new requirement gets a new number.

## Folders and files

| Item | Rule |
|---|---|
| Feature pack | A folder in the requirements repo with the artifacts the feature needs: `mockup.html`, `feature.md`, `assets/`. Its path is given by the person. A feature of no epic has its pack where the requirements repo keeps the features of no epic, e.g. `epics/epic-0-no-epic/features/<nn>-<slug>/`. |
| Bug pack | A folder with `bug.md` and `assets/`, wherever the person keeps it. Its path is given by the person. A skill that reads it assumes no structure: it asks for missing information, not for a format. |
| Acceptance test scenarios | `scenarios/<feature-id>.md` in the acceptance tests repo, one file per feature. |
| Acceptance tests | In the acceptance tests repo, where its `DEVELOPMENT.md` lays out the tests and the acceptance test plan puts them. A feature writes its acceptance test scenarios, its test design, its acceptance test plan and its acceptance tests in the acceptance tests repo. A feature that needs a change to the acceptance test harness or the local stack treats that repo as a code repo for that change, with an implementation plan of its own, as "Plans" says. For all other work it is reading material. |
| Feature workspace folder | One per feature or bug, created by each person who starts work on it, e.g. `customer-credit-limit-workspace/`. It is the scope of the agent context: the agent starts from it, and the agent context built there applies to that feature only, so several features run in parallel, one folder and one session each. Inside one folder, one skill runs at a time ("One skill at a time"). Holds the repos the feature needs, cloned there when a step first needs them, by an autonomous run or by the person, and the generated agent context. A bug gets one too, e.g. `PROJ-1234-workspace/`, and so does a PR review, e.g. `sample-service-pr-42-review/`, with the clone of the PR's repo. |
| Agent context | Generated in the feature workspace folder by the `build-workspace-agent` skill: for Claude, `CLAUDE.md` and the rules in `.claude/rules/aie/`; for Codex, `AGENTS.md`, which holds the rules; the templates of the rules in `.aie-os/templates/` when the persona has templates, e.g. the architecture templates in `.aie-os/templates/architecture/`; and `.aie-os/context.json`, the record of the build. The agent context check reads `.aie-os/context.json`: `contract`, `2`; `agents`, the agents it was built for, `claude` and `codex`; `rules`, what the persona gives this agent context (`coding`, `architecture`, `product`, each `true` or `false`); `selection.persona`; the technologies in `selection.languages`, `selection.application-types`, `selection.frameworks` and `selection.technologies`, and the surfaces in `selection.surfaces`; `layers`, the knowledge base layers it took; and `files`, the files of the build, each of which must exist. `build-workspace-agent` checks `rules` and the technologies to decide whether the folder already holds a selection; a skill that reads the rules checks `rules`, never the name in `selection.persona`: AIE OS adds personas without a change to the skills. The name says only which persona the folder holds. A record without `rules` comes from a build before AIE OS 1.3.0: it counts as an agent context without the architecture rules, with the coding rules when it has technologies, and the next build replaces it. A missing or unreadable record, or a missing listed file, counts as no agent context. So does a record whose `agents` does not hold the agent of this session, `claude` for Claude Code or `codex` for Codex. Self-contained: once built, it depends on nothing outside it. For Claude, when the folder sits inside another git repo, the build also sets `autoMemoryDirectory` in `.claude/settings.json` to `<folder>/.claude/autoMemory`, so the folder keeps its own auto memory; for Codex, it sets `project_doc_max_bytes` in `.codex/config.toml`, so that Codex reads the whole `AGENTS.md`. The other settings are kept. |
| Persona | What the agent context of a task holds, chosen when it is built. Each skill works out the persona its case needs and builds it, as "One skill at a time" says. The persona of product work is `product-manager`; of architecture work, `architect`; of code work, and of the design and the plan of one repo, the persona of the stack of that repo, as its `DEVELOPMENT.md` shows, e.g. `typescript-backend-developer` or `vue-frontend-developer`; of the work that spans the stacks of several repos, their split, their contract and their order, `stack-agnostic-tech-lead`, which holds the rules every stack shares and none of a stack. When AIE OS has no persona for a stack, `developer` with that stack's technologies. `list-options` of AIE OS lists what exists. |
| Feature state | `FEATURE-STATE.md` in the feature workspace folder: optional, never committed, as "Feature state" says. |
| Repo guide | `DEVELOPMENT.md` in `<repo>`, the repo's own guide, required by the rules of AIE OS. The skills read it when present. |
| Feature design | `<feature-id>-feature.md` in the feature workspace folder. A working document of implementation planning, never committed: the split between the repos, the contract and the decisions that hold in every repo. |
| BC design | `docs/plans/<feature-id>-design.md` in `<repo>`, never committed: the decisions of one code repo for the feature, which its implementation plan is written from. |
| Test design | `docs/plans/<feature-id>-design.md` in the acceptance tests repo, never committed: the decisions of the acceptance tests of the feature, which its acceptance test plan is written from. |
| Plan | `docs/plans/<feature-id>.md` in `<repo>`, next to its design, never committed, as "Plans" says. The implementation plan of a change to the harness or the local stack, in the acceptance tests repo: `docs/plans/<feature-id>-harness.md`, with its BC design at `docs/plans/<feature-id>-harness-design.md`. |
| Execution workspace | `.ai-sdlc/runs/<plan-basename>/` in `<repo>`. Git-ignored. Written by the execution of a plan: the ledger, the task briefs, the reports and the review packages. |
| Clone setup | One file, `<repo>/docs/plans/.gitignore`, which keeps `docs/plans/` out of git. Local to the clone, never committed, as "Clone setup" says. |
| Targeted regression tests | `TARGETED-REGRESSION-TESTS.md` in the feature workspace folder: the acceptance tests of other features that `run-targeted-regression-tests` selected for the feature, written once and reused by every later run. Local, never committed. |
| Local stack | The whole system the scenarios need, running on the developer's machine from the clones in the feature workspace folder, each as it is: a repo the feature changes at its feature branch (or at the merged code, to reproduce a failure found in a deployed environment), any other repo the stack runs at its default branch. The acceptance tests repo defines it; its `DEVELOPMENT.md` says which clones it runs and how to start it. |

## One skill at a time

One feature workspace folder, one agent context, one skill at a time. Skills run one after another, never at the same time, and a skill never runs in a subagent: a skill that runs another skill runs it in its own session, one at a time. Work in parallel needs its own session in its own feature workspace folder.

Each skill starts by working out the persona its case needs, from a fixed name or from the repo it works on ("Persona"), and runs the `build-workspace-agent` skill in its session with that selection: `persona=<persona>`, or `repo=<path>` for the stack of a repo or a folder of code. The build does nothing when the folder already holds that agent context. Once a build replaces a persona, only the files it loaded apply. A skill that reads no rule of the agent context builds nothing. A subagent a skill starts for part of its own work runs under the skill's agent context and never builds one.

A build that does not finish stops the skill: it would run under the wrong rules.

## Plans

A plan lives in `docs/plans/<feature-id>.md` of the repo it changes, next to its design, `docs/plans/<feature-id>-design.md`: an implementation plan and its BC design in each code repo the feature changes, the acceptance test plan and its test design in the acceptance tests repo. A feature that needs a change to the acceptance test harness or the local stack treats the acceptance tests repo as a code repo for that change: its implementation plan there is `docs/plans/<feature-id>-harness.md`, with its BC design at `docs/plans/<feature-id>-harness-design.md`, so they do not collide with the test design and the acceptance test plan.

The two kinds of plan have one format, `plan-format.md`, held by the skills that write or run plans, and one execution skill, `execute-implementation-plan`. Each is written from a design: an implementation plan by `create-implementation-plan` from the BC design of the repo, the acceptance test plan by `create-acceptance-test-plan` from the test design.

Designs and plans are never committed. They are working documents of one feature: once it is implemented, the code, its contract and `DEVELOPMENT.md` hold what is true, and a committed design or plan only goes stale. They live in the clone in the feature workspace folder, hidden from git by the clone setup, and are lost with that clone. A revisit needs them: without them, planning starts again, and treats the committed code of the feature as a revisit treats completed tasks.

- The feature design, the BC design and the test design have `status` `draft` until the developer gives an explicit yes, then `approved`.
- The `## Open questions` section of the BC design and of the test design reads exactly `None.` when `status` is `approved`.
- The frontmatter of the plan has `feature`, `repo`, `branch`, `design` and `status`. The frontmatter `branch` names the feature branch; execution works on it. An acceptance test plan adds `scenarios-commit` ("Acceptance test plan").
- `## Evidence` and `## Rulings` sit between Global Constraints and `### Task 1`. They are empty until execution. No section follows the last task.
- Each task is `### Task <n>: <outcome>`. The lines `Implements:` and `Applies:` come before `Files:`.
- `Implements:` names the part of the feature pack the task implements, quoted or linked; in an acceptance test plan, its scenario. `Applies:` names the decisions of the design it applies, e.g. D1, D3.
- Execution writes, in the plan, only `## Evidence`, `## Rulings` and the Baseline block of Global Constraints. Evidence lines keep the ledger format `Task <n>: complete (commits <base>..<head>, ...)`.
- A plan that the repo tracks in git, or whose frontmatter names `spec` instead of `design`, comes from an earlier version of these skills. A skill says so and stops: the developer finishes the feature with the version of the skills it was started with.
- The PR description carries what reviewers would have read in the design: its decisions, and the rulings of the execution ("Branches, commits, pull requests").

### Acceptance test plan

What differs from an implementation plan is in the plan itself, as `plan-format.md`, "Acceptance test plan", says:

- Task 1 checks that the local stack runs the feature. Then one task per batch of the test design: 3 to 6 automated scenarios whose tests share a test file and its fixtures, named after the batch. The last task is the final check: every test of the feature runs, the check of a change, and the scenarios compared with the plan's approval. The frontmatter `scenarios-commit` holds the commit of the acceptance tests repo at that approval; `create-acceptance-test-plan` sets it.
- A task writes the tests of its batch, runs them with one command and expects a pass. No failing test comes first. It runs the check of a change once, before its commit.
- The scenarios are the boundary. No ruling changes what a scenario asserts, and no test is added beyond the scenarios.
- Its Global Constraints carry six blocks that execution follows as written: Baseline commands, Test cycle, Check tasks, Scenarios, Failure judgement and Failing test report.
- Execution writes and runs every test; it does not analyse what fails. A wrong test is fixed. Any other failing test stays as its scenario says, failing, recorded in `## Evidence` as `Failing test <k>: ...` with its evidence, and the run goes on to the end. The analysis of the failing tests, and their fixes, comes after the run: once the fixes are in, a revisit of the plan with the trigger "failing tests to run again" adds a new final check, and execution marks each test that passes now.
- Every run of the plan runs the tests of the feature only, a fix after the final review included. The acceptance tests of other features that the feature could break run after the plan, as the targeted regression tests.
- Only a local stack out of reach stops the run, besides the stops of every plan.

## Clone setup

The skill that writes the first design in `<repo>` sets up the clone before that write, so that the design and the plan never show as changes of the working tree. `execute-implementation-plan` checks the setup and completes it. No confirmation is needed: it is local to the clone and never committed.

```bash
mkdir -p <repo>/docs/plans && printf '*\n' > <repo>/docs/plans/.gitignore
```

The file makes git ignore everything in `docs/plans/`, itself included, so nothing of it shows in the working tree and nothing is written under `.git/`, which a session with nobody to approve it is refused.

Skip the command when git already ignores the folder: `git -C <repo> check-ignore -q docs/plans/.gitignore` succeeds, e.g. in a repo whose own `.gitignore` names the folder. Never replace a `docs/plans/.gitignore` that is already there. The setup hides new files only: a file the repo already tracks there stays tracked.

## Feature state

`feature-state-format.md` defines `FEATURE-STATE.md`, the optional record of the outputs of the skills and the last outcome, in the feature workspace folder. Every AI SDLC skill follows it:

- At its start, a skill takes from it the inputs its step 1 would otherwise ask for, when they still hold, names them in one line and asks for the rest.
- At its hand-over and at any stop, it writes its own outputs and the last outcome. Its "Feature state" line under "Inputs" names what it reads and what it writes.
- Only the person's session reads and writes it; a subagent never does.

## Decisions

Designs record decisions this way:

```markdown
- D<n>: <decision>. Reason: <why>. Source: <a part of the feature pack, the architecture, a file, a rule or the developer>.
    - Rejected: <alternative>, <why>.
```

- Add the nested `Rejected:` line only when real alternatives were weighed or the person chose against the recommendation.
- The decisions of an implementation live in the feature design and the BC designs. The decisions of the acceptance tests live in the test design. The plan cites them in `Applies:`.

## Version control

The branch names, the commit messages, the pull request titles and how a branch is merged are a rule of AIE OS, in every agent context: the "Version Control" section of its rules, `.claude/rules/aie/version-control.md` for Claude and a section of `AGENTS.md` for Codex. Every skill follows it and holds no copy of it. This file adds only what the skills do with it.

- **The rule is missing:** an agent context built before the rule has no "Version Control" section: for Claude, no `.claude/rules/aie/version-control.md` in `files` of `.aie-os/context.json`; for Codex, no `## Version Control` section in `AGENTS.md`. A skill that creates a branch or a commit says so and stops: the agent context is built again first, with the `build-workspace-agent` skill.
- **The ticket key:** the key the branch of the work item starts with, once the branch exists. Before it exists: `Ticket` of the feature state, as `feature-state-format.md` says. Without it, or with `none`, the work item has no ticket.
- **`<feature-branch>`:** the feature branch as the rule names it: `feature/<ticket-key>-<feature-id>-<slug>`, or `feature/<feature-id>-<slug>` without a ticket. **`<bug-branch>`:** the bug branch as the rule names it.
- **`<feature-ref>`:** the start of every commit message of the feature, as the rule says: `<ticket-key> <feature-id>`, or `<feature-id>` without a ticket. **`<bug-ref>`:** the same for a bug, `<ticket-key> <bug-id>` or `<bug-id>`, with the key written once when the bug ID is the ticket key.

## Branches, commits, pull requests

The commits and pull requests of the artifacts of these skills, in the form of the rule:

| Item | Format | Example |
|---|---|---|
| Feature pack commit | `<feature-ref>: feature pack for <title>` (the feature pack in the requirements repo) | `PROJ-123 E12-F03: feature pack for Customer credit limit` |
| Scenarios commit | `<feature-ref>: acceptance test scenarios` (`scenarios/<feature-id>.md` in the acceptance tests repo) | |
| Scenarios change commit | `<feature-ref>: update acceptance test scenarios` (a revisit of the scenarios) | |
| Contract commit | `<feature-ref>: contract` (a provider's hand-written contract file, by `create-implementation-plan`) | |
| Start commit | `<feature-ref>: start` (an empty commit, by execution of a plan, before task 1, only in a repo whose default branch has no commits: the base of the whole-branch review) | |
| Task commit | `<feature-ref>: <task outcome>` (by execution of an implementation plan) | `PROJ-123 E12-F03: add credit limit to customer API` |
| Fix after the final review | `<feature-ref>: <fix summary>` (by execution of an implementation plan) | |
| Acceptance tests commit | `<feature-ref>: acceptance tests, <scenario name>` (the acceptance test of one scenario, a task of the acceptance test plan); `<feature-ref>: acceptance tests, fix <scenario name>` (a fix to a test that an earlier task committed) | `PROJ-123 E12-F03: acceptance tests, A new credit limit is saved` |
| Targeted regression fix | `<feature-ref>: fix regression, <the test's name in words>` (a code fix, with its test, by `run-targeted-regression-tests`); `<feature-ref>: acceptance tests, fix <the test's name in words>` (a fix to a test of another feature, by the same skill) | `PROJ-123 E12-F03: fix regression, an import renames a customer` |
| Work in progress | `<feature-ref>: WIP task <n>, <reason>` (by execution of a plan, at a stop) | |
| Bug failing test commit | `<bug-ref>: failing test for <title>` (the regression test, or a unit test that pins the cause, seen failing, before the fix) | `PROJ-1234: failing test for A credit limit of 0 cannot be saved` |
| Bug fix commit | `<bug-ref>: <summary>`, with the fix record as its body (the fix and nothing else). A trailer, when the session adds one, comes after the fix record | |
| PRs | Pushed and opened on the git host by the person, never by a skill, each from the feature branch or the bug branch of its repo, titled as the rule says. | |
| Bug PR description | The fix record, from the body of the fix commit, without any trailer | |
| PR description | Links the feature pack (on the default branch of the requirements repo) and the other PRs of the same feature under `## Related PRs`. A PR of a repo with a plan lists the decisions of its design, one line each with its reason, under `## Decisions`, and the rulings of the execution under `## Rulings`, as the hand-over of `execute-implementation-plan` prints them: the design and the plan are never committed. A PR with architecture changes names every ADR it adds or changes, as "ADRs" of the architecture standard of the agent context says. | |

## Feature branch

A feature is one unit of work, so it has one branch, `<feature-branch>`, with the same name in every repo it changes, as the rule says:

- the requirements repo: the feature pack;
- the acceptance tests repo: the acceptance test scenarios and the acceptance tests, and a change to the harness or the local stack, when the feature needs one;
- the architecture repo: the platform architecture changes;
- each code repo: its own architecture changes and the code.

Designs and plans are on no branch: they are never committed ("Plans").

Rules:

- **The branch is a required input.** Every skill that writes in a repo suggests the branch at its start and works on it only after the person confirms it, or names another. Nothing is written before that. Two skills follow their own branch steps instead: `create-implementation-plan` writes the BC design and the plan in the working tree and creates `<feature-branch>` in its last step, after the developer's explicit yes on both; `execute-implementation-plan` works on the branch the plan names.
- **The branch continues until the feature is done.** Every fix of the feature, a bug found in a deployed environment included, goes on the same branch.
- **Never delete the branch** without the person's explicit yes for that branch. Its name, its merges and the branch of a change after the feature is done are the rule's.

To suggest and prepare the branch in `<repo>`: `<default>` is its default branch, `git -C <repo> symbolic-ref --short refs/remotes/origin/HEAD` without `origin/`. When that is unset, e.g. in a repo with no remote, ask the person which branch is the default; never assume one. Following this procedure, a skill never writes on `<default>`: it always works on the branch it creates or continues.

1. Fetch, when the repo has a remote: `git -C <repo> fetch --prune origin`.
2. Find the branch, with a ticket key or without: `git -C <repo> branch -a --list '*feature/*<feature-id>-*'`.
3. Suggest it, with the current branch and any uncommitted changes:
    - **one found:** continue it; a local branch and its `origin/` copy count as one;
    - **none found:** suggest the name the feature already has: its branch in another repo of the feature, e.g. the feature pack's repo (`git -C <pack> branch -a --list '*feature/*<feature-id>-*'`), or, after a delete on merge, the name in its merge commit on the default branch of `<repo>` or of the feature pack's repo, when that `origin/<default>` exists (`git -C <r> log origin/<default> --format=%s --grep='feature/.*<feature-id>-'`; the merge commit names the branch on most git hosts). Only when the feature has no branch anywhere yet, create `<feature-branch>`, with the ticket key of "Version control" and the slug of the feature title;
    - **more than one found:** list them and ask which one.
4. Wait for the person to confirm the branch or name another.
5. **Continue:** `git -C <repo> switch <branch>`. When `origin/<branch>` exists, take its new commits with `git -C <repo> merge --ff-only origin/<branch>`. When that fails, the local branch and `origin/<branch>` have diverged, e.g. someone created the branch again after a merge: show both, and the person decides how to continue. Recommend `git -C <repo> merge --no-edit origin/<branch>`, which keeps both sides; never rebase. Then, when `origin/<default>` exists (`git -C <repo> rev-parse --verify -q origin/<default>` prints it), bring the branch up to date with `git -C <repo> merge --no-edit origin/<default>`. When it does not exist, e.g. in a repo that was empty before the feature or one with no remote, skip that merge and every comparison with `origin/<default>` (listings, `merge-base`).
6. **Create:** until its first write, the skill reads on the up-to-date default branch (the first two commands below; the second only when `origin/<default>` exists). Right before the first write, it creates the branch there (the third):

```bash
git -C <repo> switch <default>
git -C <repo> merge --ff-only origin/<default>
git -C <repo> switch -c <branch>
```

When the second fails, the local `<default>` has diverged from `origin/<default>`: show both, and the person decides.

In a repo with no commits yet (`git -C <repo> rev-parse --verify -q HEAD` prints nothing), skip steps 1, 2 and 5, read the repo as it is, and create the branch with `git -C <repo> switch -c <branch>` right before the first write.

In any repo, when the current branch is neither `<default>` nor the confirmed branch, or the working tree holds changes, show it and let the person decide how to continue: another session may be working there. A merge conflict stops the skill: show it, and the person resolves it.

## Bug branch

A bug in a feature that is done has its own branch, `<bug-branch>`, in the repo where the bug shows. A bug in a feature still in progress is fixed on that feature's branch, as "Feature branch" says.

Rules:

- **The branch is a required input.** A skill that writes the fix suggests the branch at its start and works on it only after the person confirms it, or names another. Nothing is written before that.
- **Never delete the branch** without the person's explicit yes for that branch. Its name and its merges are the rule's.

To suggest and prepare the branch in `<repo>`, follow the procedure of "Feature branch", with these changes:

- Step 2 finds the branch with `git -C <repo> branch -a --list '*bugfix/*<bug-id>-*'`.
- Step 3, **none found:** suggest `<bug-branch>`, with the ticket key of "Version control" and the slug of the bug title.

## Confirmation

| Action | Rule |
|---|---|
| Read, edit local files, run tests and scripts | No confirmation |
| Start and stop the local server of the page of `explain-implementation-inline` | No confirmation; it runs in a Docker container reachable on `127.0.0.1` only, and stops with its container at the end of the review |
| The branch a skill works on | The person confirms the suggested branch, or names another, before the skill writes anything ("Feature branch"). `create-implementation-plan` and `execute-implementation-plan` follow their own branch steps |
| Delete a branch, local or remote | Never without the person's explicit yes for that branch |
| Write or commit a feature pack, bug pack, acceptance test scenarios, diagram or ADR, or approve a design or a plan (analysis skills) | Explicit yes on the result shown (`collaboration.md`) |
| Plan execution commits: the start, task, fix and work in progress commits of a plan | No confirmation; the plan was approved |
| A ruling during the execution of a plan | No confirmation; recorded in the ledger and in the plan's `## Rulings` |
| A stop during the execution of a plan | The developer decides, or the owner the stop names. The session writes the decision under the stop, in the plan's `## Rulings`, in the developer's words |
| Clone setup: the ignore file of `docs/plans/` ("Clone setup") | No confirmation; local to the clone, never committed |
| Write `FEATURE-STATE.md` ("Feature state") | No confirmation; local to the feature workspace folder, never committed |
| Bug failing test commit | Explicit yes on the test and its failure shown |
| Bug fix commit | No further confirmation, once the person approved the fix at the gate |
| Clone a repo whose local path the skill asks for | Never done by a skill. Name the role of the repo, let the person clone it and ask for the path again. |
| Clone the repos of a feature workspace folder | Never done by a skill, except the review skills. The repos of a feature or a bug are cloned when a step first needs them: by an autonomous run, `build-feature-autonomously` or `fix-bug-autonomously`, or by the person. |
| Clone a repo to review it | Only the review skills, for a repo URL or a PR link with no clone in the feature workspace folder, as `review-target.md` says: into the feature workspace folder, read-only. Only such a clone is ever moved to another commit; a clone that may hold the person's work is never switched, and only fetched. |
| Install, uninstall or update a plugin | Never done by a skill. |
| `git push`, create or update a PR, anything else on the git host | Never done by a skill. The person does it; an agent asked to do it acts only after an explicit `yes`. |
| Merge a PR | Never done by a skill |

## Templates

The skills' own templates use `{{...}}` placeholders, with no space after the opening braces. `{{ x }}` with spaces is left alone, because it can be template code, e.g. Vue. The templates of the agent context, in `.aie-os/templates/`, use the placeholders their rules name.

## Markdown

Files are read on the git host, whose renderer can be stricter than others:

- Put an empty line before every list and every table.
- Indent nested list items with 4 spaces per level.
- Do not put fenced code blocks inside list items.
- Link files with relative paths. Do not rely on heading anchors.
- Put a placeholder or any other text in angle brackets in backticks, e.g. `` `seq=<sequence>` ``: a renderer may hide an unknown tag.
