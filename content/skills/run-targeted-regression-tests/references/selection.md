# Selection

How `run-targeted-regression-tests` selects the targeted regression tests of a feature, and the file that keeps them. This file is the strategy: a different way to select changes this file only, and nothing else in the skill.

The goal is a small set, run in minutes: the acceptance tests of other features most likely to break because of this feature. Completeness is not the goal; the whole suite finds the rest later.

## 1. What the feature changes

For each code repo of the feature, list the changes of its feature branch since the default branch: `git -C <repo> diff --name-only $(git -C <repo> merge-base HEAD origin/<default>) HEAD`, with `<default>` as conventions.md, "Feature branch", finds it; without `origin/<default>`, the local `<default>`. Read the changed files, not only their names, and write down the touch points they change, each as one line:

- **An operation of a public API:** its method and path, when its handler, its validation, its serialization, or the data it reads or writes changed, or when the API contract of the repo, e.g. its OpenAPI document, changed it.
- **A screen of the web app:** its route, when its page, a component it shows or the calls it makes changed.
- **An event:** its name, when the repo publishes it or consumes it differently.
- **Shared data:** a model, a table or a state that other operations read, when its fields, rules or states changed. Name the operations that read it.

A change to tests, documentation or configuration of the repo alone is no touch point.

## 2. The candidates

Every acceptance test of `<acceptance-repo>`, as `DEVELOPMENT.md` lays out the tests, that does not carry `<feature tag>`. For each, read what it goes through: the operations it calls through the API client, with their paths; the screens it opens, through its screen objects; the events it waits for; the data its fixtures create.

## 3. Match and rank

A candidate is selected when it goes through a touch point. Rank the selected tests:

1. **Direct:** it calls a changed operation, opens a changed screen or waits for a changed event.
2. **Indirect:** it goes through an operation that reads changed shared data.

Then keep at most 30 tests:

1. One test per touch point first, the fastest that covers it: an API test before a UI test, a test without waits on time before one with them, as `DEVELOPMENT.md` shows.
2. Then the other direct tests, then the indirect ones, fastest first, up to 30.

A touch point no test goes through is named in the file, under "Not covered": the acceptance tests do not reach it.

## 4. Run settings

The settings of a run, from `DEVELOPMENT.md`, "Run the tests", for the features of the selected tests: the highest value of each timeout, and every other variable a feature's tests need. When two features need different values of the same variable, the run is split in two, one per value. The parts of the stack each feature needs, as `DEVELOPMENT.md` gives them, go with its tests: a test whose part the stack does not run is not run.

## The file

`TARGETED-REGRESSION-TESTS.md`, at the root of the feature workspace folder. Local, never committed. Written once; a later run of the skill reads it and never changes it.

```markdown
# Targeted regression tests: E12-F03

- **Selected:** 2026-12-22, from customers at a1b2c3d, frontend at e4f5a6b
- **Run settings:** API_TIMEOUT_SECONDS=120 UI_TIMEOUT_SECONDS=30

## Touch points

- `PATCH /customers/{id}`: customers, the credit limit is validated
- Screen `/customers/:id`: frontend, the record shows the credit limit

## Tests

- `features/customers/update-customer/update-customer.spec.ts › an integration renames a customer` (@e1-f07): direct, calls `PATCH /customers/{id}`
- `features/customers/get-customer/get-customer.spec.ts › a user opens the record of a customer` (@e1-f10): direct, opens `/customers/:id`

## Not covered

None.
```

- A test is named by its ID as the run command takes it: its file and its name, without the parameters of the browser, e.g. `[chromium]`.
- Each test line holds its feature tag, its rank and the touch point it goes through.
