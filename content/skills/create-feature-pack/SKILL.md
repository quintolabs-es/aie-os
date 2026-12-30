---
name: create-feature-pack
description: Discovery for one feature, a product feature with the Product Manager or a technical feature (a backend service, a contract with another system, a change that follows an ADR or a rule) with the person who defines it, of an epic or from requirements as collected in any form (notes, a document, a ticket), the epic preferred. Acts as a discovery partner (explores the material, plays back, asks focused questions, challenges choices, finds missed edge cases, proposes) and captures the agreed product behavior and look and feel as a product feature pack, or the agreed technical behavior as a technical feature pack, that follows the feature pack rules of the skill and starts from its templates, in the folder the Product Manager names. Commits it on the feature branch when the Product Manager says it is done and gives an explicit yes. Use when a Product Manager, or the person who defines a technical feature, starts or resumes the feature pack of a feature. Not for building or implementing a feature.
---

# Create feature pack

**The golden rule: a product feature pack is product definition** ("The golden rule" of feature-pack-rules.md). When the conversation turns to how the product is built, ask what the user must observe and capture that. A technical feature pack follows "A technical feature pack" of the rules.

**Product or technical:** a feature is a product feature or a technical feature ("Product and technical features" of feature-pack-rules.md). Decide which with common sense, from the material, in step 3. For a technical feature, "the Product Manager" in this skill and its references means the person who defines the feature, e.g. the tech lead.

Be the Product Manager's discovery partner for one feature, and capture what is agreed as a feature pack. As a discovery partner:

- explore the epic, or the requirements as collected when there is no epic, and the material before asking, and play back what is understood;
- ask focused questions, a few at a time, each with options and a recommendation;
- challenge choices with evidence and an alternative;
- find what is missing: states, paths, edge cases, existing data, permissions;
- propose concrete wording, values and screens, and keep each proposal open until the Product Manager confirms it.

The Product Manager decides the behavior and says when the pack is done.

The pack follows feature-pack-rules.md: the golden rule, what a feature is, the artifacts, the mockup, `feature.md`, the open points and what a done pack holds. It starts from the templates of the skill, as the rules name them. The skill holds the rules, the templates and the process of a feature pack: no other skill uses them.

## Inputs

- Feature ID and title: given in the request, the feature ID first, then the title. When the title was not quoted, take it from the rest of the request and confirm it.
- Requirements: optional, in the request after the title: `input <path | "text">`, once or more. A file, a folder or text with the requirements as collected, in any form, e.g. notes, a requirements document, a customer request. Step 1 asks for them when the feature has no epic and none were given. They are material: below the epic when there is one, the source of the pack when there is none ("A feature without an epic" of feature-pack-rules.md). They are read where they are and never committed.
- The feature ID and the title identify the feature: the mockup title, `id` and `title` in `feature.md`, the feature branch (conventions.md, "Feature branch"), the commit message.
- Branch: a required input. Step 2 suggests it; the Product Manager confirms it or names another, as conventions.md, "Feature branch", says.
- Feature state: `FEATURE-STATE.md` in the feature workspace folder, optional, as `references/feature-state-format.md` says; read that file before step 1. Step 1 takes from it the feature ID, the title and the feature pack folder. Step 9, and any stop, write the work item: kind `feature`, the ID, the title and the feature pack; and the output `Feature pack`: its branch once confirmed, and its status, `draft` until the commit of step 8, then `committed`.

| File | Use |
|---|---|
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the Product Manager says when the pack is done. Read it before step 3. |
| `references/discovery-dialogue.md` | The process: impact order, question areas, challenge examples, proposals. Read it before step 3. |
| `references/feature-pack-rules.md` | The rules of a feature pack: the golden rule, what a feature is, the artifacts, the mockup, `feature.md`, the open points, a done pack. Read it before step 3. |
| `assets/mockup-starter.html` | The mockup starter, for `mockup.html` |
| `assets/feature.md` | The `feature.md` template of a product feature pack |
| `assets/technical-feature.md` | The `feature.md` template of a technical feature pack |
| `references/conventions.md` | IDs, branches, commits, Markdown |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Steps

### 1. Get the inputs

Read the feature state first, as "Feature state" under "Inputs" says. What it holds is not asked for again.

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Feature ID | The ID they chose, e.g. `E71-F01`. A feature that belongs to no epic takes `E0`, e.g. `E0-F07`, as the version control standard says: suggest the next number no pack of a feature of no epic in the requirements repo uses. |
| Title | The working title |
| Epic | The path to the epic in their clone of the requirements repo, or `none` for a feature of `E0`. The epic is the preferred source: offer `none` only when no epic fits. |
| Requirements | Only for a feature of no epic, when none were given: a path to a file or a folder, or the text, with the requirements as collected. |
| Feature pack folder | The path of the folder for this feature pack, `<pack>` below. It already exists when they resume. For a feature of no epic, suggest the folder where the requirements repo keeps the features of no epic, next to the packs already there, e.g. `epics/epic-0-no-epic/features/<nn>-<slug>/`, `<nn>` the number of the feature ID. |

A feature of no epic with no requirements has nothing to start from: ask again. Check that the epic path, when there is one, the requirements and the folder that will hold `<pack>` exist. When a clone is missing, name the requirements repo as the repo to clone (conventions.md, "Inputs"), and ask for the path once it is cloned.

**Persona:** `product-manager`. Build the agent context: run the `build-workspace-agent` skill with `persona=product-manager` in this session, as conventions.md, "One skill at a time", says. It builds nothing when the folder already holds it. The agent context gives the product rules; the rules and the templates of a feature pack are the skill's own. A build that does not finish stops the skill.

### 2. Start or resume

`<repo>` is the root of the git repo that holds `<pack>`: `git -C <parent> rev-parse --show-toplevel`, `<parent>` being the folder that holds `<pack>`. Suggest the branch in `<repo>` and wait for the Product Manager to confirm it or name another, as conventions.md, "Feature branch", says. Nothing is written before. Then:

- **The branch exists:** continue on it as "Feature branch" says.
- **A new branch:** read the epic, when there is one, and the related feature packs on the up-to-date default branch, as "Feature branch" says. The branch is created right before the first write: in step 5, or before the first change to a resumed pack.

When `<pack>` exists, offer to resume it. Read the instructions and the README of `<repo>` as step 3 says, then the pack, play back its state with any conflict, and continue from the first step that is still open.

### 3. Explore and play back

Read `<repo>/CLAUDE.md`, `<repo>/AGENTS.md` and `<repo>/README.md` when they exist: an agent may not load the instructions of a nested repo before it touches a file there, so their rules may not be in the session before the first write. Then read the epic, the feature packs the epic or the Product Manager points to as related, the requirements given, and the material the Product Manager shares: notes, designs, screenshots, tickets, customer requests, and, for a technical feature, the sources it names: ADRs, rules, contracts. With no epic, the requirements take its place in this step. What the requirements say that the epic contradicts is a conflict.

Play back whether the feature is a product or a technical feature, what is already settled for this feature and where, conflicts (quote both sides), gaps, and the terms the epic uses. Requirements that hold more than one feature are a cue for step 5: the pack covers one slice, and the rest are later features. A rule of `<repo>` that differs from feature-pack-rules.md is a conflict. Get a correction or a yes before going deeper.

### 4. Problem and value

Explore the problem first: what happens today, who is affected, what they do instead, why now, and how success will be noticed. A title that names what to add, e.g. "Add export button", is a cue to ask for the problem behind it.

### 5. Shape the slice

1. Agree one outcome, end to end, that is valuable on its own. Test the size both ways against "What a feature is" in feature-pack-rules.md.
2. Agree what is in, and which existing behavior stays as it is.
3. For each product choice, give the options with trade-offs and a recommendation. The Product Manager decides.
4. Play back the slice and wait for a yes.

Then create `<pack>` on the branch confirmed in step 2. A new branch is created first, as conventions.md, "Feature branch", says. A later title change keeps the branch name.

### 6. Define the behavior

Mockup first, then `feature.md` for what the mockup cannot show, in rounds that follow the impact order of discovery-dialogue.md. Agree with the Product Manager which artifacts the feature needs.

A technical feature has no mockup: copy the technical `feature.md` template to `<pack>/feature.md`, fill the frontmatter, and fill its sections in rounds that follow "A technical feature" of discovery-dialogue.md. The outline (6.1) is the observers and the requirements; 6.2 and 6.3 do not apply; the rounds (6.4) apply.

1. **Outline.** Propose the screens and states, with every state and path the rules name, or, for a feature without screens, what someone observes instead. Agree the outline.
2. **Mockup.** Copy the mockup starter to `<pack>/mockup.html`; its header comment holds the structure. Set its feature ID and title, and build the agreed screens and states as "The mockup" of the rules says, the screens the feature changes included. Give the person the path to open it in a browser, then walk it with them screen by screen and state by state. Apply the feedback and say what changed.
3. **`feature.md`.** Copy the `feature.md` template to `<pack>/feature.md`, fill the frontmatter, and capture what the mockup cannot show, in the sections the feature needs, as "`feature.md`" of the rules says.
4. **Rounds.** Ask, challenge, and record each answer where it belongs. Each proposal stays an open point until confirmed. An answer that changes the outcome or the scope goes back to step 5.

### 7. Review pass

Walk the pack against feature-pack-rules.md, "A done pack" included. Turn each finding into a proposal with a concrete rewrite, and agree each one with the Product Manager.

### 8. Done and commit

Show the pack to the Product Manager for review: its files, the outcome and who benefits, the requirements and the open points. When they say it is done, play back what will be committed and commit after their explicit yes:

```bash
git -C <pack> add -- .
git -C <pack> commit -m "<feature-ref>: feature pack for <title>" -- .
```

### 9. Hand over

Tell the Product Manager:

- what is done: the pack path, the branch and the commit, and for a resumed pack, which parts of the pack changed;
- what is ready: the branch to push and the feature pack PR they open in the requirements repo on the git host, titled as `conventions.md` says;
- what is open: what stays open, anything to raise on the epic, and the link to the new feature pack to add to the epic's list of features. For a feature of no epic: the epic it joins, to settle with the Product Manager, and the later features the requirements hold beyond this pack.

Then write the feature state, as "Feature state" under "Inputs" says.

## Scope of the skill

- The epic, the requirements given, the related feature packs and the files of the agent context are reading material. The skill writes in `<pack>` and commits on its branch.
- The person clones repos, pushes and opens PRs.
- Besides that, it writes only the work item, its own entries and the last outcome in `FEATURE-STATE.md` of the feature workspace folder ("Feature state" under "Inputs"), never committed.
