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
- `tests/skills-content.test.js` checks the skills in `content/skills/`: every copy of a shared reference is the same, and every relative link resolves inside its skill.

## Build this repo's own agent context

```bash
node build.js build --persona software-developer --agents codex --languages typescript --application-types cli
```

At the repo root, `build.js` builds AIE OS's own context from the working-copy `content/` folder, so the generated `AGENTS.md` reflects local content changes. Its project-local rules are in `.aie-os/project-coding-rules/`. Never edit `AGENTS.md`, `.agents/skills/` or `.aie-os/context.json` by hand. Build again after every content change and commit the result with it.

## Versioning

Releases are git tags `vX.Y.Z` that equal the `package.json` version. People who pin AIE OS check out a tag in their clone; `main` reaches them only when they pull it.

- Patch: fixes and documentation that keep the commands, `.aie-os/context.json` and the generated files compatible.
- Minor: new content or features that existing projects can adopt by building again.
- Major: breaking changes to the commands, `.aie-os/context.json` or the generated file layout.

## Release a version

```bash
npm pkg set version=<X.Y.Z>
node build.js build --persona software-developer --agents codex --languages typescript --application-types cli
npm test
git commit -am "Release v<X.Y.Z>"
git tag v<X.Y.Z>
git push origin main v<X.Y.Z>
```

- `git commit -am` skips new files. Commit new files before the release commit, or `git add` them.
- Tag the release commit itself. Never move or reuse a pushed tag: projects pin to it.
- If a pushed release is broken, fix it on `main` and release the next patch version.
