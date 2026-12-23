# Developer guide

How to work on AIE OS itself: develop, test, build this repo's own agent context, and release. To use AIE OS in a project, see [docs/readme.getting-started.md](docs/readme.getting-started.md).

Work from the repo root. Commit directly to `main`.

## Develop and test

```bash
npm test
```

`npm test` runs every `tests/*.test.js` with `node --test`. Node 20 or later, no install: `build.js` and the tests use the standard library only.

- `build.js` is the whole tool: `list-options`, `build`, `show-context` and `get-context`. Keep it one file with no dependencies and no compile step.
- `tests/build-script.test.js` runs the script as a user does, in temporary projects. A test that needs content this repo does not ship copies the script next to its own `content/` folder.
- `tests/skills-content.test.js` checks the skills in `content/skills/`: every copy of a shared reference is the same, every relative link resolves inside its skill, and every skill has its `agents/openai.yaml`.
- `tests/plugin-manifests.test.js` checks the plugin manifests: their version, and that they ship every skill folder.

## Build this repo's own agent context

```bash
node build.js build --persona developer --agents codex --languages typescript
```

At the repo root, `build.js` builds AIE OS's own context from the working-copy `content/` folder, so the generated `AGENTS.md` reflects local content changes. Never edit `AGENTS.md` or `.aie-os/context.json` by hand. Build again after every content change and commit the result with it.

## Versioning

Releases are git tags `vX.Y.Z` that equal the `package.json` version. People who pin AIE OS check out a tag in their clone; `main` reaches them only when they pull it. The plugin installs `main`, and an installed plugin updates when the version in its manifests changes: keep `main` releasable.

- Patch: fixes and documentation that keep the commands, `.aie-os/context.json` and the generated files compatible.
- Minor: new content or features that existing projects can adopt by building again.
- Major: breaking changes to the commands, `.aie-os/context.json` or the generated file layout.

## Release a version

```bash
npm pkg set version=<X.Y.Z>
node -e 'const fs = require("fs"); for (const f of [".claude-plugin/plugin.json", ".codex-plugin/plugin.json"]) { const m = JSON.parse(fs.readFileSync(f)); m.version = require("./package.json").version; fs.writeFileSync(f, JSON.stringify(m, null, 2) + "\n"); }'
node build.js build --persona developer --agents codex --languages typescript
npm test
git commit -am "Release v<X.Y.Z>"
git tag v<X.Y.Z>
git push origin main v<X.Y.Z>
```

- `npm test` fails when the plugin manifests and `package.json` hold different versions.
- `git commit -am` skips new files. Commit new files before the release commit, or `git add` them.
- Tag the release commit itself. Never move or reuse a pushed tag: projects pin to it.
- If a pushed release is broken, fix it on `main` and release the next patch version.
