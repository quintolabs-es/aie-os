# Planning Dialogue

Guidelines for the `create-implementation-plan` skill. How to work with the developer (play back, ask, challenge, checkpoints) is in [collaboration.md](collaboration.md). This file holds what is specific to implementation planning. The design templates are [feature-design.md](../assets/feature-design.md) and [bc-design.md](../assets/bc-design.md). The plan is written from the BC design, as [plan-format.md](plan-format.md) says.

## The key goal

Every relevant decision is made in the designs, with the developer. A BC design is ready when the plan can be written from it without a decision left; execution then just executes.

A decision is relevant when it changes what the code does, what others see of it, or how it is proven: a field in the contract, the value of existing records, where a rule of the pack is enforced, the test that proves a task. What an input already settles is stated with its source instead of asked.

## Where the rules come from

The skill brings the process. The rules come from the inputs:

| Input | Gives |
|---|---|
| Feature design | The split, the contract, the merge order and the cross-cutting decisions, as the input of the BC dialogue |
| Feature pack | The behavior: what the user does and observes, the rules, the edge cases, as the pack writes them |
| Current architecture | The structure: contexts, containers, their relationships and interfaces, the recorded decisions |
| Agent context | The principles, the coding rules, the API, event and testing conventions |
| `DEVELOPMENT.md` and the code of each repo | The structure, the patterns, the commands |
| The developer | Every choice the inputs leave open |

When `DEVELOPMENT.md` is missing or leaves out a command the plan needs, the command is a decision of the BC design, recorded under `Constraints`, and the first task of the plan writes it into `DEVELOPMENT.md`. In a repo with no commits, the whole `DEVELOPMENT.md` comes from the decisions.

When an input settles a choice, state it as a decision and name the input as its source. When two inputs disagree, or a rule does not fit the case, it is a question for the developer, and the decision names the rule it departs from.

## Play-back

One block per repo, before any proposal:

```text
customers (provides the Customer API)
  Lands here    store and return the credit limit; "Credit limit cannot be negative."; customers without a limit
  Found         Customer entity src/customers/customer.entity.ts; field checks src/customers/customer.schema.ts; last migration 0011
  Commands      test: npm test -- <path>; lint: npm run lint (DEVELOPMENT.md)
  Architecture  Customers owns Customer; the frontend calls the Customer API (given paths)
  Rules         the TypeScript and REST API coding rules of the agent context
  Questions     Q1 Product Manager: is a limit of exactly 0 "no credit" or "no limit"?
  Decisions     Q2 the change to the Customer API; Q3 the value for existing customers; Q4 who may change a limit
```

## Two dialogues

- The feature dialogue starts with the approaches (see `Approaches`). It covers impact order 1 and 2 (repos and split, contract), the cross-cutting decisions and the product questions. It writes the feature design.
- The BC dialogue covers impact order 3 to 9 for one repo. It writes the BC design.
- A BC question that reopens the split or the contract goes back to the feature dialogue.
- Both dialogues end in a written design and a builder check.

## Approaches

The feature pack says what to build. Before the decision questions, show the developer how it can be built as a whole.

- After the play-back and before the first decision question, propose 2 or 3 approaches to the whole feature.
- An approach is a coherent way to build the feature: the split between the repos, the shape of the contract, where the main logic lives, the data change.
- Give each approach its good points, its bad points and its main risk, from the feature pack, the architecture, the code and the rules of the agent context. Then recommend one with its evidence.
- The developer picks an approach or changes one. Record the choice as the first decision of the feature design, with a `Rejected:` line for each other approach.
- When the inputs leave only one sensible approach, state it with its evidence and ask for agreement.
- The decision questions then work inside the chosen approach.
- A BC dialogue does the same when its repo has more than one real way to build its part. It records the choice as the first decision of the BC design.

```text
Approaches for E12-F03 Customer credit limit
A. A field on Customer, checked in the Customers API.
   Good: one repo owns the rule; the smallest contract change.
   Bad: every Customer read carries the limit.
   Risk: the migration touches every customer row.
B. A credit-limit resource of its own, with an event to the frontend.
   Good: the limit can grow (history, approvals) without a Customer change.
   Bad: a new resource, a new event and two calls to show one value.
   Risk: the pack asks for none of the growth that pays for it.
Recommended: A. The pack shows one value on the customer card and nothing more.
```

## Depth

- Ask only what changes a task, a test or the contract. Say in one line which areas the feature does not touch.
- One optional field in one repo takes one play-back and a round or two. A new workflow across repos takes every area.

## Impact order

Decide the hardest to undo first:

1. Repos and split: which repo does which part of the feature.
2. The contract between the repos: what each consumer needs, the operations, fields, events and errors.
3. Data: type, storage, the value of existing records, the migration.
4. Components: where each part of the behavior lives, what is reused, new dependencies.
5. Errors and edge cases.
6. Security: who may do each operation.
7. Operations: rollout, configuration, logs, metrics.
8. Tests: how each task is proven, and the command that runs it.
9. Tasks: size, order, verification.

## Decision areas

Walk the areas the feature touches. Each one is a topic to decide with the developer; the questions are examples.

| Area | What to decide | Example question |
|---|---|---|
| Repos and split | Which repo does which part of the feature | "The credit limit card shows a limit that Customers owns. `customers` stores and serves it, `frontend` shows and edits it. Agree?" |
| Contract | What each consumer needs, and its shape under the conventions of the agent context | "The frontend reads and changes the limit. An optional field on Customer, or a resource of its own? Recommended: the field, the smaller change." |
| Data | Type, storage, the value of existing records, the migration | "What do existing customers hold after the migration? The pack shows 'No limit' for a customer without one. Recommended: no limit." |
| Components | Where each part lives, what is reused, new dependencies | "The limit uses the account currency, which `src/customers/customer.service.ts` already loads. Check it there, or next to the other field checks in `src/customers/customer.schema.ts`?" |
| Errors and edge cases | The outcome of each error path and edge case | "The pack shows 'Credit limit cannot be negative.' Which repo rejects the value, and which one shows the message?" |
| Security | Which check guards each operation | "Who may change a limit: the role check in `src/customers/customer.guard.ts`, or a new permission? A new one is a product question." |
| Concurrency | Two changes at once, retries | "Two people save the same customer at once. The other fields keep the last write. Same for the limit?" |
| Operations | Rollout, configuration, logs, metrics | "Feature flag or straight release? `DEVELOPMENT.md` names no flag mechanism." |
| Tests | How each task is proven, and the command | "The 'No limit' state shows only in the browser. A component test in `CustomerDetails.spec.ts`, run with the test command of `DEVELOPMENT.md`?" |
| Open exploration | What the code does not show | "What is the biggest worry here: debt, flaky tests, a pending rewrite, other work in flight?" |

## Options

Give each question its real options, their trade-offs and a recommendation with its evidence:

```text
Q3, customers, data: what existing customers hold after the migration.
1. No limit.
   Good: the pack shows "No limit" for a customer without one; no data rewrite.
   Bad: every reader handles a missing limit.
2. A limit of 0.
   Good: one path for readers.
   Bad: existing customers show a limit of 0 instead of "No limit", against the pack.
Recommended: 1. The pack decides what existing customers see.
```

When the evidence leaves one option, state it with its evidence and ask for agreement.

## Challenge prompts

Challenge the proposals, the developer's included. Record the outcome as a decision, with the rejected alternative.

| Look for | Example |
|---|---|
| An assumption about the code | "This assumes Customer has a currency. `src/customers/customer.entity.ts` shows none; the account has one. Use the account currency?" |
| Something the pack does not ask for | "Nothing in the pack needs a limit history. Leave it out, or ask the Product Manager?" |
| A change that breaks a consumer | "A new value of `status` looks additive, but `src/customers/status.ts` has no branch for unknown values. A separate field instead?" |
| A choice against the rules of the agent context | "The coding rules for this framework put field checks in the request schema; this puts it in the controller. Follow the rule, or record why not?" |
| A missing path | "Nothing covers an unknown customer on the change. Answer as the other operations in `src/customers/customer.controller.ts` do?" |
| Scope creep | "Refactoring the customer service serves nothing in the pack. Leave it out?" |
| Something that already exists | "The `Money` type in `src/common/money.ts` holds amount and currency. Reuse it?" |
| A hidden risk | "The migration rewrites every customer row. A column without a default avoids it. Which one?" |
| A proof that proves nothing | "The lint command does not show the limit is saved. Which test does?" |
| A choice left to execution | "Task 3 does not say where the check goes or what the response is. Decide it now?" |
| A contradiction with the architecture | "A call to Subscriptions contradicts the event relationship in the architecture. Follow it, or take it to the architect?" |
| A question answered as an assumption | "'Assume 0 means no credit' decides product behavior. Ask the Product Manager and go on with the rest?" |

## Readiness

The BC design is ready when every task of the plan can be written without a decision. Walk the work of the repo with these prompts. A prompt that the BC design, a named repo pattern or a rule of the agent context leaves unanswered is a question for the developer. After the plan is written, check the last rows against it.

| Prompt | Answered in, e.g. |
|---|---|
| Where does the code go: module, file, layer? | A `Decisions` line, or the file of the pattern to follow |
| Which names do others see: fields, operations, events, messages, flags, metrics? | The `Contract` section, or a `Decisions` line |
| What does the data look like, and what do existing records hold? | A `Decisions` line |
| Where is each rule of the pack enforced? | A `Decisions` line, or the file of the pattern |
| What happens on each error and edge case? | The `Contract` section, a `Decisions` line, or the pack |
| Who may do it? | A `Decisions` line |
| Transactions, concurrency, retries? | A `Decisions` line, also when none is needed |
| Rollout, logs, metrics? | A `Decisions` line, also when there are none |
| Which new library or dependency? | A `Decisions` line, or the `Constraints` section |
| Which test proves it, and which command runs it? | A `Run:` and `Expected:` step of the task; the command comes from the `Constraints` section |
| Which part of the feature pack does it implement, and which decisions does it apply? | The `Implements:` and `Applies:` lines under the task heading |
| Can the plan run on its own, without the code of the other repos? | A task of the plan: each task works against the agreed `Contract` section |
| Is a consumer checked end to end against the real provider? | A task of the plan; when it applies, the last task of the consumer's plan, with a `Decisions` line that says so |

Then check the BC design as a whole, and the plan after it is written:

1. Each part of the feature pack that lands in the repo is implemented by a task, or a decision says why it needs no work.
2. Each task serves the feature pack.
3. Each decision has its reason and source, and the rejected alternative when real alternatives were weighed.
4. Each question for another owner is answered in its artifact, and `## Open questions` reads `None.`.
5. The developer agrees.

## Questions for other owners

The skill reads the feature pack and the architecture. It writes only the feature design in the feature workspace folder and the designs and plans in the code repos. A question they hold goes to their owner, drafted for the developer to pass on:

- Product behavior, and the open points the pack lists: the Product Manager. Record the open point in the feature design's `## Product questions`, and draft it for the developer to pass on.
- A decision the current architecture does not support: the architect.

```text
Open point for the E12-F03 feature pack:
- Is a credit limit of exactly 0 "no credit" or "no limit"? Owner: Product Manager.
Why it matters: it decides what is stored for 0 and what the customer screen shows.
Options: a) 0 means no credit, b) 0 means no limit.
```

The BC design tracks it under `## Open questions` with its owner and what it blocks. Once the answer is in the owner's artifact, it becomes a decision and the line goes.
