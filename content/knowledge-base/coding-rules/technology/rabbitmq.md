The rules every service follows when it publishes to or consumes from RabbitMQ, so that every
other service reads its messages the same way. One rule per point, no reasoning.

### Messages

1. **Two kinds** of message exist. An event says what happened in the Bounded Context that
    publishes it, for whoever subscribes. A command asks one Bounded Context to do something.
    The outcome of a command is the events of the context that handled it, never a reply: no
    `reply_to`, no `correlation_id`, no reply message.
2. **The name** of an event MUST be `<entity>_<fact_in_past>.v<n>` in `snake_case`, the fact in
    the past tense (`subscription_created.v1`); the name of a command MUST be
    `<entity>_<verb>.v<n>`, the verb in the imperative (`subscription_create.v1`); the version
    of the payload's shape comes last, after the only dot of the name: the entity and the fact,
    or the entity and the verb, are joined with an underscore. The name MUST be the routing key
    of the message, exact: a binding MUST name one message, never a pattern.
3. **A version**: a change of the payload a consumer could not take as it is (a field removed or
    renamed, a meaning changed) MUST be a new version, for an event and for a command alike, and
    the move to it MUST go consumers first: each consumer binds the new version beside the old
    one; the producer then publishes both, and MUST NOT stop the old one until every queue
    bound to it is bound to the new one; each consumer removes the old handler and its binding
    once the old version no longer arrives. A consumer binds to the versions it understands and
    MUST NOT branch on a version. A message without a consumer in production MAY change in
    place, its producer and consumers rolled out together.
4. **The body** MUST be the envelope as JSON (`content_type: application/json`), persistent:
    `name`, the name of the message; `payload`, an object of plain JSON values; `meta`, an object
    with the context of the publisher: `traceparent` of its span and `request_id` of the request
    that caused the message, when there is one, under those keys whatever header the service
    reads on HTTP. `meta` MUST NOT carry a token or personal data. The envelope carries no kind:
    the queue a message arrives on says whether it is an event or a command.
5. **The payload** MUST hold what a consumer needs to act without calling back: the identifiers
    and the state of the entity, as the fields of the publishing service. The payload of a
    message about an object of a tenant MUST carry the tenant ID, so that a consumer never looks
    the tenant up. It MUST NOT embed an object of another service. A reference to another object
    MUST be a sub-object `{ "id" }`, as in an API request (`"customer": { "id": "CUS-123-456-789" }`),
    never a bare `customer_id`. The payload of an event MUST carry `occurred_at`, the instant of
    the change, set in the transaction that made it: a consumer that needs the time of the fact
    reads it there, never the `timestamp` property, which is the time of the publish. The payload
    of a command is the handling context's contract, documented by it.
6. **The properties** of a message MUST be the standard AMQP ones that identify the instance:
    `message_id` (unique per publish), `timestamp` (seconds since the Unix epoch, as the
    specification defines it), `app_id` (the publishing service, as its telemetry names it)
    and `type` (the name of the message). A consumer that deduplicates or orders MUST read
    them there, never from the payload.

### Topology

1. **The names**: a Bounded Context and each service in it (a context MAY run several) have a
    name in lowercase `snake_case`, fixed in the configuration of the service and never read
    from the environment of a deployment. The name of the context is its part of the contract,
    as fixed as the name of a message: every other context writes it in its configuration of
    consumed events and in the commands it sends. The name of a service is unique in its
    context and no other context's concern. The exchanges derive from the name of the context,
    the queues from both names.
2. **The exchanges**: every context owns two durable exchanges, `<bc>.events`, of type topic,
    where its services publish their events, and `<bc>.commands`, of type direct, where the
    other contexts send it commands. Every service of the context MUST declare both, with the
    same type and arguments, in the init step of its deployment, before its processes start,
    and nowhere else. A publish declares nothing, and no service declares an exchange of
    another context. A consumer MUST check that an exchange exists and bind to it; it MUST NOT
    declare it. A consumer whose exchange does not exist yet MUST retry with a backoff.
3. **The queues**: every service MUST declare two quorum queues (`x-queue-type: quorum`, the
    type RabbitMQ documents for a durable queue, replicated in a cluster, the only one with a
    delivery limit) with no other argument: `<bc>.<service>.inbound_commands`, bound to the
    `<bc>.commands` exchange of its context once per command it handles, and
    `<bc>.<service>.inbound_events`, bound to the `<producer>.events` exchange of each context
    whose events it handles, its own context's included, once per event. One service of a
    context handles a given command: two services bound to the same command name would each
    receive a copy. The type is the one argument that can never change once declared;
    everything else a queue could carry as an argument (dead-lettering, a TTL, a length) MUST
    be set by a policy, which an operator changes without a migration of the broker. A service
    MUST NOT declare or consume a queue of another service, of its context or of another: two
    consumers of one queue compete for its messages.
4. **Every declarer** of an exchange or queue name MUST use the same type, durability and
    arguments. Changing one of them is a migration of the broker: the owner MUST stop its
    consumers, delete the old declaration and declare the new one in its init step before its
    processes start, and MUST say in the change that what the old queue held is lost. A policy
    is not a migration: it applies to the queue as it is.
5. **A binding** outlives the consumer that created it. Removing a consumed message MUST include
    removing the binding of the queue, or its deliveries keep arriving and are rejected.

### Publishing

1. **When**: a service MUST publish after the transaction that produced the message has
    committed (in Django, `transaction.on_commit()`): a rolled-back write announces nothing.
2. **How**: with publisher confirms and a timeout on the connection (see the "Resilience" architecture rules): a broker in
    trouble fails the publish and never holds the request.
3. **When it fails**: a publish that fails after the commit MUST be logged, and the request MUST
    still succeed; the message is lost. A service that cannot lose a message uses a transactional
    outbox (see the "Integration" architecture rules), which publishes each message with the `message_id` it stored:
    a retry of the outbox is a redelivery to the consumers, never a new message.
4. **A command** MUST be sent on the `.commands` exchange of the context it is addressed to,
    never to a service of it by name, with the `mandatory` flag, so that the broker returns a
    command no queue is bound for instead of dropping it; an unroutable command MUST be logged, and the request MUST still
    succeed. A command MUST be idempotent for its handler, as an API request is: a redelivery
    changes nothing. A handler that creates MUST protect its check with a unique constraint on
    what the command identifies, or upsert, since two deliveries of one command MAY be handled
    at once by two replicas. An event nobody subscribes to is dropped by the broker, and that
    is legitimate.

### Consuming

1. **The process**: a service MUST consume each of its two queues in a process of its own, never
    in a thread of the API process and never both queues in one process, so that a slow or
    failing command handler never delays the events, and the reverse. Each process MUST exit
    `0` on `SIGTERM`, after the delivery in flight and with its telemetry flushed, and with a
    non-zero code when consumption stops on its own, so that the platform restarts it. It MUST
    reconnect with a backoff when the broker goes away.
2. **Acknowledgement** MUST be manual, with a prefetch: the prefetch bounds what a crash
    redelivers and lets the replicas of a service share its queue. A delivery MUST be
    acknowledged when its handler returns, and rejected without requeue when anything fails: the
    body is not an envelope, no handler is registered for the routing key, the handler raises. A
    rejected delivery is dropped unless a dead-letter policy applies to the queue.
3. **Redelivery**: a delivery left unacknowledged by a consumer that died is redelivered, so a
    message MAY arrive twice and every consumer MUST write idempotently (see the "Integration" architecture rules): a
    deterministic upsert by the identifier of the publisher for an event; for a command, an
    upsert or a check before a create under a unique constraint on what the command identifies.
4. **Duplicates**: a redelivery, a delivery that outran the consumer timeout or the grace period
    of a deploy, a replay from a dead-letter queue and a retry of an outbox deliver the same
    message again, with the same `message_id`. A sender that retried its own request sends
    another message, with another `message_id`: only the natural key of the write, or the
    `Idempotency-Key` of the API upstream, catches that one. The mechanism follows the write of
    the handler, for an event and for a command alike: a deterministic upsert, or a check before
    a create, under a unique constraint on the natural key of what the message identifies, the
    loser of a race taking the winner's row (the default, and the only one that also survives a
    sender's retry); for a transition, a precondition on the current state, a no-op that
    announces nothing when the state is reached already; where the write has no natural key (a
    counter, a ledger line, a notification, an outbound call), an inbox (next point). A handler
    MUST read `message_id` from the properties of the delivery, never from the payload, and the
    consumer of a service MUST hand it to the handler.
5. **An inbox** is one row per `(queue, message_id)` in a table of the service, inserted in the
    transaction of the handler so that the row and the write commit together or not at all; its
    unique violation MUST be acknowledged as a duplicate, with nothing written, and logged as
    `mq.delivery.duplicate` with the routing key as `operation`. Two deliveries of one message
    handled at once end the same way: the second commit fails on the row. The rows MUST be kept
    a week at least, as a dead-letter queue keeps its messages, and deleted by a job of the
    service. An inbox deduplicates one hop only: what the handler sends on is a new message.
6. **A side effect outside the transaction** of the handler (an outbound call, a message
    published after the commit) is at least once whatever the handler does. An outbound call
    MUST pass `message_id` as the idempotency key of the system it calls when that system takes
    one. A message a handler publishes MUST go through an outbox when its consumers cannot
    deduplicate it by a natural key, so that a redelivered handler never publishes it twice
    under two ids.
7. **Duration**: the connection MUST keep its heartbeat while a handler runs: the handler runs
    off the connection's I/O thread, and its acknowledgement is queued back to that thread. A
    handler on the I/O thread silences the connection, and a dropped connection redelivers the
    message to the same handler, without end. What bounds a handler is then the consumer timeout
    of the broker (30 minutes by default) and the grace period of a deploy, past which the
    delivery is redelivered from the start. Work that may exceed either MUST be recorded as a
    job in its own transaction and acknowledged; another process does the work.
8. **Dead-lettering** MUST be introduced by policy, never as a queue argument, in this order,
    each step enough on its own: a `delivery-limit` on the queues, so that a message that keeps
    failing stops being redelivered; a dead-letter exchange and one bounded dead-letter queue
    per service covering both its queues (`message-ttl` and `max-length` with
    `overflow: drop-head`), declared by the consumer beside its queue, so that an unwatched one
    never grows without bound; an alert on the depth of that queue, named in the operational
    record of the service.
