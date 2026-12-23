const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const repoRoot = path.join(__dirname, "..");

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relativePath), "utf8"));
}

const packageVersion = readJson("package.json").version;
const pluginManifests = [".claude-plugin/plugin.json", ".codex-plugin/plugin.json"];
const marketplaces = [".claude-plugin/marketplace.json", ".agents/plugins/marketplace.json"];

test("Each plugin manifest names the plugin aie-os, at the package.json version", () => {
  for (const manifest of pluginManifests) {
    const plugin = readJson(manifest);
    assert.equal(plugin.name, "aie-os", manifest);
    assert.equal(plugin.version, packageVersion, `${manifest} and package.json hold different versions`);
  }
});

test("Each plugin manifest exposes every skill folder, and nothing else", () => {
  const skillsRoot = path.join(repoRoot, "content", "skills");
  const skillFolders = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  for (const folder of skillFolders) {
    assert.ok(fs.existsSync(path.join(skillsRoot, folder, "SKILL.md")), `${folder} has no SKILL.md`);
  }
  assert.deepEqual(readJson(".claude-plugin/plugin.json").skills, skillFolders.map((folder) => `./content/skills/${folder}`));
  assert.equal(readJson(".codex-plugin/plugin.json").skills, "./content/skills/");
});

test("The build skill finds build.js three folders above its SKILL.md", () => {
  const skillFolder = path.join(repoRoot, "content", "skills", "build-workspace-agent");
  assert.ok(fs.existsSync(path.join(skillFolder, "..", "..", "..", "build.js")));
});

test("Each marketplace lists the aie-os plugin at the repo root", () => {
  for (const marketplace of marketplaces) {
    const catalog = readJson(marketplace);
    assert.equal(catalog.name, "aie-os", marketplace);
    assert.equal(catalog.plugins.length, 1, marketplace);
    assert.equal(catalog.plugins[0].name, "aie-os", marketplace);
  }
  assert.equal(readJson(".claude-plugin/marketplace.json").plugins[0].source, "./");
  assert.deepEqual(readJson(".agents/plugins/marketplace.json").plugins[0].source, { source: "local", path: "./" });
});
