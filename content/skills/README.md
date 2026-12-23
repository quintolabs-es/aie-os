# Skills

This directory contains shared skills.

```text
content/skills/
```

- Add shared skill folders under `content/skills/`.
- Each skill must live in its own folder and include `SKILL.md`. A skill links only files inside its own folder.
- A reference several skills share is copied into each skill's `references/`; every copy stays the same, as `npm test` checks.
- The AIE OS plugin ships every skill folder: list a new one in `.claude-plugin/plugin.json`; Codex takes the whole folder. A build writes no skills into a project. Project-specific skills are managed by hand in the tool's own skills folder, not by AIE OS.
- Each skill folder has `agents/openai.yaml`, its interface in Codex.
- A skill that reads rules starts by running `build-workspace-agent` with the persona its case needs, `persona=<persona>` or `repo=<path>`. A skill never runs another skill in a subagent.
