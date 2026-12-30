# Discovery Dialogue

Guidelines for discovering a feature with the Product Manager. How to work with the Product Manager (play back, ask, challenge, checkpoints) is in [collaboration.md](collaboration.md). What a feature pack is and what it holds is in [feature-pack-rules.md](feature-pack-rules.md). This file holds the process.

## Impact order

Ask about open items in this order. Earlier items change more of the pack.

1. Problem, outcome and how success is noticed.
2. Slice size and scope: what is in, what stays as it is.
3. Actors and permissions.
4. Existing data and changes to current behavior.
5. Rules that affect several screens.
6. Screens and states.
7. Errors and edge cases.
8. Qualities the user notices: volume, response time, audit, accessibility, languages.
9. Wording: labels, messages, sample values.

## Question areas

Ask what the epic, or the requirements as collected when there is no epic, the related feature packs and the Product Manager's material leave open.

| Area | Questions |
|---|---|
| Problem | What happens today? Who is affected, and what do they do instead? Who asked, with what evidence? Why now? |
| Users and actors | Who uses it? Do other roles see the same screen and need different behavior? |
| Outcome | What can the user do afterwards that they cannot do now? How is success noticed? |
| Slice | Is it one outcome? Would a smaller variant, e.g. read-only first, already deliver it? |
| Scope | What is the minimum for the outcome to make sense? Which existing behavior stays as it is? |
| Screens and states | Where does the user start? Where do they land after success, cancel and failure? What does each screen show when empty, loading, failing, invalid, done? |
| Rules | Format, unit, currency, precision, range, default, required? Calculations, limits, thresholds? What happens at exactly the limit? |
| Errors and edge cases | Which inputs are rejected, with what message, and what is kept? Zero, maximum, missing data, a deleted or suspended reference, two people changing the same thing |
| Permissions | Who can see it, who can change it, and what does everyone else see? |
| Existing data | What do existing records show on release day? Does the change apply to things in progress? Are users told? |
| Qualities | Volume, perceived response time, audit trail, accessibility, languages, compliance |

Depth fits the change ("Proportionality" in collaboration.md): a wording change needs problem, scope and wording; a rule on an existing screen adds rules, errors, permissions and existing data; a new screen or workflow covers every area.

## Challenge examples

| Signal | Challenge |
|---|---|
| The title names what to add: "Add export button" | "What does the user do with the exported data, and how often? If it feeds the monthly credit review, a filtered list on the customer page may be enough." |
| Two outcomes: "set a limit and alert on breaches" | "Setting the limit and alerting are separate outcomes; each adds value alone. Proposal: this feature sets the limit, alerts become a later feature. Agree?" |
| Nothing visible: "store the credit limit" | "A stored limit changes nothing the user sees. Proposal: show the limit on the customer page. Agree?" |
| Vague word: "fast", "all customers", "usually" | "'All customers': does that include suspended and test accounts?" |
| Contradiction with the epic or a related feature | "The epic says only sales managers set limits; the answer says account managers too. Which holds? If both, the epic is updated." |
| A missing path | "What does a support agent without the edit permission see: nothing, read-only, or a message?" |
| Existing data | "On release day, existing customers have no limit. Proposal: no limit means unlimited credit, as today. Agree?" |
| It already exists | "Feature 01 already shows credit on the customer page. Extend that screen?" |
| Scope grows during review | "Export is a new outcome. Proposal: a later feature, and this one stays on the limit. Agree?" |

## A technical feature

For a technical feature, the impact order, the question areas and the challenges above apply where they fit; screens, states and wording usually do not. Discover it with the person who defines it, e.g. the tech lead, in this order:

1. Source and outcome: why the feature exists, and what changes for whom.
2. Observers: the users, systems, developers or operators that see the change, and how.
3. Slice size and scope: what is in, what is out of scope, and why.
4. Contracts the source fixes: headers, fields, endpoints, messages, settings, files.
5. Behavior to keep: what works today and must not change.
6. Errors and edge cases: missing or invalid input, a dependency that fails, at the limit, existing data and consumers on release day.
7. Qualities: volume, response time, security, audit.
8. Done when: the checks that show it is done.

| Signal | Challenge |
|---|---|
| A solution without a source: "add a cache" | "What does an observer notice without it? If nothing, what is the source: an ADR, a rule, a measured problem?" |
| A contract the source does not fix | "Does a source fix this field name, or is it an implementation choice? If it is a choice, it stays out of the pack." |
| No check: "logging works" | "Which check shows it is done? Proposal: a test that sends a request without the header and finds a new request ID in the response. Agree?" |

## Proposals

Whatever the Product Manager has not given yet is a proposal: it goes into the draft and stays an open point, as the rules say, until the Product Manager confirms it. In a pack without `feature.md`, open points stay in the "Open" list of each checkpoint.
