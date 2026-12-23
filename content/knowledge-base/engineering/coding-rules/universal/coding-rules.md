# Coding Rules

Cross-cutting rules for all code in the platform. They are the default: a language, framework, application-type or technology rule that says otherwise wins for its code. The MUST rules hold regardless of language, framework or application type, and win over all of them.

## Structure

- Name a module after its responsibility, not its layer.
- Organize by domain first, technical layer second. Keep the artifacts needed to change one feature close together.
- Keep public interfaces small and stable. Widening is cheap; narrowing breaks consumers.
- Prefer explicit dependencies passed in over hidden global state or service locators.
- Code MUST read the current date and time only from a clock provider passed in as a dependency, never from the system clock (`datetime.now()`, `timezone.now()`, `date.today()`, `new Date()`, `Date.now()`). Tests pass a clock set to the instant they need.

## Behavior

- An API contract MUST NOT be broken silently. Before making a breaking change, stop, name the change and the consumers it breaks, and get the developer's explicit approval.
- Separate decision logic from side-effect execution. Return a plan as data, then apply it in a dedicated executor.
- Make side effects visible at the edges of the system.
- Use structured errors consistently within a module. Do not mix exceptions and error returns for the same failure class.
- Solve the root cause before adding a workaround. When a workaround is unavoidable, say so in the code and link the cause.

## Security and data

- Source, fixtures and logs MUST NOT contain secrets, credentials or tokens.
- The addresses of an environment (hostnames, URLs, ports) are configuration, not secrets: they MAY be committed in the environment configuration of a repo.
- Personal data and full request/response bodies containing customer information MUST NOT be logged.

## Testing

- A change MUST NOT be considered complete until the static checks named by the language and framework rules, and those the repository runs, pass.
- A bug fix MUST come with a regression test that fails without the fix, for the reason the bug report states, and passes with it. A bug that cannot be tested, e.g. a configuration or infrastructure fault, or a race that cannot be made deterministic, takes a visible override with its justification.
- Acceptance tests prove the requirements of a feature end to end, on the whole system: through its UI, or through its public API when the feature has no UI. They are black box: they use only what a user or an API client can use.
- Integration tests prove one repo through its own interfaces (its API, its screens, the messages it consumes and publishes), with its real dependencies, such as its database, and with the other repos mocked.
- Unit tests prove the logic of one function or class, in isolation.
- Write the integration and unit tests of a behavior change or a bug fix first. See them fail on the missing behavior, then write the code.
- Write the regression test at the lowest level that shows the bug as reported:
    - by default, an integration test through the interface of the repo where the bug shows;
    - a contract test for a contract violation;
    - a component test for a UI bug, and an end-to-end test only for navigation or a flow across screens;
    - an acceptance test only when the bug shows only on the whole system, across repos.
- A unit test alone proves the diagnosis, not the symptom: add one to pin the cause, and use it alone only when the bug is pure logic.
- The regression test fails with the observed behavior of the bug report. A setup failure, an import error or a missing fixture reproduces nothing.
- Once a test is committed, make it pass by changing the code. A committed test may be fixed or adjusted when it no longer fits the code or the requirements, as long as it still covers its scenario. Never weaken, skip or delete a test to make it pass.
- Name each test after the behavior it proves.
- A behavior that depends on the current time MUST be tested with a fixed clock injected at the instants that matter (a deadline, the turn of a day in the rule's zone). Never use the real clock, a sleep, or a tool that patches the system clock (`freezegun`, `time-machine`, `vi.setSystemTime()`).

## Style

- Committed code MUST NOT contain commented-out code. Delete it — version control is the archive.
- Committed code MUST NOT contain debugger statements, breakpoints, or stray print/console output.
- Line length 100.
- Prefer self-explanatory code over comments. Comment only what naming and structure cannot express — usually *why*, not *what*.
- Keep changes minimal, reversible, and easy to review.
- Follow the conventions already in the file being edited, even when a different pattern is preferred elsewhere.
