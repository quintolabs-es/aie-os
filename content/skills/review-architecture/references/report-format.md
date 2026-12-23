# Report Format

What `review-architecture` adds to the shared report, `review-report.md`, and an example.

## Title

`# Architecture review: <the folder name, or the repo and the PR number, e.g. sample-service #42>`

## Context

In this order:

- **Reviewed:** the folder, the repo URL or the PR, with what the folder was taken for (SKILL.md, step 3), e.g. "the root of a code repo of a platform with more than one repo", and why when it took judgment.
- **Architecture repo:** its path, found, given with `architecture=` or by the person, or why there is none, e.g. "none: the folder is the architecture repo", "not given".
- **Paths:** as `review-report.md` says.
- **Agent context:** persona `architect`.
- **Read:** what was read, by part, and what each page was taken for when that took judgment. Left out: templates, compressed pages, parts not read.
- **Not read**, for a PR: the PR description, its comments, commit messages and build status. A rule broken with a reason given only in the description still shows as MUST broken or SHOULD broken: the person checks the description before raising one.

## Example

Illustrative: a shortened run on the clone of the architecture repo of a platform. A real run lists every finding.

```markdown
# Architecture review: platform-architecture

**Result:** conflicts 0, exceptions 1, MUST broken 2, SHOULD broken 3.

## Conflicts

None.

## Exceptions

### 1. The API is served under `/api/`

MUST, `build-conventions.md` › Build Conventions › API Conventions › Paths

> a public path MUST be `/v<n>/<service>/<resource>`, for example `/v1/customers/customers`.

- `templates/typescript/src/app.ts:17`: `app.use('/api/v1/sample-service', router)`: every public path starts with `/api/v1/`.

**Reason:** `templates/typescript/DEVELOPMENT.md:153`: "The routes are `api/v1/<service>/…`, not the format of the API conventions of the build conventions."
**Judgment:** the path the service serves is its public path: nothing in the folder shows a gateway that removes `/api/`.

## MUST broken

### 2. No `/architecture/` folder

`platform-structure.md` › Platform Structure › Architecture

> Every repo MUST hold its Solution Architecture in `/architecture/`: its C4 level 2 diagram, its ADRs and its other diagrams, as the architecture standard describes them.

- the root of `platform-architecture`: no `architecture/` folder. The context map is `solution/bounded-contexts-map.drawio`, the platform ADRs are in `adrs/`, the cross-context data view is in `solution/data-architecture/`.

**Fix:** move them into `architecture/` and update the links to them in `README.md` and `architecture-overview.md`.

### 3. An arrow with no source and no target

`architecture-standard.md` › Architecture Standard › Solution Architecture › Arrows

> Every arrow MUST have a `source` and a `target`: an arrow that is not connected to both elements is decoration.

- `solution/bounded-contexts/usage-rating/usage-rating.drawio`, page "Usage Rating", arrow "Data Ingestion" (`A67kkW-J546oQDni-Hhn-7`), line 34: `edge="1"`, with neither `source` nor `target`.

**Fix:** connect it from the element that sends the usage to the element it reaches, e.g. the API Gateway, or delete it.

## SHOULD broken

### 4. Arrows labelled with a protocol, not a verb

`architecture-standard.md` › Architecture Standard › Solution Architecture › Arrows

> Label each arrow with a verb and, where it matters, the protocol: `calls [HTTPS]`, `publishes`, `subscribes`, `reads/writes [SQL]`.

- `solution/bounded-contexts/usage-rating/usage-rating.drawio`, page "Usage Rating", 5 arrows (`A67kkW-J546oQDni-Hhn-4`, `A67kkW-J546oQDni-Hhn-6`, `A67kkW-J546oQDni-Hhn-11`, `A67kkW-J546oQDni-Hhn-13`, `A67kkW-J546oQDni-Hhn-16`): `value="http"`
- `solution/bounded-contexts/usage-rating/usage-rating.drawio`, page "Usage Rating", arrow (`A67kkW-J546oQDni-Hhn-19`): `value="SUB"`
- `solution/bounded-contexts/usage-rating/usage-rating.drawio`, page "Usage Rating", arrow (`Lh1PVG6w8k9CsErD0Osx-2`): no `value`

**Fix:** e.g. `calls [HTTPS]` from the API Gateway, `reads/writes` to Hot Storage, `subscribes` from RulesUpdaterJob to RatingRuleUpdatedEvent, `publishes` to ThresholdReachedEvent.

### 5. Two ADRs numbered 0001

`architecture-standard.md` › Architecture Standard › Solution Architecture › ADRs

> Numbers have four digits, per ADR folder, from `0000`. The next one is the highest number in the folder plus one; gaps stay unused.

- `adrs/0001-consistent-public-api-contracts.md`: `0001`
- `adrs/0001-routing-decisions-in-the-request-path.md`: `0001` as well; the folder runs from `0000` to `0003`.

**Fix:** renumber the later one, `0001-routing-decisions-in-the-request-path.md` (2026-10-06), to `0004`, and update the links to it.

### 6. ADRs not started from the template

`architecture-standard.md` › Architecture Standard › Solution Architecture › ADR template

> Start a new ADR as a copy of the ADR template of the agent context, `.aie-os/templates/architecture/adr.md`, named as "ADRs" above says, and replace every `{placeholder}`.

- `adrs/0002-direct-telemetry-export.md`: sections `## Context`, `## Decision` and others of its own
- `adrs/0003-observability-capture-policy.md`: the same

**Judgment:** the sections the architecture standard names for an ADR are "Context and Problem Statement", "Considered Options and Trade-offs" and "Decision Outcome"; none is there, so neither ADR was started from the template.
**Fix:** move their content into the template's three sections, with the options weighed under "Considered Options and Trade-offs".

## Context

- **Reviewed:** the folder `platform-architecture`, the root of a repo, taken for the architecture repo of a platform with more than one repo: `README.md` describes the platform, and it holds the context map and no service code but a template.
- **Architecture repo:** none: the folder is the architecture repo.
- **Paths:** the whole folder.
- **Agent context:** persona `architect`.
- **Read:** `solution/`: the context map `bounded-contexts-map.drawio`; the C4 level 2 pages `bounded-contexts/usage-rating/usage-rating.drawio` and "General" of `platform-architecture.drawio`, the second taken for one because it keeps the legend of the template; the cross-context data view `data-architecture/data-architecture.drawio`; `architecture-vision.drawio`, another diagram. `adrs/` (5 ADRs), `solution/data-architecture/adr/` (1 ADR), `README.md`, the code of `templates/typescript/` and its `DEVELOPMENT.md`. Left out: the templates in `solution/templates/`, the analysis diagrams in `ddd-analysis/`.
```
