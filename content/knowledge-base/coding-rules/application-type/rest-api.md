Adds to the API rules: select `api` with `rest-api`.

Transport-level rules for any HTTP API, independent of the framework implementing it.

### Contract

- Public paths are versioned and service-scoped: `/v<n>/<service>/<resource>`. The full set of
  rules is in "API Conventions" below.
- Resources are plural nouns, apart from a single object that belongs to no collection, e.g. the settings of a context, which is a singular noun. Behavior lives in the HTTP method, not in the path.
- The API contract is generated from the code (OpenAPI), never hand-maintained alongside it.
- Treat the published contract as a product. A breaking change forces unplanned work on every consumer — version it deliberately.

### Requests and responses

- Filtering, sorting, and pagination use one query syntax across the API. Do not invent per-endpoint query parameters for them.
- Every list endpoint is paginated. There is no unbounded list.
- Errors return a structured body with a stable machine-readable code, not just a message string. The code is part of the contract.
- Validate at the edge and reject early. A handler should never receive unvalidated input.

### Operations

- Expose a `_health/` endpoint that checks liveness without authenticating.
- Every request carries a correlation identifier through logs and downstream calls.
- Write operations that a client may retry must be idempotent, or must document why they are not.
- Authorization is enforced per resource, not only per route.

### Tests

- Every endpoint has integration tests, even when an acceptance test covers it: the happy path; invalid input (`400`) when it takes input; not found (`404`) when it addresses one resource.
- Authentication is tested once per service, not per endpoint: one test proves that every route requires a token, except the routes the service lists as public, such as `_health/`.

### API Conventions

The rules every service of a platform follows, so that its public REST API looks and behaves like
every other one's. One API serves every caller: the user interfaces, the integrations of the
clients, agents, and the other services themselves. This section is written for coding
agents and reviewers: one rule per point, no reasoning. A rule that gets in the way is changed by
a pull request with a proposal, not worked around.

#### Paths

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

#### Identifiers

1. **`id`** MUST be a string set by the server, unique and stable for the life of the object, and
    MUST NOT be a database key. It MUST be the only way to address an object in a path or in a
    reference.
2. **The format of `id`** MUST be `<PREFIX>-<digits>` (`CUS-123-456-789`): one prefix per object
    type, declared by the owning service and never reused, and random digits of a fixed width per
    type.
3. **`external_id`** is the identifier of the object in the client's own system. There MUST be at most
    one per object, set by the client, at most 255 characters, trimmed, case kept, and unique among
    the objects of the same type in the account; `null` MUST clear it. A duplicate MUST answer
    `409 CONFLICT_001` with the `id` of the existing object in `params`. A collection that carries
    it MUST filter by it with an exact match.
4. **An entry of a catalog the system defines** (an event type, for example) is the same for every
    account and changes only with a release. It MUST be identified by a stable `name` and MUST NOT
    have an `id`. A reference to it is its `name`, a string.

#### Verbs

1. **`GET`** MUST read one object or list a collection and MUST NOT change anything.
2. **`POST`** on a collection MUST create an object and answer `201`, a `Location` header with the
    path of the new object, and the object in the body.
3. **`PUT`** on an object MUST update it partially and answer `200` with the object: omitted
    fields stay, a field sent as `null` is reset, a nested object or a list is replaced whole, `{}`
    changes nothing. `PATCH` MUST NOT be offered.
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

#### Collections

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
    field MUST always be present in the representation. An invalid expression MUST answer
    `400 VAL_003`. An unknown value MUST NOT be an error: it is a value no object has, so equality
    and membership find no object and their negations find every object.

#### Fields

1. **Names** MUST be `snake_case`, in English. An enumeration MUST be a string
    (`"status": "active"`), never a number. A property MUST have one type, plus `null` where
    allowed. Related properties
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

#### Bodies

1. **Bodies** MUST be JSON in UTF-8, and every response MUST carry
    `Content-Type: application/json`. A request body of another type MUST answer `415`, an
    `Accept` header that excludes JSON `406`, and a body that is not valid JSON `400 VAL_002`.
2. **A body** MUST be a JSON object, never a bare JSON array: a list MUST be a named field of an
    object, in a response and in a request.
3. **`Idempotency-Key`** MUST be accepted on every creating `POST`: the client sends a UUID, and
    the server MUST keep the response under the key for 24 hours per account and answer it again,
    with `Idempotency-Replayed: true`, to the same key with the same body. The same key with
    another body MUST answer `422 VAL_004`; a repeat while the first request is still running MUST
    answer `409 CONFLICT_003`. Without the header, a retried create can duplicate the object.
    The object and its stored response MUST be committed in one transaction, so that a request
    that dies leaves neither behind. A key still marked running after the request timeout belongs
    to a request that died: the next request with the key MUST take it over, not get
    `409 CONFLICT_003` until the key expires. Expired keys MUST be deleted.

#### Errors

1. **Every error** MUST be `{ "error_code", "errors", "params", "request_id" }` with the matching
    HTTP status. `error_code` is the stable code clients branch on; `errors` is a list of English
    messages; `params` is machine-readable context (on a validation error every field path with
    its message, on a conflict the identifiers involved); `request_id` is the correlation
    identifier of the request, the same value as the `X-Request-Id` header the service receives or sets.
    Every response MUST return that header, and every log line and downstream call MUST carry it.
2. **Messages** MUST be actionable: they say what happened and what the caller can do, so that
    nobody has to ask support what an error means, for example
    `"External ID crm-2214 is already used by CUS-123-456-789: use another value or update that customer."`
3. **Codes** MUST be `{PREFIX}_{NUMBER}` and MUST NOT change meaning. The generic codes below MUST be
    the same in every service; the business rules of a context MUST use its own prefix (`CUS`,
    `ORD`) from `001`, declared in its API description.

- `AUTH_001` (401): No authentication context.
- `AUTH_002` (401): The authentication context is invalid or expired.
- `PERM_001` (403): No right to the operation on the resource.
- `NF_001` (404): The resource does not exist, or is not visible to the caller.
- `VAL_001` (400): Invalid input: a field is missing, unknown, malformed or out of range. `params`: field paths with messages.
- `VAL_002` (400): The body cannot be parsed.
- `VAL_003` (400): The query expression is invalid. `params`: `expression`.
- `VAL_004` (422): `Idempotency-Key` reused with another body. `params`: `idempotency_key`.
- `CONFLICT_001` (409): An object with the same natural key exists. `params`: the key, the `id` of the existing object.
- `CONFLICT_002` (409): The transition is not allowed from the current state. `params`: `status`, `action`.
- `CONFLICT_003` (409): A request with the same `Idempotency-Key` is still running. `params`: `idempotency_key`.
- `RATE_001` (429): Too many requests. `params`: `retry_after`.
- `SYS_001` (500): Internal error.
- `SYS_002` (503): The service is unavailable, retry later. `params`: `retry_after`.

#### Contract and operations

1. **The contract** MUST be the OpenAPI document generated from the code and MUST NOT be written by
    hand. Every operation MUST document its summary, request, responses and error codes; every
    collection MUST list its filterable and sortable fields and its default order.
2. **`_health/`** MUST be served by every service. It MUST answer `200` when the service can serve
    requests, MUST NOT require authentication, and is not part of the versioned contract.
