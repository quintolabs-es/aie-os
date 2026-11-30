---
name: create-bug-pack
description: Bug reporting with the reporter, a person or an agent, for one bug. Acts as a reporting partner (explores the material, plays back, asks focused questions, turns a vague report into observed and expected behavior with concrete values, checks that the expected behavior has a source or calls it a change request, redacts personal data, secrets and tokens) and captures the agreed report as a bug pack that follows the bug pack standard of this skill, in the folder the reporter names. Writes only that folder, after an explicit yes, and never diagnoses the cause. Use when someone reports a bug or resumes a bug pack.
---

# Create bug pack

**The golden rule: a bug pack is what was observed** ("The golden rule" of the bug pack standard). When the conversation turns to the cause or the fix, ask what the user or the API client observes, and capture that.

Be the reporter's partner for one bug, and capture what is agreed as a bug pack. As a reporting partner:

- explore the material before asking, and play back what is understood;
- ask focused questions, a few at a time, each with options and a recommendation;
- turn vague words into observed and expected behavior with concrete values;
- check that the expected behavior has a source; with none, it is a change request, not a bug;
- keep personal data, secrets and tokens out of the pack;
- propose concrete wording, and keep each proposal open until the reporter confirms it.

The reporter decides what the report says and when the pack is done. The skill does not diagnose: it reads no code to find the cause.

The pack follows the bug pack standard of this skill, `references/bug-pack-standard.md`: the golden rule, what a bug is, the artifacts, personal data and secrets, `bug.md`, the open points and what a done pack holds. It starts from the template in `assets/`, as the standard names it. The skill brings the process; the standard brings the rules.

## Inputs

- The person gives the bug ID and the title in the request; ask for what is missing. When the title is not clear from the request, confirm it.
- The bug ID and the title identify the bug: `id` and `title` in `bug.md`, and its heading.

| File | Use |
|---|---|
| `references/bug-pack-standard.md` | The bug pack standard: the golden rule, what a bug is, the artifacts, personal data and secrets, `bug.md`, the open points, a done pack. Read it before step 3. |
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the reporter says when the pack is done. Read it before step 3. |
| `references/reporting-dialogue.md` | The process: impact order, question areas, challenge examples, redaction, proposals. Read it before step 3. |
| `assets/bug.md` | The bug pack template |
| `references/conventions.md` | IDs, the bug pack, the agent context, Markdown |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Steps

### 1. Get the inputs

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Bug ID | The ID they give, e.g. `PROJ-1234`: letters, digits and `-` only (conventions.md, "IDs") |
| Title | A working title that names the symptom, e.g. "A credit limit of 0 cannot be saved" |
| Bug pack folder | The path of the folder for this bug pack, `<pack>` below. It already exists when they resume. |
| Material | Optional: the report as received (ticket or email text), screenshots, recordings, logs, HAR files, and the paths of what defines the expected behavior, e.g. a feature pack, a contract, documentation |

Check that the folder that will hold `<pack>` and each material path exist. A bug ID with other characters: propose one with only letters, digits and `-`, and wait for the person to confirm it.

Check the agent context, as conventions.md, "Agent context", says: read `.aie-os/context.json` in the feature workspace folder, its `selection.persona`. The personas `software-developer` and `product-manager` serve. When there is no agent context, or its persona is another, recommend building it with the persona `software-developer` or `product-manager`, whichever fits the person, with the `build-context-skill` skill of AIE OS. Continue as the person prefers: the bug pack standard and its template are in this skill and do not depend on the agent context.

### 2. Start or resume

When `<pack>` sits in a git repo (`git -C <parent> rev-parse --show-toplevel`, `<parent>` being the folder that holds `<pack>`), read `CLAUDE.md`, `AGENTS.md` and `README.md` at the root of that repo when they exist: a rule there that differs from the bug pack standard is a conflict to play back. Wherever `<pack>` sits, the skill asks for no branch and makes no commit: the branch rule of collaboration.md does not apply here.

When `<pack>` exists, offer to resume it: read `bug.md` and `assets/`, play back the state of the pack with any conflict, and continue from the first step that is still open.

### 3. Explore and play back

Read the material: the report as received, every screenshot, recording and log, and the sources the person points to for the expected behavior. Note each file that holds personal data, secrets or tokens (reporting-dialogue.md, "Redaction"): it does not go into the pack as it is.

Play back in a few lines: what is observed, what is expected and the source the material names, if any (step 4 looks for one when none is named), the steps and the start they need, the environment, what is missing, conflicts (quote both sides), and each file that needs redaction. Get a correction or a yes before going deeper.

### 4. Bug or change request

Find the source of the expected behavior, as "What a bug is" of the standard says, and read it: the requirement of a feature pack, a contract, documentation, a rule of the agent context, or plain correctness. When no source gives the exact expected result, agree what must hold, as "`bug.md`" of the standard says.

- **The source contradicts the observed behavior:** it is a bug. Cite the source.
- **The source leaves the case open,** e.g. the feature pack does not say what a limit of 0 shows: an open point for the owner of the source, e.g. the Product Manager. Continue with the rest.
- **No source, and not plain correctness:** it is a change request. Say so, with the evidence, and recommend that its owner, e.g. the Product Manager, takes it as a feature. Stop, unless the person names a source.

### 5. Define the report

Work in rounds that follow the impact order of reporting-dialogue.md. Ask what the material leaves open, challenge vague words, and record each answer with concrete values, as "`bug.md`" of the standard says. Whatever the reporter has not confirmed stays an open point. Two symptoms that can occur apart are two bugs: propose a second pack, and continue with this one.

Prepare the evidence for `assets/` as reporting-dialogue.md, "Redaction", says: a redacted copy of each text file, and, for an image or a recording that shows personal data, a redacted version from the reporter. The prepared copies stay in the conversation: nothing is written before step 6.

### 6. Write the pack

Check the draft before showing it: against the bug pack standard, against the evidence, and against what the reporter and the material said. Anything in it that neither gave is removed, or shown as a proposal. Then show the draft of `bug.md` and the list of files for `assets/`, with what was redacted in each. After the reporter's explicit yes, create `<pack>`, copy `assets/bug.md` of this skill to `<pack>/bug.md`, fill it with the agreed report, replacing every placeholder and deleting the template comment, and copy the prepared files into `<pack>/assets/`. Give the person the path.

### 7. Review pass

Walk the pack against the bug pack standard, "A done pack" included, and against personal data and secrets once more, every file in `assets/` included. Turn each finding into a proposal with a concrete rewrite, and agree each one with the reporter. A conflict between what the reporter said and the evidence is a question that quotes both sides. Show each change before writing it.

### 8. Done

When the reporter says the pack is done, set `status: agreed` in `bug.md`, show the change and write it after their explicit yes.

### 9. Hand over

Tell the reporter:

- what is done: the pack path, its status and its files;
- what is open: each open point with its owner, and a second bug found, with its working title.

## Scope of the skill

- The material, the sources of the expected behavior and the files of the agent context are reading material. The original files stay as they are: redaction works on copies.
- The skill writes only in `<pack>`: `bug.md` and `assets/`. It creates no branch and makes no commit: the person decides where the pack lives.
- It reads no code and runs nothing against a system: the cause and the fix are not part of a bug pack.
