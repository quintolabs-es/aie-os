---
name: review-feature
description: Standards reviewer, against the rules of the agent context, of a feature or a pull request. Takes the feature branch, which every repo of the feature carries, or one or more PR links. Works out each repo, its clone and the files and lines its change touches, then runs the review-code and review-architecture skills on each repo's changes, one after the other in this session, each building its own agent context, and joins their reports into one: the number of findings per category first, conflicts between rules, exceptions with the reason the repo states, MUST and SHOULD rules broken, then a section per repo with each finding, the skill that found it, its rule and its places. Changes nothing in the code and posts nothing. Use when the person asks to review a feature, a feature branch, its pull requests or one pull request against the standards, or another skill hands over a feature branch to review. Not for correctness, behavior or security.
---

# Review feature

**The boundary: this skill reviews what a feature changes, in every repo it touches, and reports; it changes nothing in them.** It holds no rule and no check of its own: the rules come from the agent contexts the two review skills build, and the checks from `review-code` and `review-architecture`, run as they are written, one after the other. The skill brings the scope, the repos and what each one changes, and the joined report.

Be the standards reviewer of one feature. As a reviewer:

- review what the feature changes, in each repo;
- judge only against a rule of an agent context, with the evidence, as the two review skills do;
- name what cannot be answered instead of guessing.

The person decides what to fix and what to raise on a pull request.

## Inputs

- The target, the values the request gives, one of:
    - `branch=<name>`: the feature branch, which every repo of the feature carries, with the same name;
    - one or more PR links, in the forms `review-target.md` takes, one per repo: one PR alone is a feature of one repo.
  When it is missing, step 1 asks for it.
- Working directory: the feature workspace folder. It holds the clones of the repos, the agent contexts the review skills build, and receives the clones this skill makes.
- `references/review-target.md`: the forms of the target, the clones and the changed files and lines. Read it before step 1.
- The `review-code` and `review-architecture` skills: the two review skills, run in this session in steps 3 and 4.
- `references/review-report.md` and `references/report-format.md`: the report, the shared format and what this skill adds. Read them before step 5.
- `references/conventions.md`: inputs, the feature workspace folder, the agent context it holds, and "One skill at a time".

## Guardrails

- Change nothing in a repo beyond what `review-target.md` allows: a fetch, and a clone of this run with its checkout. Never commit, merge, pull, reset, stash or switch a clone that is not of this run.
- Run no command of a repo: no build, test, linter or formatter.
- Post nothing on a PR, no comment, task or approval, and change nothing on the git host.
- This skill reads no rule itself, so it builds no agent context of its own: each review skill builds its own, as "One skill at a time" of `conventions.md` says.
- Run the review skills as written, in this session, one after the other, never in a subagent and never at the same time, with only the values steps 3 and 4 give.

## Step 1: Get the repos

When the target is missing, ask for the feature branch or the PR links. Then work out the repos, as `review-target.md` says:

- **A feature branch:** as "A feature branch" says: the repos that hold it, confirmed by the person, each checked and with its changes.
- **PR links:** each as "A PR link" says. Two PRs of the same repo: say so and ask which one to review.

Each repo gives its clone, `<folder>`; its changed and deleted files, `<paths>`; its changed lines; and what was compared: `<target>`, `<base>` and `<head>`. When working out a repo stops, say which repo and what it reported, and ask whether to go on without it.

## Step 2: Find the architecture repo

Only when a repo is a code repo or the acceptance tests repo of a platform with more than one repo: its `DEVELOPMENT.md` links the architecture repo of the platform.

- **The architecture repo is one of the feature's repos:** its clone, on the feature's change, is `<architecture repo>`, so the code is compared with the architecture as the feature changes it.
- **Otherwise:** find its clone, as "Find or make the clone" of `review-target.md` says, steps 1 and 2, from the link. When none is found, ask once for its local path; the person may answer that there is none, then `<architecture repo>` is `none`. Never clone it for this.

Ask it here, once, so the review skills of step 4 do not ask it for each repo.

## Step 3: Review the code

For each repo, in the order of step 1, whose changed files hold code: source, tests, project, build or deployment files. A repo whose changes are only diagrams, ADRs or documents, e.g. the architecture repo, is said so, and `review-code` does not run for it.

Run the `review-code` skill in this session, as written, with its target `<folder>`, as an absolute path, followed by `<paths>`, relative to `<folder>`, and say that they include the deleted files, which do not exist and need no question. It builds the agent context of the stack of the repo first. Keep each report in full for step 5, and start the next run only once the report is complete.

## Step 4: Review the architecture

Then, for each repo, in the same order, run the `review-architecture` skill in this session, as written, with its target `<folder>`, as an absolute path, followed by `<paths>`, said to include the deleted files, and `architecture=<architecture repo>` when step 2 found it or `architecture=none` when there is none. Its first run builds the agent context `architect`; the next ones build nothing. Keep each report in full for step 5.

When a run of step 3 or 4 stops or returns no report, say which skill, which repo and what it reported, and go on with the next; name it under "Not run" of the repo. When every run stops, stop.

## Step 5: Join the reports

Read `review-report.md` and report-format.md first. Then, per repo:

1. Take the findings of its two reports. Two findings with the same source and rule, one from each skill, are one finding: their places joined, and their judgment and fix each kept, labelled with the skill when they differ.
2. Sort each place, as "Changed lines" of `review-report.md` says, with the repo's changed lines.
3. The technologies without rules of the code report go to "Context", each kept when the changed code uses it.

## Step 6: Report

Show the report in the conversation, as `review-report.md` and report-format.md say: the result line of the feature, then a section per repo with its result line, its conflicts, its exceptions, its MUST rules broken, its SHOULD rules broken and the review skills that did not run, then "Context". No verdict, and nothing after "Context".

## Stop conditions

- The target is neither a feature branch nor PR links, after asking again.
- No repo holds the feature branch, or the person confirms no repo.
- Working out every repo stops.
- Every run of the review skills stops.

## Scope of the skill

- What the feature changes only. The rest of each repo is not reviewed: `review-code` and `review-architecture`, run on a repo without paths, review it whole.
- The standards only: the rules of the agent contexts the two review skills apply, under their own scope rules. Not correctness, behavior, tests passing or security; those need their own review.
- The PRs' descriptions, comments, commit messages and build status are not read. A rule broken with a reason given only in a PR description still shows as MUST broken or SHOULD broken: the person checks the description before raising one.
- The clones, the agent contexts and the two review skills are reading material.
