# {{feature-id}} {{feature title}}: acceptance test scenarios

<!-- One "### Scenario:" per case, named after it and unique in the file: the acceptance test is named after the scenario. Scenarios that belong to no rule come first; group the others under "## Rule: <rule>" when the pack states the rule. Steps start with a bold Given, When, Then, And or But; one When per scenario. -->

### Scenario: {{name of the case, e.g. A negative credit limit is rejected}}

Entry point: {{UI, or API when the feature has no UI or the mockup shows an output that is not a screen}}

- **Given** {{the state before the action, with concrete values, e.g. the customer "Acme Ltd" has a credit limit of 5,000.00 EUR}}
- **When** {{the one action, e.g. Ana Silva saves a credit limit of -100.00 EUR for "Acme Ltd"}}
- **Then** {{what the person or the system observes, e.g. the dialog shows "Credit limit cannot be negative."}}

## Rule: {{rule, in the words of the feature pack, e.g. The near-limit state starts at 90% of the limit}}

### Scenario: {{name of the case}}

Entry point: {{UI, or API when the feature has no UI or the mockup shows an output that is not a screen}}

- **Given** {{the state before the action, with concrete values}}
- **When** {{the one action}}
- **Then** {{what the person or the system observes}}

## Not automated

<!-- One item per case that is not automated, with its reason, e.g. "open product question". "None." when every case is automated. -->

- {{case}}. Reason: {{why it is not automated}}.
