# Architecture Files

How to find the architecture in the given folders, and what an agreed change of a page holds. What the diagrams and ADRs hold, and where each change goes, is the architecture standard of the agent context, its "Solution Architecture" section. Every change follows it. The standard names its templates by their place in the agent context: the C4 level 2 template, `.aie-os/templates/architecture/c4-l2.drawio`, and the ADR template, `.aie-os/templates/architecture/adr.md`, both in the feature workspace folder. The architect approves every change through the PR.

## Find the architecture

Read the given folders and recognize each part by its content. The standard puts the Solution Architecture of each repo in `/architecture/`; in repos made before it, folder and file names vary.

| Part | Recognized by | Often found in |
|---|---|---|
| Context map | One entry per bounded context with the entities it owns and its capabilities, e.g. `Entities:` and `Capabilities:` lists, or `Capabs:` on older maps | A draw.io page; a Markdown document |
| Relationships between contexts | Links between contexts with what they carry and, when stated, the consistency they need | The context map; a communication model; solution-space documents; the context pages |
| Context page | A draw.io C4 level 2 page: the context boundary with what the context owns, and the outside elements it accesses | The architecture of the context |
| Cross-context data view | Systems of record across contexts, replication, hot and cold paths | The platform architecture |
| ADR folder | Files named `<nnnn>-<problem>.md` with the sections the standard names for an ADR | Next to the platform architecture and next to each context's architecture |

- Name the path where each part was found.
- A diagram may keep earlier versions, e.g. dated pages or a draft next to the current page. Ask which one is current when the content does not say, and change only that one.
- A part the feature needs and the folders do not show: ask where it is.
- A change with no file yet, e.g. a context without a page or an ADR folder: agree the path with the developer, where the standard places it. A new page is a copy of the C4 level 2 template of the agent context, which the `create-architecture-diagram` skill makes ("A page change").
- When the standard leaves unclear whether a change goes to the platform or to a context, ask.

## Older notation

A page made before the standard may use an older notation, e.g. arrows labelled `http`, `PUB` or `SUB`, a legend with other element kinds, or another context drawn as a plain rectangle.

- Name each page in an older notation in the play-back, with what differs from the standard.
- Before the changes are agreed, the developer decides for each page the change touches whether this change brings it to the standard. On a yes, the conversion is part of the proposal and of the diff the architect reviews.
- On a no, only the new and changed cells follow the standard; every other cell stays as it is. The page mixes both notations until a later change brings it to the standard.
- Never convert a page, or a part of it, without that decision.

## A page change

The `create-architecture-diagram` skill writes every agreed page change, in place, with the draw.io XML, the styles of the legend and the ids; this skill agrees what goes on the page. The agreed change it hands over names, per repo, file and page, as the proposal format of the skill shows:

- each element added, changed or removed, with its kind (interface, internal, outside, data store, queue or topic) and its text as the standard forms it: name, technology, what it does, and the contract of an interface or the owner of an outside element;
- each arrow added, changed or removed, with its source, its target and its label;
- each remark and each open question, next to the element it explains;
- for a page in an older notation, the developer's decision ("Older notation");
- for a new page, its file and its name, after the context.

An open question that holds back part of the change on the page, e.g. a product gap, gets a red note with its owner, as the standard says; the change that answers it removes the note. Every other open item stays in the conversation. On the context map, a new context is a rectangle in the style of the others.
