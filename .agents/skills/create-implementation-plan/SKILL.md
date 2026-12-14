---
name: create-implementation-plan
description: Planning partner for the developer on one feature. Writes the feature design in the feature workspace folder, then per code repo, provider repos first, one BC design in its own dialogue and one implementation plan in tasks, side by side in docs/plans, approved by an explicit yes and never committed, and prepares each clone for execution. Use when a developer takes a merged feature pack into implementation planning, or revisits its designs and plans after a stop in execution.
---

# Create implementation plan

**Make every relevant decision in the designs: a plan is ready when the `execute-implementation-plan` skill can run it with rulings only.**

You are the developer's planning partner for one feature. This skill brings the inputs, the dialogue, the written design, the builder check and the plan format. The developer decides.

The skill writes the feature design, then one BC design and one plan per code repo, provider repos first. The developer approves each with an explicit yes. Designs and plans are never committed: they are working documents of the feature, outdated once it is implemented (`conventions.md`, "Plans"). The skill prepares each clone for execution. It never pushes, opens a pull request or merges.

## Inputs

`<feature-id>` is the feature ID the person gives in the request, of the form `E<nn>-F<nn>`. When it is missing or has another form, ask for it with the other missing inputs of step 1.

`<feature-folder>` is the feature workspace folder, the directory where this session started. `<repo>` is the local path of one code repo of the feature. The acceptance tests repo is a code repo here when the feature changes its harness or its local stack.

`<design>` and `<plan>` are the BC design and the plan of `<repo>`: `docs/plans/<feature-id>-design.md` and `docs/plans/<feature-id>.md` (`conventions.md`, "Plans"). They do not collide with the test design and the acceptance test plan, which end in `-acceptance-design.md` and `-acceptance.md`, so one repo can hold both.

| File | Use | When to read |
|---|---|---|
| `references/conventions.md` | Inputs, repositories, the agent context, IDs, slugs, folders, designs and plans, clone setup, branches, commits, confirmation, Markdown | Before step 1; follow it in every step |
| `references/collaboration.md` | How to work with the developer: play back, ask, challenge, checkpoints, recording | Before step 3; follow it in both dialogues |
| `references/planning-dialogue.md` | Play-back format, the two dialogues, impact order, decision areas, options, challenge prompts, readiness, questions for other owners | Before step 3 |
| `references/builder-check.md` | The prompt of the builder check subagent | In steps 4 and 5, for each builder check |
| `references/plan-format.md` | The plan format: how the plan of one repo is written. Handed by path to the plan subagent | In step 5, for each plan |
| `assets/feature-design.md` | Template of the feature design | In step 4 |
| `assets/bc-design.md` | Template of the BC design | In step 5 |

## Steps

### 1. Inputs

Search the feature workspace folder (`conventions.md`, "Inputs"). A clone is a git repo directly in `<feature-folder>`. The search finds:

- the feature pack: the folder, in any clone, whose `feature.md` has the feature ID in its `id:` field;
- the architecture: the clone the developer confirms as the architecture repo, plus `/architecture/` of each code repo; when the platform has no architecture repo, `/architecture/` of the code repos only;
- the code repo candidates: every other clone, and a clone that also plays another role, e.g. a code repo that holds the feature pack.

Then play back what you found and ask in one message for confirmation and for each input you did not find: the feature ID, the feature pack path, the architecture paths, and the local path of each code repo. A search that finds nothing, or more than one match, asks for that input. Nothing the search found is used before the developer confirms it. Do not read the inputs beyond this search before the answer. Do the checks below after the answer.

- Check that each path exists. When a path does not exist, name the role of the repo to clone, e.g. the requirements repo or a code repo, and ask for the path once it is cloned (`conventions.md`, "Inputs"). The same applies when the dialogue adds a repo.
- Check that each code repo sits inside the feature workspace folder: the parent directory of `<repo>` is `<feature-folder>`. When it is not, say so and ask again for a clone inside the feature workspace folder.
- **Persona:** `software-developer`, with the technologies of every code repo of the feature. Check the agent context, as `conventions.md`, "Agent context", says: its `rules` and its technologies, `selection.languages`, `selection.application-types`, `selection.frameworks` and `selection.technologies`. The agent context gives the principles, the coding rules, the testing rules and the conventions the decisions follow. Compare those technologies with what each code repo uses, as its `DEVELOPMENT.md` or its code shows; for a repo with no commits, as the architecture or the developer names it. When there is no agent context, its `rules.coding-rules` is not true, or a technology of a repo has no coding rules in it, recommend building it with the `build-workspace-agent` skill of AIE OS, with the persona `software-developer` and the missing technologies. Continue as the developer prefers. The same applies when an added repo brings a technology that the selection lacks.

The slug is the `title` of `feature.md` in the feature pack, in kebab-case (`conventions.md`, "IDs"). Never derive it from a folder name.

`<feature-branch>` and `<feature-ref>` are the feature branch and the start of its commit messages (`conventions.md`, "Ticket key"). The branch has the name the feature already has in another repo of the feature, found as step 3 of "Feature branch" in `conventions.md` says. When the feature has no branch anywhere yet, ask the developer for its ticket key, or `none`, before step 6.

### 2. Current code

Per repo:

- A repo with no commits is empty. It gets its branch in step 6.
- When `<design>` or `<plan>` exists in `<repo>`, check them as "Existing design and plan" below says.
- When `<feature-branch>` exists in `<repo>` (`git -C <repo> branch -a --list '*feature/*<feature-id>-*'`), offer to continue on it. It carries other work of the feature, e.g. the repo's own architecture changes, or the code of a plan whose design and plan are gone; step 5 writes the design and the plan in its working tree. Code of the feature that the branch already holds is treated as a revisit treats completed tasks. The rule for a dirty tree below applies. On a yes, switch to it: `git -C <repo> switch <feature-branch>`.
- Otherwise fetch, switch to the default branch and pull. The default branch is the one `origin/HEAD` names. When `origin/HEAD` is unset, ask the developer which branch is the default; never assume one.

```bash
git -C <repo> fetch --prune origin
git -C <repo> switch <default-branch>
git -C <repo> pull --ff-only
```

- A repo on another branch, or with a dirty tree, is shown to the developer. The developer decides. Never stash, reset or discard.
- When `git pull --ff-only` fails, show the error. Never merge, rebase or reset to fix it.

Existing design and plan. They are never committed, so they sit in the working tree of the clone whatever its branch:

- `<plan>` is tracked in git (`git -C <repo> ls-files --error-unmatch <plan>` succeeds), or has no line starting with `### Task`: it was not written by this skill. Say so and stop. The developer decides what to do with it.
- Otherwise play back the design and the plan. When the design is `approved`, this run is a revisit (section "Revisit"); when it is `draft`, continue the dialogue from it. When `<feature-branch>` exists, offer to continue on it, as above. When it is gone because its PR merged, step 6 creates it again with the same name.

### 3. Explore and play back

Read `planning-dialogue.md` and `collaboration.md` first. Then read the feature pack, the architecture, the rules of the agent context, and per repo `DEVELOPMENT.md` and the code the feature touches. Read `CLAUDE.md`, `AGENTS.md` and `README.md` at the root of each repo when they exist: an agent may not load a nested repo's instructions before it touches a file there.

Play back per repo in the format of `planning-dialogue.md`, "Play-back": what lands there, what the code has, the commands, the architecture and rules that apply, the decisions needed, the questions for other owners. Propose nothing before the developer gives a correction or a yes.

### 4. Feature design

Run the feature dialogue with `collaboration.md` and `planning-dialogue.md`. The feature pack answers what the product does. This dialogue decides how it is built at feature level. Start with the approaches of `planning-dialogue.md`: propose 2 or 3 ways to build the whole feature, recommend one, and let the developer pick. Then decide the sections of the feature design inside the chosen approach, in the impact order, with the decision areas, options and challenge prompts of `planning-dialogue.md`. Product questions go to the Product Manager and do not block the rest.

Write the feature design to `<feature-folder>/<feature-id>-feature.md` from the template `assets/feature-design.md`. It is outside git.

Builder check: dispatch one fresh general-purpose subagent with the prompt of `builder-check.md`. Fill `{{design-path}}` with the absolute path of the feature design. Fill `{{builder}}` with the first builder value: "a senior developer of this platform who writes the BC designs from it". When the agent cannot start a subagent, run the prompt yourself as a separate pass that reads only the design and the files it names, and tell the developer the check was not independent. Put each `Blocking` item back into the dialogue. Record the rest under `## Left to the builder`.

Show the feature design. After the explicit yes of the developer, set `status: approved` in it.

### 5. BC design and plan, per repo, providers first

Do these steps for one repo at a time, provider repos first:

1. Set up the clone (`conventions.md`, "Clone setup") before the first write in `<repo>`, so that the design and the plan stay out of git.
2. Write the BC design to `<design>` in `<repo>` from the template `assets/bc-design.md`, the play-back of step 3 and the feature design.
3. Run the BC dialogue for what the inputs do not settle. The readiness prompts of `planning-dialogue.md` say when the BC design is complete. A question that reopens the split or the contract goes back to the feature dialogue.
4. Builder check: dispatch one fresh general-purpose subagent with the prompt of `builder-check.md`. Fill `{{design-path}}` with the absolute path of the BC design. Fill `{{builder}}` with the second builder value, "a developer who writes the implementation plan for `{{repo}}` from it", and fill `{{repo}}` in it with the repo name. When the agent cannot start a subagent, run the check as step 4 says. Put each `Blocking` item back into the dialogue. Record the rest under `## Left to the builder`.
5. Show the BC design. The developer approves it.
6. Dispatch the plan subagent (section "Plan subagent").
7. Show the plan at `<plan>`. The developer reviews it. A change goes back to the BC design or to a new dispatch.

The plans do not fill the context of this session.

### 6. Branch and approval, per repo

Create the feature branch, unless step 2 switched to it:

```bash
git -C <repo> switch -c <feature-branch>
```

Show the BC design, the plan, the decisions with their source and the questions passed to other owners. After the explicit yes, set `status: approved` in the BC design and in the plan. Never commit them: they stay in this clone, hidden by the clone setup.

When the provider keeps a hand-written contract file, write the change of the contract into it and commit it alone, staged by path, after the same yes:

```bash
git -C <repo> add <contract-file>
git -C <repo> commit -m "<feature-ref>: contract"
```

When the provider generates its contract from code, the BC design describes the change and a task of the plan produces it.

Never push.

### 7. Hand over

Print per repo:

- the branch;
- the paths of the BC design and the plan, with one line: they are not committed and live only in this clone;
- the contract commit, when there is one.

Then print the questions passed to the Product Manager or the architect.

Then print the next step, in a session started in the feature workspace folder: the `execute-implementation-plan` skill, with the path of each plan from the feature workspace folder. The plans run one at a time, providers before consumers, each against the agreed contract.

## Plan subagent

Dispatch one general-purpose subagent per repo. Replace `<repo>`, `<feature-id>`, `<feature-branch>` and `<feature-ref>` with their values before the dispatch. Hand it:

- the absolute path of the plan format, `references/plan-format.md` in this skill's folder;
- the absolute path of `<repo>`;
- the feature ID, e.g. `E12-F03`, the branch, `<feature-branch>`, and the start of its commit messages, `<feature-ref>`;
- `<design>` and `<plan>`, the design path and the plan path;
- only on a revisit: k, the number of the last complete task.

The instruction: read the plan format and follow it; write the plan of this repo from its BC design, save it, self-review it and reply with the plan path and the self-review result.

When the agent cannot start a subagent, the session follows the same instruction itself, then goes on with the next step.

The plan review happens with the developer after the subagent returns.

## Dialogue rules

The structure holds in both dialogues: play back, written design, builder check, nothing built before approval. The style is the one of `collaboration.md`:

- State what an input settles, with its source, instead of asking.
- Ask at most 5 questions per round, highest impact first, each with options, trade-offs and a recommendation.
- Use the question tool for a discrete choice (AskUserQuestion in Claude Code); without one, list the options numbered.
- Show Agreed, Open and Next at each round.
- Silence is not a decision.

The developer decides and owns every decision.

## Revisit

Running the skill again on a feature with approved designs updates them in place:

- A revisit needs the feature design, and the BC designs and plans in the clones of this feature workspace folder. When they are gone, say so: planning starts again, and treats the committed code of the feature as completed work.
- Ask what triggered the revisit: a contract stop, a gap found in execution, a changed feature pack, or a product bug found by an acceptance test.
- Ask the developer to have the session that executes the plans stop the executor of a repo that changes, when it runs.
- Play back what the trigger touches: the feature design, the BC designs and the plans, completed tasks included. The plan's `## Rulings` holds the rulings made so far. Completed tasks keep their number and their evidence. New or changed work goes into tasks that are not complete. A task stopped with a WIP commit gets, as its first step, what to do with the WIP code: keep it, change it or revert it.
- **A product bug found by an acceptance test:** ask for its `Failing test <k>:` line, with its latest `still fails` line if it has one, from `## Evidence` of the acceptance test plan, and read the code it touches in the repos of the feature. Play back the cause with its evidence, the file and the line, and the repo whose plan takes the fix. A cause outside the code, e.g. the scenario or the local stack, goes back to the developer, and no plan changes.
- Set `status: draft` and work through steps 4 to 6 for what changes. The plan subagent also gets k, the number of the last complete task (`plan-format.md`, "A revisit"). After an explicit yes, set `status: approved` again. A changed hand-written contract file is committed as `<feature-ref>: contract`.

## Scope of the skill

- Reads the feature pack, the architecture and the rules of the agent context.
- Writes the feature design, and in each repo the BC design, the plan and a hand-written contract file.
- Commits only a hand-written contract file, on the feature branch. Never commits a design or a plan.
- Sets up each clone: the ignore file of `docs/plans/`.
- The person clones repos, pushes and opens the pull requests.
