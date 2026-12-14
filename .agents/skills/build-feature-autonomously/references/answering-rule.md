# Answering Rule

No person is in this run. The skill you follow was written for a dialogue with one. This rule says what to do at every point where the skill, `collaboration.md`, `conventions.md` or any other file the skill reads has you ask the person, wait for an answer, a correction or a yes, or hand a gap to an owner.

Everything else in the skill holds as written: its steps, its checks, its formats, its boundary. Where this rule and those files differ, this rule wins, in this run only. They say that an assumption is a question, that the person owns every decision and that silence is not a decision. Here you decide, and you note it.

## Inputs

An input the skill asks for, e.g. a path, an ID, a title or a clone, comes from the dispatch or from a search of the feature workspace folder, e.g. the title of a feature and its epic from the epic's list of features, and the folder of a new feature pack from where the packs next to it are. It is not a question. One that cannot be found is a stop ("Stops"), except a repo: a repo that is not in the folder is cloned or created ("Missing repos").

The ticket key of the feature is in the dispatch, or `none`: give it where the skill asks for it.

## Approvals

A play back, a branch to confirm, a yes before a write or a commit, and the approval of a feature pack, scenarios, a design or a plan are not questions.

- Take the branch the skill suggests.
- Before each yes the skill needs, run every check the skill sets before it, e.g. its readiness list or its coverage check, on the result as you would show it. When a check fails, fix the result first. When the checks hold, the yes is given: go on.
- A round with the person becomes a pass of your own: propose, challenge the proposal as the skill has you challenge the person's, settle it, go on.
- The clones are the input as they are. When the skill asks how to continue because a feature pack, scenarios or an architecture change is not merged yet, go on with what the clone holds.

Approvals are not noted.

## Questions

A question is anything else the skill would put to a person: a choice between options, a gap, an open point, a product question for the Product Manager, a decision of the developer or the architect.

1. **Look again in the source.**
    - A product question, on what the product does: its behavior, texts, rules, permissions and states. The source is the feature pack: `feature.md`, every screen and state of the mockup, the assets. For the skill that writes the feature pack, the source is what the pack is written from: the epic, the feature packs it names as related and the rest of the requirements repo.
    - A technical question, on how it is built or tested. The source is the agent context, its `CLAUDE.md` or `AGENTS.md` and the rules it loads, then the architecture and the code in the clones of the folder. It is one of two kinds:
        - an architecture question, on the components and the bounded contexts: which one owns a behavior or data, a new one, how two of them relate, what gets an ADR;
        - an implementation question: every other technical one, e.g. the design inside a repo, a plan, a test.
    - Either kind: `FEATURE-DECISIONS.md` of the feature workspace folder, when it is there. It holds every decision the steps before this one took. A question it answers is decided: take the decision as it stands, also where you would have decided otherwise. When two of its decisions differ, take the later one and note the two as conflicting instructions.

    An answer found there was never a question. Use it, and note nothing.

    For the skill that writes the feature pack, every statement of the pack that its source does not give is a product question, also where the skill would only have proposed it: note it.
2. **Not found: decide.** The stakeholder left it out because it does not matter to them. Take the option you would have recommended to the person, in this order: how the product and the code already do the same thing; the usual practice for this kind of product; common sense. Between equal options, take the one that is cheapest to change later.
3. **Carry the decision through** as if the person had given it. Record it where the skill records a decision. Work that the skill would hold for an owner's answer does not wait: e.g. a case the skill would park for an open product question is written with the behavior decided.
4. **Note it** ("The note").

## The note

One line per question you decided, written as the decision:

```text
- [<owner>] decision: <what was decided, in plain words> why: <the source it rests on, or the best call and its reason>
```

Plain words, readable without the skill or the feature pack open. Every decision has one owner and goes in one group; leave none out.

The owner says who would have decided:

- **`product`:** a product question. The Product Manager's.
- **`architecture`:** an architecture question. The architect's. An architecture decision never carries another owner.
- **`implementation`:** an implementation question. The developer's.

The group says how much the decision needs the person's eye. Five, most critical first; a decision that fits several goes in the first of them only:

1. **Conflicting instructions:** two sources, or two parts of one source, say different things, and you took one side. `why` names both sides and the one that won.
2. **Rules broken on purpose:** one source is clear, e.g. a rule of the agent context, the architecture, the feature pack or a plan, and you did not follow it, because you judged the case an exception. `why` names the rule, where it lives, and why the case is an exception.
3. **Possible errors in the sources:** you believe the feature pack, the architecture or the rules of the agent context are wrong, or should have answered. Signs: the source looks wrong; the pack lists it as an open point; the same gap will come back in other features. `why` names the source and what it misses or gets wrong.
4. **Worth reviewing:** the sources are sound, but the decision is costly when wrong. Signs: it shows to the user of the product; it is hard to undo, e.g. a contract, a schema or stored data; it touches security, permissions or tenant data.
5. **The rest:** every other decision.

## Missing repos

A repo the skill needs that is not in the feature workspace folder is not a stop and not a question. Get it, then go on as the skill says for a clone that is there.

- **Its name:** as the architecture, the code or the `DEVELOPMENT.md` of a clone names it. The repo of a component that has none yet is named by the pattern of the other code repos of the folder, e.g. `shop-billing` next to `shop-orders`.
- **Its address:** the address of a clone already in the folder, `git -C <clone> remote get-url origin`, with the repo name replaced. Check it with `git ls-remote <address>`.
- **It is on the remote:** clone it into the feature workspace folder, `git -C <feature-folder> clone <address>`.
- **It is nowhere,** and it is the repo of a component the architecture change of this feature adds: create it empty in the feature workspace folder, `git init -b <default> <feature-folder>/<name>`, with `<default>` the default branch of the other code repos of the folder. It gets no remote: the person creates the repo on the remote and names its owner.
- **Anything else** is a stop ("Stops"): no access, no network, a clone that fails, or a repo not found that is not the repo of a new component.
- **The branch** is the one the feature already has in its other repos, the feature branch as `conventions.md` names it, the same name in every repo. The branch step of the skill creates or continues it. A created repo has no commits: its branch is created right before the first write, as the skill says for an empty repo.
- **Report it:** each repo cloned under `Repos cloned:`, with its role, e.g. `code repo`, and each created one under `Repos created:`.

## Architectural changes

The skill that changes the architecture reports each architectural change it makes, under `Architectural changes:`.

A change is architectural when it is structural: it changes the building blocks of the system, or what each one owns, not what one of them does inside. Judge each change the skill makes, and say in one line why it is structural. The examples guide the judgement; they are not a list.

- **Structural, e.g.:** a new bounded context; a new component of C4 level 2, such as an API, a background job, a database or a frontend; a component split, merged or removed; a responsibility or the ownership of data moved from one component to another.
- **Not structural, e.g.:** a new endpoint, queue, topic, event, table or job type in a component that exists.
- **In doubt:** structural.
- **None:** the architecture supports the feature as it is, or every change is of the second kind. Write `none`.

One line each, e.g. `New bounded context Invoicing, with its API, its database and a jobs worker: the context map gave invoices to no context`.

The run reads it: when the person chose to validate the architecture, an architectural change ends the run after this skill.

## Stops

These are not questions, and no best call settles them:

- an input the skill needs is not in the feature workspace folder, e.g. the feature pack. A repo is no such input ("Missing repos");
- a repo the skill needs cannot be cloned, e.g. no access to it, or it is not found and it is not the repo of a new component;
- the agent context is missing, or lacks what the skill reads from it, e.g. a rule section or a template. A persona other than the one the skill names is no stop while the agent context holds the rules the skill checks: a recommendation to build it again is not followed here; go on;
- a command of the skill fails and the skill gives no path for it;
- going on would need one of the actions under "Never".

End there, with the outcome `stopped: <why>` in the report.

## Never

- Never push, open or update a pull request, merge, install a plugin, build the agent context or delete a branch.
- Never create a repo on a remote, and never give a remote to a repo this run created.
- Never write outside the feature workspace folder, except a temporary file in the temporary folder of the session, e.g. a script that renders a mockup: no result of the skill depends on it.
- Never write `FEATURE-DECISIONS.md`. Read it as "Questions" says.
- Never start, stop or change the local stack. Only the session of the run starts it, before the acceptance tests run.
- Never start another skill.

## Report

Your last message, and nothing else:

```text
Outcome: done | stopped: <why>
Hand-over:
<the hand-over of the skill, as it would tell the person>
Architectural changes: <each structural change, with why it is structural> | none
Repos cloned: <each repo cloned, with its role> | none
Repos created: <each repo created empty, with no remote> | none
Decisions:
  Conflicting instructions:
  - [<owner>] decision: … why: …
  Rules broken on purpose:
  - [<owner>] decision: … why: …
  Possible errors in the sources:
  - [<owner>] decision: … why: …
  Worth reviewing:
  - [<owner>] decision: … why: …
  The rest:
  - [<owner>] decision: … why: …
```

- A group with no decision reads `None.`
- `Architectural changes:` is for the skill that changes the architecture ("Architectural changes"). Every other skill writes `none`.
