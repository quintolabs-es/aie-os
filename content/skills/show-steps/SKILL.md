---
name: show-steps
description: Prints the skills of every flow in the guide of the AI SDLC, in order, e.g. building a feature, fixing a bug and reviewing a pull request, read from the guide of this skill at run time. A cheat sheet, one command per line, nothing else. Changes nothing and works out nothing about the folder. Use when the person asks for the steps of a flow or which skill comes after the one just run.
---

# Show steps

Print a cheat sheet of the AI SDLC: the skills of every flow in the guide, in order, one command per line. The guide is the only source. The steps of this skill hold no skill name or order of their own, so the cheat sheet always matches the guide.

## Inputs

- Flow: optional, a word in the request that names one flow: `feature`, `bug` or `review`. When missing, print every flow.
- The guide: `references/flows.md`, relative to the folder of this `SKILL.md`.

## Guardrails

- Read only the guide. Run no command, read nothing in the folder or its repos, write nothing.
- Never run a skill of the cheat sheet: the person runs each one.
- Take every skill and its order from the guide as it is now. Add none the guide does not have and drop none, the optional ones included.
- When the guide cannot be read, say so, with its path, and stop. Never print a cheat sheet from memory.

## Steps

### 1. Read the guide

Read the guide whole. Its flows are its `##` sections that hold steps: `###` headings that start with a step number or ID, e.g. `### 5. Write the feature pack`, `### 4. Build the agent context (optional)` or `### B2. Write the bug pack`.

For each step, in order:

- **Skill:** the first line, in its code blocks with no language, as written, arguments included. It starts with the name of the skill. A code block with a language, e.g. `bash` or `text`, holds no skill.
- **Optional:** when its heading says "(optional)", or a condition in parentheses that starts with "when", e.g. "(when acceptance tests fail)": keep its words.
- **Title:** from its heading: without the number, "(optional)" or the condition, and the persona in parentheses.
- **Reuse:** a step with no code block of its own that names steps of another flow, e.g. "Steps 1 to 4": in its place, the skills of those steps, in order.
- A step with no such line and no reuse, e.g. creating the feature workspace folder or opening the pull requests, has no skill: leave it out.

### 2. Pick the flows

With no argument, every flow, in the guide's order. With an argument, the one flow with a word in its name that equals the argument, ignoring case and a final "s" on either, e.g. `bug` picks "Fix a bug". When no flow or more than one matches, print only this, in a `text` code block, with the flow names padded to one column, and stop:

```text
"<argument>" picks no single flow. The flows of the guide:
<flow name>  <command>show-steps <its word: feature, bug or review>
```

### 3. Print the cheat sheet

`<command>` is how the agent of this session runs a skill of AIE OS: `/aie-os:` in Claude Code, `$` in Codex. Each line is `<command>` followed by the skill line of the step.

One `text` code block, a blank line between flows:

```text
<flow name>
  <command><skill> (optional)
```

- `(optional)` only on an optional step, or its condition in the words of its heading, e.g. `(when acceptance tests fail)`.
- When two lines of a flow are the same, add ` · <title>` to each, after `(optional)` or the condition, if any, to tell them apart.

Nothing else, before or after the block: no introduction, no explanation, no links, no advice on which skill comes next.
