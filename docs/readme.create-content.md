### Create content

AIE OS builds context from the shared content in [`content/`](../content) plus the knowledge base layers of the repos in the target project. To change the shared content, fork the repo, edit `content/` and build from the fork's clone.

#### Content layout

```text
content/
  agent/
    universal/
      *.md
    persona/
      <name>.md
  knowledge-base/
    common/
      principles/
        *.md
      <topic>/
        *.md
    engineering/
      principles/
        *.md
      handbook/
        platform-structure.md, architecture-design.md, architecture-standard.md, build-conventions.md
        templates/
          c4-l2.drawio, adr.md
      coding-rules/
        universal/
          *.md
        language/
          <name>.md or <name>/*.md
        application-type/
          <name>.md or <name>/*.md
        framework/
          <name>.md or <name>/*.md
        technology/
          <name>.md or <name>/*.md
        conditional/
          *.md
    product/
      principles/
        *.md
      <topic>/
        *.md
      surface/
        <name>.md or <name>/*.md
  skills/
    <skill-name>/
      SKILL.md
      agents/openai.yaml
```

#### Knowledge base layers in the target project

```text
<repo>/
  knowledge-base/
    layer.json
    common/, engineering/, product/   # the same folders as content/knowledge-base/
```

Rules:
- The file or folder name under `persona/`, `language/`, `application-type/`, `framework/`, `technology/` and `surface/` is the value `list-options` offers and `build` accepts. A value may be one `<name>.md` file or a `<name>/` folder of markdown files.
- Value names use lowercase letters and digits, separated by single `-`, `.`, `+` or `_`, e.g. `rest-api`, `next.js`. Any other name makes `list-options` and `build` fail and name the file.
- A technology is anything with its own rules that is not a language, framework or application type, e.g. a message broker or a telemetry library.
- Shared content should stay reusable across many repositories. Put the rules of a platform or a repo in its knowledge base layer.
- A rule file tells how to use a technology once a project uses it. It never decides which technology to use.
- An application-type file may exist only to expose a valid value; use `conditional/` when the actual rules depend on a combination of values.
- Universal agent files hold agent-wide operational rules that apply across all personas.
- Persona files define both the agent role and the communication style for that persona.
- Every folder of `common/` and `product/` other than `principles/` and `surface/` is a topic: it renders as its own section, named after the folder. A new topic needs no change to `build.js`.
- An empty file is a placeholder: it keeps its folder and loads nothing.
- Rules name a template by its place in the project, `.aie-os/templates/architecture/<file>`, never by its path in `content/`.
- Add concise markdown files only. `README.md` is descriptive and ignored by `build`.

#### Personas

A persona's frontmatter declares what it loads. Frontmatter is not rendered.

```md
---
domain: engineering
coding-rules: true
architecture-rules: false
principles: [engineering-principles]
languages: [typescript]
---

You are ...
```

- `domain`: required, `engineering` or `product`. The persona loads `agent/universal/`, `common/` and its domain.
- `coding-rules`, `architecture-rules`, `product-rules`: `true` adds the rules of that kind of work to an engineering persona:
    - every engineering persona: the engineering principles and `handbook/platform-structure.md`;
    - `coding-rules` or `architecture-rules`: `handbook/architecture-design.md` and `handbook/build-conventions.md`;
    - `architecture-rules`: `handbook/architecture-standard.md` and the templates in `handbook/templates/`, copied to `.aie-os/templates/architecture/` of the project;
    - `coding-rules`: `coding-rules/universal/`, the selected languages, application types and frameworks, and the matching conditional rules;
    - `coding-rules` or `architecture-rules`: the selected technologies;
    - `product-rules`: the product principles, topics and selected surfaces, which a product persona always gets.
- `principles`: the files of its domain's `principles/` it loads, without `.md`; all of them when omitted.
- `languages`, `application-types`, `frameworks`, `technologies`, `surfaces`: values the persona fixes. The build takes those from the persona; the others stay selectable. Each value must exist, as `list-options` checks, and the persona must take that dimension.
- Persona files start with an identity line such as `You are a software developer...`.

#### Skills

- Skills follow the Agent Skills packaging specification: https://agentskills.io/specification
- The plugin ships every skill folder in `content/skills/`; a build writes no skills into a project. List a new skill in `.claude-plugin/plugin.json`; `npm test` checks the list.
- A skill folder is self-contained and has `agents/openai.yaml`, its interface in Codex. A skill links only files inside its own folder; `npm test` checks the links.
- A reference several skills share (`conventions.md`, `collaboration.md`, `builder-check.md`, `plan-format.md`, `feature-state-format.md`, `review-report.md`, `review-target.md`, `rules-review-categories.md`) is copied into the `references/` folder of each skill that uses it. Change every copy together; `npm test` fails when the copies differ.
- A skill that reads rules starts by running `build-workspace-agent` with the persona its case needs, `persona=<persona>` or `repo=<path>`; it builds nothing when the folder already holds that agent context. Skills check `rules` in `.aie-os/context.json`, not the persona name.
- A skill with files derived from third-party work keeps a `THIRD-PARTY-NOTICES.md` in its folder that names those files and holds their license.

### How context is built

Build uses a simple file-based contract:

1. render the selected persona from `agent/persona/<persona>.md`
2. collect every matched `critical-rules.md` file into one top `Critical Rules` section
3. list the knowledge base layers, with how their conflicts resolve
4. append every other matched markdown file in this order: agent rules, principles, common topics, the engineering handbook files, universal coding rules, languages, application types, frameworks, technologies, conditional rules, product topics, surfaces; then the same for each layer, platform layers before repo layers
5. ignore every `README.md`

Section labels in the final context are derived from the folder structure where the file is found, and prefixed with the layer for a layer: `Platform <platform>: ` or `Repo <repo>: `.

When one section label matches several files, the section renders as one `##` heading. The first file becomes the section body, and every file after it gets a `###` sub-heading derived from its filename, with any `N-` prefix removed and dashes turned into spaced words.

Examples:
- `agent/universal/*.md` -> `Agent Rules`
- `common/principles/*.md`, `engineering/principles/*.md` -> `Principles`
- `common/version-control/*.md` -> `Version Control`
- `engineering/handbook/build-conventions.md` -> `Build Conventions`
- `engineering/coding-rules/universal/*.md` and `conditional/*.md` -> `Coding Rules`
- `engineering/coding-rules/language/typescript.md` -> `Language: typescript`
- `engineering/coding-rules/technology/rabbitmq.md` -> `Technology: rabbitmq`
- `product/surface/web-ui.md` -> `Surface: web-ui`
- `<repo>/knowledge-base/engineering/coding-rules/universal/*.md` -> `Repo <repo>: Coding Rules`

### Writing files

- Write normal markdown. No in-file schema is required.
- `critical-rules.md` is the only special filename. Use it only for rules that must always surface at the top of the final agent context.
- Start a file with its `# Title`, then a scope line, then `##` sections. The build drops the title and moves every heading under the heading of its section: `##` becomes `###` in the first file of a section and `####` in the others. Headings in code blocks stay as they are.
- Keep files short, explicit, and easy to scan. Prefer bullets and direct wording over narrative explanation.
- If a rule could fit in several places, put it in the most specific valid place.
- Keep context small. Prefer several short files over one large file.
- Do not depend on markdown headings for behavior. Folder location controls inclusion and final section labeling.
- Files are ordered alphabetically within a folder. Use a numeric `N-` prefix when the order matters.

### Conditional coding rules

Use `engineering/coding-rules/conditional/` only for advanced cases where one file should apply only when multiple selected dimensions match together.

This is optional. A basic knowledge base does not need it.

Each conditional file must use frontmatter:

```md
---
applies_to:
  frameworks: [django]
  technologies: [rabbitmq]
---
```

The dimensions are `languages`, `application_types`, `frameworks` and `technologies`.

Matching rules:

- Different dimensions are matched with `AND`.
- Multiple values inside the same dimension are matched with `OR`.
- If `applies_to` is missing or empty, the file matches nowhere and must not be included.
- If one dimension is not specified, it does not contribute any match condition.

Examples:

- `frameworks: [django]` and `technologies: [rabbitmq]`
  - applies only when the selected frameworks include `django` and the selected technologies include `rabbitmq`
- `languages: [python, typescript]` and `application_types: [rest-api]`
  - applies to a REST API in either language

Do not use `conditional/` for normal language-only, application-type-only, framework-only or technology-only rules.
