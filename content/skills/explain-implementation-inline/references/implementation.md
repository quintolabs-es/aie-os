# The implementation

What the page of a feature or a bug fix reads and shows. The summary, the decisions, the terms and the sources are as `page.md` says.

## Read

What the feature workspace folder holds, found as SKILL.md, step 1, says. A file that is not there is skipped; the sources slot lists only the files that were read.

- **What was asked:** the feature pack, `feature.md` with its `mockup.html` and `assets/`, or the bug pack.
- **The architecture change,** when there is one: the C4 level 2 pages and the ADRs that its branch changes, `git diff --name-only <default branch>...<branch>` in the architecture repo, and the scenarios of the feature in the acceptance tests repo.
- **Per code repo:** the plan and the design of the feature, with the plan's `## Evidence` section and its rulings; `git log --oneline <base>..<feature branch>` and `git diff --stat <base>...<feature branch>`; and the changed files, enough to explain what the code does. `<base>` is `git merge-base <default branch> <feature branch>`.
- **Per code repo, before the change:** the API (the OpenAPI file, or the route handlers and their request and response types, and the message schemas) and the database schema (the models or the schema files, and the newest migrations) of what the feature branch touches, at `<base>`: `git show <base>:<path>`.
- **The acceptance tests:** the test plan of the feature, its evidence, and the tests that fail.
- **The decision list:** `FEATURE-DECISIONS.md`, as `page.md`, "Decisions", says.
- **The pull requests,** when `FEATURE-STATE.md` names them: each with its repo and its state.

## Main figure

The feature as done: the user flow, then the architecture after the change, in one figure. For a bug: the flow where the bug was, with the step that the fix changes marked.

## Sections

1. **What the user sees:** the screens. The mockup, in its own file and framed (`page.md`, "Safety"), and the rules, limits, messages and permissions that a screen does not show. When there is no mockup, this section says so. For a bug: what the user met before, and what happens now.
2. **The architecture after the change,** with the contracts between the repos: the repos as boxes, each contract with its provider and its consumer, and the order, the provider first. Each new or changed ADR with its decision and its reason. When nothing changed in the architecture, one sentence says so.
3. **How it works:** one sequence diagram per main flow, at most five, from the plans, the code and the scenarios. Pick the flows that cross two or more participants: the user or an external system, the frontend, each service, the broker, a third-party service. Each arrow is labelled with the call or the event, and links to its row in "API changes". A new step is blue. A note on a lifeline gives a write to a database or a wait. One fixed SVG per flow, with an `<h3>` that names the flow, as a thread unit. At 400 px the SVG scrolls inside its own box.
4. **The changes per repo:** one unit per repo, providers first: what the repo now does, in a few lines; the changed areas with the size of each change (from `git diff --stat`); and the commits in short. A figure with one column per repo and the size of each changed area may open the section.
5. **API changes:** per provider repo, a list, then the details.
    - The scope: each HTTP endpoint that the feature adds, changes or removes. Also each MCP tool and each event that the repo publishes, and each outgoing HTTP request to a system outside the platform, such as a webhook. An event that does not change but gets a new consumer is in the scope too.
    - The state before comes from the API at `<base>`. The state after comes from the code of the feature branch.
    - The list: one row per endpoint, tool, event or outgoing request, each a thread unit. The row gives the badge and the path (or the tool, the event, or the target of the request), the mark, one sentence on what it does, and its consumers. The badge, `<span class="badge …">`: `GET` green (`get`), `POST` blue (`post`), `PUT` and `PATCH` amber (`put`), `DELETE` red (`delete`), `MCP`, `EVENT` and `HOOK` (an outgoing request) grey (`other`). The mark: new is blue (`mark new`), changed is amber (`mark amb`), removed is struck through (`mark del`), and an unchanged event with a new consumer is marked `new consumer` (`mark new`) and names it.
    - The details: one `<details>` under each new or changed row: a table of the request and the response fields (the field, the type, required or not, the change), then the status codes and the errors. For a changed row, only what differs, each with its old value. Then a JSON example of each body or payload in `<pre><code>`, built from the fields table with values from the code or its tests, a placeholder of its type such as `"<string>"` where none gives one. A new or changed field is in `<b>` and blue; a removed field stays as a struck-through line.
    - When the feature changes no API, this section is one sentence that says so.
6. **Database changes:** a diagram, then the migrations.
    - The scope: each table, column, index and constraint that the feature adds, changes or removes, and each new database or cache.
    - The diagram: one fixed SVG per database or cache, in a grid that wraps, with the repo or the service that owns it. One box per table that the feature adds or changes, named as the database names it, with the columns in their database types (`varchar(64)`, `timestamptz`). A new table or column is blue; a changed column shows `<old type> → <new type>`; a removed one is dashed. In a changed table, the changed columns and at most three unchanged ones in grey, then `<n> more columns`. An arrow is a foreign key, labelled with its column. The caption explains the marks.
    - Under the diagram: each migration, as a thread unit, with what it does and the data it fills or moves.
    - When the feature changes no database, this section is one sentence that says so, with no diagram.
7. **Rulings:** each ruling of the run with what it decided and what it costs if wrong, as a thread unit. A ruling that `FEATURE-DECISIONS.md` also holds is its decision card: name it here in one line, with a link to the card.
8. **Differences from the plan:** each task done another way than the plan says, and why, as a thread unit. When there are none, this section says so.
9. **Tests and checks:** the scenarios, each with the test that covers it and its result. Each failing test or check with its output in short, as a thread unit. When none fail, this section says so.
10. **Pull requests,** when there are any: each with its repo and its state.

Before any code exists, sections 3 to 9 are one sentence each that says nothing is implemented yet, and the main figure shows the user flow and the architecture as planned.

Write so that a PM or an architect needs no other context: every term is defined, and no sentence points at a step or a file the reader has not seen.
