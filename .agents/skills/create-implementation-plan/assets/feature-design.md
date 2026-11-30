---
feature: {{feature-id}}
title: {{title}}
feature-pack: {{feature-pack-path}}
architecture:
    - {{architecture-path}}
repos:
    - {{repo-name}}: {{repo-path}}
status: draft
---

# {{feature-id}} {{title}}: feature design

## Summary

<!-- What the feature delivers, in build terms, in a few lines. -->

{{summary}}

## Split

<!-- Which repo implements which part of the feature pack: stories, screens, requirements R-<n>. -->

| Repo | Parts of the feature pack |
|---|---|
| {{repo}} | {{parts}} |

## Contract

<!-- One block per provider: what changes in what it provides, which repos consume it, the merge order, and whether each consumer is checked end to end against the real provider as the last task of its plan. -->

### {{provider-repo}}

- Provides: {{operations, fields, events, errors}}.
- Consumed by: {{repos}}.
- Merge order: {{order}}.
- End-to-end check: {{yes or no, per consumer}}.

## Decisions

<!-- Decisions that hold in every repo, for example ids, error format, idempotency. Add a nested Rejected line when real alternatives were weighed. -->

- D1: {{decision}}. Reason: {{why}}. Source: {{input or developer}}.
    - Rejected: {{alternative}}, {{why}}.

## Product questions

<!-- Open points for the Product Manager, with the answer once given. None. when there are none. -->

- {{question}}. Owner: Product Manager. Answer: {{answer or open}}.

## Left to the builder

<!-- What the BC designs and the plans decide: the non-blocking items of the builder check. -->

- {{item}}

## BC designs

<!-- One line per repo: the repo name and the BC design path. -->

- {{repo}}: docs/plans/{{feature-id}}-design.md
