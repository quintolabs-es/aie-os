# Build Conventions

How services are built: their APIs, their events, their data, and the cross-cutting conventions every service follows. It applies to code and to the contracts the architecture decides.

Turn principles into actionable architectural guidance through MUST, SHOULD, and MAY statements. Include a statement when it defines a concrete architectural expectation; not when it is only a general principle or preference.

Add a topic heading only once it has real rules under it.

## API Design

- Every API a bounded context exposes is public by default and MUST be versioned. Changes MUST be backward compatible; a new version MUST be introduced only when a breaking change cannot be avoided.
- APIs SHOULD return structured error responses with a machine-readable code, a human-readable message, and enough context to act on without contacting support.
- Pagination MUST be used for any list endpoint that can return an unbounded number of results.

## API Conventions

The rules every service follows, so that its public REST API looks and behaves like
every other one's. One API serves every caller: the web UI of the product, the integrations of its
customers, agents, and the other services of the platform. This section is written for coding
agents and reviewers: one rule per point, no reasoning. A rule that gets in the way is changed by
a pull request with a proposal, not worked around.

### Paths

1. **Path**: a public path MUST be `/v<n>/<service>/<resource>`, for example
    `/v1/customers/customers`. `v<n>` is the major version of the service's API and MUST be in the
    path from the first version on. A breaking change MUST be a new version and MUST NOT change the
    old one.
2. **Resources** MUST be plural, lower-case, hyphenated nouns (`buyers-of-record`). Behaviour MUST
    live in the HTTP verb and MUST NOT be in the path. A single object that belongs to no
    collection, the settings of a context for example, MUST be a singular noun (`preferences`)
    with `GET` and `PUT`.
3. **A nested collection** `/customers/{id}/buyers-of-record` MUST list the children of one parent
    and MUST equal the top-level collection filtered by the parent.

### Identifiers

1. **`id`** MUST be a string set by the server, unique and stable for the life of the object, and
    MUST NOT be a database key. It MUST be the only way to address an object in a path or in a
    reference.
2. **The format of `id`** MUST be `<PREFIX>-<digits>` (`CUS-123-456-789`): one prefix per object
    type, declared by the owning service and never reused, and random digits of a fixed width per
    type.
3. **`external_id`** is the identifier of the object in the client's own system. There MUST be at most
    one per object, set by the client, at most 255 characters, trimmed, case kept, and unique among
    the objects of the same type in the tenant; `null` MUST clear it. A duplicate MUST answer
    `409 CONFLICT_001` with the `id` of the existing object in `params`. A collection that carries
    it MUST filter by it with an exact match.
4. **An entry of a platform catalog** (an Event Type, for example) is defined by the platform, is
    the same for every tenant and changes only with a release. It MUST be identified by a
    stable `name` and MUST NOT have an `id`. A reference to it is its `name`, a string.

### Verbs

1. **`GET`** MUST read one object or list a collection and MUST NOT change anything.
2. **`POST`** on a collection MUST create an object and answer `201`, a `Location` header with the
    path of the new object, and the object in the body.
3. **`PUT`** on an object MUST update it partially and answer `200` with the object: omitted
    fields stay, a field sent as `null` is reset, a nested object or a list is replaced whole, `{}`
    changes nothing, except `custom_attributes` (see "Custom attributes"). `PATCH` MUST NOT be
    offered.
4. **Read-only fields** (`id`, `events`, server-computed values) MAY be sent in a `PUT` with their
    current value, so that a client can send a `GET` response back with one change; a different
    value MUST answer `400 VAL_001`. A field the resource does not have MUST answer `400 VAL_001`
    too, naming the field.
5. **`DELETE`** on an object MUST answer `204` with no body. An object that has to stay traceable
    after its end of life MUST get an action (`archive`, `close`) instead of, or in addition to,
    `DELETE`.
6. **Every response** MUST be the full representation of the object, after a `PUT` and after an
    action too. An `id` in a request body MUST match the path.
7. **State transitions** that CRUD cannot express MUST be `POST /<resource>/{id}/<verb>`
    (`.../SUB-1/suspend`): the body is optional, the response is the object, and a transition not
    allowed from the current state MUST answer `409 CONFLICT_002`. A transition MUST NOT be added
    for what is a resource (`schedule-task` is `POST /tasks`) or a field (`change-password` is a
    `PUT`).
8. **Bulk** operations MUST be a body `{ "<resource>": [ ... ] }` on `POST`, `PUT` or `DELETE` of a
    collection, the list named after the resource as in a collection response, with at most 100
    items, applied in one transaction: one failing item MUST fail all with `400` and the path of
    the item in `params` (`"customers.2.name": "This field is required."`).

### Collections

1. **A collection** MUST answer `200` with an object that holds the page as a list named after the
    resource in `snake_case` (`{ "customers": [ ... ] }`, `{ "buyers_of_record": [ ... ] }`), on
    every page, the empty one included, and `Content-Range: items <first>-<last>/<total>`,
    zero-based and inclusive:
    `items 100-199/312` is the second page of 100 out of 312. A collection documented as large MAY
    answer `*` for the total.
2. **Paging** MUST be `limit` (default 100, maximum 1000) and `offset` (default 0). A `limit` above
    the maximum MUST answer `400 VAL_001` and MUST NOT return a shorter page. The default order
    MUST be documented per collection, and the `id` MUST be the final tie-breaker, so that paging
    is stable.
3. **Filtering and sorting**, where a collection offers them, MUST use one query syntax in the
    query string for the whole API, documented once: equality, AND, a nested field reached with a
    dot (`customer.id`), a sort over several fields with a descending marker, and a fixed set of
    comparison, pattern and membership operators. A collection SHOULD implement only the filters
    and the ordering its use cases need, and MUST list them in its API description. A filterable
    field MUST always be present in the representation, except a key of `custom_attributes` (see
    "Custom attributes"). An invalid expression MUST answer `400 VAL_003`. An unknown value MUST
    NOT be an error: it is a value no object has, so equality and membership find no object and
    their negations find every object.

### Fields

1. **Names** MUST be `snake_case`, in English. An enumeration MUST be a string
    (`"status": "active"`), never a number. A property MUST have one type, plus `null` where
    allowed, except a value of `custom_attributes` (see "Custom attributes"). Related properties
    MUST sit in a sub-object (`address`, `price`), not in prefixed flat fields.
2. **Money** MUST be a JSON number with a separate `currency` field:
    `{ "amount": 101.25, "currency": "EUR" }`, exact, as the "Decimal Numbers" section defines
    it.
3. **A reference to another object** MUST be a sub-object `{ "id", "name" }`, never a bare
    `customer_id` and never the whole object; in a request it MUST be `{ "id" }`.
4. **Input strings** MUST be trimmed before validation, and an optional string that is empty after
    trimming MUST be stored as no value. A field without a value MUST be omitted from the response,
    not sent as `null`.
5. **Time** MUST be RFC 3339 in UTC with `Z` (`2026-10-08T09:31:58Z`); any offset MUST be accepted
    on input and stored in UTC. A date MUST be `YYYY-MM-DD`. An epoch number MUST NOT be used.
    `<verb>_at` is an instant and `<what>_date` a calendar date, as the "Dates and Time"
    section defines them.
6. **`events`** is the shape for "when and by whom": an object that exposes its creation or its
    last change MUST do it as
    `"events": { "created": { "at", "by": { "id", "name" } }, "updated": { "at", "by" } }`,
    where `by` is absent for a change by the system and a lifecycle adds its own types
    (`activated`, `suspended`). The shape MUST NOT vary; an object MAY omit `events`.

### Custom attributes

A tenant declares its own fields for an object type, and the context that owns the object holds
their values.

1. **The map**: the values MUST be one field of the object, `custom_attributes`, a map from the
    key of a declaration to its value, on every operation of the resource. A value MUST be a
    string or an exact JSON number, as the declaration of its key fixes; the OpenAPI document
    types it `oneOf [string, number]`, and its description says that the declaration of the key
    fixes the type.
2. **`PUT`** MUST merge the map per key: a key with a value sets it, a key sent as `null` clears
    it, and an omitted key keeps its value, so that a client can send a `GET` response back.
3. **A read** MUST leave out a key without a value, and the map when no key has one. A collection
    that filters or sorts by a key MUST name it `custom_attributes.<key>` in the query syntax.

### Bodies

1. **Bodies** MUST be JSON in UTF-8, and every response MUST carry
    `Content-Type: application/json`. A request body of another type MUST answer `415`, an
    `Accept` header that excludes JSON `406`, and a body that is not valid JSON `400 VAL_002`.
2. **A body** MUST be a JSON object, never a bare JSON array: a list MUST be a named field of an
    object, in a response and in a request.
3. **`Idempotency-Key`** MUST be accepted on every creating `POST`: the client sends a UUID, and
    the server MUST keep the response under the key for 24 hours per tenant and answer it again,
    with `Idempotency-Replayed: true`, to the same key with the same body. The same key with
    another body MUST answer `422 VAL_004`; a repeat while the first request is still running MUST
    answer `409 CONFLICT_003`. Without the header, a retried create can duplicate the object.
    The object and its stored response MUST be committed in one transaction, so that a request
    that dies leaves neither behind. A key still marked running after the request timeout belongs
    to a request that died: the next request with the key MUST take it over, not get
    `409 CONFLICT_003` until the key expires. Expired keys MUST be deleted.

### Errors

1. **Every error** MUST be `{ "error_code", "errors", "params", "request_id" }` with the matching
    HTTP status. `error_code` is the stable code clients branch on; `errors` is a list of English
    messages; `params` is machine-readable context (on a validation error every field path with
    its message, on a conflict the identifiers involved); `request_id` is the request ID
    of the logging rules, the same value as the `X-Request-Id` header.
    Every response MUST return that header, and every log line and downstream call MUST carry it.
2. **Messages** MUST be actionable: they say what happened and what the caller can do, so that
    nobody has to ask support what an error means, for example
    `"External ID crm-2214 is already used by CUS-123-456-789: use another value or update that customer."`
3. **Codes** MUST be `{PREFIX}_{NUMBER}` and MUST NOT change meaning. The generic codes below MUST be
    the same in every service; the business rules of a context MUST use its own prefix (`CUS`,
    `SUB`, `CAT`, `INV`) from `001`, declared in its API description.

| Code | HTTP | Meaning | `params` |
| --- | --- | --- | --- |
| `AUTH_001` | 401 | No authentication context | |
| `AUTH_002` | 401 | The authentication context is invalid or expired | |
| `PERM_001` | 403 | No right to the operation on the resource | |
| `NF_001` | 404 | The resource does not exist, or is not visible to the caller | |
| `VAL_001` | 400 | Invalid input: a field is missing, unknown, malformed or out of range | field paths with messages |
| `VAL_002` | 400 | The body cannot be parsed | |
| `VAL_003` | 400 | The query expression is invalid | `expression` |
| `VAL_004` | 422 | `Idempotency-Key` reused with another body | `idempotency_key` |
| `CONFLICT_001` | 409 | An object with the same natural key exists | the key, the `id` of the existing object |
| `CONFLICT_002` | 409 | The transition is not allowed from the current state | `status`, `action` |
| `CONFLICT_003` | 409 | A request with the same `Idempotency-Key` is still running | `idempotency_key` |
| `RATE_001` | 429 | Too many requests | `retry_after` |
| `SYS_001` | 500 | Internal error | |
| `SYS_002` | 503 | The service is unavailable, retry later | `retry_after` |

### Contract and operations

1. **The contract** MUST be the OpenAPI document generated from the code and MUST NOT be written by
    hand. Every operation MUST document its summary, request, responses and error codes; every
    collection MUST list its filterable and sortable fields and its default order.
2. **`_health/`** MUST be served by every service. It MUST answer `200` when the service can serve
    requests, MUST NOT require authentication, and is not part of the versioned contract.

## Webhook Conventions

The rules every product follows when it announces Events to systems outside it through webhooks,
so that a receiver integrates every product the same way. Written as "API Conventions" is: one
rule per point, no reasoning. Who sends the Events and where they come from is in "Integration"
of the architecture design rules. The engine that sends, the retry schedule, the timeouts, the
retention and the delivery log are decisions of each product.

1. **Standard Webhooks**: every Delivery attempt MUST follow
    [Standard Webhooks](https://www.standardwebhooks.com) 1.0: its headers (`webhook-id`,
    `webhook-timestamp`, `webhook-signature`), its signature, its retries and what counts as a
    success. The headers follow the specification as they are, `webhook-timestamp` in seconds
    since the Unix epoch included: they are signed, and the libraries of the specification read
    them. The body differs from it in one place only: it names the instant of the fact
    `occurred_at`, not `timestamp`, as "Dates and Time" names an instant. Any other difference
    MUST be named in an ADR.
2. **The names**: an Event Type is the kind of Event (`customer.created`); an Event is one
    occurrence of it; a Webhook is what a tenant registers, an HTTPS address and the Event
    Types it selects; a Delivery is one Event sent to one Webhook, made of Delivery attempts, the
    HTTP requests. A product MUST use these names in its API, its agent tools, its code and its
    documentation.
3. **An Event Type** MUST be named `<object>.<fact_in_past>` in `snake_case`, the fact in the
    past tense (`credit_limit.reached`, `customer.created`), the object in the singular. It is an
    entry of a platform catalog (see "Identifiers"): identified by its name, never by an `id`.
4. **The body** of an Event MUST be `{ "type", "occurred_at", "data" }`: `type`, the name of the
    Event Type; `occurred_at`, the instant of the fact, the same on every attempt; `data`, a
    reference `{ "id" }` to the object of the Event Type and one to each object it belongs to,
    each under the name of its object:

    ```http
    POST /hooks HTTP/1.1
    Content-Type: application/json
    webhook-id: 6f1c2a9e-4b7d-5e3a-9c21-8d4f0b7e2a13
    webhook-timestamp: 1765791118
    webhook-signature: v1,K5oZfzN95Z9UVu1EsfQmfVNQhnkZ2pj9o9NDN/H/pI4=

    {
      "type": "subscription.activated",
      "occurred_at": "2026-12-15T09:31:58Z",
      "data": {
        "subscription": { "id": "SUB-123-456-789" },
        "customer": { "id": "CUS-123-456-789" }
      }
    }
    ```

5. **The event ID**, `webhook-id`, MUST be derived from the unique ID of the domain event the
    Event comes from (a UUID v5 of it, for example), so that a redelivery or a replay of that
    domain event never makes a second Event. It is the same on every attempt, and the receiver
    deduplicates by it.
6. **A version**: a field added to `data` or an Event Type added to the catalog is not a
    breaking change and is made in place; a receiver MUST ignore the fields and the Event Types it
    does not know, and the contract says so. A breaking change (a field removed or renamed, a
    meaning changed) MUST be a new Event Type, `<object>.<fact_in_past>.v2`, published beside the
    old one until no Webhook selects the old one; a name without a suffix is version 1. A new
    version of a domain event does not change the Event Type: the webhook component absorbs it.
7. **The contract**: every Event Type MUST be declared in the `webhooks` section of the OpenAPI
    document of the service that sends it, with the schema of its `data` and an example.
8. **A Webhook** MUST be a resource of the API of that service, `/webhooks`, as "API
    Conventions" defines a resource: its HTTPS address and the names of the Event Types it
    selects.
9. **The signing secret**: each Webhook MUST have its own. The API MUST answer it only in the
    response that creates or rotates it, and it MUST be kept only where the sender keeps it, never
    in an idempotency record, a log or a trace: a replay of a keyed create reads it from there
    again. That operation MUST NOT be an agent tool, so that the secret reaches a person, not a
    model.
10. **A failed Delivery attempt** MUST be retried with the same `webhook-id` and the same body.
    After a finite number of attempts, the Delivery ends delivered or failed.
11. **The address** of a Webhook comes from outside the trust boundary: the sender MUST refuse a
    private, loopback, link-local, cluster or metadata address at every Delivery attempt, after
    resolving the name, not only when the Webhook is saved, and only the process that sends MUST
    have egress to the internet.

## Persistence

- Each bounded context MUST own one database, and all its components MUST use the same domain model in it.
- Schema changes MUST be backward-compatible with the currently deployed consumers at the moment of rollout (expand/contract, not lockstep).
- Destructive data operations (deletes, bulk updates) SHOULD be soft first, with hard deletion as a separate, deliberate step.

## Multi-tenancy

For a platform that serves several tenants. A tenant is a customer of the platform whose data is isolated from the data of every other tenant; the credential of a call identifies its tenant.

- Every tenant-owned object MUST carry the ID of its tenant, and its indexes MUST start with it.
- Every read and write of tenant-owned data MUST be scoped to the tenant of the caller in the service, never only in the view or the client. An object of another tenant MUST answer as one that does not exist (`404 NF_001`).
- A message about a tenant-owned object MUST carry the tenant ID in its payload, so that a consumer never looks the tenant up.
- Every endpoint MUST be tested with a request for an object of another tenant, which answers `404`, and every list with objects of another tenant, which it never returns.
- A tenant ID MUST NOT be attached to logs, traces or metrics automatically. An opaque reference to a tenant needs a documented support or security purpose, a schema review and an access and retention policy, and MUST NOT become a metric dimension.

## Dates and Time

A time value is one of two kinds, chosen by what it means: an instant, a point on the timeline
(`created_at`), or a calendar date, a day with a business meaning (`contract_effective_date`).
There is no third shape: no date-time at midnight for a date, no date for an instant, no epoch
number, no string in another format.

1. **An instant** MUST be stored in UTC, exchanged in the API and in payloads as RFC 3339 in UTC
    with `Z` (`2026-10-08T09:31:58Z`; any offset accepted on input), and displayed in the viewer's
    time zone, the browser's. Its field name ends in `_at`.
2. **A calendar date** MUST be stored as a date, not as a date-time, exchanged as `YYYY-MM-DD`,
    and displayed as it is: no time, no time zone, the year, month and day never change. Its field
    name ends in `_date`.
3. **From an instant to a date, once.** A date that is born from an instant MUST be derived by a
    rule written in the definition of the attribute: which instant, read in which time zone (the
    zone of the contract, of the tenant, the viewer's browser, or UTC). The rule is
    deterministic: the same instant always gives the same date. The derivation happens when the
    fact is recorded; from then on the date is a value that no time zone, of a server, of a viewer
    or of another service, MUST change, and it crosses every boundary as `YYYY-MM-DD`. The model
    is a birth date: read once in the zone of the place of birth, the same everywhere afterwards,
    whatever the calendar said elsewhere at that moment.
4. **A time zone** MUST be an IANA identifier (`Europe/Madrid`), never an offset or an
    abbreviation; a zone that belongs to an object is stored with it.
5. **Arithmetic.** A date moves in calendar units (12 months from `2026-06-10` end on
    `2027-06-09`), an instant in durations. A day is not 24 hours, and it does not always begin at
    00:00: a clock change at midnight skips it (in `America/Sao_Paulo`, 2018-11-04 began at 01:00).
    The instant where a day begins or ends in a zone MUST come from the date-time library of the
    platform, never from a midnight written by hand or 24 hours added to the previous one. An
    instant and a date are compared only through the date's derivation rule.
6. **A future local time** (09:00 in `Europe/Madrid` on the day of the renewal) MUST be stored as
    its date, its time of day (`HH:MM:SS`) and its zone, three values with the rules above, never
    as an instant computed up front: the rules of a zone change, and an instant computed before its
    day is wrong when they do. It becomes an instant when it is due.

A business date never comes from the clock of the server, a "today" read in a zone nobody chose,
but from an instant read in the zone of the rule. A filter by day on an instant field takes instant
bounds from the caller; the service does not pick a zone. In the browser a date is shown and edited
as the `YYYY-MM-DD` it is, never through an instant; a date picker gives and takes it unchanged:
that is the rule of a date born in the browser, the viewer's zone. A "today" filter on an instant
field sends instant bounds computed in the viewer's zone.

Tests: a derivation rule is tested with an instant near midnight, where the day in the rule's zone
differs from the day in UTC; tests that render dates run in a non-UTC zone at least once.

## Decimal Numbers

A decimal number is a value whose digits are its meaning: an amount of money, a price, a rate, a
quantity with a fraction. A binary floating-point number (a Python `float`, a JavaScript
`number`, PostgreSQL `double precision`) keeps about 15 significant digits and holds most decimal
fractions only approximately (`0.1`), so it is never the type of a decimal number. A price below
10^10 with 6 decimals has 16 significant digits: read as a float, `9999999999.999999` becomes
`9999999999.999998`.

1. **Exact from end to end.** A decimal number MUST be held in a decimal type (Python `Decimal`,
    PostgreSQL `numeric`, a decimal library in the browser) from the moment it is read to the
    moment it is written: parsed from a body, validated, stored, computed and rendered without
    passing through a binary float. A float MUST NOT be its type in code, in a column or in a
    conversion on the way.
2. **In JSON** a decimal number is a JSON number (`"amount": 101.25`), which is exact as text. Its
    reader MUST read it as a decimal and its writer MUST write the digits of the decimal. The
    default JSON readers and writers of the platform (Python's `json`, Django REST framework,
    Django's `JSONField`, `JSON.parse`) go through a binary float, and MUST be configured or
    replaced wherever a decimal number crosses them, the clients of a service included.
3. **Range and decimals are contract.** Every decimal field MUST document its range and its
    number of decimals (`minimum`, `exclusiveMaximum`, "at most 6 decimals"). A value outside
    them MUST answer `400 VAL_001`; it MUST NOT be rounded or truncated to fit.
4. **Rounding** of money MUST happen only where a business rule says so (an invoice line, a tax),
    in decimal arithmetic, to the decimals and with the rounding mode the rule names (half-up,
    half-even), never in the default context of a library.

Tests: each decimal field is sent at the top of its range with all its decimals, and read back
unchanged from the response and from a later read.

## Security

- Secrets MUST NOT be committed to source control; they MUST be sourced from a secrets manager or environment configuration at runtime.
- Authorization checks MUST be enforced server-side, regardless of any client-side checks.
- Inbound data crossing a trust boundary (external API, user input, third-party webhook) MUST be validated before use.

## Observability

The shared capture, correlation, delivery and extension rules are in the universal logging
rules; they apply across runtimes. Keep operation/event semantics with the feature and
adapter/exporter setup in shared infrastructure.

- Services MUST emit structured logs (not plain text) for request/operation boundaries.
- Errors that are caught and handled MUST still be logged with enough context to diagnose without reproducing.
- Every externally callable operation SHOULD have a metric or trace span covering its success/failure and latency.

## Resilience

- Calls to external dependencies MUST have a timeout; unbounded waits are not allowed.
- Non-idempotent external calls SHOULD NOT be retried automatically without an idempotency mechanism (see Integration section above).
- A dependency failure MUST degrade the calling system gracefully (explicit fallback or fail-fast) rather than cascading silently.

## Configuration

- Required configuration MUST be validated at startup; the process MUST fail fast on missing/invalid config rather than failing later at first use.
- Environment-specific values (URLs, credentials, feature flags) MUST NOT be hardcoded; they MUST come from environment-aware configuration.
