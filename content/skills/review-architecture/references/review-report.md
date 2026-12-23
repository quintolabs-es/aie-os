# Review Report

Shared by the review skills: `review-architecture`, `review-code` and `review-feature`. The report of one run, shown in the conversation; nothing is written to a file. It is read by a person and by an agent that fixes the findings: the result comes first, each place a rule breaks is one line, and what was read comes last. Each skill's `references/report-format.md` adds its own parts and an example.

The categories of a finding, their order and the strength of a rule are those of [rules-review-categories.md](rules-review-categories.md), next to this file: Conflicts, Exceptions, MUST broken, SHOULD broken. Read it first.

## Structure

```markdown
# <the review>: <what was reviewed>

**Result:** conflicts <n>, exceptions <n>, MUST broken <n>, SHOULD broken <n>.

## Conflicts

### 1. <what the two rules disagree on, in a few words>

`<rule file>` › <heading> › <heading>

> <the first rule, quoted>

`<rule file>` › <heading> › <heading>

> <the second rule, quoted>

- `<file>:<line>` (changed line): <where they meet, and what each one asks here>

**Judgment:** <why the layers do not settle it>

## Exceptions

### 2. <what breaks the rule, in a few words>

MUST, `<rule file>` › <heading> › <heading>

> <the rule, quoted>

- `<file>:<line>` (changed line): <the evidence at this place>

**Reason:** `<file>:<line>`: "<the reason the repo states, quoted>"
**Judgment:** <only for a rule that needs judgment>

## MUST broken

### 3. <what breaks the rule, in a few words>

`<rule file>` › <heading> › <heading>

> <the rule, quoted>

- `<file>:<line>` (changed line): <the evidence at this place>
- `<file>:<line>`: <the evidence at this place>

**Judgment:** <only for a rule that needs judgment>
**Fix:** <a hint>

## SHOULD broken

### <n>. <what breaks the rule, in a few words>

...

## Context

- **Reviewed:** <the folder, the repo URL or the PR, and what it was taken for>.
- **Paths:** <the paths, or the whole folder>.
- **Agent context:** persona `<persona>`.
- **Read:** <what was read, by part>. Left out: <what was not read, and why>.
```

## Fields

- **Result:** the number of findings in each category, in the order of `rules-review-categories.md`. With changed lines, MUST broken and SHOULD broken also say how many of their findings have a place on a changed line, e.g. "MUST broken 2 (2 on changed lines)". No pass or fail verdict: what a number means is the reader's call, e.g. a fix loop that goes on while MUST broken or SHOULD broken is not 0. Conflicts and exceptions are for a person; no fix loop takes them.
- **Findings:** under the four headings, in their order, numbered from 1 across all of them, each in the order of the rule files. With changed lines, within each category the findings with a place on a changed line come first. `None.` under a heading with no finding.
- **Title:** what breaks the rule, or what the rules disagree on, in a few words, in plain language.
- **Source:** the line above each rule: the rule file of the agent context, in `.claude/rules/aie/` for Claude or `AGENTS.md` for Codex, and the headings above the rule, from the `##` heading of its part of the file down to the closest one, e.g. `coding-rules.md` › Coding Rules › Security and data. An exception starts the line with the rule's strength, `MUST` or `SHOULD`.
- **Rule:** quoted exactly, as a quote block. For a long rule, the sentence that breaks. A conflict quotes both rules.
- **Places:** one line per place the rule breaks, or where the two rules of a conflict meet, each with the evidence at that place, quoted where it is short, e.g. `value="http"`. A place is a file with its line, `<file>:<line>` or `<file>:<first>-<last>`, a path relative to the reviewed folder; a file or a folder with no line, e.g. the root of the repo; or, for a diagram, the file, the page, the element or arrow with its label, and its cell id, always in full. Places that share one piece of evidence share a line, e.g. `Makefile:36, 43, 50`. Without paths, for more than 10 places, the first 10 and a last line with the total. A finding without evidence is not reported.
- **Reason:** only in an exception: the file, the line and the reason the repo states for breaking the rule, quoted. A finding with a stated reason is an exception, not a defect, wherever the reason is: next to the code, or in a `DEVELOPMENT.md`, an ADR or a `README.md` of the reviewed folder. The rule still holds: only a layer of the agent context changes a rule.
- **Judgment:** only when the rule needs one: what was judged and on what evidence. In a conflict, why the layers of the agent context do not settle it.
- **Fix:** only in MUST broken and SHOULD broken: a hint of one or two lines. The person, or the agent that produced the work, decides what to fix.
- **Not reported:** what `rules-review-categories.md`, "Not reported", leaves out. A part the review could not read, e.g. a compressed diagram page or a file too large to read, is named under "Read" of "Context", with why.
- **Context:** what was given and read, last, for the reader who checks the review. The paths, as given, a path that does not exist marked so, or "the whole folder"; for a change, the changed files, as `review-target.md` gives them.

## Changed lines

Only for a change: a PR, or a branch of a feature. Sort each place of each finding:

- **On a changed line:** a changed file, at a line in its changed ranges. A range of lines counts when any of its lines is changed; a line that lists several lines of one file, e.g. `Makefile:36, 43, 50`, is split into the changed ones and the rest. A diagram element with no line counts when a changed line of its file holds its cell id, `id="<cell id>"`. A deleted file counts too, and so does a folder or the root of the repo when a deleted path is under the folder the rule names, e.g. a missing `/architecture/`: the change is the evidence. The place is marked `(changed line)`.
- **In a changed file:** a changed file, not on a changed line, or with no line. The place is kept, with no mark.
- **Any other place,** e.g. a file the review compared a changed file with: not kept as a place. When it is part of the evidence, the judgment or the fix names it. A finding left with no place keeps one line: the changed file it was tied to.

The changed lines are only a mark: a finding on a file the change touches is reported wherever in that file it is.
