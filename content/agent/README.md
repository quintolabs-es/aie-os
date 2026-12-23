# Agent Configuration

The `content/agent/` directory contains shared agent configuration.

```text
content/agent/
  universal/
  persona/
```

- `universal/` defines agent-wide operational rules that apply across all personas.
- `persona/` defines the agent role, behavior mode, and communication style.
- `persona/<name>.md` is rendered first in the final context. Its frontmatter declares what it loads:
    - `domain`: `engineering` or `product`, required.
    - `coding-rules`, `architecture-rules`, `product-rules`: `true` to load the rules of that kind of work, for an engineering persona.
    - `principles`: the principle files of its domain it loads, e.g. `[engineering-principles]`; all of them when omitted.
    - `languages`, `application-types`, `frameworks`, `technologies`, `surfaces`: values the persona fixes, which the build takes instead of the flags.
- `critical-rules.md` inside `universal/` is aggregated into the top `Critical Rules` section.
- Every other markdown file is appended afterward under a section label derived from its folder.
