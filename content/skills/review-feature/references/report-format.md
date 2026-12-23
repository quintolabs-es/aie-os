# Report Format

What `review-feature` adds to the shared report, `review-report.md`, and an example. A finding keeps the shape the review skill that found it gives it; this file adds the sections per repo, the skill of each finding, and what was compared.

## Structure

```markdown
# Feature review: <the branch, or the repo and number of each PR>

**Result:** conflicts <n>, exceptions <n>, MUST broken <n> (<n> on changed lines), SHOULD broken <n> (<n> on changed lines); <n> repos.

## <repo>

**Result:** conflicts <n>, exceptions <n>, MUST broken <n> (<n> on changed lines), SHOULD broken <n> (<n> on changed lines).

### Conflicts

#### 1. <what the two rules disagree on, in a few words>

**Review:** architecture

<the finding, as `review-report.md` says>

### Exceptions

#### <n>. ...

### MUST broken

#### <n>. <what breaks the rule, in a few words>

**Review:** code

<the finding, as `review-report.md` says>

### SHOULD broken

#### <n>. ...

### Not run

<a review skill that stopped for this repo, with what it reported, or None.>

## <next repo>

...

## Context

- **Feature:** branch `<branch>`; or the PRs, one per line, with their links.
- **Repos:** one per line: `<repo>`: `<target>` with `<head, 7 characters>`, from the merge base `<base, 7 characters>`; <n> files changed, <n> lines added or changed, <n> files deleted; technologies of the changed code: `<technology>`, or "only diagrams and documents: the code was not reviewed".
- **Technologies without rules:** per repo, as its code report gives them, or none.
- **Agent contexts:** code, per repo: persona `<persona>`; languages <names, or none>; frameworks <names, or none>; application types <names, or none>; technologies <names, or none>. Architecture: persona `architect`.
- **Architecture repo:** <as step 2 found it, or why there is none>.
- **Read:** per repo and review, the "Read" line of its report.
- **Not part of the change:** <the untracked files of each clone, or none>.
- **Not reviewed here:** the rest of each repo, and correctness, behavior, tests passing and security.
- **Not read:** the PRs' descriptions, where a reason for breaking a rule may be given, their comments, commit messages and build status.
```

## Fields

- **Result of the feature:** the sums of the repos per category, and the number of repos reviewed.
- **A section per repo:** in the order of SKILL.md, step 1, with its own result line, its findings under the four headings, "Not run", and no "Context". A repo with nothing to report keeps its section, with `None.` under each heading.
- **Findings:** numbered from 1 across the whole report. Within each category of a repo, first the findings with a place on a changed line, then the others; within each of those, code before architecture, each in the order of its report.
- **Review:** `code`, `architecture`, or `code and architecture` when both reported the same rule.
- **Not run:** a review skill that stopped for that repo, with what it reported.
- **Context:** **Repos** comes from `review-target.md`; **Technologies without rules**, **Agent contexts**, **Architecture repo** and **Read** from the reports; **Not part of the change**, the untracked files of each clone, which are not reviewed. **Not read** only with PRs.

## Example

Illustrative: a shortened review of a feature branch across a service repo and the architecture repo of its platform. A real review lists every finding.

```markdown
# Feature review: feature/PROJ-123-E12-F03-credit-limit

**Result:** conflicts 0, exceptions 0, MUST broken 3 (3 on changed lines), SHOULD broken 1 (1 on changed lines); 2 repos.

## customers-service

**Result:** conflicts 0, exceptions 0, MUST broken 2 (2 on changed lines), SHOULD broken 1 (1 on changed lines).

### Conflicts

None.

### Exceptions

None.

### MUST broken

#### 1. A token in a test

**Review:** code

`coding-rules.md` › Coding Rules › Security and data

> Source, fixtures and logs MUST NOT contain secrets, credentials or tokens.

- `tests/features/credit-limits/set-credit-limit.route.test.ts:12` (changed line): `const TOKEN = 'creditlimittoken'`

**Fix:** read it from the test settings.

#### 2. The new endpoint is not on the C4 level 2 page

**Review:** architecture

`platform-structure.md` › Platform Structure › Architecture

> The code of a repo MUST follow its Solution Architecture and, in a platform with more than one repo, the context map, the cross-context data view and the ADRs of its architecture repo. A change the architecture does not show updates the architecture first.

- `src/features/credit-limits/routes.ts:5` (changed line): `router.put('/customers/:id/credit-limit', setCreditLimit)`, an interface the page does not show

**Judgment:** the page "Customers" of `architecture/customers.drawio` shows the API of the context with the customer operations only; the credit limit is a new resource of the API, so its interface element changes.
**Fix:** update the interface element of the page, or the OpenAPI document it names, on the feature branch.

### SHOULD broken

#### 3. Exported functions without return types

**Review:** code

`language-typescript.md` › Language: typescript › Compiler

> Explicit return types on exported functions. Inference is fine for locals.

- `src/features/credit-limits/set-credit-limit.ts:14, 22` (changed line): `export async function setCreditLimit(request: Request, response: Response) {`; `export function findCustomer(id: string) {`

**Fix:** e.g. `export async function setCreditLimit(request: Request, response: Response): Promise<void> {`.

### Not run

None.

## platform-architecture

**Result:** conflicts 0, exceptions 0, MUST broken 1 (1 on changed lines), SHOULD broken 0.

### Conflicts

None.

### Exceptions

None.

### MUST broken

#### 4. An ADR named after its solution

**Review:** architecture

`architecture-standard.md` › Architecture Standard › Solution Architecture › ADRs

> An ADR MUST be a Markdown file named `<nnnn>-<problem>.md`, after the problem solved rather than the solution chosen: `0007-credit-limit-check-at-order-time.md`.

- `architecture/adrs/0012-synchronous-credit-limit-call.md` (changed line): a new file, named after the call chosen

**Fix:** name it after the problem, e.g. `0012-credit-limit-check-at-order-time.md`.

### SHOULD broken

None.

### Not run

None.

## Context

- **Feature:** branch `feature/PROJ-123-E12-F03-credit-limit`.
- **Repos:**
    - `customers-service`: `main` with `b81e047`, from the merge base `3f2a9c1`; 6 files changed, 214 lines added or changed, no file deleted; technologies of the changed code: `typescript`, `rest-api`.
    - `platform-architecture`: `main` with `9c04d2a`, from the merge base `77e1b30`; 1 file changed, 40 lines added or changed, no file deleted; only diagrams and documents: the code was not reviewed.
- **Technologies without rules:** none.
- **Agent contexts:** code, `customers-service`: persona `typescript-backend-developer`; languages `typescript`; frameworks none; application types `rest-api`; technologies none. Architecture: persona `architect`.
- **Architecture repo:** `platform-architecture`, on the feature branch.
- **Read:** `customers-service`, code: the 6 changed files in full; `DEVELOPMENT.md`, `package.json`, `tsconfig.json`. Architecture: the 6 changed files in full; `DEVELOPMENT.md`, `architecture/customers.drawio`, the context map and the ADRs of `platform-architecture`, the slices next to the new one. `platform-architecture`, architecture: `architecture/adrs/0012-synchronous-credit-limit-call.md` in full, the other ADRs of its folder.
- **Not part of the change:** none.
- **Not reviewed here:** the rest of each repo, and correctness, behavior, tests passing and security.
```
