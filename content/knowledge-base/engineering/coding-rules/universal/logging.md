Apply these rules to APIs, consumers, jobs, commands and frontend integrations. Logging is shared
infrastructure; event names and business completion boundaries belong to their feature slices.
A runtime adapter implements this contract without introducing a different capture policy.

#### Events and data

- Emit structured records at useful request/operation boundaries and handled failures. Use a
    static event name and reviewed, typed, bounded fields. Do not log every function call or
    repeat the same exception at every layer; the owning boundary records its diagnostics.
- Follow the service's versioned log schema. Include UTC time, severity, service namespace/name,
    version/environment and logger/process where available. Add operation, outcome, duration and
    active request/trace/span IDs when known. Never fabricate trace context outside a trace.
- Do not capture secrets, tokens, cookies, decoded auth, personal data, header sets, request/response
    bodies, message payloads, SQL text/parameters, raw paths/URLs/queries or exception values.
    DEBUG and error paths follow the same policy. An allowlisted string is not automatic redaction:
    review its call sites and every automatic instrumentor.
- Retain stable error codes, logical dependency names and safe exception locations (file basename,
    function and line), without source lines, locals or formatted exception messages. Keep typed
    worker PID/exit/signal diagnostics where supported. Do not restore arbitrary library text to
    recover a missing reason: add a reviewed adapter for a safe code/category instead.
- Do not automatically attach actor or customer identifiers. A non-personal opaque reference
    needs a documented support/security purpose, schema review and access/retention policy.
    It must not violate the "Security and data" rules of the coding rules or become a metric dimension.
- Use DEBUG for investigation, INFO for normal boundaries, WARNING for rejected/recoverable
    outcomes, ERROR for failed operations and CRITICAL when the process cannot continue.
    Healthy probes may be DEBUG; failed probes must remain visible.

#### Context and outcomes

- Scope context to one request, delivery or job; reset it on success, exception and cancellation.
    Nested operations inherit their caller. Concurrent operations must not share context.
- Every operation (an HTTP request, a message delivery, a job) MUST run under one correlation ID,
    the request ID, `request_id`. It is the only link between systems: the same ID MUST be used with
    every system, internal or external, and a correlation header specific to one system MUST NOT
    be read or sent.
- On HTTP the request ID MUST travel in `X-Request-Id`, and in no other header. The first
    component that receives the request (the gateway, or the service when there is none) MUST keep
    a valid incoming ID, a bounded opaque string, and MUST replace a missing or invalid one with a
    new one. Every response MUST echo it. Every outbound call MUST send it in `X-Request-Id`, and
    every message MUST carry it in `meta.request_id`. A job MUST start a new one.
- The request ID MUST be used for diagnosis only, never for authentication, tenancy or
    idempotency.
- Forward only approved correlation fields. Agree ingress trust and sampling before continuing
    incoming trace context. Do not copy header sets, baggage, auth or vendor state automatically.
    A context helper alone is not evidence of end-to-end tracing across actual services.
- Each retry/delivery is a separate attempt. Distinguish accepted, handled, committed and
    acknowledged outcomes. A normally returned operation is not proof that an enclosing
    transaction committed; define returned business rejections explicitly. HTTP 4xx is rejected,
    5xx is error. Keep business SLI exclusions with the service's operational record.
- Instrumentation must not change payloads, transactions, deduplication, acknowledgement order,
    business retry or cancellation behavior. Logs are not durable audit or financial truth.
- A message carries the context of its publisher in the `meta` of its envelope: `traceparent`
    and `request_id` under those fixed keys. A
    delivery runs as one operation named by the message, linked to the publisher's span (never
    its child) and bound to the `request_id` of the message, replaced when missing or malformed.
    The broker is inside the platform: its carriers are trusted for a link; agree before
    parenting to them.
- A rejected delivery is one record: the message name as the operation and a stable reason
    code, never the text of an exception or the body, under the `request_id` of the envelope
    (or a fresh one) whenever the envelope could be read. A handler that raised is rejected
    from inside its operation, so that the operation's completion record, under the same id,
    holds the type and location of the exception once; the rejection repeats neither. The
    reason codes belong to the event catalogue of the service.

#### Configuration and delivery

- Configure ordinary module loggers centrally at each process entry point. Keep providers,
    exporters and handlers out of feature code. Initialize exporter threads after worker fork,
    initialize commands/consumers independently and flush after work drains.
- Services send approved logs, traces and metrics through the route the platform provides,
    never through a library of the telemetry backend. Apply the capture policy before export; never
    forward the raw log record or exception object. The service holds no credential of the
    backend; the route does. Other runtimes need a supported, tested adapter.
- Use one delivery path per sink. Retain structured stdout for independent diagnosis, but do not
    ingest a second copy of the same application records into the same backend. Prevent
    exporter diagnostics from feeding recursively into the failing export pipeline. The route to
    the telemetry backend is owned by the platform; a service does not run one of its own.
- Keep logs and metrics independent of trace sampling. Head sampling does not guarantee error
    traces. Bound queues, network timeouts, retries and diagnostic volume; document loss, offline
    storage and shutdown trade-offs. Export/output failure must not replace the application result
    or dump raw records to stderr. Monitor missing telemetry and queue loss outside the failed sink.
- Browser clients need reviewed collection and privacy controls. A browser console is not a
    production log store. Do not import a server adapter or ship backend credentials to a browser.

#### Extension and verification

- Extend schema, formatter/mapping, examples and conformance tests together. Review strict-reader
    compatibility before additive fields; version breaking type/meaning changes. Keep service-only
    fields local until there is a shared need. Do not serialize arbitrary objects.
- Verify the emitted/exported record on success, rejection, exception and DEBUG paths; include
    privacy sentinels, context isolation, startup/fork, output/export failure and real transport
    correlation. Use disposable resources or mocked transports in automated tests. Mark unsupported
    streaming, async or broker lifecycle coverage explicitly; a synthetic worker is not a broker test.
- Record the event catalogue, outcomes, approved fields, adapters, destination, access/retention,
    loss monitoring, owners and evidence in the service's operational documentation.
