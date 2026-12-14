# AIE OS

**Make every coding agent, in every project, follow the same engineering and coding rules.**

- Define coding **principles**, **rules**, and **skills** in a simple, maintainable structure.
- Maintain those rules centrally and **reuse them** across multiple projects and agents.
- Add **project-specific** rules **only** where local variation is needed.
- Build deterministic **agent context** from the same shared rules and skills, for Claude and Codex.

## Problem
I want all the coding agents I use across all my projects/repositories, create code according to a common set of engineering principles and coding rules I set.
I want to build this knowledge base of rules and be able to use them to create a "context" so I can feed it to all my agents across all my projects.

## How AIE OS works in a nutshell
AIE OS is this repo: the content in [`content/`](content) and one script, [`build.js`](build.js). It needs Node 20 or later and nothing else.

Install it once as a plugin, then ask the agent in any project to build its context, or run `/aie-os:build-workspace-agent` in Claude Code:

```text
# Claude Code
/plugin marketplace add quintolabs-es/aie-os
/plugin install aie-os@aie-os
# Codex
codex plugin marketplace add quintolabs-es/aie-os
codex plugin add aie-os@aie-os
```

The plugin only carries AIE OS and the skill that builds the context; the rules and the persona's skills are written into the project. Without the plugin, clone the repo and run the script from the target project:

```bash
git clone https://github.com/quintolabs-es/aie-os.git <aie-os>
cd <target-project>
node <aie-os>/build.js list-options
node <aie-os>/build.js build --persona <persona> --agents <claude,codex> [--languages <a,b>] [--application-types <a,b>] [--frameworks <a,b>] [--technologies <a,b>]
```

`build` picks the persona, the principles and the rules of the selected technologies from `content/`, adds the project's own rules, and writes the context each agent expects. Each persona declares the skills it needs; `build` installs them too. Skills follow the Agent Skills packaging specification at https://agentskills.io/specification. To take newer content, update the plugin or pull the clone, and build again.

**Coding agent instructions:** if you are a coding agent asked to set up, build, or check the AIE OS context of a project, follow the [`build-workspace-agent`](content/skills/build-workspace-agent/SKILL.md) skill instead of improvising commands.

## Getting started
Check [docs/readme.getting-started.md](docs/readme.getting-started.md) for every command, option and exit code.

## Feature flow
The personas install the AI SDLC skills: from a feature pack to acceptance-tested local commits across several repos, and from a bug pack to a tested fix. `build-feature-autonomously` runs the feature steps unattended and lists every decision it took for review. Check [docs/readme.feature-flow.md](docs/readme.feature-flow.md) for the steps and who runs each one.

## Create content
The content structure is intentionally simple: add clear, direct, reusable files under the appropriate folders, so `list-options` discovers the values from file and folder names and `build` resolves them deterministically.

Check [docs/readme.create-content.md](docs/readme.create-content.md) for instructions to create content.

## Develop and release
Check [DEVELOPMENT.md](DEVELOPMENT.md) for working on AIE OS itself, versioning, and the release steps.

## Target project structure
Below is a target project after `build` for both agents.

```text
xample-app/
  .aie-os/
    context.json            # the selection, its rules and every generated file; commit it
    templates/architecture/ # the C4 level 2 and ADR templates, for personas with architecture rules
    project-coding-rules/   # the project's own rules, written by hand
  CLAUDE.md                 # claude
  .claude/rules/aie/        # claude
  .claude/skills/           # claude
  .claude/commands/aie/     # claude
  AGENTS.md                 # codex
  .agents/skills/           # codex
  .codex/config.toml        # codex: project_doc_max_bytes, so that Codex reads the whole AGENTS.md
  .claude/settings.json     # claude, in a folder inside another git repo: autoMemoryDirectory
```

- The instructions file is generated at the target project root: `CLAUDE.md` for `claude`, `AGENTS.md` for `codex`.
- For `claude`, `CLAUDE.md` holds the persona and the critical rules; every other section is written to its own rule file in `.claude/rules/aie/`, which Claude Code loads automatically. For `codex`, `AGENTS.md` holds everything.
- `build` sets `project_doc_max_bytes` in `.codex/config.toml` above the size of `AGENTS.md`, since Codex otherwise reads only its first 32 KiB; Codex reads that file only in a trusted folder. In a folder inside another git repo it also sets `autoMemoryDirectory` in `.claude/settings.json`, so that Claude Code keeps the folder's memory apart from the repo's. Both keep every other setting, and neither file is recorded as generated.
- Nothing in the project depends on the plugin or the clone once it is built. Commit the generated files with the project.

## Building context

- Agent rules and engineering principles always load. The persona's `includes` frontmatter adds the rest: `architecture-principles`, `architecture` (the architecture rules and their templates, copied to `.aie-os/templates/architecture/`) and `coding-rules`. Architecture principles also load with a technical selection.
- Coding rules load only for a persona that includes `coding-rules`, and only when the project selects at least one language, application type, framework, or technology. Other personas take no technical selection.
- Rendering order:
  - the selected persona;
  - every matched `critical-rules.md`, under "Critical Rules";
  - every other matched markdown file, in sections labelled after their folders.
- Rule file names come from the section label, for example `Language: typescript` becomes `language-typescript.md`. Two labels that map to the same file name fail the build.
- Skill folders are copied as they are. `agents/openai.yaml` is copied for `codex` only. `claude` also gets a `/aie:<skill>` command per skill.
- `build` records every file it writes in `.aie-os/context.json`. A later build replaces those files without asking and removes the ones no longer selected.
- `build` asks before it replaces or removes any other existing file, inside or outside the installed skill folders; without a terminal it lists them, writes nothing and exits with 3, and `--overwrite` replaces them.
- `build` refuses symlinks where it writes, and refuses to run in a subfolder of the clone. At the clone's root it builds AIE OS's own context.
- After `build`, AIE OS prints the bootstrap prompt to use when starting a new agent session. In the current session, `show-context` prints the whole context so an agent loads it in one call.

## License
MIT, see [LICENSE](LICENSE). Skills with files derived from third-party work name them in their own `THIRD-PARTY-NOTICES.md`.
