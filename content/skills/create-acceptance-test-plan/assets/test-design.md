---
feature: {{feature-id}}
repo: {{the name of the acceptance tests repo, as its web location and the folder of its clone give it, e.g. acceptance-tests}}
branch: {{the feature branch the developer confirmed, e.g. feature/E12-F03-customer-credit-limit}}
scenarios: {{the path of the scenarios from the repo root, e.g. scenarios/E12-F03.md}}
status: draft
---

# {{feature-id}} {{feature title}}: acceptance tests

## Intent

<!-- What the acceptance tests of this feature prove and where they run: the scenarios, from outside the product, each through its entry point, on the local stack. -->

{{intent}}

## Reading material

<!-- The local paths the tasks read and leave unchanged, and the addresses the tests use, one line each. Every path is relative to the feature workspace folder, the parent folder of this repo, so the design reads the same in every clone. Every local path exists. One harness line per file of the harness the tests use. One clone line per code repo the feature changes. One local stack line per address. -->

Paths are relative to the feature workspace folder, the parent folder of this repo.

- Acceptance test scenarios: `{{path, e.g. acceptance-tests/scenarios/E12-F03.md}}`
- Harness guide: `{{path of DEVELOPMENT.md in the acceptance tests repo}}`
- Harness, {{what the file gives, e.g. the fixtures of the tests}}: `{{path}}`
- Screens: `{{path of the feature pack's mockup}}`, or the running UI at `{{address}}`
- API contract of {{API}}: `{{path}}`, or served at `{{address}}`
- Clone of `{{code repo}}`: `{{path}}`. Not read for the tests: listed so that no task changes it.
- Local stack, {{the UI or the API}}: `{{address, e.g. http://localhost:5173}}`

## Scenarios

<!-- Automated: each scenario the tests prove, in the order of the scenarios, with its name exactly as the scenarios write it, its entry point, where its test enters: the screen, or the operation of the API contract, and its batch. Batches: each batch with its name, its test file and its scenarios, 3 to 6 that share the test file and its fixtures, fewer only when no other scenario shares that file. The plan writes one task per batch. Not automated: each case with its reason. It gets no test. Reads None. when there is none. -->

### Automated

- "{{scenario name}}": {{UI or API}}, {{the screen or the operation}}. Batch: B{{n}}.

### Batches

- B{{n}} {{batch name}}: `{{test file}}`, {{the number of scenarios}} scenarios. Run: `{{the command that runs the tests of this batch only}}`. Reason: {{the shared test file and fixtures}}.

### Not automated

- {{case}}. Reason: {{reason}}.

## Decisions

<!-- D<n> lines, numbered in this design, those taken from an input included: where the tests live, their names, how each entry point is driven, the test data, waits and locators, the run commands and the tags, what a scenario leaves open. Add a nested Rejected line when real alternatives were weighed. -->

- D1: {{decision}}. Reason: {{why}}. Source: {{the scenarios, the screens, an API contract, DEVELOPMENT.md or a file of the harness, a rule of the agent context, or the developer}}.
    - Rejected: {{alternative}}, {{why}}.

## Constraints

<!-- The testing rules of the agent context and the DEVELOPMENT.md commands the plan follows, one per line. The plan copies them into its Global Constraints, next to the blocks every acceptance test plan carries. -->

- {{rule or command}}

## Left to the builder

<!-- What the plan and the executor decide. Nothing here changes what a scenario asserts. -->

- {{item}}

## Open questions

<!-- Format: - Q<n>: <question>. Owner: <role>. Blocks: <the scenario or the decision>. Reads None. when approved. -->

None.
