# Rules Review Categories

The categories of what a check against the rules of the agent context finds, wherever it runs: a review skill, a check of the feature flow, or the list of decisions of an autonomous run. Shared by the review skills and the AI SDLC skills: each skill that uses it holds its own copy in its `references/`; the copies are the same.

## The categories

In this order, the order of a report:

1. **Conflict:** two rules of the agent context say different things about the same place, and the layers do not settle it: a repo layer wins over its platform, a platform over the rules of AIE OS, and a MUST of the rules of AIE OS over any layer. A person reviews it: the owners of the rules decide which holds.
2. **Exception:** a rule broken on purpose, with the reason stated in the repo, next to the code it concerns or in its `DEVELOPMENT.md`, an ADR or a `README.md`. The item gives the rule's strength, MUST or SHOULD, and quotes the reason. A person reviews it: they accept or reject the reason. The rule still holds: only a layer of the agent context changes a rule.
3. **MUST broken:** a rule with MUST or MUST NOT is broken, and no reason is stated. A defect.
4. **SHOULD broken:** a rule with SHOULD or SHOULD NOT, or a rule with no keyword, a plain imperative or a statement of practice, is broken, and no reason is stated. A defect.

Conflicts and exceptions need a person. Defects go back to whoever produced the work, to be fixed while the work is under way.

## Strength

From the keyword of the rule, in capitals as BCP 14 writes it. A lowercase "must" is no keyword.

- **MUST** or **MUST NOT:** MUST.
- **SHOULD**, **SHOULD NOT**, or no keyword: SHOULD.
- **MAY**, a clause that only allows something, or something a rule calls optional: never checked and never reported. The other clauses of the rule keep their own strength.

## Not reported

- A rule only a run answers, e.g. the tests or the static checks passing: the execution of a plan and CI run them.
- A rule about how a change was made, e.g. tests written first: the files do not show it.
- A rule that does not apply to what was checked.
