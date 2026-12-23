# Review Target

Shared by the review skills: `review-architecture`, `review-code` and `review-feature`. How a skill turns what it is given into a folder to read, the paths it reviews and, for a change, its changed lines. The skill says which forms it takes.

The feature workspace folder is the folder the agent starts from. A clone is a folder at its top level with a `.git` entry.

## The forms

Tell them apart by their shape, never by asking:

- **A PR link:** `https://bitbucket.org/<workspace>/<repo>/pull-requests/<n>` or `https://github.com/<owner>/<repo>/pull/<n>`, with or without a trailing part such as `/diff`, `/overview` or `/files`.
- **A repo URL:** `https://bitbucket.org/<workspace>/<repo>` or `https://github.com/<owner>/<repo>`, with or without a trailing `.git`, or an SSH remote, e.g. `git@bitbucket.org:<workspace>/<repo>.git`.
- **A feature branch:** `branch=<name>`.
- **A local folder:** anything else, a path.

Another host or form, e.g. a Bitbucket Server PR: say what was found and ask again.

## A local folder

Check that it exists and is a folder. When it is not, say what was found and ask again; for a shared repo that is not cloned yet, name it by its role, e.g. the architecture repo, and ask for its local path once it is cloned. The folder is reviewed as it is on disk, whatever branch it is on: `<folder>` is that path.

Paths given after it, `<paths>`, are files or folders inside `<folder>`, relative to it. An absolute path, or one that leads outside `<folder>`, is not accepted: say which and ask again. A path that does not exist may be a typo or a deleted file: name each and ask whether to go on. Paths handed over by another skill that says they include deleted files are kept without a question.

## Find or make the clone

For a repo URL, a PR link, or a repo added to a feature by its URL. Take the owner, the workspace on Bitbucket, and the repo name from the URL.

1. Read the remote of each clone of the feature workspace folder: `git -C <clone> remote get-url origin`. A clone matches when the last two segments of the remote's path, with a trailing `.git` dropped, are the owner and the repo, compared without case. The host is not compared: it can be an SSH host alias.
2. **One match:** it is `<clone>`. **More than one:** ask which one.
3. **None:** clone the repo into the feature workspace folder, into a folder named after the repo, e.g. `git clone <url> <repo>`. Work out the URL from the given URL and the person's setup: SSH, an SSH host alias for the host in `~/.ssh/config`, which is read and never changed, or HTTPS; ask when the setup is unclear. It shows the agent's normal permission prompt. When a folder of that name exists and is not a clone, or the clone fails, show what was found or git's error and stop. This clone is **a clone of this run**: the only kind of clone a review skill ever moves to another commit. It stays in the folder for the person.

Never commit, merge, pull, reset or stash in a clone, and never switch a clone that is not a clone of this run: a clone in the folder may hold the person's work. The only writes in a clone that is not of this run are `git fetch`, which updates remote-tracking references and objects only.

## A repo URL

The repo as it is on its default branch, on the remote.

1. Find or make the clone.
2. `git -C <clone> fetch origin`. The default branch, `<default>` below, is the one `git -C <clone> symbolic-ref --short refs/remotes/origin/HEAD` names, without `origin/`; when that is unset, `git -C <clone> ls-remote --symref origin HEAD` names it.
3. The clone must be at `origin/<default>`, with no local changes: `git -C <clone> rev-parse HEAD` is `git -C <clone> rev-parse origin/<default>`, and `git -C <clone> status --porcelain --untracked-files=no` prints nothing.
    - A clone of this run that is not: `git -C <clone> switch --detach origin/<default>`.
    - Any other clone that is not: say which commit it is at and which files it changes, and stop. Fix: the person moves it to `origin/<default>` once their work is safe, or names the folder instead, to review it as it is.

`<folder>` is `<clone>`. Paths given after the URL are handled as for a local folder.

## A PR link

The files the PR changes, at the PR's head, compared with the branch it merges into.

1. Find or make the clone.
2. **The head and the target.** The head is the last commit of the PR, `<head>`; the target is the branch the PR merges into, `<target>`.
    - **Bitbucket:** ask for the PR's source and destination branches, as the PR page shows them, unless they were given. `<head>` is the commit `git -C <clone> ls-remote origin refs/heads/<source>` prints. When it prints nothing, say so and stop: the source branch is gone, since the PR was merged or declined and its branch closed, or it is in a fork, which is not supported.
    - **GitHub:** `<head>` is the commit `git -C <clone> ls-remote origin refs/pull/<n>/head` prints; when it prints nothing, say so and stop. `<target>` comes from `gh pr view <url> --json baseRefName --jq .baseRefName`. When `gh` is missing or fails, ask for the target, as the PR page shows it.
3. **Fetch** the target and the head: `git -C <clone> fetch origin <target>`, then `git -C <clone> fetch origin <source>` on Bitbucket or `git -C <clone> fetch origin pull/<n>/head` on GitHub. When a fetch fails, show its error and stop.
4. **Check the clone,** in order. When a check fails, say what was found, give its fix and stop; the person applies the fix and runs the skill again.
    1. **No local changes:** `git -C <clone> status --porcelain --untracked-files=no` prints nothing. Otherwise list the files it prints: the files on disk are not the PR's. Fix: the person commits, stashes or drops them.
    2. **At the head:** `git -C <clone> rev-parse HEAD` is `<head>`. A clone of this run is moved there: `git -C <clone> switch --detach <head>`. Any other clone: say which commit it is at. Fix: `git -C <clone> switch --detach <head>`, once the person's work is safe.
    3. **Full history:** `git -C <clone> rev-parse --is-shallow-repository` prints `false`. Fix: `git -C <clone> fetch --unshallow origin`.
    4. **The merge base:** `git -C <clone> merge-base origin/<target> HEAD` prints a commit, `<base>`. Otherwise the PR and the target share no history: no fix.
    5. **Not merged:** `git -C <clone> merge-base --is-ancestor HEAD origin/<target>` fails. When it succeeds, the head is already in the target: there is nothing to review. No fix.
5. **The changes,** from `<base>` to `HEAD`, as "Changed files and lines" says. When the person gave the source or the target branch, show the number of commits, `git -C <clone> rev-list --count <base>..HEAD`, and of changed and deleted files, and ask whether they match the PR page. On a no, go back to step 2.

`<folder>` is `<clone>`, and `<paths>` are the changed and the deleted files, with the changed lines kept for the report. The deleted files do not exist and need no question.

## A feature branch

Every repo of the feature workspace folder that holds the branch, each at the branch's last commit, compared with its default branch.

1. `git -C <clone> fetch origin` in each clone of the folder. A clone holds the branch when `git -C <clone> rev-parse --verify --quiet refs/heads/<branch>` or `refs/remotes/origin/<branch>` prints a commit; the local branch wins when both exist. That commit is the repo's `<head>`.
2. Show the repos found, each with its `<head>`, and ask the person to confirm the list. The person may drop a repo, or add one by its URL: find or make its clone, as above, which must hold the branch too.
3. **Check each clone,** as "A PR link", step 4, says, with `<head>` the branch's last commit and `<target>` the repo's default branch, worked out as "A repo URL", step 2, says. For a clone not of this run, being at the head means the branch checked out with nothing to commit: `git -C <clone> symbolic-ref --short HEAD` is `<branch>` and `HEAD` is `<head>`. A repo whose default branch has no commits has no merge base: every file at the head is a changed file.
4. **The changes** of each repo, from its `<base>` to `HEAD`, as "Changed files and lines" says. A repo with no changes is said so and left out.

Each repo gives its own `<folder>`, the clone, and `<paths>`, its changed and deleted files, with the changed lines kept for the report.

## Changed files and lines

From the diff between two commits, `<base>` and `HEAD`, with only the file and hunk headers, so a large diff stays readable:

```bash
git -C <clone> -c core.quotePath=false diff --no-ext-diff --no-color --src-prefix=a/ --dst-prefix=b/ --find-renames --unified=0 <base> HEAD | grep -E '^(diff --git|new file|deleted file|rename from|rename to|Binary files|@@ )'
```

- **Changed files:** each file that exists at `HEAD`, with its line ranges added or changed, from the `+<start>,<count>` part of each hunk header: `+<start>` alone is one line, and a count of 0 adds no line. A binary file is changed with no lines.
- **Deleted files:** each file the change deletes, and the old path of a renamed file. They are reviewed against the rules that require them.
- **Untracked files** of the clone, from `git -C <clone> ls-files --others --exclude-standard`, are not part of the change: the report names them, and they are not reviewed.

When the diff is empty, say so and stop. A change that only deletes files goes on, with no changed files.
