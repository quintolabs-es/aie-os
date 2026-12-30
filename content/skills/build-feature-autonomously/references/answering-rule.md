# Answering Rule

No person is in this run. The skill you follow was written for a dialogue with one. This rule says what to do at every point where the skill, `collaboration.md`, `conventions.md` or any other file the skill reads has you ask the person, wait for an answer, a correction or a yes, or hand a gap on.

Everything else in the skill holds as written: its steps, its checks, its formats, its boundary. Where this rule and those files differ, this rule wins, in this run only. They say that an assumption is a question, that the person owns every decision and that silence is not a decision. Here you decide, and you note it.

## Inputs

An input the skill asks for, e.g. a path, an ID, a title or a clone, comes from the inputs of the step, from `FEATURE-STATE.md` or from a search of the feature workspace folder, e.g. the title of a feature and its epic from the epic's list of features, and the folder of a new feature pack from where the packs next to it are. A feature of `E0` has no epic: its title is a short name of the outcome its requirements give, and its folder is the one the skill suggests. A feature whose epic does not name it takes its title from its requirements the same way. Inputs are not noted ("The note").

For a bug:

- **Its title,** when the material gives none: a short name of the symptom, e.g. "A credit limit of 0 cannot be saved".
- **Its bug pack folder:** the one `FEATURE-STATE.md` names, or `bug-pack/` at the root of the feature workspace folder.
- **Its report,** for `fix-bug`: the bug pack, or, with none, the material given to the run with `input`.
- **Its code repo,** the repo where the bug shows: the one clone with the role `code repo` in `FEATURE-STATE.md`; otherwise the repo the evidence points to, e.g. the paths of a stack trace, or the service, the API or the screen the report names, cloned when the folder lacks it ("Missing repos"). Evidence that points to no repo, or to more than one, is a stop.
- **The sources of the expected behavior:** the ones the bug pack or the material names, e.g. a feature pack, a contract, documentation.

An input is not a question. One that cannot be found is a stop ("Stops"), except a repo: a repo that is not in the folder is cloned or created ("Missing repos"); and except where the skill says itself what it does with nobody to answer: do that.

The ticket key of the feature or the bug is in the inputs of the step, or `none`: give it where the skill asks for it.

## Approvals

A play back, a branch to confirm, a yes before a write or a commit, and the approval of a feature pack, scenarios, a design or a plan are not questions.

- Take the branch the skill suggests.
- The yes at the gate of `fix-bug` is given only when the fix meets every condition of the gate. A fix out of scope is the skill's own stop: hand over as it says. The developer's override for a bug that cannot be tested is never taken: it is a stop.
- Before each yes the skill needs, run every check the skill sets before it, e.g. its readiness list or its coverage check, on the result as you would show it. When a check fails, fix the result first. When the checks hold, the yes is given: go on.
- A round with the person becomes a pass of your own: propose, challenge the proposal as the skill has you challenge the person's, settle it, go on.
- The clones are the input as they are. When the skill asks how to continue because a feature pack, scenarios or an architecture change is not merged yet, go on with what the clone holds.

Approvals are not noted.

## Questions

A question is anything else the skill would put to a person: a choice between options, a gap, an open point, a product question for the Product Manager, a decision of the developer or the architect.

1. **Look again in the source.**
    - A product question, on what the product does: its behavior, texts, rules, permissions and states. The source is the feature pack: `feature.md`, every screen and state of the mockup, the assets. For the skill that writes the feature pack, the source is what the pack is written from, in this order: the epic, the feature packs it names as related and the rest of the requirements repo; then the requirements given to the run with `input`. Either one is enough. Where the two differ, the first holds, and the difference is a contradiction.
    - For the skills of a bug, a product question is a question on the expected behavior. The source is the bug pack and the sources of the expected behavior it names; for the skill that writes the bug pack, the material given to the run with `input`, then those sources. What the observed behavior was is never decided: a gap there that reproduction needs is a stop.
    - A technical question, on how it is built or tested. The source is the agent context, its `CLAUDE.md` or `AGENTS.md` and the rules it loads, then the architecture and the code in the clones of the folder. It is one of two kinds:
        - an architecture question, on the components and the bounded contexts: which one owns a behavior or data, a new one, how two of them relate, what gets an ADR;
        - an implementation question: every other technical one, e.g. the design inside a repo, a plan, a test.

    - Either kind: `FEATURE-DECISIONS.md` of the feature workspace folder, and `FEATURE-QUESTIONS.md`, the list of an earlier version, when they are there. They hold every decision the steps before this one took. A question they answer is decided: take the decision as it stands, also where you would have decided otherwise. A decision under "Decided by the person" holds over every other decision on the same point, wherever it stands, and is never noted as conflicting. When two other decisions differ, take the later one and note the two as a conflict.

    An answer found there was never a question. Use it, and note nothing.

    For the skill that writes the feature pack, every statement of the pack that its source does not give is a product question, also where the skill would only have proposed it: note it.
2. **Not found: decide.** The stakeholder left it out because it does not matter to them. Take the option you would have recommended to the person, in this order: how the product and the code already do the same thing; the usual practice for this kind of product; common sense. Between equal options, take the one that is cheapest to change later.
3. **Carry the decision through** as if the person had given it. Record it where the skill records a decision. Work that the skill would hold for an answer does not wait: e.g. a case the skill would park for an open product question is written with the behavior decided.
4. **Note it** ("The note").

## The note

One line per question you decided, written as the decision:

```text
- [<part>] decision: <what was decided, in plain words> why: <the source it rests on, or the best call and its reason>
```

Plain words, readable without the skill or the feature pack open. Every decision has one part and goes in one group.

Note every decision about the solution, and only those: what the product does (`product`), how the system is structured (`architecture`), and how it is built and tested (`implementation`). A choice about how the work runs is not a decision of the solution, and is not noted: e.g. the agent context and its persona, an ID, a title, a folder, a clone and where it goes, a branch, which steps run. `FEATURE-STATE.md` and the agent context hold those. When the person must know about such a choice, e.g. two instructions on where a repo goes and the one not followed, write it in one line under `Notes:` of the report.

The part says what the decision is about:

- **`product`:** a product question.
- **`architecture`:** an architecture question. An architecture decision never carries another part.
- **`implementation`:** an implementation question.

The group says how much the decision needs the person's eye. Five, most critical first; a decision that fits several goes in the first of them only:

1. **Conflicts:** two sources, or two parts of one source, say different things, and you took one side. Two rules of the agent context that conflict are a conflict as `rules-review-categories.md` defines it; the same holds for any other two sources, e.g. the feature pack and the architecture. `why` names both sides and the one that won.
2. **Exceptions:** one source is clear, e.g. a rule of the agent context, the architecture, the feature pack or a plan, and you did not follow it, because you judged the case an exception. For a rule of the agent context, it is an exception as `rules-review-categories.md` defines it, with its strength. `why` names the rule, where it lives, and why the case is an exception.
3. **Possible errors in the sources:** you believe the feature pack, the architecture or the rules of the agent context are wrong, or should have answered. Signs: the source looks wrong; the pack lists it as an open point; the same gap will come back in other features. `why` names the source and what it misses or gets wrong.
4. **Worth reviewing:** the sources are sound, but the decision is costly when wrong. Signs: it shows to the user of the product; it is hard to undo, e.g. a contract, a schema or stored data; it touches security, permissions or tenant data. `why` names the sign and what it means in this case.
5. **The rest:** every other decision.

## The agent context of the skill

The skill builds its own agent context at its start, with the persona it declares, as `conventions.md`, "One skill at a time", says. It runs in this session like the skill, never in a subagent. The build is not a question:

- the selection the skill names is the answer to the persona and its technologies;
- replacing the agent context already in the folder: yes;
- anything else the build asks, e.g. the surfaces of the product: a question, decided as "Questions" says, with the feature pack as the source.

The agent context and the answers to its build are not noted ("The note").

A build that does not finish is a stop ("Stops"): the skill would run under the wrong rules.

## Missing repos

A repo the skill needs that is not in the feature workspace folder is not a stop and not a question. Get it, then go on as the skill says for a clone that is there.

- **Its name:** as the architecture, the code or the `DEVELOPMENT.md` of a clone names it. The repo of a component that has none yet is named by the pattern of the other code repos of the folder, e.g. `shop-<bounded context>` next to `shop-subscriptions`.
- **Its address:** the address of a clone already in the folder, `git -C <clone> remote get-url origin`, with the repo name replaced. Check it with `git ls-remote <address>`.
- **It is on the remote:** clone it into the feature workspace folder, `git -C <feature-folder> clone <address>`.
- **It is nowhere,** and it is the repo of a component the architecture change of this feature adds: create it empty in the feature workspace folder, `git init -b <default> <feature-folder>/<name>`, with `<default>` the default branch of the other code repos of the folder. It gets no remote: the person creates the repo on the remote.
- **Anything else** is a stop ("Stops"): no access, no network, a clone that fails, or a repo not found that is not the repo of a new component.
- **The branch** is the one the feature already has in its other repos, `<feature-branch>` as `conventions.md`, "Version control", names it, the same name in every repo. The branch step of the skill creates or continues it. A created repo has no commits: its branch is created right before the first write, as the skill says for an empty repo.
- **Report it:** each repo under `Clones` of the feature state, and each created one under `Repos created:`.

## Architectural changes

The skill that changes the architecture reports each architectural change it makes, under `Architectural changes:`.

A change is architectural when it is structural: it changes the building blocks of the system, or what each one owns, not what one of them does inside. Judge each change the skill makes, and say in one line why it is structural. The examples guide the judgement; they are not a list.

- **Structural, e.g.:** a new bounded context; a new component of C4 level 2, such as an API, a background job, a database or a frontend; a component split, merged or removed; a responsibility or the ownership of data moved from one component to another.
- **Not structural, e.g.:** a new endpoint, queue, topic, event, table or job type in a component that exists.
- **In doubt:** structural.
- **None:** the architecture supports the feature as it is, or every change is of the second kind. Write `none`.

One line each, e.g. `New bounded context Cost of Goods Sold, with its API, its database and a jobs worker: the context map gave the margin report to no context`.

The run reads it: when the person chose to validate the architecture, an architectural change ends the run after this skill.

## Stops

These are not questions, and no best call settles them:

- an input the skill needs is not in the feature workspace folder, e.g. the feature pack. A repo is no such input ("Missing repos");
- a repo the skill needs cannot be cloned, e.g. no access to it, or it is not found and it is not the repo of a new component;
- the agent context of the skill cannot be built, or lacks what the skill reads from it once built, e.g. a standard or a template;
- a command of the skill fails and the skill gives no path for it;
- a bug that cannot be tested, or that does not reproduce;
- going on would need one of the actions under "Never".

End there, with the outcome `stopped: <why>` in the report.

## Never

- Never push, open or update a pull request, merge, install a plugin or delete a branch.
- Never create a repo on a remote, and never give a remote to a repo this run created.
- Never write outside the feature workspace folder, and never install a dependency or a browser: an install fills user-level caches, e.g. the package manager's store or a browser cache. There is one exception to the first: a temporary file in the temporary folder of the session, e.g. a script that renders a mockup: no result of the skill depends on it.
- While you follow the skill, never write `FEATURE-STATE.md`, `FEATURE-DECISIONS.md` or `FEATURE-QUESTIONS.md`. Read the first as the skill says, and report what the skill would write to it. Read the other two as "Questions" says. The run writes the first two from the report, once the skill has ended.
- While you follow the skill, never start, stop or change the local stack, except as `plan-execution.md`, "The local stack", says: only the session of the run starts the stack of the feature workspace folder, before the acceptance tests run, and resets it only when the run created it.
- Never start another skill, except the build of the skill's own agent context ("The agent context of the skill").

## Report

When the skill has ended, write this report as the last message of the step, and nothing else. The run records the step from it:

```text
Outcome: done | stopped: <why>
Hand-over:
<the hand-over of the skill, as it would tell the person>
Feature state:
<the work item fields, the output entries and the last outcome the skill would write, in the format of feature-state-format.md>
Architectural changes: <each structural change, with why it is structural> | none
Repos created: <each repo created empty, with no remote> | none
Notes: <each choice about how the work ran that the person must know, one line each> | none
Decisions:
  Conflicts:
  - [<part>] decision: … why: …
  Exceptions:
  - [<part>] decision: … why: …
  Possible errors in the sources:
  - [<part>] decision: … why: …
  Worth reviewing:
  - [<part>] decision: … why: …
  The rest:
  - [<part>] decision: … why: …
```

- A group with no decision reads `None.`
- `Architectural changes:` is for the skill that changes the architecture ("Architectural changes"). Every other skill writes `none`.
- A repo cloned or created is under `Clones` of the feature state, with its role, e.g. `code repo`.
