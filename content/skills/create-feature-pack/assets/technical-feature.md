---
id: {{feature-id, e.g. E12-F04}}
title: {{title, e.g. Fixed request ID header}}
epic: {{the epic this feature belongs to, e.g. epic-12-observability, or none}}
---

# {{feature-id}} — {{title}}

<!-- A technical feature pack. Use the sections this feature needs and leave out the rest. -->

## Summary

{{What changes after this feature, who or what observes it and why it matters, in two to five sentences, e.g. "Every service sends and accepts the request ID in one fixed header, X-Request-Id. The request ID then links the log records of all systems."}}

## Source

{{Why this feature exists, with a relative link to each source: an ADR, a rule of the engineering standards, a contract with another system, a ticket, the epic's stories, e.g. "ADR 0024, 'Decision Outcome' — [ADR 0024](<relative link>)"}}

## Requirements

- R-1: {{one observable requirement with concrete values, e.g. "A request with a valid X-Request-Id keeps it: the response echoes it in X-Request-Id, and every log record of the request has it as request_id."}}

## Behavior to keep

- {{existing behavior that does not change, e.g. "A missing or invalid request ID is replaced with a new one."}}

## Out of scope

- {{what this feature does not change, and why, e.g. "The services already made from the template: each one changes the next time it changes (ADR 0024)."}}

## Done when

- {{a check that shows the feature is done, e.g. "No setting changes the request ID header: `grep -rn CORRELATION_HEADER templates/` finds nothing."}}

## Open points

- {{a question still open, e.g. "Do the message consumers accept a missing meta.request_id?"}}
