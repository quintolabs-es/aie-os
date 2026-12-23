# Flows

The guide of the AI SDLC: every flow, step by step. The skills take a feature from feature pack to local commits across several repos, proven by acceptance tests on the local stack, and a bug from bug pack to a local fix, proven by a regression test. Each skill line below names a skill of AIE OS: run it with `/aie-os:<skill>` in Claude Code, or `$<skill>` in Codex. In a session, e.g. in the folder of a feature or a bug, the skills of every flow, in order, read from this guide:

```
show-steps [feature | bug | review]
```

## Build a feature

A feature from feature pack to local commits across several repos, proven by acceptance tests on the local stack, then its pull requests.

Each step below is run by the person, who answers the questions of its skill. To run the steps without attending them, in a folder set up as steps 1 to 3 say:

```
build-feature-autonomously <feature-id> [ticket <ticket-key>] [from <skill>] [to <skill>]
```

- **Runs:** the steps of this flow that have a skill, in order, each skill as it is written, from the feature pack to the acceptance tests; the optional and the conditional steps are left out. `from` and `to` name a step by its skill, e.g. `from update-architecture to create-implementation-plan`, or by its number. `execute-implementation-plan` names its first step, the implementation plans.
- **The ticket:** the key of the feature's ticket in the person's issue tracker, `ticket <ticket-key>`, e.g. `ticket PROJ-123`. Without it, the first question asks for it, and "none" is an answer.
- **Asks first,** before it reads or works anything out, how far the run goes by itself: fully autonomous; with a stop after the product, when the run ends once the feature pack is written, before `create-acceptance-test-scenarios`, so that the person validates the feature pack; with a stop after an architectural change, when the run ends after `update-architecture` if the feature needs one; or with both stops. An architectural change is a structural one, as the agent judges it: e.g. a new API, a new background job or a new database; a new endpoint, queue or table in a component that exists is not one. `update-architecture` runs in every run that holds its step, and finds out itself whether the architecture has to change. After a stop, `from` takes the rest: `from create-acceptance-test-scenarios`, or `from create-implementation-plan`.
- **Asks nothing after that,** and runs the skill of each step in its session, one at a time, never in a subagent. Each skill builds the agent context it needs first, as every skill does: `product-manager` for the feature pack, `architect` for the architecture, `stack-agnostic-tech-lead` for the feature design, the persona of the stack of a repo for its plan and its code. Each build is noted in the list of decisions, and the folder keeps the persona of the last step.
- **Answers in the person's place:** a product question from the feature pack, or, while the pack is written, from the epic and the requirements repo; a technical question from the agent context, the architecture and the code. Where neither answers, the matter is taken as not relevant to its owner, and the run makes its best call.
- **Executes the plans:** the session of the run takes the developer's seat in `execute-implementation-plan`: it runs every approved plan of the feature, with the method the skill recommends. The rulings of the executors go into the list of decisions. It decides no stop: a stop ends the run, and the person decides it in a run of that skill.
- **Starts the local stack** of the feature workspace folder before the acceptance test plan runs, as `DEVELOPMENT.md` of the acceptance tests repo says, and leaves it running. Each folder has a stack of its own, so runs of several features go in parallel. A stack that does not come up ends the run, except one the run created, which it resets once and starts again. It never touches the stack of another folder.
- **Gets the repos:** a repo a step needs that the folder lacks is cloned into it. The repo of a new component, which exists nowhere, is created empty and local, named as the other repos are; the person creates it on the remote and names its owner. Every repo of the feature gets the one branch of the feature, named as the version control rules of the agent context say: `feature/<ticket-key>-<feature-id>-<slug>` with a ticket, `feature/<feature-id>-<slug>` without.
- **Writes:** `FEATURE-DECISIONS.md` in the feature workspace folder: every decision the run made in the person's place, one line each, with its owner, product, architecture or implementation, and why. Five groups, most critical first: conflicts, exceptions, possible errors in the sources, decisions worth reviewing, the rest. The first two are the categories of a review against the rules of the agent context, which the review skills report with too. It is local, never committed and never part of a pull request. The person reads it after the run and decides whether the feature pack, the architecture or the rules of AIE OS change.
- **Never:** pushes, opens a pull request, merges or creates a repo on a remote. What each step says under "Then" stays with the person; between two steps of a run nothing is merged, so each step works on the clones as they are.
- **Ends:** after the acceptance tests and the targeted regression tests ran, with the failing ones listed. Their analysis, step 11.2, stays with the person.
- **Explain in a page, on request:** after the hand-over, at a stop or at the end, say "explain": the session explains in a local page what was implemented, or, at a stop, the feature pack and the architecture change, with `explain-implementation-inline`, and answers your questions and remarks on each item. Each change you confirm is recorded at the top of the file, under "Decided by the person", and holds over the run's own decisions in every later step. The last message names the outputs to change and, after a stop, the command that takes the rest; those steps take your decisions by themselves.
- **A step by hand:** a skill run by the person gives its dialogue as before. Run it first, then let the run take the rest with `from`.
- **Needs:**
    - the feature named in its epic, with its title, when the run writes the feature pack;
    - access to the repos the feature changes and the repos the local stack runs, since the run clones the ones the folder lacks, and what the local stack needs on the machine, e.g. a login to a registry;
    - the commands of the repos allowed beforehand, e.g. `git clone` and their test, lint and stack commands in the permissions of the agent in the folder: a permission prompt nobody answers holds the run.

### 1. Create the feature workspace folder

The person creates a dedicated feature workspace folder for the feature, e.g. `~/customer-credit-limit-workspace`, and clones into it the repos the work needs: the requirements, acceptance tests and architecture repos, and the bounded-context repos the feature changes or the local stack runs to prove it.

The feature workspace folder is the scope of the agent context: the agent context is built in it and applies to that feature only. That is what allows working on several features in parallel, one folder each.

It holds the repos the feature needs and the generated agent context. Everything outside the repos is plumbing:

```text
customer-credit-limit-workspace/
├── CLAUDE.md or AGENTS.md  generated file of the agent context
├── .aie-os/                generated record of the build and templates
├── .claude/ or .codex/     generated rules and settings
└── <repo>/                 one folder per repo cloned in step 1 or 2
```

### 2. Clone more repos, when needed

Any time, inside the feature workspace folder, from the git host of each repo:

```bash
git clone <repo-url>
```

Check each clone with `git -C <repo> status`.

### 3. Start the agent in the folder

```bash
cd ~/customer-credit-limit-workspace
claude    # or codex
```

The agent context of the folder loads only in a session started there. From now on, the agent starts from it.

### 4. Build the agent context (optional)

```
build-workspace-agent
```

Each skill builds the agent context it needs when it starts, so this step is needed only to build one by hand. One folder holds one agent context and runs one skill at a time. Each step of the flow names its persona in its heading.

- **Persona:** the one in the heading of the step. `product-manager` for the feature pack, `architect` for the architecture and its validation, `stack-agnostic-tech-lead` for the feature design and the contract of step 8, the persona of the stack of a repo for its design, its plan, its code and its tests, e.g. `typescript-backend-developer` or `vue-frontend-developer`, and `engineering-manager` for the session that runs the whole flow, which holds no rules of a kind of work because the skill of each step builds its own. Every persona is lean: it keeps the rules of the other kinds of work out of the context. A skill names its selection, `persona=<persona>` or `repo=<path>`, and the build does nothing when the folder already holds it.
- **Source:** finds AIE OS, the installed plugin or a clone, and builds the agent context from it.
- **Writes:** the files of the agent context in the feature workspace folder: `CLAUDE.md` or `AGENTS.md`, the rules, the templates of the architecture rules and `.aie-os/context.json`. Once built, it depends on nothing outside the feature workspace folder.

### 5. Write the feature pack (persona: product-manager)

```
create-feature-pack
```

The feature pack is the next product increment: one end-to-end feature, sized for the agent to implement in one iteration. It defines what the product does, not how it is built.

- **Repos:** writes in the requirements repo.
- **Asks for:** the feature ID, the title, the epic and the feature pack folder.
- **Writes:** `mockup.html`, from its mockup starter, and `feature.md`, as its feature pack rules say.
- **Then:** push it, open the PR, merge it.

### 6. Write the acceptance test scenarios (persona: the stack of the acceptance tests repo)

```
create-acceptance-test-scenarios
```

Writes the concrete scenarios that prove the feature pack.

- **Repos:** writes in the acceptance tests repo; reads the feature pack.
- **Asks for:** the feature pack and the clone of the acceptance tests repo.
- **Writes:** `scenarios/<feature-id>.md`, from its `scenarios.md` template.
- **Then:** push it, open the PR, merge it. A revisit while the branch holds acceptance test work not merged yet joins the acceptance tests PR instead (step 12).

### 7. Update the architecture (persona: architect)

```
update-architecture
```

Checks whether the current architecture supports the feature and, when it does not, writes the agreed changes.

- **Repos:** writes in the architecture repo, or in `/architecture/` of a code repo; reads the feature pack.
- **Asks for:** the feature pack and the current architecture.
- **Writes:** diagram and ADR changes, as the architecture rules of the agent context say: the diagrams through `create-architecture-diagram`, a new page from the C4 level 2 template of the agent context; an ADR from its ADR template.
- **Checks what it wrote:** runs `review-architecture` on the written files, in its session, before it shows the result. The MUST and SHOULD rules broken are fixed by the skill, in at most 2 rounds; a fix that changes the agreed change goes back to the developer. The conflicts between rules, the exceptions, rules broken on purpose with their reason, and what is still broken are shown with the result and listed in the hand-over, for the architect's PR.
- **Then:** in the architecture repo, push it, open the PR, merge it. In a code repo, it ships in the code PR (step 12).

### 8. Plan the implementation (persona: stack-agnostic-tech-lead, then the stack of each repo)

```
create-implementation-plan
```

One session, started in the feature workspace folder. Decides with the developer how the feature is built: 2 or 3 approaches to the whole feature first, then the feature design (the split between the repos, the contract, the decisions that hold everywhere), then one BC design per code repo, provider repos first. A fresh subagent checks each design as the builder who works from it. Each plan is written from its BC design, in tasks, test first.

- **Repos:** writes in each code repo the feature changes; reads the feature pack and the architecture.
- **Asks for:** the feature ID, the feature pack, the current architecture and the code repos, after a search of the feature workspace folder, and only for what the search did not find.
- **Writes:** `<feature-id>-feature.md` in the feature workspace folder, the feature design; `docs/plans/<feature-id>-design.md` and `docs/plans/<feature-id>.md` in each code repo, approved by the developer's yes. None of them is committed: they are working documents of the feature, outdated once it is implemented, and live only in the clones of the feature workspace folder.
- **Sets up each clone:** `docs/plans/` is kept out of git, never committed. It prints the command of step 9.
- **Builds the agent context it needs:** `stack-agnostic-tech-lead` for the feature design and the contract, then the persona of the stack of each repo before its BC design and its plan, one repo at a time.
- **A change to the harness or the local stack:** when the feature needs one, the acceptance tests repo is one of the code repos for that change. Its design and its plan there are `docs/plans/<feature-id>-harness-design.md` and `docs/plans/<feature-id>-harness.md`, executed in step 9 like any other, before the acceptance test plan.

### 9. Execute the plans (persona: the stack of each plan)

```
execute-implementation-plan [plan-path ...] [subagent|inline]
```

One session, started in the feature workspace folder, for the plans of every code repo. It starts one executor per plan, a subagent that runs the plan in its repo, and the plans run one at a time, providers before consumers, in the merge order of the feature design. One plan at a time keeps the machine, its ports and its local services to one executor, so a red test is the code's and not the load's. A stop does not hold the run: the next plan starts while the developer decides, except a plan that consumes the stopped one's contract. The developer talks only to the session. The session builds the agent context of each plan, from its `persona`, before its executor starts or resumes; the executor and its subagents never build one. Before the designs and plans are revisited (step 8), have the session stop the executor of a repo that changes, when it runs.

- **Plans:** one path per repo, from the feature workspace folder, e.g. `customers/docs/plans/E12-F03.md frontend/docs/plans/E12-F03.md`. Without a path, the skill lists the plans of the folder and asks which to run.
- **Two methods:** `subagent`, the executor starts a fresh subagent to implement each task and a fresh reviewer to check it; `inline`, the executor implements every task and one fresh reviewer checks the whole branch. Without the argument, the skill asks and recommends one.
- **Rulings, not stalls:** an executor decides the small gaps itself, against the BC design, and records each ruling in the plan. It stops only for an irreversible action, a security-sensitive action, a side effect outside the repo, a contract change included, or a broken plan. A contract stop goes back to step 8.
- **A stop comes to the session:** it shows the stop as the plan records it, asks for the decision, writes it under the stop in the developer's words and sends it to the same executor, which goes on. The permission prompts of the executors and their subagents show in the session too.
- **Ends with a hand-over per plan:** the tasks with their evidence, the final review, what the executor stopped of what it started, every ruling, any stop and the decisions of the design, for the PR description. Read the rulings: they are the decisions made on the developer's behalf.
- **Checks each plan against the rules:** once a plan is done, the session runs `review-code` on the repo's changes and sends the report to the same executor, which fixes the MUST and SHOULD rules broken, or keeps one on purpose with its reason in the repo, or stops; then the session reviews again. At the end of the run, the session runs `review-architecture` on each repo's changes the same way: the code that departs from the architecture is fixed, and an architecture that has to change is a stop, settled by a revisit of step 7. At most 2 rounds per check. The developer gets the conflicts, the exceptions and what is still broken, for the PR description.
- **Commits the code only:** the plan holds the evidence and the rulings, and is never committed.
- **Resumes:** run the skill again on a plan. Complete tasks are not run again, and a task that was in flight continues from what it left.
- **Repos:** each executor writes in the repo of its plan; the feature workspace folder and the other repos are reading material, except `FEATURE-STATE.md`, which the session writes.
- **Asks for:** the plans and the method, when they are not given.

### 10. Plan the acceptance tests (persona: the stack of the acceptance tests repo)

```
create-acceptance-test-plan
```

One session, started in the feature workspace folder. Decides with the developer what the acceptance tests need and writes the test design: the scenarios the tests prove, where each test lives, how it drives its entry point and its test data. A fresh subagent checks the design as the builder who works from it. The plan is written from the design, in tasks: a check that the local stack runs the feature, one task per batch of 3 to 6 automated scenarios that share a test file, and a final check.

- **Repos:** writes in the acceptance tests repo; reads the acceptance test scenarios, the OpenAPI documents and the screens, e.g. the feature pack's mockup; lists the code repos as reading material of the design.
- **Asks for:** the feature ID, the acceptance test scenarios, the clone of the acceptance tests repo, the OpenAPI documents, the screens and the code repos.
- **Writes:** `docs/plans/<feature-id>-design.md` and `docs/plans/<feature-id>.md` in the acceptance tests repo, approved by the developer's yes and never committed. The plan records the commit of the scenarios at approval, which its final check compares against.
- **Sets up the clone:** `docs/plans/` is kept out of git, never committed. It prints the command of step 11.

### 11. Execute the acceptance test plan (persona: the stack of the acceptance tests repo)

```
execute-implementation-plan [plan-path ...] [subagent|inline]
```

The skill and the two methods of step 9, in a session started in the feature workspace folder, with the acceptance test plan alone. Run it once every code plan is executed and the local stack runs the feature. What differs from step 9 is in the plan:

- **One acceptance test per automated scenario, one task per batch:** a task writes the tests of 3 to 6 scenarios that share a test file, runs them on the local stack with one command, expects a pass, and checks the change once before its commit. No failing test comes first.
- **The feature's tests only:** every run of the plan, a fix after the final review included, runs the tests of the feature, by its tag, never the tests of other features. Those that the feature could break run in step 11.1.
- **Method and model:** an acceptance test plan runs with `subagent`, whatever its number of tasks, and its executor runs on a lighter model, e.g. Sonnet in Claude Code.
- **The scenarios are the boundary:** no ruling changes what a scenario asserts, and no test is added beyond the scenarios.
- **Every test written and run:** a wrong test is fixed. Any other failing test stays as its scenario says, failing, and is recorded in the plan's `## Evidence` as `Failing test <k>: ...`, with its evidence; the run goes on to the end, and its hand-over lists the failing tests. Only a local stack out of reach stops the run. The analysis of the failing tests, and their fixes, is step 11.2.
- **Before:** the feature workspace folder holds the clone of each repo the local stack runs, as `DEVELOPMENT.md` of the acceptance tests repo lists them, not only the repos the feature changes.
- **Repos:** writes in the acceptance tests repo; the reading material of the test design, the code repos included, stays unchanged.
- **Asks for:** the plan. With the acceptance test plan alone, the method is `subagent` unless the developer names `inline`.

### 11.1. Run the targeted regression tests (persona: the stack of the acceptance tests repo)

```
run-targeted-regression-tests <feature-id>
```

One session, started in the feature workspace folder, once step 11 has written and run the feature's acceptance tests and the local stack runs the feature. The targeted regression tests are a small set of the acceptance tests of other features that this feature could break: the tests that go through the API operations, the screens, the events and the shared data its feature branches change. Step 11 runs the feature's own tests only; this step checks, in minutes, that the feature broke nothing next to it. The whole suite runs later, outside the feature flow, and finds the rest.

- **Autonomous:** asks only for its inputs when they are missing, never for a yes. Every fix and every test change is in its hand-over, for the developer to read.
- **Selects once:** from the diffs of the feature branches, at most 30 tests, the most direct and the fastest first. The selection is kept in `TARGETED-REGRESSION-TESTS.md` of the feature workspace folder, local and never committed, and every later run of the step runs the same tests. Delete the file for a new selection.
- **Fixes, in up to 3 rounds:** each failing test is judged once per round. A regression of the feature is fixed in the code of the repo of the feature that owns it, test first; a test whose locator, wait or data no longer fit is fixed without changing what it asserts; a test that asserts a behavior the feature's scenarios or feature pack change on purpose gets the new assertion, with the line that says so. A failure the feature's changes do not reach is not fixed. No fix changes a contract, a schema or a migration, authentication, authorization or tenant isolation code, or the architecture. Each fix is one commit on the feature branch of its repo. After each round, the selected tests run again, then the feature's own tests: a fix that breaks one of them is reverted.
- **Does not block:** a targeted regression test that still fails after the last round is listed in the hand-over, with its evidence, for step 11.2. The feature goes on.
- **Never:** starts, stops or resets the local stack, or pushes.
- **Repos:** writes on the feature branches of the acceptance tests repo and of the code repos of the feature; the scenarios, the feature pack, the designs and the plans stay unchanged.
- **Asks for:** the feature ID and the clone of the acceptance tests repo, when the feature state does not give them.

### 11.2. Analyse the failing tests (when acceptance tests fail) (persona: the stack of the repo)

```
create-acceptance-test-plan <feature-id>
```

When the hand-over of step 11 lists failing tests or changed scenarios, or the hand-over of step 11.1 lists targeted regression tests that still fail. The developer works out what each failing test shows from its line in the plan's `## Evidence` and sends it to the step that owns its fix, on the same feature branches. Then a revisit of the acceptance test plan runs the tests again. Repeat until the hand-over lists no failing test and no changed scenarios.

- **First:** bring the local stack up with every repo of the feature at the head of its feature branch, as `DEVELOPMENT.md` of the acceptance tests repo says. A test that failed on an older build may pass now.
- **A product bug:** the product does not do what the scenario says, or answers other than its OpenAPI document. A revisit of the plan of the repo that owns it, step 8, with the trigger "a product bug found by an acceptance test" and the `Failing test <k>:` line; then step 9 executes it.
- **A scenario that looks wrong:** it contradicts the screens or the OpenAPI document, or cannot run through its entry point as written. A revisit of the scenarios, step 6, committed by the developer as their owner.
- **A product question:** the scenario depends on behavior the feature pack leaves open. The Product Manager answers in the feature pack, step 5, then the scenarios change, step 6. Until there is an answer, the developer can move the case to the not-automated list, with the open question as its reason.
- **A targeted regression test that still fails:** its line in the hand-over of step 11.1, with its judgement and evidence, goes the same way: a regression to a revisit of the plan of the repo that owns it, step 8; a product question to the Product Manager; a test of another feature that is wrong to the developer, who fixes it on the feature branch of the acceptance tests repo. Then step 11.1 again: it runs the same selection.
- **A test still wrong**, after its three attempts in execution: the trigger "a committed test found wrong" of the revisit below.
- **Run them again:** once the fixes are committed and the local stack runs them, run the revisit of the acceptance test plan, the command above, with the trigger "failing tests to run again" and every other trigger of the round. It adds a new final check, and a task for each changed scenario and each test to fix. Then step 11 again: its hand-over marks each test that passes now.
- **Asks for:** the feature ID; the revisit asks for its triggers.

### 12. Open the pull requests

Push each feature branch and open its PR to the default branch: one code PR per code repo, with the repo's own architecture changes for the architect to review, and the acceptance tests PR once every automated scenario passes on the local stack.

- **Designs and plans stay out of the PR:** they are never committed. Each PR description carries the decisions of its design and the rulings of the execution, from the hand-over of step 9 or step 11, and the fixes and test changes of the hand-over of step 11.1 in the PR of their repo; after more than one run of a plan, e.g. the rounds of step 11.2, from the plan's `## Rulings`, which holds the rulings of every run. A revisit after the merge, e.g. a product bug found in DEV, needs the designs and plans in the clones of the feature workspace folder; without them, planning starts again from the code.
- **Merge order:** the providers' PRs before the consumers'. Missing or failing acceptance tests do not hold the code PRs.
- **One open PR per feature branch at a time:** commits pushed while it is open join it, e.g. architecture changes committed in a code repo after its code PR opened. Once a PR of the branch has merged, bring the branch up to date with the default branch before the next one.
- **Acceptance test work in progress:** a scenarios change made while the branch holds acceptance test work not merged yet, e.g. a revisit after the acceptance tests found a gap, is not pushed on its own: it joins the acceptance tests PR.
- **Merge with a merge commit, not a squash:** the branch continues after the merge; a squash would bring the merged commits back into it.

## Delivery

CI/CD validates every PR against as many of the mandatory rules of the agent context as it can. After each deploy to DEV, it runs the merged acceptance tests; the feature is done when they pass. A failure there is reproduced on the local stack: a product bug goes to the design and the plan of the owning repo (step 8), as a revisit, a wrong test to the test design and the acceptance test plan (step 10), as a revisit too, both on the same feature branch and then a new PR from it; a DEV environment issue goes to the owner of DEV. The CI/CD implementation is outside these skills.

Once the feature is done, its feature branches can be deleted; no skill deletes one.

## Fix a bug

A bug in a feature that is done takes its own path: a bug pack, then a fix in the one repo where the bug shows. No feature pack, acceptance test scenarios, architecture update or plan: the fix reproduces the bug, diagnoses it and stops at a gate before it changes the code. A bug in a feature still in progress goes back to that feature's plan, on its feature branch.

### B1. Set up

Steps 1 to 3, with a feature workspace folder for the bug, e.g. `PROJ-1234-workspace`, each person in their own.

- **Reporter:** the persona of the stack of the repo where the bug shows, or `product-manager`, and the repos that define the expected behavior, e.g. the requirements repo for a feature pack.
- **Developer:** the persona of the stack of the repo where the bug shows, and the repos that define the expected behavior.

### B2. Write the bug pack (persona: product-manager, or the stack of the repo)

```
create-bug-pack
```

Captures the bug as observed: the observed and the expected behavior, what defines the expected behavior, the steps to reproduce, the environment, when it occurred, the impact and the evidence, with personal data, secrets and tokens kept out. A report with no source for the expected behavior is a change request: it goes to the Product Manager as a feature.

- **Repos:** none required; reads the sources of the expected behavior.
- **Asks for:** the bug ID, the title, the bug pack folder and the material: the report as received, screenshots, logs.
- **Writes:** the bug pack folder: `bug.md`, from the template of the skill, as its bug pack rules say, and `assets/`. No branch and no commit: the person decides where bug packs live. Keep the folder where the developer can read it.

### B3. Fix the bug (persona: the stack of the repo)

```
fix-bug
```

Reproduces the bug with a regression test seen failing for the reported reason, finds the root cause, and waits at a gate for the developer's yes on the fix. A fix that needs more than one repo, a contract, schema or migration change, authentication, authorization or tenant isolation code, an architecture change or a change to an existing test is handed over, with the diagnosis, to its owner. Takes any bug report, a bug pack or the text of a ticket, and asks for what is missing.

- **Repos:** writes in the code repo where the bug shows; reads the bug report and the sources of the expected behavior.
- **Asks for:** the bug report and the code repo.
- **Writes:** on the bug branch, named as the version control rules of the agent context say, e.g. `bugfix/PROJ-1234-<slug>`: the failing test commits, then the fix commit, with the fix record as its body.
- **When it hands over:** a bug that does not reproduce goes back to its reporter. A fix outside the gate goes to the owner the hand-over names: as a new feature, from a feature pack, when it changes behavior, a contract or the architecture; otherwise as a fix by hand on the bug branch, from the failing test commit there, reviewed by that owner. A bug that shows only across repos goes to the owner of the acceptance tests.

### B4. Open the pull request

Push the bug branch and open its PR to the default branch, titled and described as the conventions of `fix-bug` say: the fix record is the description. Once it merges, the bug branch can be deleted; no skill deletes one.

## Review a pull request

A review of one PR against the standards, on the reviewer's machine, in its own feature workspace folder. It checks the standards only, not correctness, tests or security. It reports in the conversation, changes nothing in the repo and posts nothing on the PR: the reviewer decides what to raise.

### R1. Create the feature workspace folder

The person creates a folder for the review, e.g. `~/<repo>-pr-<n>-review`, clones the PR's repo into it and checks out the PR's head.

### R2. Build the agent context (optional)

Start the agent in the folder, as in step 3, then:

```
build-workspace-agent
```

Not needed: each review the skill runs builds the agent context it needs. The rest as in step 4.

### R3. Review the pull request (persona: the stack of the repo, then architect)

```
review-feature <pr-url>
```

A PR is a feature of one repo. Runs `review-code`, then `review-architecture`, on the PR's changed and deleted paths, on its clone, one after the other: each builds the agent context it needs first.

- **Asks for:** the PR URL, when it is not given; which clone, when more than one matches the PR's repo; the PR's source and target branches, when the git host's tools cannot give them; for a branch the person gives, whether the number of commits and files matches the PR page; the local path of the architecture repo of the platform, when it is needed and no clone of it is in the folder.
- **Writes:** only the fetch of the target branch into the clone, or the clone of the PR's repo, at its head, when the folder has none. The report is shown in the conversation: the number of findings per category first, conflicts between rules, exceptions with the reason the repo states, MUST rules broken and SHOULD rules broken, then each finding with the review that found it, its rule and one line per place in the changed files, the places on the changed lines marked and their findings first, then what was compared and read. The rest of the repo is not checked.
- **Before raising a finding:** check the PR description for a reason to break the rule, e.g. an override; the review does not read it.
- **A later PR of the same repo:** this step again, in the same folder; it gives the command that checks the PR out.

## Explain the implementation

What was implemented for a feature or a bug fix, explained in a local page where you ask and comment on each item. Run it in the feature workspace folder; after an autonomous run, saying "explain" in its session runs it and records your changes as your decisions.

```
explain-implementation-inline [<feature workspace folder>] [--lang <code>]
```

- **Reads:** what the folder holds, found through `FEATURE-STATE.md` and the clones: the feature pack or the bug pack, the architecture change, the plans with their rulings, the feature branch of each clone against its default branch, the acceptance tests and `FEATURE-DECISIONS.md`. Before any code exists, it explains what the folder holds so far.
- **Builds:** one page in `.explain-implementation-inline/` of the folder: a summary, one large figure, every decision in the order of the decision list, most critical first, with an "If wrong:" line, what the user sees, the architecture after the change, how it works, the changes per repo, the API and database changes, and the tests.
- **Serves:** the page from a local server in a Docker container, reachable on `127.0.0.1` only, started and stopped by the skill. The link stays the same from one round to the next.
- **Answers:** each question or remark on an item, in its thread, from the session and the files. While it answers, it changes nothing.
- **Ends:** with "Finish review" on the page, or in the session: it reads every thread again and posts the list of changes on the page; after you confirm it, it writes them to `changes.md` of the page folder and closes with the next step. The owner of the work applies them.
- **A next round:** the same command again: the page marks the decisions that are new or changed, shows what a changed one was, and lists the removed ones. The threads stay.
- **Writes:** only the page folder; never a file it explains, and nothing in the clones.
- **Needs:** Docker running, e.g. Docker Desktop, and on Windows Git Bash, which comes with Git for Windows. The first start downloads the server's image, about 50 MB. When something is missing, the skill says what and how to fix it.
