### Feature flow

The AI SDLC skills take a feature from its feature pack to local commits across several repos, proven by acceptance tests on a local stack, and a bug from its bug pack to a local fix, proven by a regression test. An autonomous run takes each flow through its steps unattended and lists the decisions it took for the person to review; run by hand, the person runs each step and answers the questions of its skill: the skill proposes, the person decides. No skill pushes, opens a pull request or merges.

The skills come with the AIE OS plugin. Run a skill with `/aie-os:<skill>` in Claude Code, or `$<skill>` in Codex. This guide lists every step of every flow with its skill.

Each skill holds its own process and the conventions it follows, in its `references/` folder: IDs, branches, commits, plan format and when it asks for confirmation. Each skill starts by building the agent context its case needs with `build-workspace-agent`, and builds nothing when the folder already holds it: one folder holds one agent context and runs one skill at a time.

A feature or a bug may carry the key of its ticket in your issue tracker. The first skill that creates its branch asks for it, or `none`; the branch names and commit messages then start with it, e.g. `feature/PROJ-123-E12-F03-customer-credit-limit` and `PROJ-123 E12-F03: add credit limit to customer API`. The skills make no call to the tracker.

#### Set up a feature

1. Create a feature workspace folder for the feature, e.g. `customer-credit-limit-workspace/`. One folder per feature and per person.
2. Clone the repos the feature needs into it when a step first needs them: an autonomous run clones them itself, and a skill run by hand names the repo to clone when it asks for its path. By role:
    - **requirements repo:** the epics and the feature packs;
    - **architecture repo:** the context map and the ADRs that span bounded contexts;
    - **acceptance tests repo:** the scenarios, the acceptance tests, the harness and the local stack;
    - **code repos:** the repos the feature changes, and those the local stack runs.

    One repo may hold several roles, e.g. a product kept in one repo. A repo may hold a knowledge base layer, `/knowledge-base/`, with the rules of its platform or its own; every build takes it.
3. Start the agent from the folder.

#### Build a feature

##### Unattended

The recommended way. `build-feature-autonomously` runs the steps below that have a skill, for one feature, in order, with no person in the dialogue, e.g. `build-feature-autonomously E12-F03 ticket PROJ-123`. Add `from <skill>` or `to <skill>` to run a range, and `input <path | "text">` to give the requirements of a feature that no epic names yet.

- **At the start** it asks how far it goes by itself: fully autonomous, or with a stop after the feature pack, after an architectural change, or both, for the person to validate. It also asks for the ticket key, the feature ID and, for a feature of no epic, the requirements, when they were not given. With no feature ID it creates one, `E0-F<nn>`. It asks nothing after that.
- **During the run** each skill runs as it is written, in the run's session, one at a time, and builds its own agent context. The run answers in the person's place: a product question from the feature pack, a technical question from the agent context, the architecture and the code, and a best call where neither answers. It clones a repo a step needs, creates the repo of a new component empty and local, and starts the local stack before the acceptance tests.
- **After the run** `FEATURE-DECISIONS.md` in the feature workspace folder lists every product, architecture and implementation decision it took in your place, with its part and why, most critical first; choices about how the run went are printed in its hand-over under `Notes:`. The person reviews it, then pushes and opens the pull requests. The run never decides a stop of an execution, pushes, opens a pull request, merges or creates a repo on a remote.

##### By hand

Each step names the persona its skill builds.

1. **Write the feature pack:** `create-feature-pack`, `product-manager`. `mockup.html` and `feature.md` in the requirements repo, from the epic, or from the requirements as collected, in any form, for a feature that no epic names yet: its ID is then `E0-F<nn>`. A technical feature, e.g. a backend service, a contract with another system or a change that follows an ADR or a rule, gets a technical feature pack: `feature.md` alone, from its own template, written with the person who defines it. Then push, open the pull request, merge.
2. **Write the acceptance test scenarios:** `create-acceptance-test-scenarios`, the persona of the stack of the acceptance tests repo. `scenarios/<feature-id>.md` in the acceptance tests repo. Then push, open the pull request, merge.
3. **Update the architecture:** `update-architecture`, `architect`. Diagram and ADR changes in the architecture repo or in `/architecture/` of a code repo, the diagrams through `create-architecture-diagram`, checked by `review-architecture`.
4. **Plan the implementation:** `create-implementation-plan`, `stack-agnostic-tech-lead` for the feature design, then the persona of the stack of each repo. `<feature-id>-feature.md` in the feature workspace folder, and `docs/plans/<feature-id>-design.md` and `docs/plans/<feature-id>.md` in each code repo, never committed. A fresh subagent checks each design as the builder who works from it.
5. **Execute the plans:** `execute-implementation-plan`, the persona of each plan. One plan at a time, task by task, test first, with reviews, checked against the rules by `review-code` and `review-architecture`, committed on the feature branch. Two methods: one subagent per task, or inline for an agent without subagents.
6. **Plan the acceptance tests:** `create-acceptance-test-plan`. `docs/plans/<feature-id>-design.md` and `docs/plans/<feature-id>.md` in the acceptance tests repo, never committed.
7. **Execute the acceptance test plan:** `execute-implementation-plan`. One acceptance test per automated scenario on the local stack. A failing test is recorded, not analysed; the run goes on to the end.
8. **Run the targeted regression tests:** `run-targeted-regression-tests`. The acceptance tests of other features the feature could break, fixed in up to 3 rounds.
9. **Analyse the failing tests:** the developer sends each one to the step that owns its fix (a product bug to step 4, a wrong scenario to step 2, a product question to step 1), then a revisit of step 6 runs them again.
10. **Open the pull requests:** push each feature branch and open its pull request, one per code repo, and the acceptance tests once every automated scenario passes. Merge the providers before the consumers, with a merge commit: the branch continues after a merge.

To see what was implemented, run `explain-implementation-inline` in the folder: it explains the work in a local page, served from a Docker container on `127.0.0.1`, and answers your questions on each item.

#### Fix a bug

A bug in a feature that is done takes its own path, in a feature workspace folder of its own, e.g. `PROJ-1234-workspace/`. A bug in a feature still in progress goes back to that feature's plan.

##### Unattended

The recommended way. `fix-bug-autonomously` runs the two steps below that have a skill, for one bug, in order, with no person in the dialogue, e.g. `fix-bug-autonomously PROJ-1234 input report.txt`. Add `from <skill>` or `to <skill>` to run a range.

- **At the start** it asks how far it goes by itself: fully autonomous, or with a stop after the bug pack, at the fix gate of `fix-bug` before any code changes, or both. It also asks for the bug's material, the report as received in any form, and the bug ID, when they were not given. With no bug ID it creates one, `BUG-<yyyymmdd>-<slug>`.
- **During the run** each skill runs as it is written and builds its own agent context. The run answers in the person's place, with the bug pack and the sources of the expected behavior as the product source, and gives the yes at the fix gate only when the fix meets every condition of the gate. A fix out of scope, a bug that does not reproduce or cannot be tested, and a change request end the run.
- **After the run** `FEATURE-DECISIONS.md` lists every product, architecture and implementation decision it took. The person reviews it, then pushes the bug branch and opens the pull request.

##### By hand

1. **Write the bug pack:** `create-bug-pack`, product manager or developer. The bug as observed: observed and expected behavior with the source of the expected one, steps to reproduce, environment, impact and redacted evidence. A report with no source is a change request for the product manager.
2. **Fix the bug:** `fix-bug`, the persona of the stack of the repo. Reproduces the bug with a failing regression test, finds the root cause, and waits for the developer's yes before it changes the code. A fix beyond one repo, or one that touches a contract, the architecture or security, stops and hands over the diagnosis with what the change needs. Commits on the bug branch: the failing test, then the fix, with the fix record as its body.
3. **Open the pull request:** push the bug branch and open its pull request; the fix record is its description.

#### Review a pull request

In a folder of its own with the PR's repo cloned, `review-feature <pr-url>` runs `review-code`, then `review-architecture`, on the PR's changes, against the rules of the agent context and the knowledge base layers. It reports in the conversation and changes nothing: the reviewer decides what to raise. `review-code` and `review-architecture` also run alone, on a folder, a repo or a pull request.
