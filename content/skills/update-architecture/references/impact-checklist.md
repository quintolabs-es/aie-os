# Architecture Impact Checklist

Walk every check against the feature pack and the current architecture: the context map, the relationships between contexts, and the C4 level 2 page and ADRs of each affected context. Answer each check yes, no or unsure, with one line of evidence: a story, a mockup screen, an `R-<n>`, a context map entry, a relationship, a diagram element, an ADR or an architecture rule.

- **Yes:** an adjustment to decide in phase 2.
- **No:** backed by evidence. A no that matches the check's "Ask when" case is a question first.
- **Unsure:** a question. A technical one goes to the developer; a product gap goes to the Product Manager as an open point for the feature pack ([design-dialogue.md](design-dialogue.md)).

The developer agrees every answer. Five agreed no's mean the current architecture supports the feature as it is.

## 1. New bounded context or container

Yes when:

- the feature needs a capability or an entity that no context owns;
- the feature needs a unit that runs or scales on its own and is on no page yet: an API, worker, job, scheduler, consumer or frontend app;
- a quality the feature pack states (volume, response time, availability) is beyond the containers that exist.

Not an impact: a new screen, endpoint or background task inside an existing container.

Ask when: work inside an existing container has its own schedule, load or failure behavior, e.g. a nightly run over every customer.

Questions:

- Does the new work run inside a request the container already serves, or on its own schedule or load?
- Which stated quality would the current containers miss, and what shows it?

Typical change: a new context in the context map and its page, or a new container on the context's page.

## 2. New or changed relationship between contexts

Yes when:

- a story, screen or requirement reads or changes data another context owns, and no relationship to that context exists yet;
- a context starts to publish an event, or to consume one it did not consume before;
- the frontend starts to call a context it did not call before;
- a relationship changes its direction, its mechanism or its consistency, or breaks its consumers.

How to find it: map each entity the feature touches to its owning context, then compare with the relationships between contexts and the arrows on each page.

Not an impact: a new operation or field on an interface that an existing consumer already uses. Its definition is outside the skill.

Ask when: the change alters the meaning or the format of data an existing consumer reads.

Questions:

- Which consumers use this interface today? Does any of them break?
- Does a screen show data its context does not own? Through which interface does it get it?

Typical change: the interface element on the provider's page; the outside element and its arrow, `calls [HTTPS]`, `publishes` or `subscribes`, on the consumer's page.

## 3. Change in a context's responsibility or data ownership

Yes when:

- the feature introduces an entity: one context owns it;
- an entity moves from one context to another;
- a context starts to write data another context owns, or treats its copy as authoritative;
- a context takes on a capability it does not list.

How to find it: compare the entities and capabilities the feature needs with what each context owns in the context map.

Ask when: the same entity name appears under two contexts, a context needs another context's data at once, or a "new entity" may be an attribute of an existing one.

Questions:

- Which context is the system of record of the entity? Is it new, or an attribute of an existing one?
- Does another context keep a copy? Is that copy ever written or treated as authoritative?

Typical change: the entities or capabilities of a context in the context map; an ADR when the owner is disputed.

## 4. New data store or technology

Yes when:

- the feature needs storage, a broker, a cache or a search index that is not on the context's page;
- the feature needs a third-party system that is not on the page;
- a container needs a language, framework or runtime that the page does not show.

How to find it: compare what the feature needs with the bracketed technologies on the context's page.

Ask when: an existing data store may not fit a new access pattern (search, time series, high write volume), or the owner of an external system is unclear.

Questions:

- What must the store do that the current one cannot: a query, a volume, a retention period?
- Does another context already use this third-party system? Through which interface?

Typical change: a data store or container with its `[technology]`, or a third-party system as an outside element; an ADR when real alternatives were weighed.

## 5. Exception to an architecture rule

Yes when the design that supports the feature breaks a MUST or SHOULD of the architecture design rules or the build conventions, for example:

- a context reads another context's database instead of its interface;
- two contexts own or write the same entity;
- a call between contexts where no business invariant needs immediate consistency;
- a retried state change without idempotency;
- a change that breaks an existing version of a public API.

How to find it: check each proposed relationship and owner against the architecture design rules.

Ask when: the developer prefers a call, a shared table or a direct read, or the design retries a state change.

Questions:

- Which requirement needs immediate consistency? Without one, the architecture design rules prefer an event.
- Is the operation retried? What makes it idempotent?

Typical change: an ADR, always: the "ADRs" rules of the architecture standard count an exception as controversial, and the architect decides it in the PR.

## Assessment

Show the assessment in this form, one line per check:

```text
E71-F01 assessment
1. New context or container: no. Customer API and Subscription API serve the card and the order check.
2. Relationship between contexts: yes. R-2 checks orders (Subscriptions) against the limit (Customers); the Subscriptions page has no relationship to Customers.
3. Responsibility or data ownership: unsure. Q1: who calculates the exposure on the credit limit card?
4. Data store or technology: no. The limit is stored with the customer, in the Customers data store.
5. Handbook exception: no.
```

When the developer agrees five no's, the result is one line:

```text
E71-F02: the current architecture supports the feature as it is. The badge on the Customers list shows the credit limit that Customers owns, through the Customer API.
```

## Readiness

Walk this list before the changes are agreed. Raise only what is unmet; each item goes back to the design dialogue or to the artifact that holds its answer.

1. Every yes maps to an agreed change, and every change maps to a yes.
2. Every new or moved entity and capability has one owning context.
3. Every new relationship between contexts goes through the provider's interface, names it, and has a direction, a mechanism (`calls [HTTPS]`, `publishes`, `subscribes`) and the consistency the requirements need.
4. The failure behavior of every new relationship is agreed.
5. Every new container and data store has one responsibility and an agreed technology.
6. Both sides of every relationship change are listed: the provider's interface element and the consumer's outside element.
7. Every controversial decision and every exception to an architecture rule has an agreed ADR outline.
8. Every change supports this feature; existing decisions stay, or a new ADR changes them.
9. No open product gap decides a change.
10. Each interface can be defined without a further architecture decision.
11. The developer explicitly agrees the proposal.
