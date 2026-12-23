---
name: create-architecture-diagram
description: Writes a draw.io architecture diagram as the architecture standard of the agent context says. Creates the C4 level 2 page of a bounded context from the template of the agent context, brings a page in an older notation to the standard, adds or changes cells of an existing page, or draws another diagram the standard allows, such as the context map, a sequence, a state machine or a deployment view. Takes the content from the code and documents of a repo or from the person, plays it back, writes it in place and checks the XML. Run by the person for a diagram no feature needs, or by the update-architecture skill to write the change agreed in its session. Use when the person asks for an architecture diagram in draw.io, in any words. Not for deciding a feature's architecture change, nor for diagrams that are not architecture.
---

# Create architecture diagram

**The boundary: this skill writes draw.io architecture diagrams, nothing else.** What a diagram shows, its colours, shapes, labels and arrows, and where it lives, come from the architecture standard of the agent context, its "Solution Architecture" section, and from the C4 level 2 template the standard names. The skill brings the process and the draw.io know-how, never a copy of the standard. It decides no architecture: the person, or the skill that runs it, brings the content.

As the writer of a diagram:

- read the sources before asking, and play back what the diagram will show before writing it;
- keep every line the change does not need as it is: the diff is what the architect reviews;
- name what the sources cannot answer instead of guessing.

## Inputs

- Folder: the first value the request gives, when it is not `agreed` or `ids=...`, `<folder>` below: the architecture folder the diagram goes in, e.g. `/architecture/` of a code repo or of the clone of the architecture repo. When it is missing, step 2 asks for it.
- `agreed`, optional: the change is already agreed in this session, with its branch confirmed, by the skill that runs this one, e.g. the `update-architecture` skill. See "Run with an agreed change".
- `ids=<prefix>`, optional: the prefix of the ids of new cells, e.g. a feature ID. Without it, new cells get ids as `references/drawio-xml.md`, "Cell ids", says.
- Working directory: the feature workspace folder, which holds the agent context.

| File | Use |
|---|---|
| `references/drawio-xml.md` | How to write draw.io XML: the skeleton, cells, containers, arrows, layout, editing in place, cell ids and the XML check. Read it before step 5. |
| `references/conventions.md` | Inputs, the feature workspace folder, the agent context, confirmation |

## Run with an agreed change

With `agreed`, the session already holds what this skill would otherwise gather: the files and pages, the cells to add, change and remove, with the agreed labels, arrows and notes, and the branch of each changed repo, checked out. Run step 1, then steps 5 and 6 only:

- ask nothing the session already answered; ask only what the agreed change leaves out and the diagram needs, e.g. the current page when a file keeps several versions;
- write only the agreed change, with ids from `ids=<prefix>`;
- commit nothing: the skill that runs this one shows the result and commits.

Then return to that skill with the report of step 6.

## Steps

### 1. Build the agent context

**Persona:** `architect`. Run the `build-workspace-agent` skill with `persona=architect` in this session. It builds nothing when the folder already holds it. A build that does not finish stops the skill.

Read `.aie-os/context.json`, as conventions.md, "Agent context", says. Stop and say why, suggesting the AIE OS owners be told, when:

- the architecture standard of the agent context has no "Solution Architecture" section;
- the `files` of `.aie-os/context.json` miss the C4 level 2 template, `.aie-os/templates/architecture/c4-l2.drawio`, and the diagram is a C4 level 2 page.

A template is never copied from anywhere other than the agent context.

### 2. Get the inputs

Ask in one message for what is missing:

- **The folder:** where the diagram goes. Check that it exists; for a repo that is not cloned, name its role, e.g. the architecture repo, and ask for its local path once it is cloned.
- **The diagram:** a new C4 level 2 page of a bounded context, a page to bring to the standard, a change to an existing page, the context map, the cross-context data view, or another diagram the standard allows: a sequence, a state machine or a deployment view.
- **The sources:** the code and documents of the context, e.g. its repo, `DEVELOPMENT.md` and API documents, or the person's description, or both.
- **The file:** the path of the `.drawio` file and the page name. Suggest them where the standard places the diagram: a page per bounded context named after it, in `/architecture/` of its repo.

### 3. Read and play back

Read the sources and the folder before asking:

- **The existing diagrams** in `<folder>`: each file, its pages and the notation of each. A file may keep earlier versions, e.g. dated pages or a draft next to the current page: ask which one is current when the content does not say, and change only that one. A compressed page holds an encoded string instead of an `<mxGraphModel>`: the person saves it uncompressed, as the standard says, before the skill reads or edits it.
- **The sources:** what the context owns and what it accesses. From code: the entry points that are reachable from outside (APIs, queues that receive commands, topics that publish events), the internal workers, listeners, schedulers and data stores, and the calls, publications and subscriptions to elements outside the context, with their owner.

Play back the diagram as a list, before any XML:

```text
<file>, page "<page>"
  boundary  Subscriptions bounded context   Owner: Team A   Entities: Order, Subscription
  add       Subscription API                interface   [TypeScript]   names its contract: OpenAPI
  add       Order Worker                    internal    [TypeScript]
  add       Orders DB                       data store  [SQL database]
  add       Customer API                    outside     [REST]   Owned by Customers
  add       arrow Subscription API -> Customer API   calls [HTTPS]
  remove    sample elements of the template the context does not have
Open: Q1 does Order Worker publish events? (owner: Team A)
```

Each line the sources do not settle is a question, with the person who can answer it. Ask a few at a time, each with a suggestion. An open question the person wants on the diagram becomes a red note with its owner, as the standard says.

A page in an older notation, e.g. arrows labelled `http`, `PUB` or `SUB`, a `BD Interface` and `BD Dependency` legend, or another context drawn as a plain rectangle: name what differs from the standard, and let the person decide whether this change brings the whole page to the standard. On a no, only the new and changed cells follow the standard. Never convert a page, or a part of it, without that decision.

Go on after the person's explicit yes on the play-back.

### 4. Confirm the branch

For the git repo that holds the file, `<repo>` being `git -C <folder> rev-parse --show-toplevel`: show the current branch and any uncommitted changes, and suggest working on it, or on a new branch the person names. Wait for the person to confirm it or name another. Nothing is written before. A new branch is created from the current one right before the first write: `git -C <repo> switch -c <branch>`. Never write on a branch the person did not confirm.

### 5. Write

As `references/drawio-xml.md` says:

- **A new C4 level 2 page:** copy the C4 level 2 template of the agent context to the agreed path. For a new page in an existing file, copy the template's `<diagram>` element into that file instead, with a new diagram `id`. Then complete it as the standard says for a page built from the template: name the page, replace every `{placeholder}`, delete the template note and the sample elements the context does not have, and add the agreed elements and arrows in the styles of the legend.
- **An existing page:** add, change or remove only the agreed cells, in place.
- **Another diagram:** start from the skeleton of `drawio-xml.md`. Where an element means what a colour of the standard means, interface, internal or outside, use that colour; remarks and open questions are the standard's notes; everything else is a neutral style.

Every diagram is stored uncompressed.

### 6. Check and show

Run the XML check of `drawio-xml.md` on each written file and fix what it reports. Then read every page again against the rules of the standard that apply to it: the elements, their text, the arrows and their direction. Fix what does not meet them, or name it when the content was agreed that way.

Show per file the cells added, changed and removed: id, label, and source and target of each arrow; and the absolute path of each file to open in draw.io. Apply the feedback and show the result again.

With `agreed`, stop here and return to the skill that runs this one.

### 7. Hand over

Tell the person:

- what is done: the branch and the changed files, not committed;
- what is next: commit and push them, and open the PR for the architect's review; the `review-architecture` skill, with `<folder>` and the files, reviews them against the standard first;
- what is open: the open questions with their owners.

## Scope of the skill

- The sources and the agent context are reading material. The skill writes only the agreed diagrams in `<folder>`, on the confirmed branch.
- It never commits, pushes or opens a PR. With `agreed`, the skill that runs it commits.
- It decides no architecture. Content the person or the sources do not give stays an open question.
