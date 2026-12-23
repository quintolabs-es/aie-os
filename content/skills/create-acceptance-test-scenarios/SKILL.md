---
name: create-acceptance-test-scenarios
description: Acceptance test partner for the developer on one feature pack. Explores the feature pack only, works out together concrete acceptance test scenarios for every screen state and every requirement, each through its entry point, the UI or the public API, shows which scenarios cover each part of the pack, and hands product questions over for the Product Manager. Writes scenarios/<feature-id>.md in the acceptance tests repo and commits it on the feature branch of that repo after an explicit yes. Use when a developer takes a feature pack into acceptance test scenarios, or revisits its scenarios. Not for writing or running tests.
---

# Create acceptance test scenarios

**The boundary: this skill writes the acceptance test scenarios of one feature, and only `scenarios/<feature-id>.md` in the acceptance tests repo.** The scenarios come from the feature pack only. Product decisions belong to the Product Manager: a gap in the pack is a product question, handed over, and its cases wait in the not-automated list ("Product questions" below).

Be the developer's acceptance test partner for one feature. As an acceptance test partner:

- explore the feature pack before asking, and play back what is understood;
- ask focused questions, a few at a time, each with options and a recommendation;
- challenge scenarios with evidence from the feature pack and the testing rules of the agent context, and offer a concrete case;
- propose concrete scenarios, and keep each proposal open until the developer agrees.

Work in rounds until the developer and the skill agree. The testing rules of the agent context weigh in every scenario; the skill brings the process and the format, not the rules. The developer decides; the tech lead approves through the PR.

The scenarios are the definition of done of the feature. Each scenario has a unique name that stays the same while its case does.

## Inputs

- Feature ID: given in the request, `<feature-id>` below; when it is missing, it is the ID of the feature pack (step 2).
- Branch: a required input. Step 2 suggests the feature branch in the acceptance tests repo; the developer confirms it or names another, as conventions.md, "Feature branch", says.
- Feature state: `FEATURE-STATE.md` in the feature workspace folder, optional, as `references/feature-state-format.md` says; read that file before step 1. Step 1 takes from it the feature pack and the clone of the acceptance tests repo, and the feature ID when the request gives none. Step 8, and any stop, write the work item: kind `feature`, the ID, the title and the feature pack; and the output `Acceptance test scenarios`: `scenarios/<feature-id>.md` in that clone, its branch once confirmed, and its status, `draft` until the commit of step 7, then `committed`.

| File | Use |
|---|---|
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the developer decides and the tech lead approves through the PR. Read it before step 3. |
| `references/scenarios-format.md` | The scenarios file: structure, keywords, entry points, how to write a scenario, an example, review prompts. Read it before step 4. |
| `assets/scenarios.md` | Template for the scenarios file |
| `references/conventions.md` | IDs, folders, branches, commits, Markdown |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Steps

### 1. Get the inputs

Read the feature state first, as "Feature state" under "Inputs" says. What it holds is not asked for again.

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Feature pack | The path of its folder in their clone of the requirements repo, `<pack>` below |
| Acceptance tests repo | The path of their clone of the acceptance tests repo, `<acceptance-repo>` below |

Check that each path exists. When a clone is missing, name the repo to clone by its role (conventions.md, "Inputs"), and ask for the path once it is cloned.

**Persona:** the one of the stack of the acceptance tests repo, as its `DEVELOPMENT.md` shows (`conventions.md`, "Persona"). Build the agent context: run the `build-workspace-agent` skill with `repo=<acceptance-repo>` in this session, as conventions.md, "One skill at a time", says. It builds nothing when the folder already holds it. The agent context gives the testing rules the scenarios serve. A build that does not finish stops the skill.

### 2. Start from the current feature pack

Read the feature ID and the title of the pack: the `id` and the title of `feature.md`, or the feature ID and the title in the mockup title. The ID is `<feature-id>` when the run gave none; when it names another feature, ask for the path again.

Suggest the branch in `<acceptance-repo>` and wait for the developer to confirm it or name another: the feature branch of this feature, or a new one named as conventions.md, "Feature branch", says. Nothing is written before. Then:

- **The feature pack is not the merged one:** fetch its repo with `git -C <pack> fetch --prune origin`; `<pack-default>` is the default branch of the requirements repo, found as "Feature branch" finds `<default>`. When `git -C <pack> ls-tree --name-only origin/<pack-default> -- .` prints nothing, e.g. a new pack not merged yet, or `git -C <pack> diff --stat origin/<pack-default> -- .` shows changes, e.g. an unmerged pack update or a clone behind: show it and ask how to continue. The scenarios are written against the merged pack.
- **The branch exists:** continue on it as "Feature branch" says.
- **A new branch:** read on the up-to-date default branch, as "Feature branch" says. Step 6 creates the branch, right before the first write.

When `scenarios/<feature-id>.md` exists in `<acceptance-repo>`, the run is a revisit: continue as "Revisit the scenarios" says.

### 3. Explore and play back

Read before asking:

- **The feature pack**, whatever it holds: `feature.md` (frontmatter, Summary, Stories, Mockup, every `R-<n>` under Requirements not in the mockup, Open points), every screen and state of the mockup (`mockup.html#<screen>/<state>`) with the places the feature marks, and the file list of `assets/`.
- **The entry point of each part**, from the pack alone: UI when the mockup shows the screens of the part; API when the feature has no UI, or when the mockup shows an output that is not a screen, e.g. an email or a report. For API, the public API as the pack names it, or else the actor and the behavior in the words of the pack.
- **Material the developer shares**, e.g. sample data.

Play back in a few lines, as the example below shows: the screens and states, the requirements, the open points of the pack, the entry point of each part, and the product questions found. Get a correction or a yes before going deeper.

```text
E12-F03 Customer credit limit
  Screens       customer: populated, near-limit, no-limit, read-only; edit-limit: default, validation, saved (mockup.html)
  Requirements  R-1 the near-limit state starts at 90% of the limit; R-2 only the "Edit credit limit" permission changes the limit
  Open points   none in feature.md
  Entry point   UI: the customer screen and the edit-limit dialog (mockup.html)
  Questions     Q1 Product Manager: is a credit limit of exactly 0 "no credit" or "no limit"?
```

### 4. Write the scenarios with the developer

In rounds:

1. **Agree the cases.** For each screen state and each `R-<n>`, propose the cases that prove it: the main case and the edges the pack names or implies, e.g. exactly at a limit, no permission, empty, invalid input, existing data (collaboration.md, "Challenge"). Each case gets its name, its entry point and its rule when the pack states one. A case that will not be automated goes to the not-automated list with its reason. Agree the list before the steps.
2. **Write the steps** of each agreed case in the format of scenarios-format.md, with concrete values: names, amounts and dates as real data has them, and texts exactly as the mockup shows them.
3. **Challenge** the scenarios, the developer's included, with the review prompts of scenarios-format.md and the challenge list of collaboration.md.

Ask each question with what it blocks, its options and a recommendation, e.g. "Q2 blocks the near-limit scenarios. Options: one case at exactly 90%, or one case on each side of it. Recommended: both sides, 4,499.99 and 4,500.00 EUR of a 5,000.00 EUR limit, because R-1 starts the state at exactly 90%. Agree?"

At the end of each round, show Agreed, Open and Next. A product question holds only the scenarios it decides; the rest goes on.

### 5. Check the coverage

Show which scenarios cover each mockup state and each `R-<n>`, as the coverage table below shows. A state or a requirement with no scenario is a gap: add a scenario, list the case as not automated with its reason, or raise a product question. The table is shown in the session only; the scenarios file holds the scenarios and the not-automated list.

The coverage check is the skill's readiness list (collaboration.md, "Readiness"): every mockup state and `R-<n>` has a scenario, a not-automated item with its reason, or a product question. Open product questions are tracked in the session as `- Q<n>: <question>. Owner: Product Manager. Blocks: <scenarios>.`, and in the scenarios file as not-automated items with the reason "open product question".

Play back the agreed scenarios, the not-automated list and the coverage, with what they replace on a revisit, and go on after the developer's explicit yes.

### 6. Write the scenarios file

1. Create the branch confirmed in step 2, as conventions.md, "Feature branch", says, unless step 2 continued on it.
2. Start `scenarios/<feature-id>.md` in `<acceptance-repo>` from the template, and write the agreed scenarios and the not-automated list as scenarios-format.md describes.

### 7. Approve and commit

Show the developer the scenarios file in full, the coverage table and the product questions. Apply the feedback and show the result again. Ask "Approve the acceptance test scenarios? (yes/no)".

After the explicit yes, commit only the scenarios file:

```bash
git -C <acceptance-repo> add scenarios/<feature-id>.md
git -C <acceptance-repo> commit -m "<feature-ref>: acceptance test scenarios" -- scenarios/<feature-id>.md
```

A change after the yes is shown and approved again.

### 8. Hand over

Tell the developer:

- what is done: the approved acceptance test scenarios and their commit;
- what is ready: `scenarios/<feature-id>.md` on the branch to push, for the tech lead to approve in a PR in the acceptance tests repo on the git host, titled and described as `conventions.md` says;
- what is open: the product questions to pass to the Product Manager, who records them in the feature pack; their cases wait in the not-automated list with the reason "open product question".

Then write the feature state, as "Feature state" under "Inputs" says.

## Revisit the scenarios

Running the skill again when `scenarios/<feature-id>.md` exists in `<acceptance-repo>`, e.g. after the pack answers a product question, or when a scenario looks wrong, updates it in place:

- Ask what triggered the revisit, and play back the scenarios and the not-automated items it touches.
- Work through steps 3 to 6 for what changes. A scenario whose case stays the same keeps its name.
- Commit after an explicit yes with `<feature-ref>: update acceptance test scenarios`, staging only the scenarios file as step 7 says.
- In the hand-over, name the scenarios added, changed and removed.

## Coverage table

| Feature pack item | Scenarios |
|---|---|
| `customer/populated` (mockup) | A new credit limit is saved; Exposure just below 90% of the limit shows no warning |
| `customer/near-limit` (mockup) | Exposure at exactly 90% of the limit shows Near limit |
| `customer/no-limit` (mockup) | A customer without a credit limit shows No limit |
| `customer/read-only` (mockup) | A user without the edit permission sees the credit limit read-only |
| `edit-limit/default`, `edit-limit/saved` (mockup) | A new credit limit is saved |
| `edit-limit/validation` (mockup) | A negative credit limit is rejected |
| R-1: The near-limit state starts at 90% of the limit. | Exposure just below 90% of the limit shows no warning; Exposure at exactly 90% of the limit shows Near limit |
| R-2: Only users with the "Edit credit limit" permission change the limit. Every other user sees it read-only. | A new credit limit is saved; A user without the edit permission sees the credit limit read-only |
| A credit limit of exactly 0 | None: Q1 for the Product Manager; not automated, "open product question" |

## Product questions

A gap in the feature pack that decides a scenario belongs to the Product Manager. The skill reads the pack and writes only the scenarios file, so it drafts the question for the developer to pass on:

```text
Product question for the E12-F03 feature pack:
- Is a credit limit of exactly 0 "no credit" or "no limit"? Owner: Product Manager.
Why it matters: the answer decides what the credit limit card shows for a limit of 0.
Options: a) "No credit", b) "No limit".
```

The Product Manager records it in the pack. The open points the pack already lists are product questions too. Their cases wait in the not-automated list with the reason "open product question"; the rest goes on.

## Scope of the skill

- The feature pack and the files of the agent context are reading material. The skill writes only `scenarios/<feature-id>.md` in `<acceptance-repo>` and commits it on the feature branch of the acceptance tests repo, never the acceptance tests.
- Run the skill in a session of its own.
- The person clones repos, pushes and opens PRs.
- Besides that, it writes only the work item, its own entries and the last outcome in `FEATURE-STATE.md` of the feature workspace folder ("Feature state" under "Inputs"), never committed.
