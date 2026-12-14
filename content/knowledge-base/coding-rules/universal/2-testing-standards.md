- A change MUST NOT be considered complete until the strongest available compile-time or static validation of the stack, the static checks named by the language and framework rules, and those the repository runs, pass.
- Add tests for every behavior change or bug fix.
- A bug fix MUST come with a regression test that fails without the fix, for the reason the bug report states, and passes with it. A bug that cannot be tested, e.g. a configuration or infrastructure fault, or a race that cannot be made deterministic, takes a visible override with its justification.

#### Test classes

- Acceptance tests prove the requirements of a feature end to end, on the whole system: through its UI, or through its public API when the feature has no UI. They are black box: they use only what a user or an API client can use.
- Integration tests prove one repo through its own interfaces (its API, its screens, the messages it consumes and publishes), with its real dependencies, such as its database, and with the other repos mocked.
- Unit tests prove the logic of one function or class, in isolation.
- Prefer unit tests for domain logic.
- Prefer integration tests for persistence, network, or framework boundaries, and to cover system boundaries when contracts matter.
- Always keep a small `smoke` test suite that covers only core end-to-end sanity checks, such as basic command invocation, help output, and required-argument failures. Reserve `smoke` for that suite.
- Do not use broad end-to-end coverage as the only test layer.

#### Test first and regressions

- Write the integration and unit tests of a behavior change or a bug fix first. See them fail on the missing behavior, then write the code.
- Write the regression test at the lowest level that shows the bug as reported:
    - by default, an integration test through the interface of the repo where the bug shows;
    - a contract test for a contract violation;
    - a component test for a UI bug, and an end-to-end test only for navigation or a flow across screens;
    - an acceptance test only when the bug shows only on the whole system, across repos.
- A unit test alone proves the diagnosis, not the symptom: add one to pin the cause, and use it alone only when the bug is pure logic.
- The regression test fails with the observed behavior of the bug report. A setup failure, an import error or a missing fixture reproduces nothing.
- Once a test is committed, make it pass by changing the code. A change to a committed test is the developer's decision.

#### Writing tests

- Name each test after the behavior it proves.
- A behavior that depends on the current time MUST be tested with a fixed clock injected at the instants that matter (a deadline, the turn of a day in the rule's zone). Never use the real clock, a sleep, or a tool that patches the system clock (`freezegun`, `time-machine`, `vi.setSystemTime()`, `jest.setSystemTime()`).
- Test observable behavior instead of private implementation details.
- Keep test setup small and readable.
- Do not rely on snapshot-heavy tests without focused assertions.
- Do not write tests that only verify mocks interacted in a certain order.
