# Architecture Standard

How the architecture of a bounded context is described and decided: where it lives, its C4 level 2 diagram and its ADRs. It applies to architecture work.

Turn principles into actionable architectural guidance through MUST, SHOULD, and MAY statements. Include a statement when it defines a concrete architectural expectation; not when it is only a general principle or preference.

Add a topic heading only once it has real rules under it.

## Solution Architecture

- The Solution Architecture MUST include a C4 level 2 diagram of the solution in draw.io, built from the C4 level 2 template of the agent context, `.aie-os/templates/architecture/c4-l2.drawio`.
- Decisions that are not obvious, or that are controversial, MAY be explained in ADRs written from the ADR template of the agent context, `.aie-os/templates/architecture/adr.md`, each with the motivation and the options considered.
- Other diagrams MAY be added for anything relevant the C4 level 2 diagram does not capture, such as a sequence, a state machine or a deployment view.

### Where it lives

A change goes where its owner reviews it:

- A component, data store or relationship inside one context: that context's C4 level 2 page.
- An interface a context provides to others (an API, a queue that receives commands, a topic that publishes events): the provider's page, as an interface element.
- A dependency on another context (a call to its API, a command to its queue, a subscription to its topic): the consumer's page, as an outside element with its arrow.
- A new bounded context, or a change in a context's entities or capabilities: the context map, and a new page for a new context.
- Data across contexts (system of record, replication, hot and cold paths): the cross-context data view.
- A decision inside one context: the ADR folder of that context. A decision between contexts or platform-wide: the ADR folder of the architecture repo of the platform.

### C4 level 2 diagram

- The diagram MUST be stored uncompressed: every `<diagram>` holds an `<mxGraphModel>` with a `<root>`, not an encoded string, so that people, reviewers and agents can read it and its diff. In draw.io: File > Properties, untick Compressed.
- A page MUST show the elements its context owns and the outside elements it accesses. It MUST NOT show the contexts that call it.
- One page per bounded context, named after the context: `name="Customers"`.
- A page keeps the legend and the rules of the template, and the styles of its elements and arrows. Every `{placeholder}` is replaced; the template note and the sample elements the context does not have are deleted.
- Cell ids are unique per page.

### Elements

The colour of an element says where it belongs, as in the legend of the template:

- **Interface**, orange (`fillColor=#ffe6cc;strokeColor=#d79b00;`), reachable from outside the context: an API, a public queue that receives commands, a topic that publishes events.
- **Internal**, blue (`fillColor=#dae8fc;strokeColor=#6c8ebf;`), used only inside the context: workers, listeners, schedulers, internal queues, caches.
- **Outside**, purple (`fillColor=#e1d5e7;strokeColor=#9673a6;`), outside the context: another context's interface, a platform service, a third-party system.

The other rules of the elements:

- The shape says what an element is: a rectangle for a component, a process shape (`shape=process`) for a queue or topic, a cylinder (`shape=cylinder3`) for a data store, stacked copies for several instances of one element.
- A data store is always internal: the context owns it.
- The boundary of the bounded context is a rectangle around everything the context owns. Its label: `{Context} bounded context` in bold, then `Owner:`, `Entities:`, `Capabilities:` and `Context map:` with a link to the context map.
- The text of an element is its name in bold, its technology in brackets and what it does: `<b>Credit Limit Worker</b><br>[{technology}]<br>Checks new orders against the credit limit`.
- An interface element names its contract: the OpenAPI document, or the names of its events or commands, formed as the rules of its messaging technology say. The sample names of the template show where the names go, not their form. Operations, fields and schemas belong to the contract, not to the diagram.
- An outside element names its owner: `<b>Customer API</b><br>[REST]<br>Owned by Customers`.
- A yellow note (`shape=note`, `fillColor=#fff2cc`) holds a remark, next to the element it explains, only where the diagram needs one: for example the reason of an agreed decision that needs no ADR, `Call, not event: R-3 needs the current limit.`
- A red note (`shape=note`, `fillColor=#f8cecc`) holds an open question, with its owner.
- Elements inside a context MAY be grouped in a dashed rectangle (`dashed=1`) named after the group.

### Arrows

- Every arrow MUST have a `source` and a `target`: an arrow that is not connected to both elements is decoration.
- An arrow MUST point from the element that starts the access to the element it accesses: caller to API, publisher to topic, subscriber to queue or topic, component to data store. Never the direction of data flow: a listener points to the topic it subscribes to, although the events flow the other way.
- Label each arrow with a verb and, where it matters, the protocol: `calls [HTTPS]`, `publishes`, `subscribes`, `reads/writes [SQL]`.
- A relationship with another context ends at that context's interface: the interface element on the provider's page, the outside element on the consumer's page.

### Context map

- The context map shows every bounded context of the platform as one rectangle, with its name and its `Entities:` and `Capabilities:` lists.
- An entity is listed under the one context that is its system of record. The same name under two contexts is valid only when each context holds its own model of it.
- A capability is listed under the context that owns it.

### ADRs

- An ADR MUST be a Markdown file named `<nnnn>-<problem>.md`, after the problem solved rather than the solution chosen: `0007-credit-limit-check-at-order-time.md`.
- Numbers have four digits, per ADR folder, from `0000`. The next one is the highest number in the folder plus one; gaps stay unused.
- A decision is controversial when real alternatives were weighed, or the same debate keeps coming back. A departure from an architecture rule or a build convention is controversial by definition.
- The decision is visible in the diagram; the ADR captures its rationale. A decision with no ADR goes onto the diagram, with a remark when its reason is not obvious.
- The optional line under the title names the proposer or the decision makers, the feature ID when a feature led to the decision, and the date: `Proposed by Jane Doe for E71-F01, 2026-10-15.`
- An existing ADR keeps its decision. A reversal is a new ADR that names the old one; the architect decides how to mark the old one.
- The commit and the PR that add or change an ADR name its path from the repo root.

### ADR template

Start a new ADR as a copy of the ADR template of the agent context, `.aie-os/templates/architecture/adr.md`, named as "ADRs" above says, and replace every `{placeholder}`. An ADR holds, in this order:

- **Title:** a `#` heading, short, that names the problem solved and the solution found.
- **The line under the title:** optional, as "ADRs" above says.
- **`## Context and Problem Statement`:** two to three sentences, or a short illustrative story, that name the components, connectors or services the decision touches. The most important section: the code shows how and what, never the context. A question is a good form: "How do we …?"
- **`## Considered Options and Trade-offs`:** one item per option, its name in bold and one line on what it is, then its "Good, because …" and "Bad, because …" points.
- **`## Decision Outcome`:** `Chosen option: **"<option>"**, because <justification>.`, then, optionally, what follows from the decision, in directive language, and when to revisit it.
