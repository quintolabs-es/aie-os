# Reporting Dialogue

Guidelines for reporting a bug with the reporter. How to work with the reporter (play back, ask, challenge, checkpoints) is in [collaboration.md](collaboration.md). What a bug pack is and what it holds is in [bug-pack-standard.md](bug-pack-standard.md). This file holds the process.

## Impact order

Ask about open items in this order. Earlier items change more of the pack.

1. Bug or change request: the expected behavior and its source.
2. Observed behavior, with exact texts, values and error messages.
3. Steps to reproduce, from a stated start.
4. Environment and version.
5. When: the time in UTC, the correlation ID, how often, the last version that worked.
6. Impact and workaround.
7. Evidence, redacted.
8. Wording.

## Question areas

Ask what the material leaves open.

| Area | Questions |
|---|---|
| Observed | What exactly happens? Which text, value, error message or status code appears? What stays unchanged that should change? |
| Expected | What should happen, with which text or value? Where is that defined: which feature pack and requirement, which contract, which document? |
| Start | Which role? Which tenant or account type? Which data must exist first? For a message or a job: who sends the message or starts the job? |
| Steps | What is the first action? What happens after each action? Does it happen every time from that start? |
| Scope | Does it happen for other roles, tenants, data or browsers? Only at a limit: 0, the maximum, an empty list, a deleted or suspended reference? |
| Environment | Which product version or build? Which environment? For a UI, which browser and operating system? |
| When | When did it last happen, in UTC? Is there a correlation ID in the error message, a response header or the logs? Since when? Which version worked? |
| Impact | Who is affected, and how many? How often? Is data lost or wrong? Is there a workaround? |
| Evidence | Which screenshots, recordings, logs or HAR files show it? Do they hold personal data, secrets or tokens? |

Depth fits the bug ("Proportionality" in collaboration.md): a wrong label needs observed, expected, its source and the screen; a wrong total adds the data and the calculation; an intermittent error in production needs every area.

## Challenge examples

| Signal | Challenge |
|---|---|
| "It does not work" | "What happens after Save: a message, an unchanged value, a blank screen? Proposal: 'Saving a credit limit of 0 shows "Something went wrong." and keeps the previous limit.' Agree?" |
| A guess at the cause: "the cache is stale" | "What is observed that points to the cache? Proposal: 'The customer list shows the old limit for 10 minutes after a change.' The cause is for the fix." |
| No source for the expected behavior | "No feature pack, contract or document says a limit can be negative. When nothing defines it, it is a change request for the Product Manager, not a bug. Is there a source?" |
| The source says otherwise | "E12-F03 R-4 says a limit of 0 shows 'No credit'. The report expects the field to be hidden. Which holds? When it is the report, it is a change request." |
| Two symptoms | "The wrong total and the slow list can occur apart. Proposal: two bug packs, each naming the other. Agree?" |
| A vague frequency: "sometimes" | "How often: 1 save in 10, once a day, once ever? Is there a pattern: a role, a tenant, a time of day?" |
| A production bug with no time or correlation ID | "The logs of one occurrence need its time in UTC and its correlation ID. Is there one in the error message or the response headers?" |
| A start that names a person | "The steps start from 'Anna's account'. Proposal: 'a sales manager, on a customer with a credit limit of 500.00 EUR', with the account ID. Agree?" |
| Personal data in a screenshot | "The screenshot shows a customer's name and email address. A version with them blurred is needed: the pack cannot hold them." |

## Redaction

What the pack must not hold is in "Personal data and secrets" of the standard. How to keep it out:

- **Text files** (logs, HAR files, sample files): copy the file, then replace in the copy each personal data value, secret, token, cookie, API key and `Authorization` header value with `[REDACTED]`. The original stays as it is. Show the reporter what was replaced.
- **Images and recordings:** the skill cannot edit them. When one shows personal data or a secret, ask the reporter for a redacted version, and leave it out of the pack until then.
- **Text in `bug.md`:** name an account or a tenant by its ID, and a person by their role.
- **In doubt:** leave it out and ask.
- **The report as received** (a ticket, an email) is material, not evidence: it stays out of `assets/`.
- **Evidence stays as observed,** a traceback included: the golden rule applies to the text of `bug.md`.

## Proposals

Whatever the reporter has not given yet is a proposal: it goes into the draft and stays an open point, as the standard says, until the reporter confirms it.
