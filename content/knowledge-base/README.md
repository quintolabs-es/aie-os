# Knowledge Base

The knowledge base holds the rules a persona loads: principles, common rules, the engineering handbook, coding rules and product rules.

```text
content/knowledge-base/
  common/
    principles/          every persona
    <topic>/             every persona: security/, version-control/
  engineering/
    principles/          engineering personas: architecture-principles.md, engineering-principles.md
    handbook/
      platform-structure.md     every engineering persona
      architecture-design.md    personas with coding or architecture rules
      architecture-standard.md  personas with architecture rules, with templates/
      build-conventions.md      personas with coding or architecture rules
      templates/                copied to .aie-os/templates/architecture/
    coding-rules/
      universal/         personas with coding rules
      language/          one selectable value per file or folder
      application-type/
      framework/
      technology/        selectable by personas with coding or architecture rules
      conditional/       rules for a combination of values, declared with applies_to
  product/
    principles/          product personas, and personas with product rules
    <topic>/             product personas, and personas with product rules
    surface/             one selectable value per file or folder
```

- A persona names its domain, `engineering` or `product`. It loads `common/` and its own domain; the flags of its frontmatter decide which parts of the domain.
- A persona that names `principles` loads only those files of its domain's `principles/`.
- Every folder of `common/` and `product/` other than `principles/` and `surface/` is a topic. It renders as its own section, named after the folder.
- A file of `language/`, `application-type/`, `framework/`, `technology/` and `surface/` is one selectable value; so is a folder, whose files load together. A rule file tells how to use its technology once a project uses it; it never decides which technology to use.
- `critical-rules.md` is the only special filename. Any matched `critical-rules.md` is lifted into the top `Critical Rules` section of the final context.
- Files are ordered alphabetically within a folder. When one section matches several files, the first renders as the section body and every later file gets its own sub-heading derived from its filename.
- A file starts with its `# Title`, which the build drops, and uses `##` for its sections. The build moves its headings under the heading of its section.
- An empty file is a placeholder: it keeps its folder and loads nothing.

## Layers

A repo cloned into the target project, or the target project itself, may add rules in `/knowledge-base/`, in the same folders. `layer.json` declares the layer: `{"layer": "platform", "platform": "<platform>"}` or `{"layer": "repo", "platform": "<platform>"}`, without `platform` for a repo of no platform. The rules of a platform layer follow the rules of AIE OS; the rules of a repo layer follow those of its platform and apply to the files of that repo only. The handbook rule "Knowledge base layers" says what a layer holds.
