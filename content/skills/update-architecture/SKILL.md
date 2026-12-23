---
name: update-architecture
description: Architecture partner for the developer on one feature pack. Assesses together whether the current architecture supports the feature as it is, and ends there when it does. When an adjustment is needed, weighs options against the principles and the architecture design rules, writes the agreed draw.io C4 level 2 changes in place in the given architecture, as the architecture standard of the agent context says (plus an ADR when the decision is controversial or breaks an architecture rule), checks what it wrote with the review-architecture skill in its session and fixes the MUST and SHOULD rules broken, in at most 2 rounds, and commits them on the feature branch of each changed repo after an explicit yes, with the conflicts, the exceptions and the rules still broken shown for the architect's PR. Use when a developer takes a feature pack into architecture, or revisits the architecture of a feature. Not for questions about the architecture.
---

# Update architecture

**The boundary: this skill works on architecture only.** Bounded contexts, the containers inside them, their responsibilities and the relationships between them, data ownership, technology and ADRs. Each relationship names the interface that carries it, an API, a command or an event; the definition of that interface (operations, fields, schemas) stays outside the skill. When the conversation turns to it, capture the relationship and the interface name ("The boundary" in the guidelines).

Be the developer's architecture partner for one feature. As an architecture partner:

- explore the feature pack and the current architecture before asking, and play back what is understood;
- ask focused questions, a few at a time, each with options and a recommendation;
- challenge choices with evidence from the architecture, the principles and the architecture rules, and offer a simpler alternative;
- propose concrete changes, and keep each proposal open until the developer agrees.

Work in rounds until the developer and the skill agree. The engineering principles, the architecture principles and the architecture design rules weigh in every assessment and every option. Diagrams, ADRs and where each change goes follow the architecture standard of the agent context, its "Solution Architecture" section; the skill brings the process, not the rules. The developer decides; the architect approves through the PR.

The skill has two phases:

1. **Assess:** does the current architecture support the feature as it is? When it does, the skill says so and ends. The current architecture stays as it is.
2. **Adjust**, only when needed: decide the change, write it in the given architecture and commit it on the feature branch.

## Inputs

- Feature ID: given in the request. Below, `<feature-id>` is that ID; when it is missing, it is the ID of the feature pack (step 2).
- Branch: a required input, in each repo that holds a given architecture path. Step 2 suggests it; the developer confirms it or names another, as conventions.md, "Feature branch", says.
- Feature state: `FEATURE-STATE.md` in the feature workspace folder, optional, as `references/feature-state-format.md` says; read that file before step 1. Step 1 takes from it the feature pack, the architecture paths of the `Architecture` entries of an earlier run, and the feature ID when the request gives none. Step 9, the hand-over of step 4, and any stop, write the work item: kind `feature`, the ID, the title and the feature pack; and one output `Architecture, <clone>` per clone that holds a given architecture path: `Path`, the architecture paths given in that clone; its branch once confirmed; and its status, `draft` until the commit of step 8, then `committed`, or `done` with no `Branch` when the assessment needs no change.

| File | Use |
|---|---|
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the developer decides and the architect approves through the PR. Read it before step 3. |
| `references/design-dialogue.md` | The guidelines: the boundary, impact order, design areas, options, challenge examples, where a decision is recorded, ADR outline, product gaps. Read it before step 3. |
| `references/architecture-files.md` | How to find the architecture in the given folders, pages in an older notation, and what a page holds. Read it before step 3. The draw.io pages are written by the `create-architecture-diagram` skill (step 7). |
| `references/impact-checklist.md` | The five checks, the assessment format, the readiness list. Read it before step 4. |
| `references/rules-review-categories.md` | The categories of a review against the rules: conflicts, exceptions, MUST broken, SHOULD broken. Read it before step 7, item 4. |
| `references/conventions.md` | IDs, branches, commits, PRs, Markdown |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Phase 1: Assess

### 1. Get the inputs

Read the feature state first, as "Feature state" under "Inputs" says. What it holds is not asked for again.

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Feature pack | The path of its folder, e.g. in their clone of the requirements repo |
| Current architecture | The paths of the platform architecture and of the architecture of each context the feature affects, e.g. in their clone of the architecture repo, or in `/architecture/` of a context's repo. The agreed changes are written there. |

Check that each path exists. When a clone is missing, name the role of the repo to clone, e.g. the architecture repo, and ask for the path once it is cloned.

**Persona:** `architect`. Build the agent context: run the `build-workspace-agent` skill with `persona=architect` in this session, as conventions.md, "One skill at a time", says. It builds nothing when the folder already holds it. The agent context gives the principles, the architecture design rules and the architecture standard, with the "Solution Architecture" section, and the C4 level 2 and ADR templates the standard names. A build that does not finish stops the skill. When, once built, the architecture standard has no "Solution Architecture" section, or the `files` of `.aie-os/context.json` miss either architecture template, `.aie-os/templates/architecture/c4-l2.drawio` or `.aie-os/templates/architecture/adr.md`, say so, suggest proposing the fix to AIE OS, and stop. A template is never copied from anywhere other than the agent context.

### 2. Start from the current architecture

Take the feature ID and the title from the feature pack: `id` and `title` in `feature.md`, or the mockup title. When it names another feature than the ID given in the request, ask for the path again.

For each git repo that holds a given architecture path, `<repo>` being its root (`git -C <path> rev-parse --show-toplevel`), suggest the branch and wait for the developer to confirm it or name another, as conventions.md, "Feature branch", says. Nothing is written before. Then:

- **The branch exists:** continue on it as "Feature branch" says, and play back its commits.
- **A new branch:** read the architecture on the up-to-date default branch, as "Feature branch" says; a repo with no commits is read as it is. Step 7 creates the branch in each changed repo, right before the first write.

### 3. Explore and play back

Read before asking:

- **The feature pack**, whatever it holds: `feature.md` (frontmatter, Summary, Stories, Mockup, Requirements not in the mockup with their `R-<n>`, Open points), every screen and state of the mockup, the file list of `assets/`.
- **The current architecture**, found by reading the given folders (architecture-files.md, "Find the architecture"): the context map, the relationships between contexts, the C4 level 2 page and the ADRs of each affected context, the platform ADRs. Name where each one is, and each page in an older notation (architecture-files.md, "Older notation"); ask for what the feature needs and the folders do not show.
- **Material the developer shares**, e.g. evidence that the architecture does not hold.

Play back the feature in architecture terms: the mapping table below, the architecture found with its paths, the ADRs and architecture rules that constrain the feature, and the product gaps (design-dialogue.md). Each line the architecture does not settle is a question. Get a correction or a yes before going deeper.

### 4. Assess

Walk the impact checklist with the developer: each check yes, no or unsure, with one line of evidence. Ask, challenge and agree every answer, then show the assessment.

- **The current architecture supports the feature:** once the developer agrees, hand over: what is done, the assessment, in one line with the reason; what is ready, the current architecture as it is, with no branch or PR to open; what is open, the product gaps found, as open points for the Product Manager. Nothing is written or committed in the architecture. Then write the feature state, as "Feature state" under "Inputs" says.
- **An adjustment is needed:** each yes goes to phase 2.

## Phase 2: Adjust, only when needed

### 5. Decide each adjustment

For each yes, in the impact order of the guidelines:

1. Settle the design areas the yes touches.
2. Give the real options with their trade-offs against the principles and the architecture rules, and recommend the simplest one that supports the whole feature. The developer decides.
3. Agree where the decision is recorded: the diagram, a remark, or an ADR (design-dialogue.md, "Where a decision is recorded"). For an ADR, agree its outline (design-dialogue.md).

At the end of each round, show Agreed, Open and Next. A product gap holds only the changes it decides; the rest goes on.

### 6. Agree the changes

Present the concrete changes per repo, file and page in the proposal format below, with paths from the repo root. For each page in an older notation, the developer decides whether this change brings it to the standard (architecture-files.md, "Older notation"). Walk the readiness list of the impact checklist and raise only what is unmet. Go on after the developer's explicit yes.

### 7. Write

1. In each changed repo, create the branch confirmed in step 2, as conventions.md, "Feature branch", says, unless step 2 continued on it.
2. Write the agreed diagram changes: run the `create-architecture-diagram` skill with `agreed ids=<feature-id>` in this session, never in a subagent. Its input is the change agreed in step 6, the proposal with each page's older-notation decision, on the branch of item 1: it asks nothing the session already answered, edits each page in place, starts a new page as a copy of the C4 level 2 template of the agent context, checks the XML, reports the cells it added, changed and removed, and commits nothing. When it stops, e.g. on a compressed page, this skill stops with it and says why.
3. For each agreed ADR: copy the ADR template of the agent context, as the standard names it, to `<adr-dir>/<nnnn>-<problem>.md`, with the next free number of its ADR folder, as "ADRs" of the standard says. Fill it with the agreed outline. The line under the title follows "ADRs" too, with the proposer from `git config user.name`.
4. **Check what was written.** For each changed repo, run the `review-architecture` skill with `<repo> <written files> architecture=<architecture repo>` in this session, never in a subagent, as written: `<repo>` as an absolute path, the written files relative to it, and `<architecture repo>` the architecture repo of the platform among the given architecture paths, or `none` when the repo is that repo or the platform has one repo. The agent context `architect` is already built, so the build does nothing. The files are reviewed on disk, before the commit. Keep each report for step 8.
5. **Fix the rules broken.** Read the result line of each report. With no MUST broken and no SHOULD broken, go to step 8. Otherwise take each finding of MUST broken first, then of SHOULD broken:
    - **It keeps the agreed change**, e.g. an ADR named after its solution, an arrow without a label, a colour off the standard: fix it with no question. A diagram is fixed by running the `create-architecture-diagram` skill with `agreed ids=<feature-id>` again, with the agreed change and the fixes; an ADR is edited in place.
    - **It goes against the agreed change**, e.g. the agreed component breaks a platform structure rule: the change itself has to change. Go back to step 6 with the finding and agree a new change with the developer, then write it again from item 2.
    - **The rule is broken on purpose:** state the reason in the file, e.g. in the ADR, agreed with the developer: the next review reports it as an exception.
    Then run the review of item 4 again on the files that changed. One fix and one review again make a round; stop after round 2, with what is still broken.
6. Conflicts and exceptions are not fixed here: they are for the architect, in step 8 and in the PR.
7. When a review stops or gives no report, say which repo and what it reported, and go on to step 8: a review that stops never stops this skill.

### 8. Show and commit

Show per file the cells added, changed and removed (id, label, and source and target of each arrow), as `create-architecture-diagram` reported them, the full text of each ADR, and the absolute path of each file to open in draw.io. Then, from the last review of step 7, the result line of each repo and its conflicts, its exceptions and the rules still broken after the fix rounds, each as the report gives it, or "Review: nothing to report" when there is none. Apply the feedback and show the result again; a change to a written file after the feedback is reviewed again as step 7, item 4, says, within the 2 rounds.

After the developer's explicit yes on the result shown, commit in each changed repo, staging only the written files:

```bash
git -C <repo> add <files>
git -C <repo> commit -m "<feature-ref>: <summary>" -- <files>
```

When the commit adds or changes an ADR, its summary names the ADR as "ADRs" of the standard says.

### 9. Hand over

Tell the developer:

- what is done: per changed repo, the branch, the commit and the changed files;
- what is ready: in the architecture repo, the branch to push and the PR they open on the git host for the architect, titled and described as `conventions.md` says, naming each ADR; in a code repo, the branch with its commits, and each ADR they add or change, for the architect's review;
- what the review of step 7 left for the architect: the conflicts, the exceptions and the rules still broken, one line each, for the PR description; or "the review found nothing to report";
- what is open: the product gaps to pass to the Product Manager as open points for the feature pack.

Then write the feature state, as "Feature state" under "Inputs" says.

## Mapping table

| Feature item | Owning context | Source |
|---|---|---|
| US-71-10: the account manager sets a customer's credit limit | Customers | Context map: Customers owns Customer |
| `customer-detail` screen, credit limit card | Customers | `mockup.html`; Customers owns Customer |
| R-2: an order above the limit is rejected | Subscriptions | Context map: Subscriptions owns Order |
| Exposure on the credit limit card | Q1: Subscriptions or Customers? | Built from Orders and Bills; no context lists it |

## Proposal format

```text
<architecture-repo>  <subscriptions-diagram-path>, page "Subscriptions"
  add     Customer API                                  outside element       check 2
  add     arrow Subscription API -> Customer API        calls [HTTPS]         check 2
  add     remark "Call, not event: R-3 needs the current limit."              check 2
  keep    3 arrows in the older notation (http, SUB), as the developer decided
<architecture-repo>  <context-map-path>, page "Bounded Contexts"
  change  Customers: capability "Manage credit limits"                        check 3
Open: none.
```

## Scope of the skill

- The feature pack and the files of the agent context are reading material. The skill writes only in the given architecture and commits on the feature branch of each changed repo.
- It reviews only what it wrote, with `review-architecture`, in its session: the rest of the architecture is not reviewed here.
- The person clones repos, pushes and opens PRs.
- Besides that, it writes only the work item, its own entries and the last outcome in `FEATURE-STATE.md` of the feature workspace folder ("Feature state" under "Inputs"), never committed.
