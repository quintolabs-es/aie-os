# Fix loop

How `run-targeted-regression-tests` judges a failing targeted regression test, what it may fix, and how. The skill decides alone; the hand-over lists every fix, every test change and every revert, for the developer to read.

## Judgement

Judge each failing test once per round, from its evidence: the screenshot, the failed calls, the request and the response, the output of the run. Then read the touch points of `TARGETED-REGRESSION-TESTS.md` and the diffs of the feature. Take the first case that fits:

1. **Not the feature's.** The failure is at a point none of the feature's changes reach: an operation, a screen or an event of a repo the feature does not change, or one of its repos at code the feature branch does not change. No fix: the hand-over lists it, with its evidence, as not the feature's.
2. **Broken test.** The product does what the test asserts, and the test cannot see it: a locator, a wait or the test's own data no longer fit, because the feature changed a screen or a response in a way its scenarios or feature pack describe, e.g. a label, the place of a field, a new optional field. Fix the test, never what it asserts.
3. **Changed on purpose.** The test asserts a behavior that the feature's scenarios, or its feature pack, change: quote the line that says so. Change the assertion, and the test data it needs, to the new behavior, and nothing else. Without such a line, it is the next case.
4. **Regression.** Every other failure: through a touch point of the feature, the product no longer does what the test asserts. Fix the code, in the repo of the feature that owns the touch point.

A conflict that the sources do not settle, e.g. the feature pack changes a behavior that another feature's scenario requires, is not fixed: the hand-over lists it as a product question, with both sides quoted.

## Fixes

- **Where:** only on the feature branch of a repo of the feature: `<acceptance-repo>` for a test, a code repo of the feature for code. Never the feature's own acceptance tests, its scenarios, its feature pack, its designs or its plans.
- **A code fix** follows the coding and testing rules of the agent context of the repo's stack. Find the cause in the feature's diff first, with evidence. Write the test that shows the regression at the lowest level of the repo, see it fail for that cause, then make the smallest change that makes it and the targeted regression test pass. Run the tests the change touches, with the commands of the repo's `DEVELOPMENT.md`.
- **Out of scope:** a fix that needs any of these is not made, and the hand-over lists it with what puts it out of scope: a change to a contract, e.g. an OpenAPI document or the schema of an event; a schema change or a migration; authentication, authorization or tenant isolation code; a change of the architecture; a change in a repo the feature does not change.
- **Attempts:** a test gets one fix per round, and at most three over the run. A fix that did not make its test pass is not kept: revert it ("Revert") before the next round.

## Commits

One commit per fix, staged by path, with the files of the fix alone:

- a code fix, with its test: `<feature-ref>: fix regression, <the test's name in words>`, e.g. `PROJ-123 E12-F03: fix regression, an integration renames a customer`;
- a test fix, a broken test or a behavior changed on purpose: `<feature-ref>: acceptance tests, fix <the test's name in words>`.

`<feature-ref>` is as conventions.md, "Version control", says. Nothing is pushed.

## Revert

`git -C <repo> revert --no-edit <commit>`: the history keeps the fix and its revert. The test the fix was for goes back to the failing tests and gets no further fix in this run. The hand-over lists the revert, with why.
