# Platform Structure

The repos of a platform, and where each one keeps its architecture, its guide and its own knowledge base rules. It applies to all engineering work.

## Repos of a platform

- A platform with more than one repo MUST have an architecture repo and an acceptance tests repo. A platform with a single repo, or a monorepo, keeps its platform architecture and its acceptance tests in that repo.
- A new application MUST start from its stack's template, when one exists.

## Architecture

- Every repo MUST hold its Solution Architecture in `/architecture/`: its C4 level 2 diagram, its ADRs and its other diagrams, as the architecture standard describes them.
- What spans the bounded contexts of a platform MUST live in `/architecture/` of its architecture repo: the context map, the cross-context data view, and the ADRs of decisions between contexts or platform-wide. The architecture repo meets the C4 level 2 rule through the pages of the contexts it holds; it needs no page of its own.
- The code of a repo MUST follow its Solution Architecture and, in a platform with more than one repo, the context map, the cross-context data view and the ADRs of its architecture repo. A change the architecture does not show updates the architecture first.

## Acceptance tests

- The acceptance tests repo MUST hold the acceptance test scenarios and the acceptance tests of every feature of the platform, the acceptance test harness, and the local stack that runs the repos of the platform together to prove a feature end to end.
- A code repo of a platform with more than one repo MUST NOT hold acceptance tests. Its own tests are unit and integration tests.

## DEVELOPMENT.md

- Every repo MUST have a `DEVELOPMENT.md` at its root, the guide of the repo for people and agents. It holds:
    - what the repo is: the bounded context or the application it implements;
    - its structure: where the code, the tests and the specs, e.g. the OpenAPI document, live;
    - its commands: set it up, run it locally, test it and lint it;
    - links to the other files it relies on;
    - for a repo of a platform with more than one repo, a link to the platform's architecture repo.
- `DEVELOPMENT.md` holds facts about the repo, never rules. Keep it current with the code.
- Before working in a repo, read its `DEVELOPMENT.md`.

## Knowledge base layers

- The knowledge base rules of a platform MUST live in `/knowledge-base/` of its architecture repo, or of its monorepo. The knowledge base rules of a single repo MUST live in its own `/knowledge-base/`.
- A `/knowledge-base/` MUST hold a `layer.json`, `{"layer": "platform", "platform": "<platform>"}` or `{"layer": "repo", "platform": "<platform>"}`, without `platform` for a repo of no platform. Its rule files MUST sit in the same domain and topic folders as in the knowledge base; the build refuses any other.
- A platform whose repos have a `/knowledge-base/` MUST have one too, even if it holds only its `layer.json`.
- A rule in a `/knowledge-base/` MUST state in full what to do. It never names a rule or a file of another layer.
