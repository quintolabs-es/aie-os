# Scenarios Format

Guidance for `scenarios/<feature-id>.md` in the acceptance tests repo, one file per feature, on the feature branch of that repo. Start from the template, [scenarios.md](../assets/scenarios.md). The testing rules of the agent context say what an acceptance test is; this file holds the format of the scenarios the acceptance tests are written from.

## Structure

```markdown
# <feature-id> <feature title>: acceptance test scenarios

### Scenario: <name>

Entry point: UI

- **Given** <the state before the action>
- **When** <the action>
- **Then** <what is observed>

## Rule: <rule>

### Scenario: <name>

Entry point: UI

- **Given** <the state before the action>
- **When** <the action>
- **Then** <what is observed>

## Not automated

- <case>. Reason: <reason>.
```

| Part | Holds |
|---|---|
| Title | `# <feature-id> <feature title>: acceptance test scenarios`, with the feature title as the pack writes it |
| `## Rule: <rule>` | Optional. Groups the scenarios that prove one rule of the pack, in the words of the pack. Scenarios that belong to no rule come before the first rule. |
| `### Scenario: <name>` | One case, named after it. The name is unique in the file. |
| Entry point line | `Entry point: UI` or `Entry point: API`, right under the scenario heading, then an empty line |
| Steps | One list item per step, each starting with a bold keyword |
| `## Not automated` | Last, once. One item per case that is not automated: `- <case>. Reason: <reason>.` It reads `None.` when every case is automated. |

## Keywords

| Keyword | Use |
|---|---|
| `Scenario` | The heading of one case |
| `Rule` | The heading of a group of scenarios that prove one rule |
| `Given` | The state before the action, with its values |
| `When` | The action, one per scenario |
| `Then` | What the person or the system observes |
| `And` | One more step of the same kind as the step before |
| `But` | One more step of the same kind that says what is not there, e.g. "But no Edit button" |

Only these seven keywords, as Markdown in the scenarios file; no `.feature` files.

## Entry points

- **UI:** the person does the action on the screens of the mockup, and the `Then` steps say what the screens show.
- **API:** the action goes through the public API, when the feature has no UI, or when the mockup shows an output that is not a screen, e.g. an email or a report. A step names the API as the pack names it, e.g. "through the Customer API", and the behavior. When the pack names no API, a step names the actor and the behavior in the words of the pack. The operations, fields and status codes are not part of the scenarios.

For a feature with no UI, e.g. E12-F05 Credit limit in the Customer API:

```markdown
### Scenario: A client system reads the credit limit of a customer

Entry point: API

- **Given** the customer "Acme Ltd" has a credit limit of 5,000.00 EUR
- **When** a client system reads the customer "Acme Ltd" through the Customer API
- **Then** it gets a credit limit of 5,000.00 EUR
```

## How to write a scenario

- **One `When` per scenario.** One action proves one case. A second action is a second scenario, or a `Given` that sets the state the action leaves.
- **Behavior, not clicks.** The steps say what the person or the system does and observes, in the words of the pack: "changes the credit limit of "Acme Ltd" to 7,500.00 EUR". Clicks and calls are not part of the scenarios.
- **Concrete values.** Names, amounts and dates as real data has them: "Acme Ltd", 5,000.00 EUR, 2026-11-02. Texts in quotes, exactly as the mockup shows them. A case at a limit names the amounts, e.g. 4,500.00 EUR for 90% of a 5,000.00 EUR limit.
- **People with a name and a role.** "Ana Silva is a sales manager with the "Edit credit limit" permission". Later steps use the name.
- **Named after the case.** The name says what the case proves, e.g. "A negative credit limit is rejected". It is unique in the file and stays the same while the case does.
- **The words of the pack.** Names and steps use the terms of the pack. Which scenarios cover each `R-<n>` and each mockup state is shown in the session (SKILL.md, "Check the coverage"). Names, rules and steps carry no `R-<n>` and no tags.

## Example

```markdown
# E12-F03 Customer credit limit: acceptance test scenarios

### Scenario: A new credit limit is saved

Entry point: UI

- **Given** Ana Silva is a sales manager with the "Edit credit limit" permission
- **And** the customer "Acme Ltd" has a credit limit of 5,000.00 EUR
- **When** Ana Silva changes the credit limit of "Acme Ltd" to 7,500.00 EUR
- **Then** the credit limit card of "Acme Ltd" shows 7,500.00 EUR

### Scenario: A negative credit limit is rejected

Entry point: UI

- **Given** Ana Silva is a sales manager with the "Edit credit limit" permission
- **And** the customer "Acme Ltd" has a credit limit of 5,000.00 EUR
- **When** Ana Silva saves a credit limit of -100.00 EUR for "Acme Ltd"
- **Then** the dialog shows "Credit limit cannot be negative."
- **And** the credit limit of "Acme Ltd" stays 5,000.00 EUR

### Scenario: A customer without a credit limit shows No limit

Entry point: UI

- **Given** the customer "Bolt Systems" has no credit limit
- **When** Ana Silva, a sales manager, opens the customer "Bolt Systems"
- **Then** the credit limit card shows "No limit"

## Rule: The near-limit state starts at 90% of the limit

### Scenario: Exposure just below 90% of the limit shows no warning

Entry point: UI

- **Given** the customer "Acme Ltd" has a credit limit of 5,000.00 EUR
- **And** an exposure of 4,499.99 EUR
- **When** Ana Silva, a sales manager, opens the customer "Acme Ltd"
- **Then** the credit limit card shows an exposure of 4,499.99 EUR
- **But** no "Near limit" badge

### Scenario: Exposure at exactly 90% of the limit shows Near limit

Entry point: UI

- **Given** the customer "Acme Ltd" has a credit limit of 5,000.00 EUR
- **And** an exposure of 4,500.00 EUR
- **When** Ana Silva, a sales manager, opens the customer "Acme Ltd"
- **Then** the credit limit card shows the "Near limit" badge

## Rule: Only users with the "Edit credit limit" permission change the limit

### Scenario: A user without the edit permission sees the credit limit read-only

Entry point: UI

- **Given** Dana Ruiz is a support agent without the "Edit credit limit" permission
- **And** the customer "Acme Ltd" has a credit limit of 5,000.00 EUR
- **When** Dana Ruiz opens the customer "Acme Ltd"
- **Then** the credit limit card shows 5,000.00 EUR
- **But** no Edit button

## Not automated

- A credit limit of exactly 0. Reason: open product question.
- The color of the "Near limit" badge. Reason: look and feel, checked by a person against the mockup.
```

## Review prompts

Before the developer reviews the scenarios, walk them with these prompts and turn each finding into a concrete rewrite.

| Finding | Rewrite |
|---|---|
| A vague value: "Given a customer with a high exposure" | "Given the customer "Acme Ltd" has a credit limit of 5,000.00 EUR", "And an exposure of 4,500.00 EUR" |
| Two actions in a `When`: "When Ana Silva changes the credit limit to 7,500.00 EUR and opens the orders of "Acme Ltd"" | Two scenarios, or the first action becomes a `Given`: "Given "Acme Ltd" has a credit limit of 7,500.00 EUR" |
| Steps written as clicks: "When Ana Silva clicks Edit, types 7500 and clicks Save" | "When Ana Silva changes the credit limit of "Acme Ltd" to 7,500.00 EUR" |
| A `Then` that nobody observes: "Then the customers table holds 5000" | What the person or the system observes: "Then the credit limit card shows 5,000.00 EUR" |
| A requirement or a mockup state with no scenario in the coverage table | A scenario for it, a not-automated item with its reason, or a product question |
| A duplicate name: two scenarios "Credit limit is saved" | One name per case: "A raised credit limit is saved", "A lowered credit limit is saved" |
