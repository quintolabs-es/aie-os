---
name: review-code
description: Code reviewer, against the coding rules of the agent context, of a local folder of code or some paths in it, a remote repo, or the changes of a pull request. Builds the agent context of the stack of the code, unless the folder already holds it, works out the languages, frameworks, application types and technologies the code uses, applies the universal coding rules and the rules of each technology found, and reports the findings per category: conflicts between rules, exceptions with the reason the repo states, MUST and SHOULD rules broken, each with its rule and its places, the changed lines of a pull request marked. Changes nothing in the code and posts nothing. Use when the person asks to review code, a repo or a pull request against the coding standards, or another skill hands over a folder and paths to review. Not for fixing the code, the architecture or the platform structure, correctness, behavior or security.
---

# Review code

**The boundary: this skill reads one folder of code, or some paths in it, and reports; it changes nothing in it.** The rules come from the agent context only: its universal coding rules and the coding rules of each language, framework, application type and technology. The skill brings the process and the report format, not the rules.

Be the code reviewer, against the coding standards. As a reviewer:

- read the code before judging, and judge only against a rule of the agent context;
- back every finding with evidence: the file and the line;
- state the judgment when a rule needs one, and the evidence it rests on;
- name what cannot be answered instead of guessing.

The person decides what to fix.

## Inputs

- The target, the first value the request gives: a local folder of code, a repo or a part of one, e.g. one service of a monorepo; a repo URL; or a PR link, as `review-target.md` says. A local folder or a repo URL may be followed by paths: every further value of the request, split as a shell would, with quoted parts kept together. When the target is missing, step 1 asks for it.
- Below, `<folder>` is the folder the target gives, and `<paths>` the paths: those given, or the changed and deleted files of a PR. With paths, the review is limited to them, as "Limited to paths" says; without, it covers the whole folder.
- Working directory: the feature workspace folder, which holds the agent context and receives it.
- `references/review-target.md`: the forms of the target, the clone, the PR's changed lines. Read it before step 1.
- `references/rules-review-categories.md`: the categories of a finding and the strength of a rule. Read it before step 5.
- `references/review-report.md` and `references/report-format.md`: the report, the shared format and what this skill adds. Read them before step 6.
- `references/conventions.md`: inputs, the feature workspace folder, the agent context it holds, and "One skill at a time".

## Steps

### 1. Get the target

When the target is missing, ask for the folder of code, the repo URL or the PR link to review. Then work it out as `review-target.md` says, for its form: `<folder>`, `<paths>` and, for a PR, its changed lines. When it stops, stop with what it reports. A feature branch is not a target of this skill: say that the `review-feature` skill reviews one, and stop.

### 2. Build the agent context

**Persona:** the one of the stack of `<folder>` (`conventions.md`, "Persona"). Run the `build-workspace-agent` skill with `repo=<folder>` in this session, as "One skill at a time" of `conventions.md` says: it builds nothing when the folder already holds that agent context. When the build stops, stop with what it reports.

Then read `.aie-os/context.json` in the feature workspace folder: `selection.languages`, `selection.frameworks`, `selection.application-types` and `selection.technologies` are the technologies of the agent context. Keep them for step 3.

### 3. Work out the technologies

From the code, never from folder names. Each technology with its evidence:

- **Languages:** the source files and their project files, e.g. `*.ts` and `tsconfig.json` for `typescript`.
- **Frameworks:** the dependencies and the code that uses them, e.g. `vue` in `package.json` and its `*.vue` components.
- **Application types:** what the code serves, e.g. HTTP endpoints for `rest-api`, an application that runs in the browser for `web-frontend`.
- **Technologies:** the other tools the code works with that AIE OS can hold rules for, from the dependencies and the code that uses them, e.g. a message broker client and its publishers for `rabbitmq`.

A framework is what the application is built on, e.g. `vue`, not each library it depends on, e.g. `axios` or `zod`. A language is the language of the source; configuration and build files, e.g. JSON, YAML, a `Makefile` or a `Dockerfile`, are not languages. An application type is what the application serves as a whole.

`DEVELOPMENT.md` may name them too; the code decides. Name each technology in lowercase, e.g. `typescript`, `vue`, `rest-api`; for one the agent context holds, use the name of its selection.

With paths, the technologies are those of the listed files, with the project files that govern them.

Compare them with the technologies of the agent context. A technology the agent context holds no rules for goes under "Technologies without rules" of "Context", with its evidence: AIE OS has no rules for it, a gap to fix there by pull request. It is not a finding. Their code is still checked against the universal coding rules. The rules of a technology the agent context holds and the code does not use are not relevant.

### 4. Read the code

Read what the rules need:

- **Each `DEVELOPMENT.md`** in `<folder>`: the commands, the checks and the decisions of the code. For code, the one closest above it is its guide.
- **The project files**, e.g. `package.json`, `tsconfig.json`, the settings.
- **The source and the tests**, as far as the rules need: layout, names, imports, types, error handling, queries, logging, tests.
- **Build and deployment files**, e.g. `Makefile`, `Dockerfile`, `docker-compose.yml`, CI configuration: the universal rules apply to them as to the source.

With paths, what is read is limited as "Limited to paths" says; the rest of this step applies to what is read.

Leave out what the folder does not own: installed dependencies, e.g. `node_modules/`, build output and generated files, e.g. caches and coverage reports. When the code is too large to read in full, name what was read and what was not, under "Read" of "Context".

### 5. Apply the rules

The rules: the universal coding rules of the agent context, the rule file whose scope is all code, every part of it, e.g. "Coding Rules" and its "Logging", to all the code; the rules of each technology found that the agent context holds, to the code of that technology, as the scope line of its rule file says; the coding rules of the layers of the agent context add to them. Work from the rules of the agent context in the feature workspace folder, `.claude/rules/aie/*.md` for Claude or the sections of `AGENTS.md` for Codex. A rule is one list item of a rule file, a bullet or a numbered point, or one sentence of prose with a keyword; a finding quotes the sentence of the item that breaks.

For each rule:

1. **Strength**, from its keyword, as `rules-review-categories.md`, "Strength", says: MUST, SHOULD, or an option, which is never checked and never reported. A rule with no keyword is a plain imperative, e.g. "Name each test after the behavior it proves", or a statement of practice, e.g. "Every list endpoint is paginated". The other clauses of a rule keep their own strength, e.g. "No `@ts-ignore`" in "No `@ts-ignore`. `@ts-expect-error` with a reason is acceptable when the failure is temporary and tracked".
2. **Relevance:** the rule applies to what the code holds: a test rule to the tests, a migration rule to the migrations, a messaging rule to the code that publishes or consumes messages. A rule about something the code does not hold is not reported. A SHOULD with a condition applies only where its condition holds. With paths, relevance is limited as "Limited to paths" says.
3. **Check:** compare the rule with the code.
    - A break with evidence is a finding.
    - A rule that needs judgment, e.g. whether a block of comments is commented-out code, gives a finding only with the judgment and the evidence it rests on.
    - A rule the folder cannot answer is not reported, as "Not reported" of `rules-review-categories.md` says: e.g. a rule only a run answers, such as the static checks passing, or a rule about how a change is made, such as tests written first.
    - When a file of `<folder>`, next to the code or e.g. a `DEVELOPMENT.md`, an ADR or its `README.md`, states the reason for breaking the rule, the finding is an exception and quotes the reason. Without a stated reason, it is MUST broken or SHOULD broken, by its strength.
    - **Layers:** a rule of a platform or repo layer of the agent context, whose section names its layer, is applied as its rule file says, a repo layer's only in its repo, and wins over a rule of AIE OS it conflicts with, as the "Layers" section of the entry file of the agent context, `CLAUDE.md` or `AGENTS.md`, says: a repo layer over its platform, a platform over the rules of AIE OS. Where the layer rule applies, the rule it wins over is not a finding. A MUST rule of AIE OS always wins: a layer rule against one is a finding of the AIE OS rule, which quotes the layer rule.
4. **One finding per rule:** it lists every place the rule breaks. When two rules say the same thing, report it once, under the stronger one. When a technology rule says otherwise than a universal rule, the technology rule applies to its code, as the universal rules say, except against a universal MUST. Any other conflict between two rules, where both apply to the same place and the layers do not settle it, is a conflict, with both rules quoted.

### 6. Report

Show the report in the conversation, as `review-report.md` and report-format.md say: the result line, the conflicts, the exceptions, the MUST rules broken, the SHOULD rules broken, then "Context" with the technologies found and those without rules. For a PR, the places on its changed lines are marked, as "Changed lines" of `review-report.md` says. No verdict, and nothing after "Context".

## Limited to paths

With `<paths>`, `<folder>` is the context and the paths are what is checked. A listed folder stands for the files in it.

- **Read:** the listed files in full, except binary files and generated files, e.g. a lock file. Of the rest of `<folder>`, only what judging a listed path needs: each `DEVELOPMENT.md` above a listed file, the project files that govern it, and the files a rule compares it with, e.g. the test of a listed source file, the source of a listed test, a module a listed file imports.
- **Relevance:** a rule applies only where a listed path is its subject. A rule about one file: its places in the listed files. A rule across files, e.g. that the tests mirror the package tree: where a listed file takes part. A break a listed path takes part in is reported at the listed path, even when its other side is outside the paths, e.g. a listed source file with no test, or a changed model with no migration; the other side is read for it, as "Read" above says. Rules about the change as a whole, e.g. tests written first or the static checks passing, are not reported, as without paths.
- **A listed path that does not exist:** checked only against the rules about its existence or its removal, e.g. a rule against deleting an applied migration. It is not an error.
- **Out of scope:** places outside the listed paths are not reported, and a rule that concerns only them is not reported.
- **Report:** every place in the listed paths, with no limit of 10.

## Scope of the skill

- `<folder>` and the files of the agent context are reading material. The skill writes nothing in `<folder>` and runs no command of the folder: no build, test, linter or formatter. Its only writes are the build of the agent context in the feature workspace folder, step 2, and what `review-target.md` allows: a fetch, and a clone of this run with its checkout.
- It reads the folder as it is on disk, once the target is worked out: a PR's description, comments, commits and build status are not read, and nothing is posted on it. Paths are only a list of what to review, wherever it comes from.
- It applies only the coding rules of the agent context, its layers' included. Its principles, requirements, persona, platform structure rules, architecture rules and build conventions are not applied, whatever their scope lines say. A coding rule that points to the build conventions or the architecture rules is applied as the coding rule states it, not the section it names. A rule the code states for itself, e.g. in its linter configuration or its `DEVELOPMENT.md`, is not checked.
