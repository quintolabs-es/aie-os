# Feature State Format

`FEATURE-STATE.md`, at the root of the feature workspace folder, records what the skills produced and where the work stands. A skill reads it to find the inputs it would otherwise ask for. The person, or any agent asked "where were we", reads it to pick the work up again.

Shared by the AI SDLC skills, which write the file. Each skill that uses it holds its own copy in its `references/`; the copies are the same.

- **Optional.** No skill depends on it. When the file is missing, cannot be read, or holds no value that still holds, a skill works as it would without it.
- **Outputs, not the process.** It holds the work item, the outputs and the last outcome. No history, no notes, no copy of an output's content: git and the outputs themselves hold that.
- **Local.** It sits outside every repo and is never committed. Writing it needs no confirmation.
- **No subagent.** Only the session the person runs a skill in reads and writes it. A subagent never does: the skill reads the file before it starts a subagent and writes it from the session.

## Format

```markdown
# Feature state

## Work item

- **Kind:** feature
- **ID:** E12-F03
- **Title:** Customer credit limit
- **Ticket:** PROJ-123
- **Feature pack:** requirements/features/E12/E12-F03-customer-credit-limit
- **Clones:**
    - requirements: requirements repo
    - acceptance-tests: acceptance tests repo
    - customers: code repo

## Outputs

### Acceptance test scenarios

- **Path:** acceptance-tests/scenarios/E12-F03.md
- **Branch:** feature/E12-F03-customer-credit-limit
- **Status:** committed
- **Updated:** 2026-11-13

## Last outcome

- **Skill:** create-acceptance-test-scenarios
- **Result:** done
- **Next:** push the branch and open the scenarios PR in acceptance-tests
- **Updated:** 2026-11-13
```

- **Paths:** a path inside the feature workspace folder is relative to it; any other path is absolute. Several paths in one field are separated by `, `. A clone is named by its folder, with its role: `requirements repo`, `architecture repo`, `acceptance tests repo` or `code repo`.
- **Work item:** `Kind` is `feature` or `bug`. A bug has `Bug pack` in place of `Feature pack`. A field with no value yet is left out. `Ticket` is the key of the work item's ticket in the issue tracker, or `none` when the person said it has none, written by the person or by a skill from the key the person gave it; it never replaces the ID. The work item holds the feature pack and the bug pack; no output entry repeats them.
- **Outputs:** one `###` entry per output, named by the output as its skill says, e.g. `### Implementation plan, customers`. Its fields: `Path` when the output has one, `Branch` when it is on one, `Status` and `Updated`, plus the fields its skill names. `Status` is `draft`, `approved`, `committed`, `stopped` or `done`.
- **Last outcome:** the skill that ran last; `done`, or `stopped: <why>` in one line; the next step as the hand-over names it, in one line; the date.

## Read

At its start, before its first question, a skill reads the file when it is there.

- It takes only the inputs the skill lists in its "Feature state" line. A value holds when its path exists and, for an ID, when it matches the content the skill checks it against, e.g. the `id:` of `feature.md`. A value that does not hold is left out, and the skill asks for it, or works it out, as before.
- It names the values it took in one line, before anything else it asks, e.g. `From FEATURE-STATE.md: feature E12-F03, feature pack requirements/features/E12/E12-F03-customer-credit-limit.` It asks no confirmation for them. The person can correct any of them at any time.
- It takes nothing else from the file. Branches are found and confirmed as the skill's conventions say, and every confirmation and approval of the skill stays as it is.

## Write

At its hand-over, and at any stop, a skill writes the file. Read it again right before the write: other sessions of the same folder, e.g. a plan execution and a bug fix, may have written it since.

- When the file is missing, create it with the three sections.
- **Work item:** when it has no `Kind`, or its `Kind` and `ID` match the skill's work, add the values the skill now knows, and replace a value the person gave in place of one from the file. Never remove one. When they do not match, e.g. a bug fixed in a feature's folder, leave the work item as it is.
- **Outputs:** replace the skill's own entries, found by their heading, or add them. Leave every other entry as it is. At a stop before an output exists, write none for it.
- **Last outcome:** replace it. With sessions in parallel, it is the last one to write.
- Keep the shape of "Format", and nothing else. When the file does not have that shape, leave it as it is and say so in one line of the hand-over.
- A write that fails never fails the skill: say so in one line of the hand-over.
