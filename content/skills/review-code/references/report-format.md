# Report Format

What `review-code` adds to the shared report, `review-report.md`, and an example.

## Title

`# Code review: <the folder name, or the repo and the PR number, e.g. sample-service #42>`

## Context

In this order:

- **Reviewed:** the folder, the repo URL or the PR; for a folder, whether it is the root of a repo or a folder inside one.
- **Paths:** as `review-report.md` says.
- **Agent context:** persona `<the persona of the agent context>`; languages <names, or none>; frameworks <names, or none>; application types <names, or none>; technologies <names, or none>.
- **Technologies found:** each language, framework, application type and technology of the code, named as SKILL.md, step 3 says, with its evidence, one per line.
- **Technologies without rules:** each technology of the code that the agent context holds no rules for, with its evidence: a gap of AIE OS, for its owners; its code is checked against the universal coding rules only. `None.` when there is none.
- **Read:** what was read, by part. Left out: installed dependencies, build output, generated files, parts not read.
- **Not read**, for a PR: the PR description, its comments, commit messages and build status. A rule broken with a reason given only in the description still shows as MUST broken or SHOULD broken: the person checks the description before raising one.

## Example

Illustrative: a shortened run on a TypeScript service template in the clone of the architecture repo of a platform. A real run lists every finding.

```markdown
# Code review: templates/typescript

**Result:** conflicts 0, exceptions 2, MUST broken 1, SHOULD broken 2.

## Conflicts

None.

## Exceptions

### 1. Credentials and a token in source

MUST, `coding-rules.md` › Coding Rules › Security and data

> Source, fixtures and logs MUST NOT contain secrets, credentials or tokens.

- `Makefile:36, 43, 50`: `-u admin:1q2w3e` in the calls to the management API of the message broker
- `docker-compose.yml:43, 55, 62`: `POSTGRES_PASSWORD: 1q2w3e`, `BROKER_DEFAULT_PASS: 1q2w3e`
- `docker-compose.yml:67`: `(admin/1q2w3e)` in a comment
- `src/config/insecure-defaults.ts:7, 10, 13, 17`: `INSECURE_SECRET_KEY`, two passwords and `INSECURE_JWT_PRIVATE_KEY`, an RSA private key
- `src/config/common.ts:159-160`: `export const SERVICE_TOKEN = 'sampleservicetoken'`

**Reason:** `DEVELOPMENT.md:163`: "The development secrets are in `src/config/insecure-defaults.ts`: public values for local use, never read by `production.ts`."
**Judgment:** the reason covers `insecure-defaults.ts`; the values in `Makefile`, `docker-compose.yml` and `common.ts` serve the same local stack, but the reason does not name them.

### 2. Exported functions without return types

SHOULD, `language-typescript.md` › Language: typescript › Compiler

> Explicit return types on exported functions. Inference is fine for locals.

- `src/common/api/authentication.ts:39, 59, 72`: `export function authenticate(request: Request) {`
- `src/common/config.ts:13`: `export function secret(name: string, required = true) {`
- `src/common/observability/runtime.ts:63, 101, 165, 194, 208, 213, 319, 332`: `export function injectContext() {`
- In all: 38 exported functions in 24 files of `src/`, outside `src/common/mq/`.

**Reason:** `DEVELOPMENT.md:159-160`: "Explicit return types in `src/common/mq/` only, the code a service copies as it is; inferred elsewhere, until the lint rule is turned on."

## MUST broken

### 3. Commented-out configuration and instructions

`coding-rules.md` › Coding Rules › Style

> Committed code MUST NOT contain commented-out code. Delete it — version control is the archive.

- `tsconfig.json:12-14`: `// "paths": {`, followed by its mapping and closing brace, each commented out
- `dev.Dockerfile:3`: `# FROM node:22-slim`
- `prod.Dockerfile:3`: `# FROM node:22-slim`

**Judgment:** the lines are a compiler option and a `FROM` instruction switched off, not explanations: commented-out code in the build files.
**Fix:** delete them; a path mapping or another base image, when one is needed, comes from the configuration of the build or a build argument.

## SHOULD broken

### 4. Authentication tested per endpoint

`application-type-rest-api.md` › Application Type: rest-api › Tests

> Authentication is tested once per service, not per endpoint: one test proves that every route requires a token, except the routes the service lists as public, such as `_health/`.

- `tests/features/sample-entities/get-sample-entity/get-sample-entity.route.test.ts:24`: `it('requires a token')`
- `tests/features/sample-entities/list-sample-entities/list-sample-entities.route.test.ts:40`: `it('requires a token')`
- `tests/features/sample-entities/create-sample-entity/create-sample-entity.route.test.ts:63`: `it('requires a token')`; no test requests every route without a token

**Fix:** one test under `tests/` that requests every route of the service without a token and expects `401 AUTH_001`, except the public ones; then drop the three per-endpoint tests.

### 5. `any` in the request handlers

`language-typescript.md` › Language: typescript › Compiler

> No `any`. Use `unknown` and narrow it. An unavoidable `any` needs a comment explaining why.

- `src/features/sample-entities/create-sample-entity/handler.ts:9`: `const body: any = request.body;`
- `src/features/sample-entities/list-sample-entities/handler.ts:16, 21`: `(filter as any)`

**Fix:** type the body as `unknown` and narrow it with the validation of the route, e.g. a schema that returns the typed value.

## Context

- **Reviewed:** the folder `platform-architecture/templates/typescript`, a folder inside a repo, not its root.
- **Paths:** the whole folder.
- **Agent context:** persona `typescript-backend-developer`; languages `typescript`; frameworks none; application types `rest-api`; technologies none.
- **Technologies found:**
    - `typescript`: 149 `*.ts` files; `tsconfig.json`, `"strict": true`.
    - `rest-api`: HTTP routes under `src/features/`, registered in `src/app.ts`.
- **Technologies without rules:** none.
- **Read:** `DEVELOPMENT.md`, `package.json`, `tsconfig.json`, `Makefile`, `docker-compose.yml`, `dev.Dockerfile`, `prod.Dockerfile`, `telemetry/`, `src/`, `tests/`. Left out: `package-lock.json`, generated by npm, and `dist/`, the build output.
```
