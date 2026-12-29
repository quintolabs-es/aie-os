# Version control

Apply these rules to every branch, commit and pull request of a work item, in every repo, whoever writes
them: a person, an agent or a skill. A work item is a feature or a bug. Its work ID is its feature ID or its
bug ID.

## IDs

- An epic ID is `E<n>`, e.g. `E12`. A feature ID is `<epic-id>-F<nn>`, two or more digits, e.g. `E12-F03`.
- A feature that belongs to no epic takes the epic ID `E0`, with the next number no feature of `E0` uses,
    e.g. `E0-F07`. It keeps its ID when it joins an epic later.
- A bug ID is the ID the bug was reported with, e.g. its key in a tracker, `PROJ-1234`: letters, digits and `-`
    only, so it fits a branch name.
- The ticket key is the key of the work item's ticket in the team's issue tracker, e.g. `PROJ-123`. A work item MAY have none.
- The ticket key MUST NOT replace the work ID: a feature keeps its feature ID in every branch, commit and
    pull request, with a ticket or without.
- Match an ID without regard to case or leading zeros. Write it as the work item writes it.

## Branches

- A work item MUST have one branch, with the same name in every repo it changes, until it is done.
- A feature branch MUST be `feature/<ticket-key>-<feature-id>-<slug>` when the feature has a ticket,
    e.g. `feature/PROJ-123-E12-F03-customer-credit-limit`, and `feature/<feature-id>-<slug>` when it has none,
    e.g. `feature/E12-F03-customer-credit-limit`. The ticket key comes first: an issue tracker that reads it links the
    branch, and the pull requests from it, to the ticket.
- A bug branch MUST be `bugfix/<ticket-key>-<bug-id>-<slug>` when the bug has a ticket, and
    `bugfix/<bug-id>-<slug>` when it has none. When the bug ID is the ticket key, it is written once, e.g.
    `bugfix/PROJ-1234-credit-limit-of-0-cannot-be-saved`.
- The slug is the title in kebab-case: lowercase, each run of characters other than `a-z` and `0-9` replaced by
    one `-`, none at either end, e.g. `customer-credit-limit` for "Customer credit limit".
- The name MUST NOT change. A later title change keeps it, and so does a ticket added after the branch exists.
    A branch deleted on merge is created again with the same name.
- Find the branch of a work item by its work ID, with a ticket key or without: `feature/*<feature-id>-*`,
    `bugfix/*<bug-id>-*`.
- A change after a feature is done is a new feature, with its own ID and branch. A bug in a feature that is
    done gets a bug branch; a bug in a feature still in progress is fixed on the feature branch.

## Commits

- A commit message MUST be `<ticket-key> <work-id>: <summary>` when the work item has a ticket, e.g.
    `PROJ-123 E12-F03: add credit limit to customer API`, and `<work-id>: <summary>` when it has none, e.g.
    `E12-F03: add credit limit to customer API`. When the bug ID is the ticket key, it is written once, e.g.
    `PROJ-1234: accept a credit limit of 0`.
- The summary says in a few words what the commit changes, e.g. `feature pack for Customer credit limit` or
    `acceptance tests, A new credit limit is saved`.

## Pull requests

- A pull request MUST go from the branch of the work item to the default branch of the repo.
- A pull request title MUST be `<feature-id> <feature title>: <repo change>`, e.g.
    `E12-F03 Customer credit limit: credit limit API`, and for a bug `<bug-id> <bug title>: fix`, e.g.
    `PROJ-1234 A credit limit of 0 cannot be saved: fix`. `<repo change>` names in a few words what the pull
    request adds to its repo.
- A branch MUST have at most one open pull request at a time. Commits pushed while it is open join it.

## Merging

- A branch MUST NOT be rebased: it is shared by everyone who works on the work item. Bring it up to date by
    merging the default branch into it.
- A pull request MUST be merged with a merge commit, not a squash. The branch continues after the merge; a
    squash would bring the merged commits back into it.
- Once a pull request of the branch has merged, bring the branch up to date with the default branch before
    the next pull request opens.
