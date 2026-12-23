# REST API

Transport-level rules for any HTTP API, independent of the framework implementing it.

## Contract

- Public paths are versioned and service-scoped: `/v<n>/<service>/<resource>`. The full set of
  rules is in the "API Conventions" section of the build conventions.
- Resources are plural nouns, apart from a single object that belongs to no collection, e.g. the settings of a context, which is a singular noun. Behavior lives in the HTTP method, not in the path.
- The API contract is generated from the code (OpenAPI), never hand-maintained alongside it.
- Treat the published contract as a product. A breaking change forces unplanned work on every consumer — version it deliberately.

## Requests and responses

- Filtering, sorting, and pagination use one query syntax across the API. Do not invent per-endpoint query parameters for them.
- Every list endpoint is paginated. There is no unbounded list.
- Errors return a structured body with a stable machine-readable code, not just a message string. The code is part of the contract.
- Validate at the edge and reject early. A handler should never receive unvalidated input.

## Operations

- Expose a `_health/` endpoint that checks liveness without authenticating.
- Every request carries its request ID through logs and downstream calls, as the logging rules define it.
- Write operations that a client may retry must be idempotent, or must document why they are not.
- Authorization is enforced per resource, not only per route.

## Tests

- Every endpoint has integration tests, even when an acceptance test covers it: the happy path; invalid input (`400`) when it takes input; not found (`404`) when it addresses one resource.
- Authentication is tested once per service, not per endpoint: one test proves that every route requires a token, except the routes the service lists as public, such as `_health/`.
