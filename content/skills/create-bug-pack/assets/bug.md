---
id: {{bug-id, e.g. PROJ-1234}}
title: {{title, e.g. A credit limit of 0 cannot be saved}}
status: draft
---

# {{bug-id}} — {{title}}

<!-- Bug pack template. Redact personal data, secrets and tokens before adding any text or file. Delete this comment. -->

## Observed

{{What happens, with exact texts, values and error messages, e.g. "Saving a credit limit of 0 shows 'Something went wrong.' and keeps the previous limit."}}

## Expected

{{What should happen, with exact texts and values, e.g. "The limit is saved and the credit limit card shows 'No credit'."}}

Source: {{the feature pack and requirement, the contract, the documentation or plain correctness that defines it, e.g. "E12-F03 R-4" or "plain correctness: a 500 on a valid input"}}

## Steps to reproduce

Start: {{the role, the tenant or account type and the data that must exist, e.g. "A sales manager, on a customer with a credit limit of 500.00 EUR."}}

1. {{one action per step, e.g. "Open the customer record."}}
2. {{e.g. "Set the credit limit to 0."}}
3. {{the action after which the observed behavior shows, e.g. "Select Save."}}

## Environment

- Product and version: {{the product and its version or build, e.g. 4.3.1}}
- Environment: {{production, staging or DEV}}
- Browser and operating system: {{for a UI, e.g. Chrome 131 on macOS 15}}

## When

- Occurred at: {{the time of an occurrence in UTC, e.g. 2026-11-04 14:32 UTC}}
- Correlation ID: {{from the error message, a response header or the logs; or "none", and what else finds the logs, e.g. a message sequence number}}
- How often from the steps: {{every time, or sometimes and how often}}
- Occurrences: {{how many times it occurred, e.g. once}}
- Last version that worked: {{when known}}

## Impact

{{Who is affected, how many, and the workaround, e.g. "Every sales manager who sets a limit of 0, about 40 customers a month. Workaround: a limit of 0.01."}}

## Evidence

- [{{file name}}](assets/{{file name}}): {{what it shows}}

## Open points

- {{a question still open and its owner, e.g. "Does the bug also occur on staging? Owner: reporter."}}
