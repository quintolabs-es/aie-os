# Fix Guide

Guidelines for fixing a bug with the developer. How to work with the developer (play back, ask, challenge, checkpoints) is in [collaboration.md](collaboration.md). The testing rules, the regression test of a bug fix included, are in "Testing" of the universal coding rules of the agent context. This file holds the process.

## What a report needs

A report can be a bug pack, the text of a ticket, an email or a sentence. Ask for what is missing, never for a format.

To reproduce, it needs:

- the observed behavior, with exact texts, values or error messages;
- the expected behavior, and what defines it: a feature pack and its requirement, a contract, documentation, or plain correctness (a crash, an unhandled error, data loss, a security or tenant isolation breach);
- the steps, from a stated start: role, tenant or account type, data;
- the version or build where it occurs.

It helps to have: the time of an occurrence in UTC with its correlation ID, how often it occurs, the last version that worked, and the evidence: screenshots, logs, HAR files.

## Baseline

Before anything changes, run once every test, lint and scan the repo names in `DEVELOPMENT.md`, or in `README.md`, `CLAUDE.md` or `AGENTS.md` when it has none, or, failing those, in its tool and CI configuration, e.g. `package.json`, a `Makefile`, the pipeline files. Record each command and what fails. The check after the fix compares with this record: a failure already there is not the fix's, and the fix never touches it. When the repo names no test command, that is a question for the developer.

A baseline that runs only part of the tests, or on an environment the repo does not support, e.g. an older interpreter, is recorded with what it left out and why, and shown at the gate: the developer approves the fix knowing what was not checked. So is each static check the repo or the rules name that cannot run here.

## Test level

"Testing" of the agent context sets the rule. To choose:

| Where the report observes the bug | First test |
|---|---|
| A response of the repo's API | An integration test through that endpoint |
| A message the repo consumes or publishes | An integration test through that handler or publisher |
| A response that breaks the contract | A contract test |
| A screen of a frontend repo | A component test of that screen or component |
| Navigation, or a flow across screens | An end-to-end test of that flow |
| A calculation, a parser, a validation, with no other effect | A unit test |

- Start where the report observes the bug, so the test proves the symptom.
- Add a unit test to pin the cause once it is found, when that helps: seen failing before the fix, and committed as a failing test commit. It never replaces the first test.
- When the first test does not reproduce the bug, try another start before another level.
- A bug that shows only on the whole system, across repos, needs an acceptance test: that is outside one repo, so the skill stops at the reproduction and hands the bug over to the owner of the acceptance tests.

## Evidence

The failure of the regression test is the evidence of the reproduction. It must show the observed behavior, e.g. `expected 'No credit', got 500 Internal Server Error`, for the steps of the report.

- Record the command, the test name and the lines of the output that show the failure.
- An exception the code under test raises, the one the report states, is evidence too: it is the observed behavior.
- Not evidence: a setup failure, an import error, a missing fixture, a timeout with no assertion. Correct the test and run it again.
- After the fix, record the same command passing.

## Root cause

- Trace from the failure to the line that takes the wrong decision. The place where the symptom shows is often not the cause.
- The cause explains every symptom in the report, and how often it occurs: a bug that occurs sometimes needs a cause that explains when.
- The last version that worked narrows the search: `git -C <repo> log <tag>..` lists what changed since, and `git -C <repo> blame` shows when a line came in.
- Logs and traces in the report, found by their correlation ID, show the path an occurrence took.
- State the cause with its evidence: the file and line, and the result that proves it.

## The gate

The fix stays in scope only when it meets every condition. The developer approves an in-scope fix; an out-of-scope fix is handed over, with the diagnosis, to the owner of the change.

| Condition | Why | Owner when not met |
|---|---|---|
| Changes only `<repo>` | Several repos need a contract and a merge order | The owner of each other repo |
| Changes no contract | Every consumer is affected | The provider's developer, with a plan for the contract change |
| Changes no schema and adds no migration | Data changes are hard to undo | The developer and the architect |
| Changes no authentication, authorization or tenant isolation code | A mistake there is a security breach | The developer and the security owner |
| Changes no architecture | A design change needs its record | The architect |
| Keeps every existing test, one committed before the bug branch, covering its scenario: a fix or an adjustment of such a test, when it no longer fits the code or the requirements, is part of the proposed fix, shown at the gate with its reason; never one that weakens, skips or deletes it | A test that no longer covers its scenario hides the bug it should find | The developer |

The regression test of the bug branch is not an existing test: a change to it is part of the proposed fix, shown at the gate with its reason.

An acceptance test the bug needs, or a data repair for records the bug already wrote, is also outside the fix: it is a follow-up for its owner.

## Blast radius

Before the gate, list what the fix can affect:

- the callers of the changed code, and the paths through it;
- data already written wrong by the bug, which the fix does not repair;
- behavior that relies on the bug, e.g. a client that works around it.

## Fix record

The body of the fix commit, and the PR description. Plain text: one line each for the first three items, then one line per entry under the others, or `none`:

```text
Reproduction: <test name> (<level>), failing with: <failure line>.
Root cause: <the cause, with its file and line>.
Fix: <what changed, and why it is the smallest change>.
Blast radius:
- <a caller, data or behavior that relies on the bug>
Not checked:
- <what was not run or not covered, and why>
Follow-ups:
- <a gap, e.g. an acceptance scenario that misses the case, a data repair, a second bug>. Owner: <owner>.
```

When the developer decided the bug cannot be tested, the first line is `Override: <the justification>.` in place of `Reproduction:`.

A bug against a requirement with acceptance test scenarios shows that the scenarios miss a case: name it under `Follow-ups:` for the owner of the acceptance tests.
