# Bug Pack

The standard for a bug pack: the report of one bug, as the reporter observes it. The `create-bug-pack` skill follows it; no other skill loads it.

## The golden rule

- A bug pack MUST describe what happens and what should happen, as a user or an API client observes it. The cause and the fix stay outside the pack.
- Capture a guess at the cause as what was observed:
    - "The cache is stale." becomes "The customer list shows the old credit limit for 10 minutes after a change."
    - "The serializer drops the field." becomes "`GET /customers/{id}` returns no `credit_limit` for a customer that has one."
    - "It does not work." becomes "Saving a credit limit of 0 shows 'Something went wrong.' and keeps the previous limit."

## What a bug is

- The expected behavior MUST name its source: a feature pack and its requirement, e.g. `E12-F03` `R-4`; a contract; the product documentation; a rule of the agent context the system must meet, e.g. the error shape of the REST API rules; or plain correctness: a crash, an unhandled error such as a `500`, data loss or corruption, a security or tenant isolation breach.
- A bug is behavior that contradicts an agreed source, or plain correctness.
- Behavior that no source defines is a change request, not a bug: it goes to a feature pack.
- Report one bug per pack. Symptoms that can occur apart are separate bugs; each pack names the others under "Open points".

## The artifacts

- A bug pack MUST be one folder that holds `bug.md`. `assets/` holds the evidence `bug.md` names: screenshots, screen recordings, logs, HAR files, sample files.
- Start `bug.md` from the bug pack template in this skill, `assets/bug.md`, replace every `{{...}}` placeholder and delete its comment.

## Personal data and secrets

- A bug pack MUST NOT hold personal data, secrets, credentials, tokens or internal hostnames, in `bug.md` or in `assets/`.
- Redact before adding a file:
    - screenshots and recordings: names, email addresses, phone numbers, postal addresses, payment data;
    - HAR files and logs: `Authorization` headers, cookies, tokens, API keys;
    - request and response bodies: customer data.
- Name an account or a tenant by its ID.
- Reproduce with test data or invented data when the bug allows it.

## `bug.md`

- The frontmatter MUST hold `id` and `title` as given, and `status`: `draft` until the reporter says the pack is done, then `agreed`.
- Observed and expected MUST hold concrete values: numbers with unit and currency, texts in quotes, counts and durations:
    - "It is slow." becomes "The customer list takes 25 s to load with 3,000 customers. It took 2 s in version 4.2."
    - "The total is wrong." becomes "The invoice total shows 110.00 EUR. The lines add up to 100.00 EUR, plus 21% VAT: 121.00 EUR."
    - "An error appears." becomes "Saving shows 'Something went wrong.' and the response is a `500` with correlation ID `9f2c1e7a`."
- When no source gives the exact expected result, e.g. for plain correctness, state what must hold in a way a test can check (a log level, a count, an outcome), not a text nobody defined. How the system handles a similar case MAY serve as a reference, quoted as observed. An expected result that no source settles is an open point for the owner of the behavior: the Product Manager for what a user sees, the developer for technical handling.
- Use these sections:
    - **"Observed":** what happens, with exact texts, values and error messages.
    - **"Expected":** what should happen, with exact texts and values, and its source.
    - **"Steps to reproduce":** numbered, from a stated start: the role, the tenant or account type, and the data that must exist; for a message or a job, who sends the message or starts the job, and what must exist. One action per step. After the last step, the observed behavior shows.
    - **"Environment":** the product and its version or build, the environment (production, staging, DEV) and, for a UI, the browser and the operating system.
    - **"When":** the time of an occurrence in UTC, its correlation ID, how often it happens from the steps (every time, or sometimes and how often), how many times it occurred, and the last version that worked, when known.
    - **"Impact":** who is affected, how many, and the workaround. Triage sets the severity from these facts.
    - **"Evidence":** each file in `assets/`, with what it shows.
    - **"Open points"**.
- When the bug occurred in a deployed environment, give the correlation ID and the time in UTC of at least one occurrence: they find its logs and traces. When the system logs no correlation ID, say so, and give what else finds the logs, e.g. a message sequence number.
- Write in English, in ASD-STE100 (Simplified Technical English). Link the files in `assets/` with short relative links.

## Open points

- Every question still open MUST be listed under "Open points", with its owner: the reporter, or the owner who holds the answer, e.g. the Product Manager for an expected behavior no source settles. This includes each proposal the reporter has not confirmed yet: a wording, a value, a step.
- Each answer moves into its section and leaves "Open points".

```markdown
## Open points

- Does the bug also occur on staging? Owner: reporter.
- The feature pack does not say what a limit of 0 shows. Is it 'No credit'? Owner: Product Manager.
```

## A done pack

The reporter decides when the pack is done, also with open points left. A done pack meets every rule above, and:

- A person who did not see the bug can follow the steps and observe it, or the pack says why not, e.g. it occurred once, or it needs production data.
- Observed and expected differ in a way a test can check.
- Two readers understand the same behavior from each line.
