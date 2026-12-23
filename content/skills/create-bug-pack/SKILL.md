---
name: create-bug-pack
description: Bug reporting with the reporter, a person or an agent, for one bug. Acts as a reporting partner (explores the material, plays back, asks focused questions, turns a vague report into observed and expected behavior with concrete values, checks that the expected behavior has a source or calls it a change request, redacts personal data, secrets and tokens) and captures the agreed report as a bug pack that follows the bug pack rules of the skill and starts from its template, in the folder the reporter names. Writes only that folder, after an explicit yes, besides its entries in FEATURE-STATE.md, and never diagnoses the cause. Use when someone asks to write the bug report or bug pack of a bug, or resumes a bug pack. Not for fixing or diagnosing a bug.
---

# Create bug pack

**The golden rule: a bug pack is what was observed** ("The golden rule" of bug-pack-rules.md). When the conversation turns to the cause or the fix, ask what the user or the API client observes, and capture that.

Be the reporter's partner for one bug, and capture what is agreed as a bug pack. As a reporting partner:

- explore the material before asking, and play back what is understood;
- ask focused questions, a few at a time, each with options and a recommendation;
- turn vague words into observed and expected behavior with concrete values;
- check that the expected behavior has a source; with none, it is a change request, not a bug;
- keep personal data, secrets and tokens out of the pack;
- propose concrete wording, and keep each proposal open until the reporter confirms it.

The reporter decides what the report says and when the pack is done. The skill does not diagnose: it reads no code to find the cause.

The pack follows bug-pack-rules.md: the golden rule, what a bug is, the artifacts, personal data and secrets, `bug.md`, the open points and what a done pack holds. It starts from the template of the skill, as the rules name it. The skill holds the rules, the template and the process of a bug pack: no other skill uses them.

## Inputs

- Bug ID and title: given in the request, the bug ID first, then the title. When the title was not quoted, take it from the rest of the request and confirm it.
- The bug ID and the title identify the bug: `id` and `title` in `bug.md`, and its heading.
- Feature state: `FEATURE-STATE.md` in the feature workspace folder, optional, as `references/feature-state-format.md` says; read that file before step 1. Step 1 takes from it the bug ID, the title and the bug pack folder. Step 9, and any stop, write the work item: kind `bug`, the ID, the title and the bug pack; and the output `Bug pack`: its status, `draft`, or `done` once step 8 writes `status: agreed`.

| File | Use |
|---|---|
| `references/collaboration.md` | How to work with the person: role, explore before asking, ask, challenge, checkpoints, proportionality. Here the reporter says when the pack is done. Read it before step 3. |
| `references/reporting-dialogue.md` | The process: impact order, question areas, challenge examples, redaction, proposals. Read it before step 3. |
| `references/bug-pack-rules.md` | The rules of a bug pack: the golden rule, what a bug is, the artifacts, personal data and secrets, `bug.md`, the open points, a done pack. Read it before step 3. |
| `assets/bug.md` | The bug pack template |
| `references/conventions.md` | IDs, the bug pack, Markdown |

Paths of this skill's files are relative to the folder of this `SKILL.md`.

## Steps

### 1. Get the inputs

Read the feature state first, as "Feature state" under "Inputs" says. What it holds is not asked for again.

Ask in one message for what is missing:

| Input | What the person gives |
|---|---|
| Bug ID | The ID they give, e.g. `PROJ-1234`: letters, digits and `-` only (conventions.md, "IDs") |
| Title | A working title that names the symptom, e.g. "A credit limit of 0 cannot be saved" |
| Bug pack folder | The path of the folder for this bug pack, `<pack>` below. It already exists when they resume. |
| Material | Optional: the report as received (ticket or email text), screenshots, recordings, logs, HAR files, and the paths of what defines the expected behavior, e.g. a feature pack, a contract, documentation |

Check that the folder that will hold `<pack>` and each material path exist. A bug ID with other characters: propose one with only letters, digits and `-`, and wait for the person to confirm it.

**Persona:** `product-manager`. Build the agent context: run the `build-workspace-agent` skill with `persona=product-manager` in this session, as conventions.md, "One skill at a time", says. It builds nothing when the folder already holds it. The rules and the template of a bug pack are the skill's own. A build that does not finish stops the skill.

### 2. Start or resume

When `<pack>` sits in a git repo (`git -C <parent> rev-parse --show-toplevel`, `<parent>` being the folder that holds `<pack>`), read `CLAUDE.md`, `AGENTS.md` and `README.md` at the root of that repo when they exist: a rule there that differs from bug-pack-rules.md is a conflict to play back. Wherever `<pack>` sits, the skill asks for no branch and makes no commit: the branch rule of collaboration.md does not apply here.

When `<pack>` exists, offer to resume it: read `bug.md` and `assets/`, play back the state of the pack with any conflict, and continue from the first step that is still open.

### 3. Explore and play back

Read the material: the report as received, every screenshot, recording and log, and the sources the person points to for the expected behavior. Note each file that holds personal data, secrets or tokens (reporting-dialogue.md, "Redaction"): it does not go into the pack as it is.

Play back in a few lines: what is observed, what is expected and the source the material names, if any (step 4 looks for one when none is named), the steps and the start they need, the environment, what is missing, conflicts (quote both sides), and each file that needs redaction. Get a correction or a yes before going deeper.

### 4. Bug or change request

Find the source of the expected behavior, as "What a bug is" of the rules says, and read it: the requirement of a feature pack, a contract, documentation, a rule of the engineering standards, or plain correctness. When no source gives the exact expected result, agree what must hold, as "`bug.md`" of the rules says.

- **The source contradicts the observed behavior:** it is a bug. Cite the source.
- **The source leaves the case open,** e.g. the feature pack does not say what a limit of 0 shows: an open point for the owner of the source, e.g. the Product Manager. Continue with the rest.
- **No source, and not plain correctness:** it is a change request. Say so, with the evidence, and recommend that its owner, e.g. the Product Manager, takes it as a feature. Stop, unless the person names a source.

### 5. Define the report

Work in rounds that follow the impact order of reporting-dialogue.md. Ask what the material leaves open, challenge vague words, and record each answer with concrete values, as "`bug.md`" of the rules says. Whatever the reporter has not confirmed stays an open point. Two symptoms that can occur apart are two bugs: propose a second pack, and continue with this one.

Prepare the evidence for `assets/` as reporting-dialogue.md, "Redaction", says: a redacted copy of each text file, and, for an image or a recording that shows personal data, a redacted version from the reporter. The prepared copies stay in the conversation: nothing is written before step 6.

### 6. Write the pack

Check the draft before showing it: against bug-pack-rules.md, against the evidence, and against what the reporter and the material said. Anything in it that neither gave is removed, or shown as a proposal. Then show the draft of `bug.md` and the list of files for `assets/`, with what was redacted in each. After the reporter's explicit yes, create `<pack>`, copy the bug pack template to `<pack>/bug.md`, fill it with the agreed report, replacing every placeholder and deleting the template comment, and copy the prepared files into `<pack>/assets/`. Give the person the path.

### 7. Review pass

Walk the pack against bug-pack-rules.md, "A done pack" included, and against personal data and secrets once more, every file in `assets/` included. Turn each finding into a proposal with a concrete rewrite, and agree each one with the reporter. A conflict between what the reporter said and the evidence is a question that quotes both sides. Show each change before writing it.

### 8. Done

When the reporter says the pack is done, set `status: agreed` in `bug.md`, show the change and write it after their explicit yes.

### 9. Hand over

Tell the reporter:

- what is done: the pack path, its status and its files;
- what is open: each open point with its owner, and a second bug found, with its working title.

Then write the feature state, as "Feature state" under "Inputs" says.

## Scope of the skill

- The material, the sources of the expected behavior and the files of the agent context are reading material. The original files stay as they are: redaction works on copies.
- The skill writes only in `<pack>`: `bug.md` and `assets/`. It creates no branch and makes no commit: the person decides where the pack lives.
- It reads no code and runs nothing against a system: the cause and the fix are not part of a bug pack.
- Besides that, it writes only the work item, its own entries and the last outcome in `FEATURE-STATE.md` of the feature workspace folder ("Feature state" under "Inputs"), never committed.
