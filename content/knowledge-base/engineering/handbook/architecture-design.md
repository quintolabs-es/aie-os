# Architecture Design

How a system is structured: slices, boundaries, what is shared, how contexts are distributed and integrated. It applies to architecture work and to the code that implements it.

Turn principles into actionable architectural guidance through MUST, SHOULD, and MAY statements. Include a statement when it defines a concrete architectural expectation; not when it is only a general principle or preference.

Add a topic heading only once it has real rules under it.

## Vertical Slice Architecture

- Application code MUST be organized primarily by feature or capability folders. Each folder should contain the code needed to implement that capability end to end.
- Feature-specific code MUST NOT be organized primarily by horizontal technical layers shared across the application. Avoid top-level structures such as `controllers/`, `services/`, and `repositories/` when they split one feature across the codebase.
- Slices MUST NOT be required to follow the same internal structure or layering. A simple CRUD slice may only need a handler and repository, while a complex slice may require application services, domain services, aggregates, or other layers.
- Each slice SHOULD use the simplest internal structure that satisfies its needs. Add layers only when they solve a concrete problem in that slice.

## Shared Services and Dependencies

- Feature-agnostic capabilities SHOULD be placed in shared services, libraries, or dependencies when they are needed by multiple slices. Examples include logging, authentication, persistence infrastructure, messaging, or external service clients.
- Feature-specific behavior MUST NOT be moved into shared components only to remove duplication. Keep behavior that belongs to one capability inside that slice, even when similar code exists elsewhere.
- Shared components SHOULD be kept free of feature-specific semantics. Shared code should provide generic capabilities without knowing which feature is consuming them.
- Authentication, authorization and observability MUST be implemented once, in the shared code of the service, never per feature, and MUST behave the same in every service, as "API Conventions", "Observability" and the logging rules define them.

## Domain Boundaries

- Distributed system boundaries MUST be defined around bounded contexts or other explicit domain boundaries. Each boundary should represent a cohesive area of the domain with clear responsibilities and language.
- Ownership of domain behavior and data MUST be clearly assigned to a bounded context. The same business concept should not be independently owned and mutated by multiple contexts.
- Systems MUST NOT be split primarily by technical responsibility such as API, persistence, or background processing. Technical components that implement the same domain capability should remain within the same domain boundary.
- A bounded context SHOULD expose one API. Its background jobs, scheduled or long-running, and its message consumers belong to the same context.

## Distribution

- Components SHOULD be distributed when a domain boundary benefits from independent ownership, evolution, scaling, reliability, or deployment. A bounded context does not need to become a separate process or service merely because the boundary exists.
- Service size or a target number of services MUST NOT be used as an architectural goal. Distribution should follow domain needs, not an arbitrary definition of a microservice.
- Deployment boundaries SHOULD be kept aligned with domain boundaries when components are distributed. Avoid deployments that combine unrelated contexts or split one cohesive context across multiple independently evolving services without a concrete reason.
- A bounded context SHOULD live in one repository. It MAY be split across repositories when its complexity grows and the parts can evolve independently.
- A bounded context SHOULD be packaged as one deployable unit; its API, background jobs and message consumers run from it with different start commands.

## Contracts Between Contexts

- Bounded contexts MUST be integrated through explicit contracts. Use APIs, events, or messages rather than reaching into another context's internal implementation.
- Domain models MUST NOT be shared across bounded contexts. Each context may represent the same real-world concept differently according to its own needs.
- A context MUST NOT depend directly on another context's internal database schema or persistence model. Access another context's data through its published contract.
- External contracts SHOULD be translated into the receiving context's own domain model at the boundary. Do not allow another context's terminology or model to leak through the application.

## Data and Consistency

- Each persisted entity MUST have a single system of record, and that ownership MUST align with the owning bounded context. Other contexts SHOULD NOT keep a copy of it unless calling the owner cannot meet the need; a copy SHOULD be filled from the owner's events and MUST NOT be treated as authoritative or written to.
- Asynchronous integration SHOULD be preferred when immediate consistency across contexts is not required. Events allow contexts to evolve and operate with less runtime coupling.
- Consistency requirements across bounded contexts MUST be made explicit. Use synchronous coordination only when the business invariant genuinely requires it.

## Integration

- Retryable state-changing operations MUST be idempotent.
- Idempotency SHOULD be achieved via a client-supplied idempotency key, deduplicated by the server; other mechanisms (e.g. deterministic upserts, natural-key dedup) MAY be used instead where they already guarantee idempotency. A consumer of a message deduplicates by the natural key of its write first, and by the identifier of the message only where the write has no natural key.
- A transactional outbox MAY be used where losing a message after commit is not acceptable; it is not required by default. An outbox MUST publish each message with the `message_id` it stored, so that its retries are redeliveries to the consumers.
- One component of a product MUST own its webhooks: the catalog of Event Types, the Webhooks and their Deliveries. It SHOULD be a bounded context of its own when the size of the product justifies one. Another context MUST NOT send a webhook: it publishes a domain event, and the webhook component turns it into an Event. The contract of the Events is in "Webhook Conventions" of the build conventions.
- The webhook component MUST build each Event from a domain event it reacts to, translated at its boundary, and MUST NOT call the owner of the object to build it. The domain event carries what the Event needs: the references of its objects, the instant of the fact and a unique ID. When an Event needs data that the domain event lacks, the owner adds it to its event.
- An Event MUST carry the references of its objects only, never their state, personal data or amounts: the receiver reads the state through the API.
