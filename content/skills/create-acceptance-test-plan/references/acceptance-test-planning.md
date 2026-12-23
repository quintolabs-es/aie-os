# Acceptance Test Planning

Guidelines for planning the acceptance tests of one feature. How to work with the developer (play back, ask, challenge, checkpoints) is in [collaboration.md](collaboration.md). This file holds what is specific to acceptance test planning. The template of the test design is [test-design.md](../assets/test-design.md). The plan is written from the test design, as [plan-format.md](plan-format.md), "Acceptance test plan", says.

Commands run from the feature workspace folder, where the session runs: git as `git -C <acceptance-repo> ...`.

## The key goal

Every decision the acceptance tests need is made in the test design, with the developer. The design is ready when the plan can be written from it, and executed, with no decision left that changes what a test does, what it checks or where it lives.

A decision is relevant when it changes what a test does or what it checks: the file and the name of a test, how it reaches its entry point, its data, a wait or a locator the harness leaves open. What an input already settles is stated with its source instead of asked. What a failure leads to is not a decision: every acceptance test plan carries it (plan-format.md, "Acceptance test plan").

## Where the rules come from

The skill brings the process. The rules come from the inputs:

| Input | Gives |
|---|---|
| Acceptance test scenarios | What each test proves: its name, its entry point, its values, the result it expects |
| Screens | The screens, states and texts a UI test drives and reads |
| API contracts | The operations, fields and errors an API test calls, and those the test data and the evidence use |
| `DEVELOPMENT.md` and the harness | The run command, the command that checks a change, how a test reaches the running feature and gets its data, the layout of the tests and what a new folder or package in it needs, the tags a test carries, the patterns and helpers |
| Agent context | The testing rules for acceptance tests |
| The developer | Every choice the inputs leave open |

The tests know the product only through the scenarios, the screens, the API contracts and the running feature. The code repos are reading material of the design, so no task changes the product.

When two inputs disagree, e.g. a scenario and the screens, it is a challenge for the owner of the scenarios ("Check each scenario"), not a decision of the design.

## Read the scenarios

The scenarios can come in any layout. Read each part where they have it:

| Part | Usually |
|---|---|
| Feature ID and title | The title: `# <feature-id> <feature title>: acceptance test scenarios` |
| Scenario | `### Scenario: <name>`; the test is named after it |
| Rule | `## Rule: <rule>`, over the scenarios that prove one rule |
| Entry point | `Entry point: UI` or `Entry point: API`, under the scenario heading |
| Steps | List items that start with a bold Given, When, Then, And or But |
| Not automated | `## Not automated`, last: `- <case>. Reason: <reason>.`, or `None.` |

When the scenarios write a part another way, take it as written. When a part is unclear, ask the developer.

## Play-back

One block per feature, before any proposal. Each scenario shows its entry point and where its test enters: the screen, or the operation of the API contract.

```text
E12-F03 Customer credit limit: acceptance test plan on feature/E12-F03-customer-credit-limit
  Scenarios      1. A new credit limit is saved
                    UI: the customer screen, credit limit card and dialog
                 2. A negative credit limit is rejected
                    UI: the customer screen, credit limit dialog
                 3. A customer without a credit limit shows No limit
                    UI: the customer screen, credit limit card
                 Rule: The near-limit state starts at 90% of the limit
                 4. Exposure just below 90% of the limit shows no warning
                    UI: the customer screen, credit limit card
                 5. Exposure at exactly 90% of the limit shows Near limit
                    UI: the customer screen, credit limit card
                 Rule: Only users with the "Edit credit limit" permission change the limit
                 6. A user without the edit permission sees the credit limit read-only
                    UI: the customer screen, credit limit card
  Not automated  A credit limit of exactly 0: open product question
                 The color of the "Near limit" badge: look and feel, checked by a person against the mockup
  Screens        mockup.html of the feature pack: customer, edit-limit
  API contracts  the OpenAPI document of the Customer API in customers, generated with npm run openapi: for test data and evidence
  Harness        the acceptance tests repo, as its DEVELOPMENT.md describes; the fixtures of a slice create the users, the customers and their exposures through the public APIs
  Run            npm run test:local -- --grep @e12-f03
  Local stack    UI http://localhost:5173; Customer API http://localhost:8002
  Code repos     customers, frontend: reading material
  Earlier run    none
  Unclear        none
  Decisions      Q1 where the tests live; Q2 how one test runs; Q3 how "Acme Ltd" gets its exposure
```

On a revisit, `Earlier run` names the `scenarios-commit` of the plan, the complete tasks, the failing tests the evidence records, any stop and the acceptance tests already committed, e.g. `c4d5e6f: tasks 1 to 8 complete; failing test 1 in task 2; 6 tests in features/customers/manage-credit-limit/manage-credit-limit.spec.ts`.

## Check each scenario

Before any decision, check each scenario against what its test needs. The check reads the content, never the format: a scenario in another layout passes when it holds each item.

| The test needs | Finding, e.g. | Challenge |
|---|---|---|
| A unique name | Two scenarios "Credit limit is saved" | One name per case, e.g. "A raised credit limit is saved", "A lowered credit limit is saved" |
| An entry point the given interfaces reach | `Entry point: API` through the Customer API, and no API contract given for it | The API contract of the Customer API, as an input, or the entry point the scenario means |
| An entry point the scenario can run through as written | The scenario changes the limit from the customer list, which has no credit limit field | The screen where the limit changes: the credit limit dialog of the customer screen |
| Concrete values | "Given a customer with a high exposure" | The customer, the limit and the exposure, e.g. "Acme Ltd", 5,000.00 EUR and 4,500.00 EUR |
| An expected result observable at the entry point | "Then the customers table holds 5000" | What the screen shows: "Then the credit limit card shows 5,000.00 EUR" |
| No contradiction with the screens | The scenario expects "Limit must be positive."; the validation state of the credit limit dialog in `mockup.html` shows "Credit limit cannot be negative." | The text as the screens show it, or a product question when the screens look wrong |
| No contradiction with the API contract | The scenario reads the exposure of "Acme Ltd" through the Customer API; the API contract has no exposure on Customer | The API that gives the exposure, or a product question |
| A reason for each not-automated case | `- The color of the "Near limit" badge.`, with no reason | The reason, e.g. "look and feel, checked by a person against the mockup" |

Show the result per scenario:

```text
Scenario check: E12-F03
  A new credit limit is saved                                          ready
  A negative credit limit is rejected                                  ready
  A customer without a credit limit shows No limit                     ready
  Exposure just below 90% of the limit shows no warning                ready
  Exposure at exactly 90% of the limit shows Near limit                ready
  A user without the edit permission sees the credit limit read-only   ready
  Not automated                                                        2 cases, each with its reason
```

A challenged scenario goes to the developer, who owns the scenarios, drafted with its evidence:

```text
Scenario to change, E12-F03:
- "A negative credit limit is rejected" expects "Limit must be positive."; the validation state of the credit limit dialog in mockup.html shows "Credit limit cannot be negative." instead. Owner: developer.
Why it matters: the test checks the text the scenario names; as written, it fails against the screens.
Options: a) the scenario names the text of the mockup, b) a product question for the Product Manager, when the mockup looks wrong.
```

The test design tracks it under `## Open questions`, e.g. `- Q4: "A negative credit limit is rejected" contradicts mockup.html on the message. Owner: developer. Blocks: its scenario.` Once the scenarios hold the answer, the scenario is ready and the line goes.

## Depth

- Ask only what changes a test or a check. Say in one line which areas the harness already settles.
- Six UI scenarios of one screen take one play-back and a round or two. Scenarios across the UI and the API, with data the harness does not give yet, take every area.

## Decision areas

Walk the areas the scenarios touch. Each one is a topic to decide with the developer; the questions are examples.

| Area | What to decide | Example question |
|---|---|---|
| Batches | The scenarios that the plan writes in one task: 3 to 6 whose tests share a test file and its fixtures, fewer only when no other scenario shares that file. Each batch gets a name, and each automated scenario is in exactly one batch | "The six UI scenarios of the edit dialog share `manage-credit-limit.spec.ts` and the customer fixture. Two batches: B1 Edit the limit, the four scenarios of the dialog, and B2 Read-only and no limit, the two of the card?" |
| Where the tests live | The file of each test, as the harness lays out its tests, and everything `DEVELOPMENT.md` requires for a new folder or package in that layout | "The harness keeps the tests by business entity and use case. The six tests in a new slice of `customers`, `features/customers/manage-credit-limit/manage-credit-limit.spec.ts`, created as "A new slice" of `DEVELOPMENT.md` says?" |
| Names | Each test named after its scenario, in the form the harness needs | "`test('A new credit limit is saved', ...)` for "A new credit limit is saved", the scenario name as the title of the test?" |
| Entry points | How each test drives its entry point: the screen, or the operation of the API contract, at the address of the local stack | "The six scenarios enter through the UI. Drive the customer screen in the browser, as the UI tests of the harness do?" |
| Test data | How each test gets the people, the records and the values its scenario names, through the harness, and how it builds a value the harness makes unique per run from the value the scenario names | "A fixture of the slice creates the users, the customers and their exposures through the public APIs, and removes them at clean-up. One set of data per test, created before its action, each name built from the scenario's with `unique`, e.g. `unique('Acme Ltd')`?" |
| Waits | How a test waits for a result, where the harness leaves a choice | "The card shows the saved limit once the dialog closes. Wait for the text "7,500.00 EUR" with the default wait of the harness?" |
| Locators | How a test finds what it drives and checks, where the harness leaves a choice | "The dialog shows one field labeled "Credit limit". Find it by its label?" |
| Run commands and tags | The command that runs one test, the one that runs the feature's tests and the one that checks a change, and the tags `DEVELOPMENT.md` requires on a test | "`DEVELOPMENT.md` runs the tests of a feature by its tag, `npm run test:local -- --grep @e12-f03`, so each test carries the tag `@e12-f03`. One test with `--grep "<test name>"`, and `npm run check` in the final check?" |
| What a scenario leaves open | A choice the test makes that does not change what the scenario proves | ""A customer without a credit limit shows No limit" names Ana Silva only as a sales manager. Create her as in "A new credit limit is saved", with the "Edit credit limit" permission?" |

The failure judgement and the failing test report are not decision areas. Every acceptance test plan carries them as blocks of its Global Constraints (plan-format.md, "Acceptance test plan"): a wrong test is fixed; any other failing test stays as its scenario says, failing, and is recorded with its evidence for the analysis of the results; only a local stack out of reach stops the run.

## Options

Give each question its real options, their trade-offs and a recommendation with its evidence:

```text
Q3, test data: how "Acme Ltd" gets an exposure of 4,500.00 EUR.
1. A fixture of the slice that creates the exposure through the public API.
   Good: the way the harness gives every test its data; one action in the test, as the scenario has one When.
   Bad: the exposure does not come from orders, so the test proves only what the card shows for it.
2. Orders placed through the UI before the check.
   Good: the exposure comes from real use.
   Bad: a second action in the test; slower, and it fails on the orders screen too.
Recommended: 1. DEVELOPMENT.md creates test data in fixtures of the slice, and the scenario is about the card.
```

When the evidence leaves one option, state it with its evidence and ask for agreement.

## Challenge prompts

Challenge the proposals, the developer's included. Record the outcome as a decision, with the rejected alternative.

| Look for | Example |
|---|---|
| A test that does more than its scenario | "The test of "A new credit limit is saved" also checks the orders of "Acme Ltd". The scenario does not name them. Leave it out?" |
| A test that checks less than its scenario | "The test of "A negative credit limit is rejected" checks the message only. The scenario also says the limit stays 5,000.00 EUR. Check the credit limit card too?" |
| A test that leaves its entry point | "The test of "A new credit limit is saved" reads the saved limit through the Customer API. The scenario enters through the UI and expects the card to show it. Check the card?" |
| A value other than the scenario's | "The test gives "Acme Ltd" a limit in USD; the scenario names EUR. Use EUR?" |
| A test that depends on another | "The test of "Exposure at exactly 90% of the limit shows Near limit" uses the customer that the test of "A new credit limit is saved" changed. Give each test its own data?" |
| A fixed sleep | "A 10-second sleep before reading the card. Wait for the text the scenario expects?" |
| A requirement ID in a test, or a tag `DEVELOPMENT.md` does not require | "The tag `@r-1` on the near-limit tests. The name links each test to its scenario, and `DEVELOPMENT.md` requires only the tag of the feature. Drop it?" |
| A `.feature` file or Gherkin step definitions | "D3 writes `credit_limit.feature` with step definitions. Plain test code in the harness's technology, named after each scenario?" |
| A decision that changes the product or the harness | "D7 adds a test ID to `CustomerDetails.vue` in `frontend`. The code repos are reading material. Find the element by its label, or take the change to the owner of `frontend`?" |
| A not-automated case with a test | "The automated list holds a credit limit of exactly 0, an open product question. Leave it out while the scenarios keep it not automated?" |
| A scenario with no test | "The automated list leaves out "A customer without a credit limit shows No limit". Add it, or does the developer move the case to the not-automated list?" |
| A choice left open | "No decision says how the test of "A negative credit limit is rejected" reads the message of the dialog. Decide it now?" |
| A question answered as an assumption | "'Assume an exposure in EUR' decides a value the scenario leaves out. Ask the developer to add it to the scenario?" |

## Readiness

The test design is ready when the plan can be written from it with no decision left. Walk each automated scenario with these prompts. A prompt that the design, the harness or a rule of the agent context leaves unanswered is a question for the developer.

| Prompt | Answered in, e.g. |
|---|---|
| Which test, in which file, with which name? | The decisions on files and names |
| Which entry point, and how is it driven? | The line of the scenario under `## Scenarios`, and a decision |
| Which values? | The scenario; the decision on the test data, for a value the harness makes unique per run |
| Which tags does the test carry? | A decision, from `DEVELOPMENT.md` |
| What does a new folder or package in the layout of the harness need? | A decision, from `DEVELOPMENT.md` |
| How does the test get its data? | A decision, with the fixture or the helper it names |
| Which wait and which locator, where the harness leaves a choice? | A decision |
| Which batch, and which command runs only the tests of that batch? | `### Batches`, and a decision |
| Which command runs only this test, which runs the tests of the feature, which checks a change? | A decision, and `## Constraints` |

Then check the design as a whole:

1. Each automated scenario is under `## Scenarios`, in the order of the scenarios, with its entry point, where its test enters and its batch. `### Batches` lists each batch with its test file; each holds 3 to 6 scenarios, fewer only when no other scenario shares its test file.
2. Each not-automated case is listed with its reason.
3. `## Reading material` lists the scenarios, `DEVELOPMENT.md` and the files of the harness the tests use, the screens, the API contracts, the clones of the code repos and each address of the local stack the tests use, and each local path exists.
4. Each decision has its reason and source, and the rejected alternative when real alternatives were weighed.
5. `## Constraints` holds the testing rules and the commands the plan follows.
6. Each question for another owner is answered in its artifact, and `## Open questions` reads `None.`.
7. The developer agrees.

## Questions for other owners

The skill reads the scenarios, the interfaces and the harness, and writes only the test design and the plan. A question they hold goes to their owner, drafted for the developer to pass on:

- A scenario that misses what its test needs, or contradicts its interface: the developer, who owns the scenarios, for a change of the scenarios ("Check each scenario").
- Product behavior that the scenarios and the screens leave open: the Product Manager, as an open point for the feature pack.
- A harness that cannot give the tests what a scenario needs, e.g. no way to give a customer an exposure: the developer, who owns the harness.

```text
Open point for the E12-F03 feature pack:
- Does a lowered credit limit apply to the orders placed before it? Owner: Product Manager.
Why it matters: it decides the exposure a lowered limit is compared with, and so whether the credit limit card shows "Near limit".
Options: a) only to new orders, b) to every open order.
```

The test design tracks each one under `## Open questions` with its owner and what it blocks. Once the answer is in the owner's artifact, it becomes a decision or a scenario of the design, and the line goes.
