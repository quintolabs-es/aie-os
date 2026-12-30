# Feature pack rules

The rules of a feature pack: the definition of one feature, as the user, or the system or person that uses it, observes it.

## Product and technical features

- A product feature changes behavior that mainly affects the direct user experience: screens, flows, messages, notifications. It gets a product feature pack.
- A technical feature is any other feature, e.g. a backend service that sends emails, a contract with another system, a platform capability, or a change that follows a new ADR or rule. It gets a technical feature pack ("A technical feature pack").
- Decide which one with common sense, from the material. It only selects the template and the rules that apply.
- Every rule of this file applies to both, unless it names one of them.

## The golden rule

- The golden rule applies to a product feature pack.
- A product feature pack MUST describe product behavior only: what the product does, how it looks and feels, and the rules it follows, as the user experiences them. How the product is built (components, services, storage, technologies) stays outside the pack.
- Capture a technical choice as what the user must observe, and how soon:
    - "Use a queue for the alerts." becomes "The account manager gets the notification within one minute of the state change."
    - "Add a credit_limit column." becomes "Each customer has a credit limit in the account currency, 2 decimals."
    - "Expose a PATCH endpoint." becomes "The customer's own system can change a customer's credit limit, and the customer page shows the new value."
    - "Cache the exposure." becomes "The exposure shown is at most 5 minutes old."

## What a feature is

- A feature MUST deliver one outcome, end to end: from what the user does to what the user observes, or, for a technical feature, to what the system or person that uses it observes.
- A feature MUST be valuable on its own, even when no other feature of the epic ships yet.
- Size a feature by product scope and value, as one increment an agent can implement in one iteration.
- Split a feature when its parts serve different outcomes, or when a part delivers value on its own. Signals of a feature that is too big: two actors with separate goals, "and also" in the outcome sentence, screens with no path between them.
- Grow a feature, or merge it with another, when no one would notice the result if only this feature shipped: no user, no system and no developer that uses it. Signals of a feature that is too small: no change that anyone observes, or a step that is useful only with the next one.
- Shrink the scope when a smaller one still delivers the outcome. Keep a part in when the outcome is not meaningful without it.
- A feature that relies on a later feature of the epic states what the user sees when it is released first, or is merged with it.
- When a feature is split, note the parts it does not cover as later features, under "Open points" or in the epic.

## A feature without an epic

- A feature SHOULD come from an epic. A feature that no epic names yet is written from the requirements as collected, in any form: notes, a requirements document, a ticket. They take the place of the epic in every rule of this file.
- Its ID is `E0-F<nn>`, and its pack lives where the requirements repo keeps the features of no epic, e.g. `epics/epic-0-no-epic/features/<nn>-<slug>/`.
- The requirements are not committed. "Stories" names the needs of the requirements the feature covers, with where each comes from, e.g. "the customer request of 2026-12-10, point 3", or is left out.
- "Open points" MUST hold the epic it joins, and the later features the requirements hold beyond this pack.

## The artifacts

- The artifacts below are those of a product feature pack. A technical feature pack has its own ("A technical feature pack").
- A product feature pack MUST be one folder with the artifacts the feature needs, and hold `mockup.html`, `feature.md`, or both:
    - `mockup.html` comes first: the main description of the behavior and the look and feel.
    - `feature.md` adds what the mockup cannot show.
    - `assets/` holds the files both use: images for the mockup, sample files, screenshots of the current product.
- Start each artifact from its template, and replace every `{{...}}` placeholder:
    - `mockup.html` from the mockup starter, [mockup-starter.html](../assets/mockup-starter.html).
    - `feature.md` from the `feature.md` template, [feature.md](../assets/feature.md).
- Put each kind of content where it belongs:
    - **Screens the feature adds or changes, and their states:** every screen and state in the mockup, named in the "Mockup" section of `feature.md`.
    - **Labels, field names, sample values, messages, error texts that a person sees:** in the mockup, exactly as the person sees them. In `feature.md` only when the mockup does not show them.
    - **Look and feel, navigation between screens:** in the mockup.
    - **What the user can do after the feature, and why it matters:** "Summary" in `feature.md`.
    - **The user stories covered:** "Stories" in `feature.md`, linked to the epic.
    - **Rules, limits, calculations, permissions, notifications, edge cases:** their visible effect in the mockup, the rules themselves in "Requirements not in the mockup" in `feature.md`.
    - **Questions still open:** "Open points" in `feature.md`.
- A feature without UI, e.g. a notification sent to another system, is described in `feature.md` alone, or with a mockup of what someone observes: an email, a report, a table of example inputs and results.
    - When only a program observes the result, e.g. a system that calls an API, `feature.md` names what it gets in words, with sample values: "the status, always `ok`". Field names, paths, methods and status codes are the API contract, which is decided with the implementation, not in the feature pack.
- Requirement IDs (`R-<n>`) live in `feature.md` only; the mockup shows the behavior itself.

## A technical feature pack

- A technical feature pack MUST be one folder with `feature.md`, started from the technical `feature.md` template, [technical-feature.md](../assets/technical-feature.md), with every `{{...}}` placeholder replaced. It has no mockup. `assets/` holds the files it links: samples, examples of inputs and results, the current output.
- It MUST describe what changes as its observers see it: a user, another system, a developer or an operator.
- It MAY state a contract, e.g. a header, a field, an endpoint, a message, a setting or a file, when the contract is the requirement or a source fixes it. How it is built otherwise stays outside the pack.
- Put each kind of content where it belongs:
    - **What changes, who or what observes it, and why it matters:** "Summary".
    - **Why the feature exists:** "Source", with a link to each source: an ADR, a rule of the engineering standards, a contract, a ticket, the epic's stories.
    - **What must hold after the feature:** "Requirements", as `R-<n>`, the same as in a product feature pack.
    - **Existing behavior that does not change:** "Behavior to keep".
    - **What the feature does not change, and why:** "Out of scope".
    - **The checks that show the feature is done,** e.g. a command and its result, or a test suite that passes: "Done when".
    - **Questions still open:** "Open points".

## The mockup

- The mockup applies to a product feature pack.
- `mockup.html` MUST be one self-contained file with inline CSS and JS and relative links, so it opens anywhere. Images go inline or in `assets/`, linked as `assets/<file>`.
- Sample data MUST be invented. Make it realistic.
- One screen element (`data-screen`) per screen and one state element (`data-state`) per state, each reachable at `mockup.html#<screen>/<state>`. Buttons with `data-goto` click through the flow.
- Show every state the screen can show: populated, empty, loading, error, validation, success, no permission.
- Show the intended look and feel.

The mockup shows what the feature changes against the product as it is assumed when the feature ships: the screens of an earlier feature pack or of the current product. The rest of the screen is that assumed product.

- Every element the feature adds or changes MUST carry `data-feature="<feature-id>"`, except in a gallery; a changed text is wrapped in `<span data-feature="<feature-id>">`. Everything else carries no mark.
- The mockup bar has the toggle "Highlight what this feature adds", on by default: every marked element shows a dashed outline. The toggle is there only when the page has marked elements.
- A tour walks the reader through the marked places in the order of the feature's scenario. A step opens the screen and the state, does the action for the reader (opens a dialog, enters edit mode), scrolls to the target and rings it. A bar at the bottom shows the step number, its title, a short text, and Back, Next and Skip. The tour starts when the mockup opens without a hash; a deep link opens without it. The mockup bar lists the steps under "This feature" and has "Start the tour".
- While the highlight is on, block-level targets of the tour carry their step number as a badge. Inline targets carry no badge.
- The "Mockup" section of `feature.md` says where the unmarked screens come from and lists what the feature adds, one item per marked place. What the feature removes is listed there too.
- A feature that adds one component to many screens MAY use a gallery instead: every state of the component side by side, plus an "In place" link that opens the screen that holds it. A gallery needs no marks: everything it shows is the feature's.

## `feature.md`

- The frontmatter MUST hold `id` and `title` as agreed, and `epic` as the epic names itself, or `none` for a feature without an epic. It holds no status: `FEATURE-STATE.md` of the feature workspace folder records where the pack stands. The `status` field of an older pack may stay; nothing reads it.
- Each item under "Requirements not in the mockup", or under "Requirements" of a technical feature pack, MUST be one requirement, `- R-<n>: <requirement>`, numbered from 1. Once merged, IDs stay stable: a new requirement gets a new number.
- Each requirement MUST be testable, with concrete values: numbers with unit and currency, texts in quotes, exact limits and what happens at the limit:
    - "Handle zero limits." becomes "A limit of 0 shows 'No credit' and blocks new orders."
    - "Show an error." becomes "Saving a negative limit shows 'The limit cannot be negative.' and keeps the previous value."
    - "Managers can edit." becomes "Sales managers can change the limit; every other role sees it read-only."
    - "The limit updates quickly." becomes "The new limit applies to the next order saved after the change."
- Use the sections the feature needs: "Summary", "Stories", "Mockup", "Requirements not in the mockup", "Open points"; for a technical feature pack, the sections of its template.
- Keep it short. In a product feature pack, the mockup carries the behavior; `feature.md` carries the rest.
- Link the stories from the epic, with their IDs.
- Write in English, in ASD-STE100 (Simplified Technical English). Link other files with short relative links.

## Open points

- In `feature.md`, every question still open MUST be listed under "Open points". This includes each proposal the Product Manager has not confirmed yet: a label, a message, a sample value, a state, a rule.
- Each confirmed answer moves into the mockup, the requirements or another section of the pack, and leaves "Open points".

```markdown
## Open points

- Does a limit change apply to orders already placed?
- Proposal: labels and messages on the limit card as shown in the mockup. Agree?
- May a limit exceed 1,000,000.00 EUR without approval?
```

## A done pack

The Product Manager, or the person who defines a technical feature, decides when the pack is done, also with open points left for later. A done pack meets every rule above, and:

- Every term means one thing, and matches the epic, or the requirements of a feature without one, and the related feature packs.
- Every screen covers each path that applies: no permission, empty, loading, failure, validation, at the limit, existing data on release day, two people at once, a deleted or suspended reference.
- In a technical feature pack, every requirement covers each path that applies: missing or invalid input, a dependency that fails or does not answer, at the limit, existing data and existing consumers on release day, two calls at once.
- Two readers understand the same behavior from each line.
- When the pack has both, the mockup and `feature.md` tell the same story.
