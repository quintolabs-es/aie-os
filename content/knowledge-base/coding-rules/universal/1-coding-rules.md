Cross-cutting rules for all code. They are the default: a language, framework, application-type or technology rule that says otherwise wins for its code. The MUST rules hold regardless of language, framework, application type or technology, and win over all of them.

### Structure

- Keep modules focused and name them after their responsibility, not their layer.
- Organize by domain first, technical layer second. Organize code by vertical feature when it improves cohesion, change locality, and maintainability.
- Keep the artifacts needed to change one feature close together.
- Do not use broad technical-layer separation that scatters one feature across too many unrelated folders.
- Keep public interfaces small and stable. Widening is cheap; narrowing breaks consumers.
- Prefer explicit dependencies passed in over hidden global state or static service locators. Prefer constructor or parameter injection for infrastructure dependencies.
- Code MUST read the current date and time only from a clock provider passed in as a dependency, never from the system clock (`datetime.now()`, `timezone.now()`, `date.today()`, `DateTime.Now`, `new Date()`, `Date.now()`). Tests pass a clock set to the instant they need.
- Prefer small adapters around external services.
- Do not create utility modules that accumulate unrelated behavior.
- Do not couple domain code implicitly through deep environment access.

### Behavior

- An API contract MUST NOT be broken silently. Before making a breaking change, stop, name the change and the consumers it breaks, and get the developer's explicit approval.
- Separate decision logic from side-effect execution to keep business logic testable. Return side-effect plans as data, then apply them in a dedicated executor when practical.

  ```ts
  const plan = shouldCreateFile ? { filePath: "out.txt", fileContent: "..." } : null;
  await fileWriter.apply(plan);
  ```
- Make side effects visible at the edges of the system.
- Prefer pure functions for domain logic where feasible.
- Use structured errors consistently within a module. Do not mix exceptions and error returns for the same failure class.
- Solve the root cause before adding a workaround. When a workaround is unavoidable, say so in the code and link the cause.

### Security and data

- Source, fixtures and logs MUST NOT contain secrets, credentials or tokens.
- The addresses of an environment (hostnames, URLs, ports) are configuration, not secrets: they MAY be committed in the environment configuration of a repo.
- Personal data and full request/response bodies containing customer information MUST NOT be logged.

### Documentation

- README files must explain setup, run, and deployment with direct commands.
- Tool READMEs must explain usage directly and prefer command examples.
- Write command-line documentation command-first. Show the command in its final form with concise placeholders like `<value>` or `<value1,value2>`, and avoid explanatory prose before the command.

### Style

- Committed code MUST NOT contain commented-out code. Delete it — version control is the archive.
- Committed code MUST NOT contain debugger statements, breakpoints, or stray print/console output.
- Line length 100.
- Prefer self-explanatory code over comments. Comment only what naming and structure cannot express — usually *why*, not *what*.
- Keep changes minimal, reversible, and easy to review.
- Follow the conventions already in the file being edited, even when a different pattern is preferred elsewhere.
