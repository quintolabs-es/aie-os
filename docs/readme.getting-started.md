### Requirements
- Node.js 20 or later. `build.js` uses the standard library only: no install, no compile step.
- `git`, to clone AIE OS when it is not installed as a plugin.

Coding agents: follow the [`build-workspace-agent`](../content/skills/build-workspace-agent/SKILL.md) skill. It runs the commands below and loads the result into the session.

### Get AIE OS

As a plugin, once per machine. `<aie-os>` is then the folder the agent installs it in, and `build-workspace-agent` finds it.

```text
# Claude Code
/plugin marketplace add quintolabs-es/aie-os
/plugin install aie-os@aie-os
# Codex
codex plugin marketplace add quintolabs-es/aie-os
codex plugin add aie-os@aie-os
```

To take newer content, update the plugin and build again. Claude Code: `claude plugin marketplace update aie-os`, then `claude plugin update aie-os@aie-os`. Codex: `codex plugin marketplace upgrade aie-os`, then `codex plugin add aie-os@aie-os`. The plugin follows `main` of the repo.

Or as a clone, outside your projects:

```bash
git clone https://github.com/quintolabs-es/aie-os.git <aie-os>
```

To take newer content, `git -C <aie-os> pull` and build again. To pin a release, `git -C <aie-os> checkout <tag>`; tags are listed at https://github.com/quintolabs-es/aie-os/tags.

To use your own content, fork the repo, edit [`content/`](../content) and clone the fork. See [readme.create-content.md](./readme.create-content.md) for the content structure.

Every command runs from the target project's root folder.

### List the options

```bash
node <aie-os>/build.js list-options [--json]
```

Prints the personas, the personas that take a technical selection (`personas-with-coding-rules`), the personas that fix their own technologies (`persona-stacks`), the languages, application types, frameworks, technologies and agents the content offers. `--json` prints them as one JSON object with `contract: 1`.

### Build the agent context

```bash
node <aie-os>/build.js build \
  --persona <value> \
  --agents <claude,codex> \
  [--languages <value1,value2>] \
  [--application-types <value1,value2>] \
  [--frameworks <value1,value2>] \
  [--technologies <value1,value2>] \
  [--overwrite]
```

* `--persona <name>`: required. A markdown file name under `content/agent/persona/`, without `.md`.
* `--agents <name1,name2>`: required. `claude`, `codex` or both.
* `--languages`, `--application-types`, `--frameworks`, `--technologies`: optional, and only for a persona in `personas-with-coding-rules`. Values come from `content/knowledge-base/coding-rules/language/`, `application-type/`, `framework/` and `technology/`. A persona in `persona-stacks` fixes some of them, e.g. `django-backend-developer` fixes python, api, rest-api and django: those come from the persona, a flag for them with other values exits with 2, and the rest stay selectable.
* `--overwrite`: optional. Replaces existing files that AIE OS did not generate, after you checked the list a refused build printed.

`build` writes, for each selected agent:

* `claude`: `CLAUDE.md`, `.claude/rules/aie/*.md`, the persona skills in `.claude/skills/` and a command per skill in `.claude/commands/aie/`;
* `codex`: `AGENTS.md` and the persona skills in `.agents/skills/`.

It also sets two settings in files it does not own, and keeps every other setting there:

* `codex`: `project_doc_max_bytes` in `.codex/config.toml`, above the size of `AGENTS.md`. Codex reads only the first 32 KiB of `AGENTS.md` otherwise, and reads `.codex/config.toml` only in a trusted folder: trust the folder when Codex asks. When the folder sits inside another git repo, start Codex with `codex -c 'project_root_markers=[]'`, so that it takes the folder as the project and not the repo.
* `claude`, only when the folder sits inside another git repo: `autoMemoryDirectory` in `.claude/settings.json`, set to `<folder>/.claude/autoMemory`. Claude Code keys its auto memory by git root, so the folder would share it with the repo otherwise. An existing value stays.

For a persona with architecture rules it copies the C4 level 2 and ADR templates to `.aie-os/templates/architecture/`. It also includes the project's own rules from `.aie-os/project-coding-rules/*.md` and records the selection, the rules it gives the agent and every generated file in `.aie-os/context.json`:

```json
{
  "contract": 1,
  "agents": ["claude", "codex"],
  "selection": {
    "persona": "software-developer",
    "languages": ["typescript"],
    "application-types": ["api"],
    "frameworks": [],
    "technologies": []
  },
  "rules": { "architecture-principles": true, "architecture": true, "coding-rules": true },
  "files": ["CLAUDE.md", ".claude/rules/aie/agent-rules.md", "..."]
}
```

Skills check `rules`, not the persona name, so a new persona works with them unchanged.

A later build replaces the files listed there without asking, and removes the ones the new selection no longer needs. Any other file in the way is listed with `(overwrite)` or `(remove)`: in a terminal `build` asks; otherwise it writes nothing and exits with 3, and the same command with `--overwrite` replaces them.

### Load or check the built context

```bash
node <aie-os>/build.js show-context
node <aie-os>/build.js get-context
```

* `show-context` prints a summary, every instructions and rule file, and a last line `===== end of agent context (<n> files) =====`, so an agent loads the whole context in one call.
* `get-context` prints the selection and the agents as JSON.

### Exit codes

* `0`: done.
* `1`: refused or failed: a symlink where the build writes, a run in a subfolder of the clone, invalid content, or a missing or incomplete context for `show-context` and `get-context`.
* `2`: invalid arguments or selection.
* `3`: existing files need confirmation (`build` only).
