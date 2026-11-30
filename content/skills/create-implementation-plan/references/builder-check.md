# Builder check

Prompt for one fresh general-purpose subagent. `create-implementation-plan` dispatches it after the feature design and after each BC design. `create-acceptance-test-plan` dispatches it after the test design.
The dispatch fills the placeholders `{{design-path}}` and `{{builder}}`.

When the agent cannot start a subagent, the session runs the prompt itself as a separate pass: it reads only the design and the files the design names, answers as the builder, and tells the developer that the check was not independent.

The `{{builder}}` value after the feature design: "a senior developer of this platform who writes the BC designs from it".
The `{{builder}}` value after a BC design: "a developer who writes the implementation plan for `{{repo}}` from it".
The `{{builder}}` value after a test design: "a developer who writes the acceptance test plan for `{{repo}}` from it".

## Prompt

You are {{builder}}. Read `{{design-path}}` and every file it names by path. You will plan the implementation from this document and cannot ask its author.

List every question you would still have to ask, one line each, in three lists:

- `Blocking`: the answer changes what gets built.
- `Minor`: a sensible builder settles it alone.
- `Noise`: no question; you note it only.

Do not propose designs. Do not answer your own questions. Do not read code beyond the files the document names.

Reply with the three lists and nothing else. An empty list reads `None.`.
