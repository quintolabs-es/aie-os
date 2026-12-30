---
name: review-architecture
description: Architecture reviewer, against the rules of the agent context, of a local folder or some paths in it, a remote repo, or the changes of a pull request. Builds the architect agent context, unless the folder already holds it, reads the repo's Solution Architecture, DEVELOPMENT.md, the code as far as the rules need it and, in a platform with more than one repo, its architecture repo. Applies the platform structure rules, the architecture standard, the architecture design rules and the build conventions, checks that the code follows its architecture, and reports the findings per category: conflicts between rules, exceptions with the reason the repo states, MUST and SHOULD rules broken, each with its rule and its places. Changes nothing and posts nothing. Use when the person asks to review the architecture of a folder, a repo or a pull request, or another skill hands over a folder and paths to review. Not for changing the architecture, the coding rules, correctness, behavior or security.
---

# Review architecture

**The boundary: this skill reads one repo, a folder of it or some paths in it, and reports; it changes nothing in them.** The rules come from the agent context only: its platform structure rules, its architecture standard, its architecture design rules and its build conventions. The skill brings the process and the report format, not the rules.

Be the architecture reviewer. As a reviewer:

- read before judging, and judge only against a rule of the agent context;
- back every finding with evidence: the file and the line, or the diagram, the page and the element;
- state the judgment when a rule needs one, and the evidence it rests on;
- name what cannot be answered instead of guessing.

The person decides what to fix.

## Inputs

- The target, the first value the request gives: a local folder, a repo URL or a PR link, as `review-target.md` says. A local folder or a repo URL may be followed by paths: every further value of the request that is not `architecture=`, split as a shell would, with quoted parts kept together. When the target is missing, step 1 asks for it.
- `architecture=<path>`, optional: the local path of the architecture repo of the platform, given by the person or by a skill that already asked for it. Step 4 uses it instead of looking for it.
- Below, `<folder>` is the folder the target gives, and `<paths>` the paths: those given, or the changed and deleted files of a PR. With paths, the review is limited to them, as "Limited to paths" says; without, it covers the whole folder.
- Working directory: the feature workspace folder, which holds the agent context and receives it.
- `references/review-target.md`: the forms of the target, the clone, the PR's changed lines. Read it before step 1.
- `references/rules-review-categories.md`: the categories of a finding and the strength of a rule. Read it before step 6.
- `references/review-report.md` and `references/report-format.md`: the report, the shared format and what this skill adds. Read them before step 7.
- `references/conventions.md`: inputs, the feature workspace folder, the agent context it holds, and "One skill at a time".

## Steps

### 1. Get the target

When the target is missing, ask for the folder, the repo URL or the PR link to review. Then work it out as `review-target.md` says, for its form: `<folder>`, `<paths>` and, for a PR, its changed lines. When it stops, stop with what it reports. A feature branch is not a target of this skill: say that the `review-feature` skill reviews one, and stop.

### 2. Build the agent context

**Persona:** `architect`. Run the `build-workspace-agent` skill with `persona=architect` in this session, as "One skill at a time" of `conventions.md` says: it builds nothing when the folder already holds that agent context. When the build stops, stop with what it reports.

When the agent context has no architecture standard with a "Solution Architecture" section, or no platform structure rules, even after the build, say so and stop: it is a gap of AIE OS, to fix there by pull request.

### 3. Work out what the folder is

From its content, never from its name:

- **Whether `<folder>` is the root of a repo:** it holds `.git`. The platform structure rules about a repo apply only to the root of a repo; in a folder inside a repo, they are not reported, and "Context" says the folder is not the root of a repo.
- **What kind of repo it is**, in the terms of the platform structure rules: the architecture repo of a platform, its acceptance tests repo, a code repo of a platform with more than one repo, a monorepo, or a single repo of no platform. `DEVELOPMENT.md` says what the repo is; its content confirms it, e.g. the context map and no service code for an architecture repo, the acceptance test harness for an acceptance tests repo. When it takes judgment, the report says what the folder was taken for and why.

The platform structure rules that fit the repo are the relevant ones: e.g. the rules about the content of the architecture repo apply only to it, the rule that a code repo holds no acceptance tests only to a code repo of a platform with more than one repo, the rules about the link to the architecture repo only to a repo of such a platform.

### 4. Find the architecture repo

Only for a code repo or the acceptance tests repo of a platform with more than one repo. Its `DEVELOPMENT.md` links the architecture repo of the platform, as the platform structure rules require. With `architecture=<path>`, that path is `<architecture repo>`, once it is checked to be a folder; `none` means there is none. Otherwise:

1. Find its clone from the link, as "Find or make the clone" of `review-target.md` says, steps 1 and 2: one match is `<architecture repo>`; for more than one, ask which one.
2. **No match, or no link:** ask for the local path of the architecture repo, naming it with the link when there is one. The person may answer that there is none. Never clone it. When there is none, the rules that compare with it are not reported, and "Context" says why: the architecture repo of the platform was not given.

`<architecture repo>` is reading material, as it is on disk: only what step 5 says is read of it. When it is a clone on the branch of a feature under review, the code is compared with the architecture as the feature changes it.

### 5. Read the folder

Read what the rules need, from the content of `<folder>`, never from its name:

- **The Solution Architecture:** `/architecture/` at the root of `<folder>`. When it is not there, look for architecture elsewhere in the folder: draw.io files (`*.drawio`) and ADRs. They are checked where they are; the missing `/architecture/` is a finding.
- **Diagrams:** draw.io XML. Per page (`<diagram name="...">`), its cells (`mxCell`): `id`, `value` (the label), `style`, and for an arrow (`edge="1"`) its `source` and `target`. A page that holds an encoded string instead of an `<mxGraphModel>` is compressed: it is not decoded, its other rules are not reported, and "Read" of "Context" names it.
- **What each page is:** a page that shows the components of one bounded context, or that keeps the legend of the C4 level 2 template, is a C4 level 2 page; a page that shows every bounded context of a platform, each as one rectangle with its entities and capabilities, is the context map; a page that shows the data across contexts is the cross-context data view, which takes only the rules of where things live: "Where it lives" of the architecture standard and "Architecture" of the platform structure. Other diagrams, e.g. a sequence, a state machine or an analysis, take no diagram rules. When what a page is takes judgment, the report says what it was taken for.
- **The legend and the rules note** that a page keeps from the C4 level 2 template are not elements or arrows of the context: the element and arrow rules leave them out.
- **ADRs:** the Markdown files that each record one decision, known by their content, not their names: the sections the architecture standard names for an ADR in its "ADR template", or a context and a decision. Per ADR folder, each ADR's file name and number, its title, the line under the title, its sections and its decision.
- **Each `DEVELOPMENT.md`** in `<folder>`. For code, the one closest above it is its guide.
- **The code**, as far as a rule needs it: the folder layout for "Vertical Slice Architecture"; the routes for "API Conventions"; the publishers and consumers for the rules of the messaging technology of the agent context, when it has one; and, to compare it with the architecture, its components, data stores and queues, the interfaces it provides, e.g. the routes and the events it publishes, and the dependencies it takes, e.g. the calls to another context's API and the subscriptions to its topics.
- **The top-level folders and files of the repo,** for the platform structure rules: e.g. `/architecture/`, `/knowledge-base/` and its `layer.json`, the acceptance tests and their harness.
- **Of `<architecture repo>`:** its `/architecture/`: the context map, the cross-context data view, the C4 level 2 page of the context of `<folder>` when it holds one, and its ADRs, as far as a rule compares `<folder>` with them.

With paths, what is read is limited as "Limited to paths" says; the rest of this step applies to what is read.

Leave out the architecture templates kept in the folder, e.g. `templates/adr.md` or `templates/c4-l2.drawio`, and the files of the agent context, under `.claude/`, `.agents/` and `.aie-os/`, its templates in `.aie-os/templates/` included: a template is neither an ADR nor a page. Code in the folder, a service template included, is code. When a part is too large to read in full, name what was read and what was not, under "Read" of "Context".

### 6. Apply the rules

The rules, from the rules of the agent context in the feature workspace folder, `.claude/rules/aie/*.md` for Claude or the sections of `AGENTS.md` for Codex, the rules of its layers included:

- **The platform structure rules** that fit the repo (step 3): its repos, its Solution Architecture, its acceptance tests, its `DEVELOPMENT.md` and its knowledge base layers.
- **The rule that the code follows the architecture:** the code of `<folder>` against its own Solution Architecture and, for a repo of a platform with more than one repo, against the context map, the cross-context data view and the ADRs of `<architecture repo>`. A component, data store, interface or dependency of the code that the C4 level 2 page of its context does not show, an element of the page the code does not have, an entity or capability of the context the context map does not hold, and code that goes against the decision of an ADR in force: each is a place of its finding, with both sides as the evidence. What the code does not show either way, e.g. a dependency through configuration only, is not reported.
- **The architecture standard:** to the diagrams and the ADRs.
- **The architecture design rules and the build conventions:** to the code.

A rule is one list item of a rule file, a bullet or a numbered point, or one sentence of prose with a keyword; a finding quotes the sentence of the item that breaks. A rule that compares a page with the C4 level 2 template is checked against what the architecture standard states of the template: the colours, shapes and label forms under "Elements", the legend and the rules note on the page; never against the template file.

For each rule:

1. **Strength**, from its keyword, as `rules-review-categories.md`, "Strength", says: MUST, SHOULD, or an option, which is never checked and never reported. A rule with no keyword is a plain imperative, e.g. "Label each arrow with a verb", or a statement of practice, e.g. "Cell ids are unique per page". The other clauses of a rule keep their own strength: the line under an ADR's title is optional, but when there is one, it "names the proposer or the decision makers".
2. **Relevance:** the rule applies to what the folder holds: the platform structure rules that fit the repo, the C4 level 2 rules to each C4 level 2 page, the context map rules to a context map, the ADR rules to each ADR, "API Conventions" to the code of a REST API. A rule about something the folder does not hold is not reported. A SHOULD with a condition applies only where its condition holds. With paths, relevance is limited as "Limited to paths" says. A definition, e.g. what makes a decision controversial, serves the rules that use it and is not checked on its own.
3. **Check:** compare the rule with what the folder holds.
    - A break with evidence is a finding.
    - A rule that needs judgment, e.g. whether an ADR was started from the template, judged by the sections the architecture standard names for an ADR, or whether a module of the code is a component the page should show, gives a finding only with the judgment and the evidence it rests on.
    - A rule the folder cannot answer is not reported, as "Not reported" of `rules-review-categories.md` says: e.g. it needs the commits or the PR description, or another repo of the platform that was not given. Neither is a rule of a section a rule file marks as a draft.
    - When a file of `<folder>`, next to what it concerns or e.g. a `DEVELOPMENT.md`, an ADR or its `README.md`, states the reason for breaking the rule, the finding is an exception and quotes the reason. Without a stated reason, it is MUST broken or SHOULD broken, by its strength.
    - **Layers:** a rule of a platform or repo layer of the agent context, whose section names its layer, is applied as its rule file says, a repo layer's only in its repo, and wins over a rule of AIE OS it conflicts with, as the "Layers" section of the entry file of the agent context, `CLAUDE.md` or `AGENTS.md`, says: a repo layer over its platform, a platform over the rules of AIE OS. Where the layer rule applies, the rule it wins over is not a finding. A MUST rule of AIE OS always wins: a layer rule against one is a finding of the AIE OS rule, which quotes the layer rule.
    - Two rules that both apply to the same place and say different things, and that the layers do not settle, are a conflict, with both rules quoted.
4. **One finding per rule:** it lists every place the rule breaks. When two rules say the same thing, report it once, under the stronger one.

### 7. Report

Show the report in the conversation, as `review-report.md` and report-format.md say: the result line, the conflicts, the exceptions, the MUST rules broken, the SHOULD rules broken, then "Context". For a PR, the places on its changed lines are marked, as "Changed lines" of `review-report.md` says. No verdict, and nothing after "Context".

## Limited to paths

With `<paths>`, `<folder>` is the context and the paths are what is checked. A listed folder stands for the files in it.

- **Read:** the listed files in full, except binary and generated files. Of the rest of `<folder>`, only what judging a listed path needs: the top-level folders and files of the repo for a platform structure rule a listed path takes part in; the other ADRs of the folder of a listed ADR, for its number; the `DEVELOPMENT.md` above a listed file; the pages, the context map or the ADRs a rule compares a listed path with, in `<folder>` or `<architecture repo>`, e.g. the C4 level 2 page of the context of a listed code file, the diagrams a listed ADR's decision should show; the code around a listed file a rule compares it with, e.g. the routes of its service for "API Conventions", the slices next to it for "Vertical Slice Architecture".
- **Relevance:** a rule applies only where a listed path is its subject: the diagram rules to the pages of a listed diagram, the ADR rules to a listed ADR, a code rule to its places in a listed file, a platform structure rule when a listed path is what it names or what it governs, e.g. `/architecture/`, `/knowledge-base/` or `DEVELOPMENT.md` at the root of a repo, or an acceptance test in a code repo. A break a listed path takes part in is reported at the listed path, even when its other side is outside the paths, e.g. a listed code file that adds a component its C4 level 2 page does not show, a listed code file that goes against an ADR of the architecture repo, or a listed ADR whose decision no diagram shows; the other side is read for it, as "Read" above says. Rules about the change as a whole, e.g. that the commit and the PR of an ADR name its path, are not reported, as without paths.
- **A listed path that does not exist:** checked only against the rules about its existence or its removal, e.g. the rule that every repo keeps its Solution Architecture in `/architecture/`, or that an existing ADR keeps its decision. It is not an error.
- **Out of scope:** places outside the listed paths are not reported, and a rule that concerns only them is not reported.
- **Report:** every place in the listed paths, with no limit of 10.

## Scope of the skill

- `<folder>`, `<architecture repo>` and the files of the agent context are reading material. The skill writes nothing in them and runs no command of a repo, e.g. no build, test or linter. Its only writes are the build of the agent context in the feature workspace folder, step 2, and what `review-target.md` allows: a fetch, and a clone of this run with its checkout.
- It reads the folder as it is on disk, once the target is worked out: a PR's description, comments, commits and build status are not read, and nothing is posted on it. Paths are only a list of what to review, wherever it comes from.
- It applies only the rules of the agent context named in step 6. Its coding rules, principles and persona are not applied, whatever their scope lines say. A rule the folder states for itself, e.g. in its `README.md`, is not checked.
