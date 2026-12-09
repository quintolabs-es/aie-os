### Feature flow

The AI SDLC skills take a feature from its feature pack to local commits across several repos, proven by acceptance tests on a local stack, and a bug from its bug pack to a local fix, proven by a regression test. The person runs each step and answers the questions of its skill; the skill proposes, the person decides. No skill pushes, opens a pull request or merges.

Each skill holds its own process and the conventions it follows, in its `references/` folder: IDs, branches, commits, plan format and when it asks for confirmation. Run a skill with `/aie:<skill>` in Claude Code, or `$<skill>` in Codex.

A feature or a bug may carry the key of its ticket in your tracker. The first skill that creates its branch asks for it, or `none`; the branch names and commit messages then start with it, e.g. `feature/PROJ-123-E12-F03-customer-credit-limit` and `PROJ-123 E12-F03: add credit limit to customer API`. The skills make no call to the tracker.

#### Set up a feature

1. Create a feature workspace folder for the feature, e.g. `customer-credit-limit-workspace/`. One folder per feature and per person.
2. Clone into it the repos the feature needs, by role:
    - **requirements repo:** the epics and the feature packs;
    - **architecture repo:** the context map and the ADRs that span bounded contexts;
    - **acceptance tests repo:** the scenarios, the acceptance tests, the harness and the local stack;
    - **code repos:** the repos the feature changes, and those the local stack runs.

    One repo may hold several roles, e.g. a product kept in one repo.
3. Build the agent context in the folder with AIE OS, as [readme.getting-started.md](./readme.getting-started.md) says: the `product-manager` persona for the feature pack, the `software-developer` persona with the technologies of the code repos for every other step.
4. Start the agent from the folder.

#### Build a feature

**1. Write the feature pack: `create-feature-pack`, product manager**
- Captures one end-to-end feature as `mockup.html` and `feature.md` in the requirements repo, from the feature pack standard and templates the skill holds.
- Then: push, open the pull request, merge.

**2. Write the acceptance test scenarios: `create-acceptance-test-scenarios`, developer**
- Writes `scenarios/<feature-id>.md` in the acceptance tests repo: the concrete scenarios that prove the feature pack.
- Then: push, open the pull request, merge.

**3. Update the architecture: `update-architecture`, developer or architect**
- Checks whether the architecture supports the feature and writes the agreed diagram and ADR changes, as the architecture rules of the agent context say, in the architecture repo or in `/architecture/` of a code repo.

**4. Plan the implementation: `create-implementation-plan`, developer**
- Agrees the approach with the developer, then the feature design, then one design and one plan per code repo, provider repos first. A fresh subagent checks each design as the builder who works from it.
- Writes `<feature-id>-feature.md` in the feature workspace folder, and `docs/plans/<feature-id>-design.md` and `docs/plans/<feature-id>.md` in each code repo. None of them is committed.

**5. Execute the plans: `execute-implementation-plan`, developer**
- Runs each approved plan task by task, test first, with a review per task and a final review, and commits on the feature branch.
- Two methods: one subagent per task, for an agent that starts subagents such as Claude Code; or inline, in the session itself, for any agent.
- Ends with a hand-over per plan: the evidence, the rulings and the decisions, for the pull request description.

**6. Plan the acceptance tests: `create-acceptance-test-plan`, developer**
- Writes `docs/plans/<feature-id>-acceptance-design.md` and `docs/plans/<feature-id>-acceptance.md` in the acceptance tests repo: a check that the local stack runs the feature, one task per automated scenario, and a final check. Not committed.

**7. Execute the acceptance test plan: `execute-implementation-plan`, developer**
- Writes and runs one acceptance test per automated scenario on the local stack. A failing test is recorded, not analysed; the run goes on to the end.
- When tests fail: the developer sends each one to the step that owns its fix (a product bug to step 4, a wrong scenario to step 2, a product question to step 1), then a revisit of step 6 runs them again.

**8. Open the pull requests**
- Push each feature branch and open its pull request: one per code repo, and the acceptance tests once every automated scenario passes. Merge the providers before the consumers, with a merge commit: the branch continues after a merge.

#### Fix a bug

A bug in a feature that is done takes its own path, in a feature workspace folder of its own, e.g. `PROJ-1234-workspace/`. A bug in a feature still in progress goes back to that feature's plan.

**1. Write the bug pack: `create-bug-pack`, product manager or developer**
- Captures the bug as observed: observed and expected behavior with the source of the expected one, steps to reproduce, environment, impact and redacted evidence. A report with no source is a change request for the product manager.

**2. Fix the bug: `fix-bug`, developer**
- Reproduces the bug with a failing regression test, finds the root cause, and waits for the developer's yes before it changes the code. A fix beyond one repo, or one that touches a contract, the architecture or security, goes to its owner.
- Commits on the bug branch: the failing test, then the fix, with the fix record as its body.

**3. Open the pull request**
- Push the bug branch and open its pull request; the fix record is its description.
