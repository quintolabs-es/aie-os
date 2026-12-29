# AIE OS

**Make every coding agent, in every project, follow the same engineering and coding rules.**

- Define coding **principles**, **rules**, and **skills** in a simple, maintainable structure.
- Maintain those rules centrally and **reuse them** across multiple projects and agents.
- Add **platform** and **repo** rules **only** where local variation is needed, in a knowledge base layer of the repo.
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

The plugin carries AIE OS and its skills; the rules are written into the project. Without the plugin, clone the repo and run the script from the target project:

```bash
git clone https://github.com/quintolabs-es/aie-os.git <aie-os>
cd <target-project>
node <aie-os>/build.js list-options
node <aie-os>/build.js build --persona <persona> --agents <claude,codex> [--languages <a,b>] [--application-types <a,b>] [--frameworks <a,b>] [--technologies <a,b>] [--surfaces <a,b>]
```

`build` picks the persona, the principles and the rules of its domain and of the selected technologies from `content/`, adds the rules of the knowledge base layers of the repos in the folder, and writes the context each agent expects. Skills come with the plugin and follow the Agent Skills packaging specification at https://agentskills.io/specification; each one starts by building the agent context its case needs. To take newer content, update the plugin or pull the clone, and build again.

**Coding agent instructions:** if you are a coding agent asked to set up, build, or check the AIE OS context of a project, follow the [`build-workspace-agent`](content/skills/build-workspace-agent/SKILL.md) skill instead of improvising commands.

## Getting started
Check [docs/readme.getting-started.md](docs/readme.getting-started.md) for every command, option and exit code.

## Feature flow
The plugin's skills run the AI SDLC: from a feature pack to acceptance-tested local commits across several repos, and from a bug pack to a tested fix. `build-feature-autonomously` runs the feature steps unattended, and `fix-bug-autonomously` the bug steps; each lists every decision it took for review. Check [docs/readme.feature-flow.md](docs/readme.feature-flow.md) for the steps and who runs each one.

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
  CLAUDE.md                 # claude
  .claude/rules/aie/        # claude
  AGENTS.md                 # codex
  .codex/config.toml        # codex: project_doc_max_bytes, so that Codex reads the whole AGENTS.md
  .claude/settings.json     # claude, in a folder inside another git repo: autoMemoryDirectory
  orders-service/           # a repo cloned into the folder
    knowledge-base/         # its knowledge base layer, optional: layer.json and rule files
```

- The instructions file is generated at the target project root: `CLAUDE.md` for `claude`, `AGENTS.md` for `codex`.
- For `claude`, `CLAUDE.md` holds the persona and the critical rules; every other section is written to its own rule file in `.claude/rules/aie/`, which Claude Code loads automatically. For `codex`, `AGENTS.md` holds everything.
- `build` sets `project_doc_max_bytes` in `.codex/config.toml` above the size of `AGENTS.md`, since Codex otherwise reads only its first 32 KiB; Codex reads that file only in a trusted folder. In a folder inside another git repo it also sets `autoMemoryDirectory` in `.claude/settings.json`, so that Claude Code keeps the folder's memory apart from the repo's. Both keep every other setting, and neither file is recorded as generated.
- Nothing in the project depends on the plugin or the clone once it is built. Commit the generated files with the project.

## Building context

- A persona names its domain, `engineering` or `product`, and loads the agent rules, the common rules (`content/knowledge-base/common/`) and its domain. Its flags add the rules of a kind of work: `coding-rules`, `architecture-rules` (with the architecture templates, copied to `.aie-os/templates/architecture/`) and `product-rules`. `principles` limits the principles of its domain to the ones it names.
- Languages, application types and frameworks are selectable for a persona with coding rules, technologies for one with coding or architecture rules, surfaces for one with product rules. A persona may fix its own stack, e.g. `typescript-backend-developer`.
- Rendering order:
  - the selected persona;
  - every matched `critical-rules.md`, under "Critical Rules";
  - the knowledge base layers the build took, and how their conflicts resolve;
  - every other matched markdown file, in sections labelled after their folders: principles, common topics, the engineering handbook, coding rules, product topics and surfaces, then the rules of each layer, platform layers before repo layers.
- A knowledge base layer is `/knowledge-base/` of a repo cloned directly into the folder, or of the folder itself when it is a repo, declared by its `layer.json`. A repo layer's rules apply to that repo's files only: for `claude` its rule files carry `paths`, for `codex` its sections say so. The narrower layer wins, except over a MUST rule of AIE OS.
- Rule file names come from the section label, for example `Language: typescript` becomes `language-typescript.md`. Two labels that map to the same file name fail the build.
- `build` records every file it writes in `.aie-os/context.json`. A later build replaces those files without asking and removes the ones no longer selected, the skills an AIE OS 2 build installed included.
- `build` asks before it replaces any other existing file; without a terminal it lists them, writes nothing and exits with 3, and `--overwrite` replaces them.
- `build` refuses symlinks where it writes, an invalid layer, a folder that still holds `.aie-os/project-coding-rules/`, and a run in a subfolder of the clone. At the clone's root it builds AIE OS's own context.
- After `build`, AIE OS prints the bootstrap prompt to use when starting a new agent session. In the current session, `show-context` prints the whole context so an agent loads it in one call.

## License
MIT, see [LICENSE](LICENSE). Skills with files derived from third-party work name them in their own `THIRD-PARTY-NOTICES.md`.
