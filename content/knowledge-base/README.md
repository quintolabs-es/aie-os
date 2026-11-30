# Knowledge Base

The knowledge base contains shared principles, architecture rules and coding rules.

```text
content/knowledge-base/
  general-principles/
    universal/
      1-engineering-principles.md
    architecture/
      2-architecture-principles.md
  architecture/
    00-architecture.md ... 16-configuration.md
  coding-rules/
    universal/
      1-coding-rules.md
      2-testing-standards.md
      3-logging.md
      4-repository.md
      critical-rules.md
    language/
      csharp/ python/ typescript/
    application-type/
      api.md cli.md rest-api.md web-frontend.md
    framework/
      django.md react-native.md vue.md
    technology/
      opentelemetry.md rabbitmq.md
    conditional/
      csharp-api.md django-rabbitmq.md typescript-cli.md
```

- `general-principles/universal/` contains engineering principles. They load for every persona.
- `general-principles/architecture/` contains architecture principles. They load for a persona with `includes: [architecture-principles]`, and with a technical selection.
- `architecture/` contains the architecture rules: concrete expectations on structure, boundaries, contracts and data, independent of any technology. They load for a persona with `includes: [architecture]`, with the templates in `content/templates/architecture/`.
- `coding-rules/` loads for a persona with `includes: [coding-rules]`, when the project selects a language, application type, framework or technology.
- `coding-rules/universal/` contains shared coding rules, testing standards, logging and repository rules.
- `coding-rules/language/`, `application-type/`, `framework/` and `technology/` hold one selectable value per file or folder. A rule file tells how to use its technology once a project uses it; it never decides which technology to use.
- `coding-rules/conditional/` contains rules that apply only when several selected values match together, declared with `applies_to`.
- `critical-rules.md` is the only special filename. Any matched `critical-rules.md` is lifted into the top `Critical Rules` section of the final context.
- All other markdown files are appended normally under section labels derived from their folders.
- Files are ordered alphabetically within a folder. Use a numeric `N-` prefix to make the order explicit.
- When one section label matches several files, the first file renders as the section body and every later file gets its own sub-heading derived from its filename.
- Do not use `##` headings inside content files. Start at `###` when a file needs internal structure, and at `####` in a file that is not the first of its section.
