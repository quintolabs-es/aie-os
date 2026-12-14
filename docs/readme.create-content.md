### Create content

AIE OS builds context from the shared content in [`content/`](../content) plus the rules of the target project. To change the shared content, fork the repo, edit `content/` and build from the fork's clone.

#### Content layout

```text
content/
  agent/
    universal/
      *.md
    persona/
      <name>.md
  knowledge-base/
    general-principles/
      universal/
        *.md
      architecture/
        *.md
    architecture/
      *.md
    coding-rules/
      universal/
        *.md
      language/
        <name>/*.md or <name>.md
      application-type/
        <name>.md or <name>/*.md
      framework/
        <name>.md or <name>/*.md
      technology/
        <name>.md or <name>/*.md
      conditional/
        **/*.md
  templates/
    architecture/
      c4-l2.drawio, adr.md
  skills/
    <skill-name>/
      SKILL.md
```

#### Project-local rules in the target project

```text
.aie-os/
  project-coding-rules/
    *.md
```

Rules:
- The file or folder name under `persona/`, `language/`, `application-type/`, `framework/` and `technology/` is the value `list-options` offers and `build` accepts. A value may be one `<name>.md` file or a `<name>/` folder of markdown files.
- Value names use lowercase letters and digits, separated by single `-`, `.`, `+` or `_`, e.g. `rest-api`, `next.js`. Any other name makes `list-options` and `build` fail and name the file.
- A technology is anything with its own rules that is not a language, framework or application type, e.g. a message broker or a telemetry library.
- Make value names legible, e.g., `language/csharp/*.md`, `application-type/console.md`, etc.
- Shared content should stay reusable across many repositories. Put repo-specific commands and conventions in `.aie-os/project-coding-rules/`.
- A rule file tells how to use a technology once a project uses it. It never decides which technology to use.
- An application-type file may exist only to expose a valid value; use `conditional/` when the actual rules depend on a combination of values.
- Universal agent files should hold agent-wide operational rules that apply across all personas.
- Persona files should define both the agent role and the communication style for that persona.
- Skills should follow the Agent Skills packaging specification: https://agentskills.io/specification
- AIE OS integrates skills by folder and does not validate skill internals beyond requiring `SKILL.md` and reading its `description`. A skill folder must be self-contained: it is copied as it is into each agent's skills folder. A skill links only files inside its own folder; `npm test` checks the links.
- A reference several skills share (`conventions.md`, `collaboration.md`, `builder-check.md`, `plan-format.md` of the AI SDLC skills) is copied into the `references/` folder of each skill that uses it. Change every copy together; `npm test` fails when the copies differ.
- A skill with files derived from third-party work keeps a `THIRD-PARTY-NOTICES.md` in its folder that names those files and holds their license.
- A persona installs a skill only if it lists the skill folder name in frontmatter: `skills: [<skill-folder>, ...]`. Skills no persona lists are never installed.
- Add concise markdown files only. `README.md` is descriptive and ignored by `build`.
- Project-specific coding rules may override shared ones.
- Shared engineering principles do not have a project-specific override layer.
- `agent/universal/` and `general-principles/universal/` always load. A persona adds the rest with `includes: [...]` in its frontmatter:
    - `architecture-principles`: `general-principles/architecture/`, which also loads with a technical selection;
    - `architecture`: the architecture rules in `knowledge-base/architecture/`, and the templates in `templates/architecture/`, copied to `.aie-os/templates/architecture/` of the project;
    - `coding-rules`: `coding-rules/`, when the project selects at least one language, application type, framework or technology. A persona without it takes no technical selection.
- A persona with `coding-rules` may fix its own technologies in frontmatter, e.g. `languages: [python]`, `application-types: [api, rest-api]`, `frameworks: [django]`, with `technologies: [...]` too. The build takes those from the persona; the others stay selectable. Each value must exist under `coding-rules/`, as `list-options` checks.
- Rules name a template by its place in the project, `.aie-os/templates/architecture/<file>`, never by its path in `content/`.
- Architecture rules are concrete MUST, SHOULD and MAY statements about structure, boundaries, contracts and data, independent of any technology.
- Architecture principles live in `general-principles/architecture/`; they are technology-agnostic design principles, not stack-specific coding rules.

### How context is built

Build uses a simple file-based contract:

0. skip every `coding-rules/` layer when no language, application type, framework or technology is selected
1. render the selected persona from `agent/persona/<persona>.md`
2. collect every matched `critical-rules.md` file into one top `Critical Rules` section
3. append every other matched markdown file in this order: agent rules, principles, architecture rules, universal coding rules, languages, application types, frameworks, technologies, conditional rules, project coding rules
4. ignore every `README.md`

Section labels in the final context are derived from the folder structure where the file is found.

When one section label matches several files, the section renders as one `##` heading. The first file becomes the section body, and every file after it gets a `###` sub-heading derived from its filename, with any `N-` prefix removed and dashes turned into spaced words.

Example, for `general-principles/universal/1-engineering-principles.md` and `general-principles/architecture/2-architecture-principles.md`:

```md
## Engineering Principles

<contents of 1-engineering-principles.md>

### Architecture Principles

<contents of 2-architecture-principles.md>
```

Examples:
- `general-principles/universal/*.md` and `architecture/*.md` -> `Engineering Principles`
- `coding-rules/language/typescript/*.md` -> `Language: typescript`
- `coding-rules/application-type/api.md` -> `Application Type: api`
- `coding-rules/technology/rabbitmq.md` -> `Technology: rabbitmq`
- `architecture/*.md` -> `Architecture`
- `agent/universal/*.md` -> `Agent Rules`
- `.aie-os/project-coding-rules/*.md` -> `Project Coding Rules`

### Writing files

- Write normal markdown. No in-file schema is required.
- `critical-rules.md` is the only special filename.
- Use `critical-rules.md` only for rules that must always surface at the top of the final agent context.
- Persona files declare `includes: [...]` and `skills: [...]` in frontmatter, and may fix `languages`, `application-types`, `frameworks` and `technologies`. Frontmatter is not rendered.
- Persona files should start with an identity line such as `You are a software developer...`.
- Keep files short, explicit, and easy to scan.
- Prefer bullets and direct wording over narrative explanation.
- If a rule could fit in several places, put it in the most specific valid layer.
- Keep context small. Prefer several short files over one large file.
- Do not depend on markdown headings for behavior. Folder location controls inclusion and final section labeling.
- A leading `#` title is dropped. Do not use `##` headings inside content files: the build emits `##` for the section and `###` for each additional file in it. Start at `###` when a file needs internal structure.
- Files are ordered alphabetically within a folder. Use a numeric `N-` prefix when the order matters, as in `1-engineering-principles.md` and `2-architecture-principles.md`.

### Conditional coding rules

Use `coding-rules/conditional/` only for advanced cases where one file should apply only when multiple selected dimensions match together.

This is optional. A basic knowledge base does not need it.

Each conditional file must use frontmatter:

```md
---
applies_to:
  languages: [csharp]
  application_types: [api]
---
```

The dimensions are `languages`, `application_types`, `frameworks` and `technologies`.

Matching rules:

- Different dimensions are matched with `AND`.
- Multiple values inside the same dimension are matched with `OR`.
- If `applies_to` is missing or empty, the file matches nowhere and must not be included.
- If one dimension is not specified, it does not contribute any match condition.

Examples:

- `languages: [csharp]` and `application_types: [api]`
  - applies only when the selected languages include `csharp` and the selected application types include `api`
- `frameworks: [react-native, expo]`
  - applies when the selected frameworks include `react-native` or `expo`

Do not use `conditional/` for normal language-only, application-type-only, framework-only or technology-only rules.
