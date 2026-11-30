The shared capture, correlation, delivery and extension rules are in the universal logging
rules; they apply across runtimes. Keep operation/event semantics with the feature and
adapter/exporter setup in shared infrastructure.

- Services MUST emit structured logs (not plain text) for request/operation boundaries.
- Errors that are caught and handled MUST still be logged with enough context to diagnose without reproducing.
- Every externally callable operation SHOULD have a metric or trace span covering its success/failure and latency.
