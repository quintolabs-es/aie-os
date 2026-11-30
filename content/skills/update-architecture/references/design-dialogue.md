# Design Dialogue

Guidelines for updating the architecture. How to work with the developer (play back, ask, challenge, checkpoints) is in [collaboration.md](collaboration.md). This file holds what is specific to architecture.

"Architecture rules" below are the rules in the "Architecture" section of the agent context, named by their topic, e.g. "Domain Boundaries" or "Solution Architecture".

## The boundary

The skill works on architecture: bounded contexts, containers, their responsibilities and the relationships between them, data ownership, technology and ADRs. A container is the C4 level 2 term for a unit that runs on its own, e.g. an API, a worker or a consumer; the "Solution Architecture" rules draw it as a component. Each relationship names the API, command or event that carries it. The definition of that interface (operations, fields, schemas, status codes) stays outside the skill.

When the conversation turns to an interface definition or to implementation, capture what the architecture needs from it:

| Said in the conversation | Captured in the architecture |
|---|---|
| "Add a `credit_limit` column to the customers table." | Customers owns the credit limit: context map, Customers capabilities. |
| "`GET /customers/{id}/credit-limit` returns amount and currency." | Subscription API calls Customer API (`calls [HTTPS]`): an outside element and its arrow on the Subscriptions page. |
| "`CreditLimitChanged` carries `customer_id`, `amount` and `currency`." | `customer_credit_limit_changed.v1`: Customers publishes it on its events topic (interface element); Subscriptions subscribes to that topic (outside element, `subscribes`). |
| "Retry the call three times, 200 ms apart." | Failure behavior agreed: the order fails with a visible error when Customers does not answer. A remark when the reason is not obvious. |

## Depth

- Go deep only on the checks answered yes. Say in one line which areas were skipped.
- Ask only what changes an owner, a container, a relationship, a technology or an ADR.
- At most 3 design questions per round: each one carries options and trade-offs, which take time to weigh.

## Impact order

Settle the hardest to undo first:

1. Ownership and boundaries: the owning context of each new or moved entity and capability; a new context or container.
2. Relationships between contexts: call, command or event, direction, the consistency the requirements need, a change that breaks consumers.
3. Data stores, technologies and third-party systems.
4. Failure behavior and the qualities the feature pack states.
5. Placement, names and labels. Take them from the "Solution Architecture" rules and the terms of the feature pack, and show them in the proposal.

## Design areas

For each yes, settle the areas it touches. The evidence is in the feature pack (stories, mockup screens, `R-<n>`), the current architecture, and the principles and architecture rules of the agent context.

| Area | What to settle | Rule to check | Typical options |
|---|---|---|---|
| Ownership | One system of record per entity; the owner of each capability | Architecture rules: Domain Boundaries, Data and Consistency | An existing context owns it; a new context; a read copy in the consumer, fed by the owner |
| Consistency | Which requirement needs another context to see a change at once | Architecture rules: Data and Consistency | Eventual, through an event; immediate, through a call |
| Relationship | Call, command or event, direction, through the provider's interface | Architecture rules: Contracts Between Contexts | `calls [HTTPS]` to the provider's API; an event the provider publishes and the consumer subscribes to; a command the consumer sends to the provider |
| Failure behavior | Provider down; event lost, duplicated or out of order; retries | Architecture rules: Resilience, Integration | Timeout and a visible error; retry with an idempotency key; compensation |
| Deployment boundary | A new container, or a module of an existing one | Architecture rules: Distribution | Module in the existing container; new API, worker, job or consumer |
| Technology | Language, framework, data store, broker, third-party system | The technologies on the context's page; principle "Stay cloud agnostic" | A technology the context already runs; a new one with an ADR |
| Qualities | Volume, response time, availability stated in the feature pack | Principle "Tie non-functional targets to the core promise" | The existing containers meet it; a separate scaling unit; a read model |

## Options

Give each design question its real options, their trade-offs and a recommendation with its evidence:

```text
Q2, check 2: how Subscriptions gets the credit limit to check a new order (R-2).
1. Subscription API calls Customer API when it saves an order.
   Good: every order sees the current limit, as R-3 requires.
   Bad: saving an order fails while Customers is down; needs a timeout and a clear error.
2. Customers publishes customer_credit_limit_changed.v1; Subscriptions subscribes and keeps a read copy.
   Good: no runtime coupling; the architecture rules prefer events between contexts.
   Bad: an order saved right after a change can use the old limit, against R-3.
Recommended: 1. R-3 is a business invariant that needs the current limit, the case where the architecture rules accept a call.
```

When the evidence leaves one option, state it with its evidence and ask for agreement.

## Challenge examples

| Trigger | Evidence to cite | Simpler alternative |
|---|---|---|
| A new container | Architecture rules, Distribution: a separate deployable for independent ownership, evolution, scaling, reliability or deployment | A module or background task in the existing container |
| A call between contexts | Architecture rules: synchronous coordination only for a business invariant | An event, and the requirement that tolerates the delay |
| Two contexts write the same entity, or a copy treated as authoritative | Architecture rules: one system of record per entity | One owner; the others keep a read copy fed by events |
| A read of another context's database | Architecture rules: another context's data comes through its contract | The provider's API or event |
| A new technology, data store or broker | The technologies on the page; principle "Stay cloud agnostic" | A technology the context already runs; a managed service behind a portable interface |
| A retried state change | Architecture rules, Integration: retryable state changes are idempotent | An idempotency key; a deterministic upsert |
| A change that breaks consumers of an interface | Architecture rules, API Design: an existing version keeps working | An additive change; a new version |
| An element for a later feature | The smallest change that supports this feature | The later feature adds it |
| Cleanup of unrelated diagram parts | The architect reviews the diff | A separate change |
| Only the provider's page changes | "Solution Architecture" rules: a page shows the outside elements its context accesses | Add the outside element and its arrow on the consumer's page |

Example:

```text
The developer proposes a Credit Limit Worker. Architecture rules, Distribution: a separate
deployable needs independent ownership, evolution, scaling, reliability or deployment. Saving
a limit (US-71-10) is one request to the Customer API. What needs its own scaling or schedule?
If nothing, it stays in the Customer API.
```

## Where a decision is recorded

Propose where each decision is recorded, as "ADRs" of the "Solution Architecture" rules says: the diagram, a remark next to the element, or an ADR. Propose an ADR for every controversial decision, as that section defines it; the developer agrees.

During the conversation, agreed and open items live in the checkpoints. Open items keep their `Q<n>` until answered.

## ADR outline

- Agree before writing: the problem as a question, the decision drivers, the options with their trade-offs, the chosen option, when to revisit it.
- The drivers go into "Context and Problem Statement" of the ADR template; the revisit point into the optional last line of "Decision Outcome".
- For an exception to an architecture rule, a disputed owner, the reversal of an ADR, a new bounded context or a technology new to the platform, suggest that the developer brings the architect in before writing. The architect still approves in the PR.

## Product gaps

A gap in the feature pack that decides an architecture choice belongs to the Product Manager. The skill reads the pack and writes only in the architecture, so it drafts the gap as an open point for the developer to pass on:

```text
Open point for the E71-F01 feature pack:
- Does a lowered credit limit also stop orders already accepted and not yet completed? Owner: Product Manager.
Why it matters: if yes, Subscriptions re-checks accepted orders when a limit drops.
Options: a) only new orders, b) also accepted orders not yet completed.
```

The changes the gap decides wait for the answer in the feature pack; the rest goes on. Run the skill again once the pack holds the answer.
