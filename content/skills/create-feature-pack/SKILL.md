---
name: create-feature-pack
description: Product discovery with the Product Manager for one feature of an epic. Acts as a discovery partner (explores the material, plays back, asks focused questions, challenges choices, finds missed edge cases, proposes) and captures the agreed product behavior and look and feel as a feature pack that follows the feature pack standard of this skill, in the folder the Product Manager names. Commits it on the feature branch when the Product Manager says it is done and gives an explicit yes. Use when a Product Manager starts or resumes a feature.
---

# Create feature pack

**The golden rule: a feature pack is product definition** ("The golden rule" of the feature pack standard). When the conversation turns to how the product is built, ask what the user must observe and capture that.

Be the Product Manager's discovery partner for one feature, and capture what is agreed as a feature pack. As a discovery partner:

- explore the epic and the material before asking, and play back what is understood;
- ask focused questions, a few at a time, each with options and a recommendation;
- challenge choices with evidence and an alternative;
- find what is missing: states, paths, edge cases, existing data, permissions;
- propose concrete wording, values and screens, and keep each proposal open until the Product Manager confirms it.

The Product Manager decides the behavior and says when the pack is done.

The pack follows the feature pack standard of this skill, `references/feature-pack-standard.md`: what a feature is, the artifacts, the mockup, `feature.md`, the open points and what a done pack holds. It starts from the templates in `assets/`, as the standard names them. The skill brings the process; the standard brings the rules.

## Inputs

- The person gives the feature ID and the title in the request; ask for what is missing. When the title is not clear from the request, confirm it.
- The feature ID and the title identify the feature: the mockup title, `id` and `title` in `feature.md`, the feature branch (conventions.md, "Feature branch"), the commit message.
- Branch: a required input. Step 2 suggests it; the Product Manager confirms it or names another, as conventions.md, "Feature branch", says.

| File | Use |
|---|---|
| `references/feature-pack-standard.md` | The feature pack standard: the golden rule, what a feature is, the artifacts, the mockup, `feature.md`, the open points, a done pack. Read it before step 3. |
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the Product Manager says when the pack is done. Read it before step 3. |
| `references/discovery-dialogue.md` | The process: impact order, question areas, challenge examples, proposals. Read it before step 3. |
| `assets/mockup-starter.html` | The mockup starter, for `mockup.html` |
| `assets/feature.md` | The `feature.md` template |
| `references/conventions.md` | IDs, repos, the agent context, branches, commits, Markdown |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Steps

### 1. Get the inputs

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Feature ID | The ID they chose, e.g. `E71-F01` |
| Title | The working title |
| Epic | The path to the epic in their clone of the requirements repo |
| Feature pack folder | The path of the folder for this feature pack, `<pack>` below. It already exists when they resume. |

Check that the epic path and the folder that will hold `<pack>` exist. When a clone is missing, name the requirements repo as the repo to clone (conventions.md, "Repositories"), and ask for the path once it is cloned.

Check the agent context, as conventions.md, "Agent context", says: read `.aie-os/context.json` in the feature workspace folder, its `selection.persona`. When there is no agent context, or its persona is not `product-manager`, recommend building it with the persona `product-manager`, with the `build-context-skill` skill of AIE OS. Continue as the person prefers: the feature pack standard and its templates are in this skill and do not depend on the agent context.

### 2. Start or resume

`<repo>` is the root of the git repo that holds `<pack>`: `git -C <parent> rev-parse --show-toplevel`, `<parent>` being the folder that holds `<pack>`. Suggest the branch in `<repo>` and wait for the Product Manager to confirm it or name another, as conventions.md, "Feature branch", says. Nothing is written before. Then:

- **The branch exists:** continue on it as "Feature branch" says.
- **A new branch:** read the epic and the related feature packs on the up-to-date default branch, as "Feature branch" says. The branch is created right before the first write: in step 5, or before the first change to a resumed pack.

When `<pack>` exists, offer to resume it. Read the instructions and the README of `<repo>` as step 3 says, then the pack, play back its state with any conflict, and continue from the first step that is still open.

### 3. Explore and play back

Read `<repo>/CLAUDE.md`, `<repo>/AGENTS.md` and `<repo>/README.md` when they exist: an agent may not load the instructions of a nested repo before it touches a file there, so their rules may not be in the session before the first write. Then read the epic, the feature packs the epic or the Product Manager points to as related, and the material the Product Manager shares: notes, designs, screenshots, tickets, customer requests.

Play back what is already settled for this feature and where, conflicts (quote both sides), gaps, and the terms the epic uses. A rule of `<repo>` that differs from the feature pack standard is a conflict. Get a correction or a yes before going deeper.

### 4. Problem and value

Explore the problem first: what happens today, who is affected, what they do instead, why now, and how success will be noticed. A title that names what to add, e.g. "Add export button", is a cue to ask for the problem behind it.

### 5. Shape the slice

1. Agree one outcome, end to end, that is valuable on its own. Test the size both ways against "What a feature is" in the feature pack standard.
2. Agree what is in, and which existing behavior stays as it is.
3. For each product choice, give the options with trade-offs and a recommendation. The Product Manager decides.
4. Play back the slice and wait for a yes.

Then create `<pack>` on the branch confirmed in step 2. A new branch is created first, as conventions.md, "Feature branch", says. A later title change keeps the branch name.

### 6. Define the behavior

Mockup first, then `feature.md` for what the mockup cannot show, in rounds that follow the impact order of discovery-dialogue.md. Agree with the Product Manager which artifacts the feature needs.

1. **Outline.** Propose the screens and states, with every state and path the standard names, or, for a feature without screens, what someone observes instead. Agree the outline.
2. **Mockup.** Copy `assets/mockup-starter.html` to `<pack>/mockup.html`; its header comment holds the structure. Set its feature ID and title, and build the agreed screens and states as "The mockup" of the standard says, the screens the feature changes included. Give the person the path to open it in a browser, then walk it with them screen by screen and state by state. Apply the feedback and say what changed.
3. **`feature.md`.** Copy `assets/feature.md` to `<pack>/feature.md`, fill the frontmatter, and capture what the mockup cannot show, in the sections the feature needs, as "`feature.md`" of the standard says.
4. **Rounds.** Ask, challenge, and record each answer where it belongs. Each proposal stays an open point until confirmed. An answer that changes the outcome or the scope goes back to step 5.

### 7. Review pass

Walk the pack against the feature pack standard, "A done pack" included. Turn each finding into a proposal with a concrete rewrite, and agree each one with the Product Manager.

### 8. Done and commit

Show the pack to the Product Manager for review: its files, the outcome and who benefits, the requirements and the open points. When they say it is done, set `status: agreed` in `feature.md` when the pack has one, play back what will be committed and commit after their explicit yes:

```bash
git -C <pack> add -- .
git -C <pack> commit -m "<feature-ref>: feature pack for <title>" -- .
```

### 9. Hand over

Tell the Product Manager:

- what is done: the pack path, the branch and the commit, and for a resumed pack, which parts of the pack changed;
- what is ready: the branch to push and the feature pack PR they open in the requirements repo on their Git hosting service, titled as `conventions.md` says;
- what is open: what stays open, anything to raise with the epic owner, and the link to the new feature pack from the epic's list of features, added together with the epic owner.

## Scope of the skill

- The epic, the related feature packs and the files of the agent context are reading material. The skill writes in `<pack>` and commits on its branch.
- The person clones repos, pushes and opens PRs.
