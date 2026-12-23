---
feature: {{feature-id}}
repo: {{repo}}
branch: feature/{{feature-id}}-{{slug}}
feature-pack: {{feature-pack-path}}
architecture:
    - {{architecture-path}}
status: draft
---

# {{feature-id}} {{title}}: {{repo}}

## Intent

<!-- What this repo delivers for the feature and why, from the feature pack. -->

{{intent}}

## Goals

<!-- Goals for this repo's part. -->

- {{goal}}

## Non-goals

<!-- What this repo's part does not do, and is not asked to do. -->

- {{non-goal}}

## Anti-goals

<!-- What must not happen, even if it looks useful. -->

- {{anti-goal}}

## Contract

<!-- Copied from the feature design: what this repo provides and consumes, with the design file of the provider. None. when nothing. -->

None.

## Decisions

<!-- D<n> lines, numbered in this design: data and migrations, components and files, where each rule of the pack is enforced, errors and edge cases, security, concurrency, operations, tests. Add a nested Rejected line when real alternatives were weighed. -->

- D1: {{decision}}. Reason: {{why}}. Source: {{input or developer}}.
    - Rejected: {{alternative}}, {{why}}.

## Constraints

<!-- Rules of the agent context and DEVELOPMENT.md commands the plan follows, one per line. The plan copies them into its Global Constraints. -->

- {{rule or command}}

## Left to the builder

<!-- What the plan and the executor decide. -->

- {{item}}

## Open questions

<!-- Format: - Q<n>: <question>. Owner: <role>. Blocks: <item>. Reads None. when approved. -->

None.
