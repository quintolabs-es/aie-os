---
name: create-acceptance-test-plan
description: Acceptance test planning partner for the developer on one feature. Reads the acceptance test scenarios whatever their layout, checks each one against the interface it enters through and against the acceptance test harness, and makes with the developer every decision the acceptance tests need. Writes the test design at docs/plans/<feature-id>-acceptance-design.md in the acceptance tests repo, checked by a fresh subagent as the builder who works from it, then the acceptance test plan next to it at docs/plans/<feature-id>-acceptance.md, written from the design in tasks, with a check that the local stack runs the feature, one task per automated scenario that writes its test, named after the scenario, and runs it, and a final check. The developer approves design and plan with an explicit yes; they are never committed. Works on the feature branch the developer confirmed and prepares the clone for execution. Use when a developer plans the acceptance tests of a feature, or revisits their design and plan.
---

# Create acceptance test plan

**Make every relevant decision in the test design: the plan is ready when the `execute-implementation-plan` skill can run it with rulings only, and no ruling changes what a scenario asserts.**

The acceptance tests prove the acceptance test scenarios from outside the product, each through its entry point, the UI or the API, on the local stack (`conventions.md`, "Folders and files"). They know the product only through the scenarios, the screens, the API contracts and the running feature. A failing test shows one of three things: the test is wrong, the product does not do what the scenario says, or the scenario looks wrong. Every acceptance test plan carries what each one leads to.

Be the developer's planning partner for one feature. As a planning partner:

- explore the scenarios, the interfaces, the harness and the rules of the agent context before asking, and play back what is understood;
- check each scenario against what its test needs, and challenge the ones that miss it, with evidence;
- ask focused questions, a few at a time, each with options and a recommendation;
- propose concrete decisions, and keep each proposal open until the developer agrees.

Work in rounds until the developer and the skill agree. The testing rules of the agent context weigh in every option; the skill brings the process, not the rules. The developer decides and approves the design and the plan.

The process has four parts:

1. **Check** the scenarios and the harness against what each test needs.
2. **Decide** every decision the tests need: where each test lives, its name, how it drives its entry point, its data, its waits and locators.
3. **Write** the test design, checked by a fresh subagent as the builder who works from it. Then the plan, written by a subagent from the design, in tasks.
4. **Approve** both after an explicit yes, and prepare the clone for execution. Neither is committed (`conventions.md`, "Plans").

The skill writes no test and runs no test. It never pushes, opens a pull request or merges.

## Inputs

- Feature ID: the person gives it in the request. Below, `<feature-id>` is that ID; when it is missing, step 1 asks for it.
- `<feature-folder>` is the feature workspace folder, the directory where this session started. `<acceptance-repo>` is the clone of the acceptance tests repo. `<scenarios>` is the acceptance test scenarios.
- `<design>` and `<plan>` are the test design and the plan: `docs/plans/<feature-id>-acceptance-design.md` and `docs/plans/<feature-id>-acceptance.md` in `<acceptance-repo>` (`conventions.md`, "Plans"). The names keep them apart from the BC design and the implementation plan of the same repo, when the acceptance tests repo is also a code repo of the feature.
- Branch: a required input, in `<acceptance-repo>`. Step 2 suggests it; the developer confirms it or names another, as `conventions.md`, "Feature branch", says.

| File | Use | When to read |
|---|---|---|
| `references/conventions.md` | Inputs, repositories, the agent context, IDs, folders, designs and plans, clone setup, the feature branch, the local stack, commits, Markdown | Before step 1. Read "Feature branch" before step 2 |
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality | Before step 3 |
| `references/acceptance-test-planning.md` | The process guidance: the key goal, where the rules come from, read the scenarios, play-back, the check of each scenario, decision areas, options, challenge prompts, readiness, questions for other owners | Before step 3 |
| `assets/test-design.md` | Template of the test design | In step 6 |
| `references/builder-check.md` | The prompt of the builder check subagent | In step 6 |
| `references/plan-format.md` | The plan format, with its section "Acceptance test plan". Handed by path to the plan subagent | In step 7 |

## Steps

### 1. Get the inputs

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Feature ID | The ID of the feature, e.g. `E12-F03`, when it was not given |
| Acceptance test scenarios | The path of the scenarios, whatever their layout, e.g. `scenarios/<feature-id>.md` in their clone of the acceptance tests repo |
| Acceptance tests repo | The path of their clone of the acceptance tests repo, with its harness and `DEVELOPMENT.md`. The design, the plan and the acceptance tests go there. |
| API contracts | For each API the scenarios enter through or the tests take their data from: the path of its contract, e.g. an OpenAPI document generated in their clone of the code repo that provides the API, or the address where the running feature serves it |
| Screens | For the UI scenarios: the path of the feature pack's mockup, or the address of the running UI |
| Code repos | The path of their clone of each code repo the feature changes. The design lists them as reading material, so the tests never change the product. |

Check that each path exists, and read each address given. When a clone is missing, name the role of the repo to clone, e.g. the acceptance tests repo or a code repo, and ask for the path once it is cloned (`conventions.md`, "Inputs"). When an address does not answer, ask for the contract or the screens as a path, or for the address again once the feature runs there.

Check that `<acceptance-repo>` sits inside the feature workspace folder: its parent directory is `<feature-folder>`. When it does not, say so and ask again for a clone inside the feature workspace folder. The reason: the execution of the plan runs from the feature workspace folder and takes the repo of the plan as a clone directly in it.

Read the feature ID and the feature title in the title of the scenarios, e.g. `# E12-F03 Customer credit limit: acceptance test scenarios`. The ID is `<feature-id>` when the request gave none; when it names another feature, ask for the path again. When the scenarios hold no title, ask for the feature title.

Read `DEVELOPMENT.md` in `<acceptance-repo>`. It gives the run command, how a test reaches the running feature, and how a test gets its data. When the repo has no harness yet, say so and stop: every task of the plan runs through it. A harness is built first by an implementation plan of the acceptance tests repo, with the `create-implementation-plan` skill. When `DEVELOPMENT.md` leaves one of the three out, it is a question for the developer, and the answer becomes a decision of the design.

**Persona:** `software-developer`. Check the agent context, as `conventions.md`, "Agent context", says: read `.aie-os/context.json` in the feature workspace folder, its `rules`. The agent context gives the testing rules the acceptance tests follow. When there is no agent context, or its `rules.coding-rules` is not true, recommend building it with the `build-workspace-agent` skill of AIE OS, with the persona `software-developer` and the technologies of the harness. Continue as the developer prefers: a choice the testing rules would settle becomes a question.

### 2. Confirm the feature branch

In `<acceptance-repo>`, suggest the feature branch and wait for the developer to confirm it or name another, as `conventions.md`, "Feature branch", says: the branch of this feature to continue, or one to create, with the name that section gives. Nothing is written before the developer confirms. Then:

- **A branch to continue:** ask the developer to make sure no other session or executor is working in `<acceptance-repo>`, then switch to it and bring it up to date as "Feature branch" says.
- **A branch to create:** explore on the up-to-date default branch, as "Feature branch" says. Step 6 creates the branch right before the design is written.

Then look for `<design>` and `<plan>` in `<acceptance-repo>`. They are never committed, so they sit in its working tree whatever the branch:

- **A plan this skill did not write:** `<plan>` is tracked in git (`git -C <acceptance-repo> ls-files --error-unmatch <plan>` succeeds), or it has no line starting with `### Task`. Say so and stop. The developer decides what to do with it.
- **An approved design and plan:** the run is a revisit. Continue as "Revisit" says.
- **A draft design or plan:** from an interrupted planning session. Play it back and continue from where it stopped.
- **Not there:** a new design and plan. Where tests of the feature are already committed, e.g. from a plan whose clone is gone, the decisions and the tasks treat them as "Revisit" treats a committed test.

When the branch was deleted on merge, step 6 creates it again with the same name. When `<scenarios>` is in `<acceptance-repo>`, the skill reads it on the confirmed branch from here on.

### 3. Explore and play back

Read before asking:

- **The acceptance test scenarios**, in full. Take their content as written, whatever their layout (`acceptance-test-planning.md`, "Read the scenarios"): each scenario with its name, its entry point and its steps, and the not-automated list with its reasons.
- **The API contracts**, for the operations, fields and errors that the API scenarios use and that the tests take their data from.
- **The screens**, for the screens, states and texts the UI scenarios name.
- **`DEVELOPMENT.md` and the harness**, in `<acceptance-repo>`: the run command and how it runs one test, the command that checks a change, the layout of the tests and what a new folder or package in it needs, the tags a test carries, the patterns and helpers, how a test reaches the running feature and gets its data, the values the harness makes unique per run, and the addresses of the local stack. Read `CLAUDE.md`, `AGENTS.md` and `README.md` at its root when they exist: an agent may not load a nested repo's instructions before it touches a file there.
- **The acceptance tests** of this feature already in `<acceptance-repo>`, e.g. from an earlier plan.
- **The agent context:** the testing rules for acceptance tests.

The code repos are reading material of the design, not a source for the tests: the tests know the product through the scenarios, the screens, the API contracts and the running feature.

Play back, as `acceptance-test-planning.md` shows: each scenario with its entry point and where its test enters, the screen or the operation of the API contract; the not-automated list with its reasons; the screens and the API contracts; the harness with its run command; the addresses of the local stack; the code repos; the branch; the design, the plan and the tests of an earlier run; anything unclear; and the decisions needed. Get a correction or a yes before going deeper.

### 4. Check the scenarios

Check each scenario against what its test needs, without assuming the format of the scenarios (`acceptance-test-planning.md`, "Check each scenario"):

- a name, unique in the scenarios;
- an entry point, the UI or the API, that the given screens or API contracts reach;
- concrete values: names, amounts, dates and texts;
- an expected result that is observable at that entry point;
- no contradiction with the API contract or the screens.

Check that each not-automated case has its reason.

A scenario that misses what its test needs, or contradicts its interface, is challenged with the evidence and goes to its owner: the developer, who owns the scenarios, or the Product Manager for a product question (`acceptance-test-planning.md`, "Questions for other owners"). It becomes an open question of the design, which blocks only its own scenario; the other scenarios go on. Show the result per scenario: ready, or challenged with its reason.

### 5. Make the decisions

In rounds, through the decision areas of `acceptance-test-planning.md`:

1. **Where each test lives and its name:** the file, as the harness lays out its tests, with everything `DEVELOPMENT.md` requires for a new folder or package in that layout; the scenario name in the form the harness needs, e.g. `test_a_new_credit_limit_is_saved` for "A new credit limit is saved".
2. **How each entry point is driven:** the screen at the UI address of the local stack, or the operation of the API contract at the address of its API.
3. **The test data**, through the harness: the people, the records and the values each scenario names. Where `DEVELOPMENT.md` makes a value unique per run, e.g. a name, the test builds it from the value the scenario names, and the decision on the test data says so.
4. **Waits and locators**, where the harness leaves a choice.
5. **The run commands and the tags:** the command that runs one test, the one that runs the feature's tests and the one that checks a change, and the tags a test carries, from `DEVELOPMENT.md`.
6. **Anything a scenario leaves open** that does not change what it proves. A choice that changes what it proves is a scenario to change, for its owner.

A choice that a rule of the agent context, the harness or `DEVELOPMENT.md` settles is stated with its source. Every other choice is a question with options and a recommendation; the developer decides. Challenge the proposals, the developer's included, with the prompts of `acceptance-test-planning.md`. At the end of each round, show Agreed, Open and Next.

Each test is plain test code in the harness's technology, named after its scenario, with the values the scenario names: no `.feature` files, no Gherkin step definitions and no requirement IDs. It carries the tags `DEVELOPMENT.md` requires, and no others. The not-automated cases get no test.

How a failing test is judged and recorded is not a decision of the design. Every acceptance test plan carries it as blocks of its Global Constraints (`plan-format.md`, "Acceptance test plan"), with the rule that no ruling changes what a scenario asserts: execution fixes a wrong test, records every other failing test with its evidence and goes on, and stops only when the local stack is out of reach. Tell the developer what the blocks say before step 6.

### 6. Write the test design

Once the developer agrees the decisions:

1. When step 2 confirmed a branch to create, create it now, right before the first write, as `conventions.md`, "Feature branch", says.
2. Set up the clone (`conventions.md`, "Clone setup"), with `<acceptance-repo>` as `<repo>`, so that the design and the plan stay out of git.
3. Write the test design to `<design>` from the template `assets/test-design.md`, unless it exists (a revisit updates it in place), with `status: draft` and the confirmed branch in `branch`.
4. Walk the design with the readiness prompts of `acceptance-test-planning.md`. Each decision a test still needs is a question; each answer goes into the design as a decision. Repeat until every automated scenario is ready and `## Open questions` reads `None.`.
5. Builder check: dispatch one fresh general-purpose subagent with the prompt of `builder-check.md`. Fill `{{design-path}}` with the absolute path of the test design. Fill `{{builder}}` with the value for a test design, "a developer who writes the acceptance test plan for `{{repo}}` from it", and fill `{{repo}}` in it with the repo name. When the agent cannot start a subagent, run the prompt yourself as a separate pass that reads only the design and the files it names, and tell the developer the check was not independent. Put each `Blocking` item back into the dialogue. Record the rest under `## Left to the builder`.
6. Show the test design. The developer approves it.

### 7. Write the plan

1. Dispatch the plan subagent (section "Plan subagent").
2. Show the plan at `<plan>`. The developer reviews it. A change goes back to the test design or to a new dispatch.

The plan does not fill the context of this session.

### 8. Approve

Show the developer the test design, the plan, the automated scenarios with their tasks, the not-automated cases, the decisions with their source (first those taken against the recommendation) and how each question for another owner was settled. Ask "Approve the test design and the acceptance test plan? (yes/no)".

Before the approval, when `<scenarios>` is in `<acceptance-repo>`, check that it holds no uncommitted change: `git -C <acceptance-repo> status --porcelain -- <scenarios-path>` prints nothing, with `<scenarios-path>` the path of `<scenarios>` from the root of `<acceptance-repo>`, e.g. `scenarios/E12-F03.md`. When it prints a line, show it and ask the developer to commit the scenarios first, as their owner: the final check of the plan compares the scenarios with the commit recorded at approval.

After the explicit yes, set `status: approved` in the design and in the plan, and set `scenarios-commit` in the frontmatter of the plan to the commit of `<acceptance-repo>` now, which `git -C <acceptance-repo> rev-parse --short HEAD` prints. The frontmatter `scenarios-commit` is what marks the plan as an acceptance test plan. Never commit the design or the plan: they stay in this clone, hidden by the clone setup.

A change after the yes is shown and approved again.

Never push.

### 9. Hand over

Tell the developer:

- what is done: the branch, and the paths of the test design and the plan, which are not committed and live only in this clone;
- what is open: the questions passed to their owners and how each was settled, and the not-automated cases that wait on an open product question, for the Product Manager;
- the next step, once every code plan is executed and the local stack runs the feature, in a session started in the feature workspace folder: the `execute-implementation-plan` skill, with the path of the plan from the feature workspace folder.

## Plan subagent

Dispatch one general-purpose subagent. Replace `<acceptance-repo>` and `<feature-id>` with their values before the dispatch. Hand it:

- the absolute path of the plan format, `references/plan-format.md` in this skill's folder;
- the absolute path of `<acceptance-repo>`;
- the feature ID, e.g. `E12-F03`, the confirmed branch, and the start of its commit messages, `<feature-ref>` (`conventions.md`, "Ticket key");
- `<design>` and `<plan>`, the design path and the plan path;
- the line "The plan is an acceptance test plan";
- only on a revisit: k, the number of the last complete task.

The instruction: read the plan format and follow it, with its section "Acceptance test plan"; write the plan of this repo from its test design, save it, self-review it and reply with the plan path and the self-review result.

When the agent cannot start a subagent, the session follows the same instruction itself, then goes on with the next step.

The plan review happens with the developer after the subagent returns.

## Revisit

Running the skill again when `<acceptance-repo>` holds the approved test design and plan updates them in place, on the same feature branch, which step 2 brings up to date with the default branch.

- A revisit needs the test design and the plan in this clone. When they are gone, say so: planning starts again, and treats the committed tests of the feature as this section treats a committed test.
- Ask what triggered the revisit: the scenarios changed, a stop in execution, a committed test found wrong, e.g. by a failure in DEV that the local stack reproduces, or failing tests to run again, once their fixes are in.
- Ask the developer to have the session that executes the plan stop the executor of `<acceptance-repo>`.
- Play back what the trigger touches: the test design and the plan, complete tasks included, with the plan's `## Evidence` and `## Rulings`. Complete tasks keep their number and their evidence. New or changed work goes into tasks that are not complete. A task stopped with a WIP commit gets, as its first step, what to do with the WIP code: keep it, change it or revert it.
- When `<scenarios>` is in `<acceptance-repo>`, the play-back includes what `git -C <acceptance-repo> diff --stat <scenarios-commit> -- <scenarios-path>` prints, with `<scenarios-commit>` from the plan's frontmatter and `<scenarios-path>` as step 8 says. Any output is the trigger "the scenarios changed", whichever trigger the developer named.
- **The scenarios changed:** check the changed scenarios as step 4 says. An added scenario joins the automated list of the design. A changed, renamed or removed scenario whose test is committed gets a decision that names the test, its recorded failing test if it has one, and the change: the test changes to the scenario as written, is renamed after it, or is removed.
- **A committed test found wrong:** a decision names the test, its recorded failing test if it has one, and the fix.
- **Failing tests to run again:** play back the recorded failing tests of the plan's `## Evidence` by number and scenario (`plan-format.md`, "Acceptance test plan", the Failing test report block). Alone, this trigger changes no decision: skip steps 4 to 6: of the tasks, only the final check changes (`plan-format.md`, "Acceptance test plan", "A revisit"). Run no test to see whether they pass: the new final check records that.
- Set `status: draft` and work through steps 3 to 8 for what changes. The plan subagent also gets k, the number of the last complete task (`plan-format.md`, "A revisit"). Before the approval, run the diff of the scenarios again: a change that this revisit did not handle goes back to the trigger "the scenarios changed". After an explicit yes, set `status: approved` and `scenarios-commit` again, as step 8 says.

## Scope of the skill

- The scenarios, the screens, the API contracts, the harness, the code repos and the files of the agent context are reading material.
- Writes the test design and the plan in `<acceptance-repo>`, and never commits them. Step 2 also merges the default branch into a continued feature branch.
- Sets up the clone: the ignore file of `docs/plans/`.
- The person clones repos, brings up the local stack, pushes and opens PRs. The skill deletes no branch (`conventions.md`, "Feature branch").
