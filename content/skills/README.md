# Skills

This directory contains shared skills.

```text
content/skills/
```

- Add shared skill folders under `content/skills/`.
- Each skill must live in its own folder and include `SKILL.md`. A skill links only files inside its own folder.
- A reference several skills share is copied into each skill's `references/`; every copy stays the same, as `npm test` checks.
- A persona installs the skills it lists in its frontmatter (`skills: [<skill-folder>, ...]`).
- Skills are copied to the folder each tool expects. Project-specific skills are managed by hand in the tool's own skills folder, not by AIE OS.
