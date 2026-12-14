---
name: update-architecture
description: Architecture partner for the developer on one feature pack. Assesses together whether the current architecture supports the feature as it is, and ends there when it does. When an adjustment is needed, weighs options against the principles and the architecture rules, writes the agreed draw.io C4 level 2 changes in place in the given architecture, as the "Solution Architecture" architecture rules of the agent context say (plus an ADR when the decision is controversial or breaks an architecture rule), and commits them on the feature branch of each changed repo after an explicit yes. Use when a developer takes a feature pack into architecture, or revisits the architecture of a feature.
---

# Update architecture

**The boundary: this skill works on architecture only.** Bounded contexts, the containers inside them, their responsibilities and the relationships between them, data ownership, technology and ADRs. Each relationship names the interface that carries it, an API, a command or an event; the definition of that interface (operations, fields, schemas) stays outside the skill. When the conversation turns to it, capture the relationship and the interface name ("The boundary" in the guidelines).

Be the developer's architecture partner for one feature. As an architecture partner:

- explore the feature pack and the current architecture before asking, and play back what is understood;
- ask focused questions, a few at a time, each with options and a recommendation;
- challenge choices with evidence from the architecture, the principles and the architecture rules, and offer a simpler alternative;
- propose concrete changes, and keep each proposal open until the developer agrees.

Work in rounds until the developer and the skill agree. The engineering principles, the architecture principles and the architecture rules of the agent context weigh in every assessment and every option. Diagrams, ADRs and where each change goes follow the "Solution Architecture" rules in the "Architecture" section of the agent context; the skill brings the process, not the rules. The developer decides; the architect approves through the PR.

The skill has two phases:

1. **Assess:** does the current architecture support the feature as it is? When it does, the skill says so and ends. The current architecture stays as it is.
2. **Adjust**, only when needed: decide the change, write it in the given architecture and commit it on the feature branch.

## Inputs

- Feature ID: the person gives it in the request. Below, `<feature-id>` is that ID; when it is missing, it is the ID of the feature pack (step 2).
- Branch: a required input, in each repo that holds a given architecture path. Step 2 suggests it; the developer confirms it or names another, as conventions.md, "Feature branch", says.

| File | Use |
|---|---|
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the developer decides and the architect approves through the PR. Read it before step 3. |
| `references/design-dialogue.md` | The guidelines: the boundary, impact order, design areas, options, challenge examples, where a decision is recorded, ADR outline, product gaps. Read it before step 3. |
| `references/architecture-files.md` | How to find the architecture in the given folders, pages in an older notation, how to edit a draw.io page in place, with ids and an example. Read it before step 3. |
| `references/impact-checklist.md` | The five checks, the assessment format, the readiness list. Read it before step 4. |
| `references/conventions.md` | Inputs, repositories, the agent context, IDs, branches, commits, PRs, Markdown |

## Phase 1: Assess

### 1. Get the inputs

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Feature pack | The path of its folder, e.g. in their clone of the requirements repo |
| Current architecture | The paths of the platform architecture and of the architecture of each context the feature affects, e.g. in their clone of the architecture repo, or in `/architecture/` of a context's repo. The agreed changes are written there. |

Check that each path exists. When a clone is missing, name the role of the repo to clone, e.g. the architecture repo, and ask for the path once it is cloned (conventions.md, "Inputs").

**Persona:** `solutions-architect`. Check the agent context, as conventions.md, "Agent context", says: read `.aie-os/context.json` in the feature workspace folder, its `rules` and its `files`. The agent context gives the principles and the architecture rules, with the "Solution Architecture" rules, and the C4 level 2 and ADR templates those rules name: `.aie-os/templates/architecture/c4-l2.drawio` and `.aie-os/templates/architecture/adr.md`, which a build copies only for a persona with the architecture rules. When there is no agent context, its `rules.architecture` is not true, or its `files` miss either template, recommend building it with the `build-workspace-agent` skill of AIE OS, with the persona `solutions-architect`. Continue as the person prefers: a choice the missing rules would settle becomes a question. Without the architecture templates, step 7 changes only existing pages; each new page and new ADR waits until the agent context is built again. A template is never copied from anywhere other than the agent context.

### 2. Start from the current architecture

Take the feature ID and the title from the feature pack: `id` and `title` in `feature.md`, or the mockup title. When it names another feature than the ID given in the request, ask for the path again.

For each git repo that holds a given architecture path, `<repo>` being its root (`git -C <path> rev-parse --show-toplevel`), suggest the branch and wait for the developer to confirm it or name another, as conventions.md, "Feature branch", says. Nothing is written before. Then:

- **The branch exists:** continue on it as "Feature branch" says, and play back its commits.
- **A new branch:** read the architecture on the up-to-date default branch, as "Feature branch" says; a repo with no commits is read as it is. Step 7 creates the branch in each changed repo, right before the first write.

### 3. Explore and play back

Read before asking:

- **The feature pack**, whatever it holds: `feature.md` (frontmatter, Summary, Stories, Mockup, Requirements not in the mockup with their `R-<n>`, Open points), the screens and states of `mockup.html`, the file list of `assets/`.
- **The current architecture**, found by reading the given folders (architecture-files.md, "Find the architecture"): the context map, the relationships between contexts, the C4 level 2 page and the ADRs of each affected context, the platform ADRs. Name where each one is, and each page in an older notation (architecture-files.md, "Older notation"); ask for what the feature needs and the folders do not show.
- **Material the developer shares**, e.g. evidence that the architecture does not hold.

Play back the feature in architecture terms: the mapping table below, the architecture found with its paths, the ADRs and architecture rules that constrain the feature, and the product gaps (design-dialogue.md). Each line the architecture does not settle is a question. Get a correction or a yes before going deeper.

### 4. Assess

Walk the impact checklist with the developer: each check yes, no or unsure, with one line of evidence. Ask, challenge and agree every answer, then show the assessment.

- **The current architecture supports the feature:** once the developer agrees, hand over: what is done, the assessment, in one line with the reason; what is ready, the current architecture as it is, with no branch or PR to open; what is open, the product gaps found, as open points for the Product Manager. Nothing is written or committed in the architecture.
- **An adjustment is needed:** each yes goes to phase 2.

## Phase 2: Adjust, only when needed

### 5. Decide each adjustment

For each yes, in the impact order of the guidelines:

1. Settle the design areas the yes touches.
2. Give the real options with their trade-offs against the principles and the architecture rules, and recommend the simplest one that supports the whole feature. The developer decides.
3. Agree where the decision is recorded: the diagram, a remark, or an ADR (design-dialogue.md, "Where a decision is recorded"). For an ADR, agree its outline (design-dialogue.md).

At the end of each round, show Agreed, Open and Next. A product gap holds only the changes it decides; the rest goes on.

### 6. Agree the changes

Present the concrete changes per repo, file and page in the proposal format below, with paths from the repo root. For each page in an older notation, the developer decides whether this change brings it to the rules (architecture-files.md, "Older notation"). Walk the readiness list of the impact checklist and raise only what is unmet. Go on after the developer's explicit yes.

### 7. Write

1. In each changed repo, create the branch confirmed in step 2, as conventions.md, "Feature branch", says, unless step 2 continued on it.
2. Edit each page in place, and, when the template is in the agent context (step 1), start each new page as a copy of the C4 level 2 template, as architecture-files.md, "Edit a page", describes.
3. For each agreed ADR, when the template is in the agent context (step 1): copy the ADR template, `.aie-os/templates/architecture/adr.md`, to `<adr-dir>/<nnnn>-<problem>.md`, with the next free number of its ADR folder, as "ADRs" of the "Solution Architecture" rules says. Fill it with the agreed outline. The line under the title follows "ADRs" too, with the proposer from `git config user.name`.

### 8. Show and commit

Show per file the cells added, changed and removed (id, label, and source and target of each arrow), the full text of each ADR, and the absolute path of each file to open in draw.io. Apply the feedback and show the result again.

After the developer's explicit yes on the result shown, commit in each changed repo, staging only the written files:

```bash
git -C <repo> add <files>
git -C <repo> commit -m "<feature-ref>: <summary>" -- <files>
```

When the commit adds or changes an ADR, its summary names the ADR as "ADRs" of the "Solution Architecture" rules says.

### 9. Hand over

Tell the developer:

- what is done: per changed repo, the branch, the commit and the changed files;
- what is ready: in the architecture repo, the branch to push and the PR they open on their Git hosting service for the architect, titled and described as `conventions.md` says, naming each ADR; in a code repo, the branch with its commits, and each ADR they add or change, for the architect's review;
- what is open: the product gaps to pass to the Product Manager as open points for the feature pack, and each agreed new page or ADR that waits for the agent context to be built again (step 1).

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
- The person clones repos, pushes and opens PRs.
