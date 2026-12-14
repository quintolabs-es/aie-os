# AI SDLC Conventions

Shared by the AI SDLC skills of AIE OS. A skill that asks for inputs, names, branches, commits or writes Markdown follows this file. Each skill holds its own copy of it; the copies are the same.

## Inputs

A skill never assumes where an input lives in another repo or how its folders and files are named there.

- Every skill starts by asking for the local path of each required input, except the feature workspace folder: the folder the agent starts from. It checks that each path exists, never how its folders are named. `create-implementation-plan` searches the feature workspace folder first and asks only for what it did not find. `execute-implementation-plan`, given no plan path, lists the plans in `docs/plans/` of the clones in the folder, and runs none before the person picks.
- When a path does not exist, it names the role of the repo to clone ("Repositories") and asks again. It never clones.
- Everything else comes from the content at the given paths. Inside a feature pack folder, a skill reads `feature.md`, `mockup.html` and `assets/` by name; inside a bug pack folder, every file it holds, `bug.md` first when there is one. It never reads the folder's own name or its parents. The acceptance test scenarios are written at `scenarios/<feature-id>.md` in the acceptance tests repo; a skill that reads them asks for their path.
- IDs, slugs and branches are never derived from folder names.
- Code repos and the acceptance tests repo are cloned inside the feature workspace folder. `create-implementation-plan` and `create-acceptance-test-plan` check this: the execution of a plan runs from the feature workspace folder and takes the repo of the plan as a clone directly in it.

## Repositories

The skills work with repos by their role. The person names the repo of each role for each feature; a skill never assumes where a repo is or what it is called.

- **Requirements repo:** the epics and the feature packs.
- **Architecture repo:** the platform architecture: the context map and the ADRs that span bounded contexts, as "Where it lives" of the architecture rules of the agent context says.
- **Acceptance tests repo:** the acceptance test scenarios and the acceptance tests of every feature, the acceptance test harness and the local stack.
- **Code repo:** a repo the feature changes, or one the local stack runs. Skills refer to each one as `<repo>`.

Rules:

- One repo may hold several roles, a code repo included, e.g. a product kept in one repo. A skill that writes in a repo for one role leaves the files of the other roles as they are.
- A clone is a git repo directly in the feature workspace folder. A skill tells the roles of the clones apart by their content, e.g. the feature pack is the folder whose `feature.md` has the feature ID in its `id:` field; when the content does not settle it, it asks.
- A path inside a repo is relative to that repo's root and names the repo separately: "`README.md` in the architecture repo", never a clone folder joined to a path.
- The person clones the repos. They work out the clone command from their setup: SSH, an SSH host alias or HTTPS.

## Agent context

The agent context is the instructions, rules and skills that AIE OS builds in the feature workspace folder: the persona, the engineering principles, the architecture rules and, for a persona with coding rules, the coding rules of the technologies the feature touches. The person builds it with the `build-workspace-agent` skill of AIE OS, before the first skill of the feature runs, and again when the technologies change.

- Its record is `.aie-os/context.json` in the feature workspace folder: `selection.persona`, the technologies in `selection.languages`, `selection.application-types`, `selection.frameworks` and `selection.technologies`, `rules`, what the build gives the agent (`architecture-principles`, `architecture` and `coding-rules`, each `true` or `false`), and `files`, the files of the build. A skill that checks the agent context reads that record. A missing or unreadable record, or a listed file that does not exist, counts as no agent context.
- Its rules are `CLAUDE.md` and the files in `.claude/rules/aie/` for Claude, and `AGENTS.md` for Codex. A skill names a rule by its section, e.g. "ADRs" of the architecture rules of the agent context.
- Its architecture templates are in `.aie-os/templates/architecture/`: the C4 level 2 template `c4-l2.drawio` and the ADR template `adr.md`.
- Each skill names the persona it is written for and checks `rules`, never the name in `selection.persona`: a persona added to AIE OS needs no change to the skills. A skill that finds no agent context, or one without the rules it needs, recommends building it, names the persona, and continues as the person prefers: a choice a rule would settle becomes a question. A record without `rules` comes from a build before AIE OS 1.3.0: the skill recommends building it again with that persona.

## IDs

| Item | Format | Example |
|---|---|---|
| Epic ID | `E<nn>` | `E12` |
| Feature ID | `<epic-id>-F<nn>`, two or more digits | `E12-F03` |
| Bug ID | As the person gives it, e.g. the key of the bug in a tracker: letters, digits and `-` only, so it fits a branch name | `PROJ-1234` |
| Ticket key | The key of the work item's ticket in the person's tracker, optional, as "Ticket key" says: letters, digits and `-` only, so it fits a branch name | `PROJ-123` |
| Slug | The feature or bug title in kebab-case: lowercase, each run of characters other than `a-z` and `0-9` replaced by one `-`, none at either end | `customer-credit-limit` for "Customer credit limit" |
| Requirement | `R-<n>` inside `feature.md` | `R-3` |

Match a given ID without regard to case or leading zeros. Write it as the `id:` field of `feature.md` writes it.

A requirement is defined by a top-level list item `- R-<n>: <requirement>` under `## Requirements not in the mockup` in `feature.md`. Numbers start at 1, with no leading zeros. Once merged, an ID stays stable: a new requirement gets a new number.

## Folders and files

| Item | Rule |
|---|---|
| Feature pack | A folder in the requirements repo with the artifacts the feature needs: `mockup.html`, `feature.md`, `assets/`. Its path is given by the person. |
| Bug pack | A folder with `bug.md` and `assets/`, wherever the person keeps it. Its path is given by the person. A skill that reads it assumes no structure: it asks for missing information, not for a format. |
| Acceptance test scenarios | `scenarios/<feature-id>.md` in the acceptance tests repo, one file per feature. |
| Acceptance tests | In the acceptance tests repo, where its `DEVELOPMENT.md` lays out the tests and the acceptance test plan puts them. A feature writes its acceptance test scenarios, its test design, its acceptance test plan and its acceptance tests in the acceptance tests repo. A feature that needs a change to the acceptance test harness or the local stack treats that repo as a code repo for that change, with an implementation plan of its own, as "Plans" says. For all other work it is reading material. |
| Feature workspace folder | One per feature or bug, created by each person who starts work on it, e.g. `customer-credit-limit-workspace/`. It is the scope of the agent context: the agent starts from it, and the agent context built there applies to that feature only, so several features run in parallel, one folder each. It holds the repos the feature needs, cloned there by the person (more can be added later), and the agent context. A bug gets one too, e.g. `PROJ-1234-workspace/`. |
| Agent context | Built by AIE OS in the feature workspace folder, as "Agent context" says. |
| Repo guide | `DEVELOPMENT.md` in `<repo>`, the repo's own guide, required by the Repository coding rules. The skills read it when present. |
| Feature design | `<feature-id>-feature.md` in the feature workspace folder. A working document of implementation planning, never committed: the split between the repos, the contract and the decisions that hold in every repo. |
| BC design | `docs/plans/<feature-id>-design.md` in `<repo>`, never committed: the decisions of one code repo for the feature, which its implementation plan is written from. |
| Test design | `docs/plans/<feature-id>-acceptance-design.md` in the acceptance tests repo, never committed: the decisions of the acceptance tests of the feature, which its acceptance test plan is written from. |
| Plan | `docs/plans/<feature-id>.md` in `<repo>`, next to its BC design; the acceptance test plan, `docs/plans/<feature-id>-acceptance.md` in the acceptance tests repo, next to its test design. Never committed, as "Plans" says. |
| Execution workspace | `.ai-sdlc/runs/<plan-basename>/` in `<repo>`. Git-ignored. Written by the execution of a plan: the ledger, the task briefs, the reports and the review packages. |
| Clone setup | One file, `<repo>/docs/plans/.gitignore`, which keeps `docs/plans/` out of git. Local to the clone, never committed, as "Clone setup" says. |
| Local stack | The whole system the scenarios need, running on the developer's machine from the clones in the feature workspace folder, each as it is: a repo the feature changes at its feature branch (or at the merged code, to reproduce a failure found in a deployed environment), any other repo the stack runs at its default branch. The acceptance tests repo defines it; its `DEVELOPMENT.md` says which clones it runs and how to start it. |

## Plans

A plan lives in `docs/plans/` of the repo it changes, next to its design: an implementation plan, `<feature-id>.md`, and its BC design, `<feature-id>-design.md`, in each code repo the feature changes; the acceptance test plan, `<feature-id>-acceptance.md`, and its test design, `<feature-id>-acceptance-design.md`, in the acceptance tests repo. The names differ so that one repo can hold both, e.g. when the acceptance tests repo is also a code repo of the feature. A feature that needs a change to the acceptance test harness or the local stack treats the acceptance tests repo as a code repo for that change: an implementation plan and a BC design there, under the names of a code repo.

The two kinds of plan have one format, `plan-format.md`, held by the skills that write or run plans, and one execution skill, `execute-implementation-plan`. Each is written from a design: an implementation plan by `create-implementation-plan` from the BC design of the repo, the acceptance test plan by `create-acceptance-test-plan` from the test design. The frontmatter `scenarios-commit` marks an acceptance test plan.

Designs and plans are never committed. They are working documents of one feature: once it is implemented, the code, its contract and `DEVELOPMENT.md` hold what is true, and a committed design or plan only goes stale. They live in the clone in the feature workspace folder, hidden from git by the clone setup, and are lost with that clone. A revisit needs them: without them, planning starts again, and treats the committed code of the feature as a revisit treats completed tasks.

- The feature design, the BC design and the test design have `status` `draft` until the developer gives an explicit yes, then `approved`.
- The `## Open questions` section of the BC design and of the test design reads exactly `None.` when `status` is `approved`.
- The frontmatter of the plan has `feature`, `repo`, `branch`, `design` and `status`. The frontmatter `branch` names the feature branch; execution works on it. An acceptance test plan adds `scenarios-commit` ("Acceptance test plan").
- `## Evidence` and `## Rulings` sit between Global Constraints and `### Task 1`. They are empty until execution. No section follows the last task.
- Each task is `### Task <n>: <outcome>`. The lines `Implements:` and `Applies:` come before `Files:`.
- `Implements:` names the part of the feature pack the task implements, quoted or linked; in an acceptance test plan, its scenario. `Applies:` names the decisions of the design it applies, e.g. D1, D3.
- Execution writes, in the plan, only `## Evidence`, `## Rulings` and the Baseline block of Global Constraints. Evidence lines keep the ledger format `Task <n>: complete (commits <base>..<head>, ...)`.
- A plan that the repo tracks in git is not a plan of these skills: a skill says so and stops.
- The PR description carries what reviewers would have read in the design: its decisions, and the rulings of the execution ("Branches, commits, pull requests").

### Acceptance test plan

What differs from an implementation plan is in the plan itself, as `plan-format.md`, "Acceptance test plan", says:

- Task 1 checks that the local stack runs the feature. Then one task per automated scenario, in the order of the scenarios, named after its scenario. The last task is the final check: every test of the feature runs, the check of a change, and the scenarios compared with the plan's approval. The frontmatter `scenarios-commit` holds the commit of the acceptance tests repo at that approval; `create-acceptance-test-plan` sets it.
- A task writes its test, runs it and expects a pass. No failing test comes first.
- The scenarios are the boundary. No ruling changes what a scenario asserts, and no test is added beyond the scenarios.
- Its Global Constraints carry six blocks that execution follows as written: Baseline commands, Test cycle, Check tasks, Scenarios, Failure judgement and Failing test report.
- Execution writes and runs every test; it does not analyse what fails. A wrong test is fixed. Any other failing test stays as its scenario says, failing, recorded in `## Evidence` as `Failing test <k>: ...` with its evidence, and the run goes on to the end. The analysis of the failing tests, and their fixes, comes after the run: once the fixes are in, a revisit of the plan with the trigger "failing tests to run again" adds a new final check, and execution marks each test that passes now.
- Only a local stack out of reach stops the run, besides the stops of every plan.

## Clone setup

The skill that writes the first design in `<repo>` sets up the clone before that write, so that the design and the plan never show as changes of the working tree. `execute-implementation-plan` checks the setup and completes it. No confirmation is needed: it is local to the clone and never committed.

```bash
mkdir -p <repo>/docs/plans && printf '*\n' > <repo>/docs/plans/.gitignore
```

The file makes git ignore everything in `docs/plans/`, itself included, so nothing of it shows in the working tree and nothing is written under `.git/`, which a session with nobody to approve it may be refused.

Skip the command when git already ignores the folder: `git -C <repo> check-ignore -q docs/plans/.gitignore` succeeds, e.g. in a repo whose own `.gitignore` names the folder. Never replace a `docs/plans/.gitignore` that is already there. The setup hides new files only: a file the repo already tracks there stays tracked.

## Decisions

Designs record decisions this way:

```markdown
- D<n>: <decision>. Reason: <why>. Source: <a part of the feature pack, the architecture, a file, a rule or the developer>.
    - Rejected: <alternative>, <why>.
```

- Add the nested `Rejected:` line only when real alternatives were weighed or the person chose against the recommendation.
- The decisions of an implementation live in the feature design and the BC designs. The decisions of the acceptance tests live in the test design. The plan cites them in `Applies:`.

## Ticket key

A feature or a bug may have a ticket in the person's tracker. Its key is optional and never replaces the feature ID or the bug ID. The skills make no call to the tracker.

- **The ticket key:** once the branch of the work item exists, the part of its name between `feature/` and `-<feature-id>-`, or between `bugfix/` and `-<bug-id>-`; none when nothing is there. Before the branch exists anywhere, the skill that creates it asks the person for the key, as step 3 of "Feature branch" says; `none` means the work item has no ticket.
- **`<feature-branch>`:** `feature/<ticket-key>-<feature-id>-<slug>`, or `feature/<feature-id>-<slug>` without a ticket. **`<bug-branch>`:** `bugfix/<ticket-key>-<bug-id>-<slug>`, or `bugfix/<bug-id>-<slug>` without a ticket or when the bug ID is the ticket key.
- **`<feature-ref>`:** the start of every commit message and PR title of the feature: `<ticket-key> <feature-id>`, or `<feature-id>` without a ticket. **`<bug-ref>`:** the same for a bug: `<ticket-key> <bug-id>`, or `<bug-id>` without a ticket or when the bug ID is the ticket key.

## Branches, commits, pull requests

| Item | Format | Example |
|---|---|---|
| Feature branch | `<feature-branch>`, the same name in every repo of the feature, as "Feature branch" says | `feature/E12-F03-customer-credit-limit`, or `feature/PROJ-123-E12-F03-customer-credit-limit` with a ticket |
| Commit message | `<feature-ref>: <summary>` | `E12-F03: add credit limit to customer API`, or `PROJ-123 E12-F03: add credit limit to customer API` with a ticket |
| Feature pack commit | `<feature-ref>: feature pack for <title>` (the feature pack in the requirements repo) | `E12-F03: feature pack for Customer credit limit` |
| Scenarios commit | `<feature-ref>: acceptance test scenarios` (`scenarios/<feature-id>.md` in the acceptance tests repo) | |
| Scenarios change commit | `<feature-ref>: update acceptance test scenarios` (a revisit of the scenarios) | |
| Contract commit | `<feature-ref>: contract` (a provider's hand-written contract file, by `create-implementation-plan`) | |
| Start commit | `<feature-ref>: start` (an empty commit, by execution of a plan, before task 1, only in a repo whose default branch has no commits: the base of the whole-branch review) | |
| Task commit | `<feature-ref>: <task outcome>` (by execution of an implementation plan) | `E12-F03: add credit limit to customer API` |
| Fix after the final review | `<feature-ref>: <fix summary>` (by execution of an implementation plan) | |
| Acceptance tests commit | `<feature-ref>: acceptance tests, <scenario name>` (the acceptance test of one scenario, a task of the acceptance test plan); `<feature-ref>: acceptance tests, fix <scenario name>` (a fix to a test that an earlier task committed) | `E12-F03: acceptance tests, A new credit limit is saved` |
| Work in progress | `<feature-ref>: WIP task <n>, <reason>` (by execution of a plan, at a stop) | |
| Bug branch | `<bug-branch>`, in the repo where the bug shows, as "Bug branch" says | `bugfix/PROJ-1234-credit-limit-of-0-cannot-be-saved` |
| Bug commit message | `<bug-ref>: <summary>` | `PROJ-1234: accept a credit limit of 0` |
| Bug failing test commit | `<bug-ref>: failing test for <title>` (the regression test, or a unit test that pins the cause, seen failing, before the fix) | `PROJ-1234: failing test for A credit limit of 0 cannot be saved` |
| Bug fix commit | `<bug-ref>: <summary>`, with the fix record as its body (the fix and nothing else). A trailer, when the session adds one, comes after the fix record | |
| PRs | Pushed and opened on the Git hosting service by the person, never by a skill, each from the feature branch or the bug branch of its repo. | |
| PR title | `<feature-ref> <feature title>: <repo change>` | `E12-F03 Customer credit limit: credit limit API` |
| Bug PR title | `<bug-ref> <bug title>: fix` | `PROJ-1234 A credit limit of 0 cannot be saved: fix` |
| Bug PR description | The fix record, from the body of the fix commit, without any trailer | |
| PR description | Links the feature pack (on the default branch of the requirements repo) and the other PRs of the same feature under `## Related PRs`. A PR of a repo with a plan lists the decisions of its design, one line each with its reason, under `## Decisions`, and the rulings of the execution under `## Rulings`, as the hand-over of `execute-implementation-plan` prints them: the design and the plan are never committed. A PR with architecture changes names every ADR it adds or changes, as "ADRs" of the architecture rules of the agent context says. | |

## Feature branch

A feature is one unit of work, so it has one branch name, `<feature-branch>`, in every repo it changes:

- the requirements repo: the feature pack;
- the acceptance tests repo: the acceptance test scenarios and the acceptance tests, and a change to the harness or the local stack, when the feature needs one;
- the architecture repo: the platform architecture changes;
- each code repo: its own architecture changes and the code.

When one repo holds several roles, the feature has one branch there for all of them. Designs and plans are on no branch: they are never committed ("Plans").

Rules:

- **The branch is a required input.** Every skill that writes in a repo suggests the branch at its start and works on it only after the person confirms it, or names another. Nothing is written before that. Two skills follow their own branch steps instead: `create-implementation-plan` writes the BC design and the plan in the working tree and creates `<feature-branch>` in its last step, after the developer's explicit yes on both; `execute-implementation-plan` works on the branch the plan names.
- **The branch continues until the feature is done.** Every fix of the feature, a bug found in a deployed environment included, goes on the same branch.
- **A branch deleted on merge is created again with the same name.**
- **The name never changes.** A later title change keeps it. Skills find the branch by the feature ID, with a ticket key or without: `feature/*<feature-id>-*`.
- **A change after the feature is done** is a new feature, with its own ID, feature pack and branch. A bug found after it is done is fixed on a bug branch ("Bug branch").
- **Never rebase the branch, and never delete it** without the person's explicit yes for that branch.

To suggest and prepare the branch in `<repo>`: `<default>` is its default branch, `git -C <repo> symbolic-ref --short refs/remotes/origin/HEAD` without `origin/`. When that is unset, e.g. in a repo with no remote, ask the person which branch is the default; never assume one. Following this procedure, a skill never writes on `<default>`: it always works on the branch it creates or continues.

1. Fetch, when the repo has a remote: `git -C <repo> fetch --prune origin`.
2. Find the branch, with a ticket key or without: `git -C <repo> branch -a --list '*feature/*<feature-id>-*'`.
3. Suggest it, with the current branch and any uncommitted changes:
    - **one found:** continue it; a local branch and its `origin/` copy count as one;
    - **none found:** suggest the name the feature already has: its branch in another repo of the feature, e.g. the feature pack's repo (`git -C <pack> branch -a --list '*feature/*<feature-id>-*'`), or, after a delete on merge, the name in its merge commit on the default branch of `<repo>` or of the feature pack's repo, when that `origin/<default>` exists (`git -C <r> log origin/<default> --format=%s --grep='feature/.*<feature-id>-'`; the merge commit names the branch on most hosting services). Only when the feature has no branch anywhere yet, ask for the ticket key of the feature, or `none` ("Ticket key"), and create `<feature-branch>`, the slug being the feature title in kebab-case;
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
- **The name never changes.** Skills find the branch by the bug ID, with a ticket key or without: `bugfix/*<bug-id>-*`.
- **Never rebase the branch, and never delete it** without the person's explicit yes for that branch.

To suggest and prepare the branch in `<repo>`, follow the procedure of "Feature branch", with these changes:

- Step 2 finds the branch with `git -C <repo> branch -a --list '*bugfix/*<bug-id>-*'`.
- Step 3, **none found:** ask for the ticket key of the bug, or `none`, unless the bug ID is the ticket key, and suggest `<bug-branch>`, the slug being the bug title in kebab-case.

## Confirmation

| Action | Rule |
|---|---|
| Read, edit local files, run tests and scripts | No confirmation |
| The branch a skill works on | The person confirms the suggested branch, or names another, before the skill writes anything ("Feature branch"). `create-implementation-plan` and `execute-implementation-plan` follow their own branch steps |
| Delete a branch, local or remote | Never without the person's explicit yes for that branch |
| Write or commit a feature pack, bug pack, acceptance test scenarios, diagram or ADR, or approve a design or a plan (analysis skills) | Explicit yes on the result shown (`collaboration.md`) |
| Plan execution commits: the start, task, fix and work in progress commits of a plan | No confirmation; the plan was approved |
| A ruling during the execution of a plan | No confirmation; recorded in the ledger and in the plan's `## Rulings` |
| A stop during the execution of a plan | The developer decides, or the owner the stop names. The session writes the decision under the stop, in the plan's `## Rulings`, in the developer's words |
| Clone setup: the ignore file of `docs/plans/` ("Clone setup") | No confirmation; local to the clone, never committed |
| Bug failing test commit | Explicit yes on the test and its failure shown |
| Bug fix commit | No further confirmation, once the person approved the fix at the gate |
| Clone a repo | Never done by a skill. Name the role of the repo, let the person clone it and ask for the path again. |
| `git push`, create or update a PR, anything else on the Git hosting service | Never done by a skill. The person does it; an agent asked to do it acts only after an explicit `yes`. |
| Merge a PR | Never done by a skill |

## Templates

The skills' own templates use `{{...}}` placeholders, with no space after the opening braces. `{{ x }}` with spaces is left alone, because it can be template code. The architecture templates of the agent context, in `.aie-os/templates/architecture/`, use the `{placeholder}` form their rules name.

## Markdown

Files must render the same on any Git hosting service, some of whose renderers are strict:

- Put an empty line before every list and every table.
- Indent nested list items with 4 spaces per level.
- Do not put fenced code blocks inside list items.
- Link files with relative paths. Do not rely on heading anchors.
- Put a placeholder or any other text in angle brackets in backticks, e.g. `` `seq=<sequence>` ``: a renderer may hide an unknown tag.
