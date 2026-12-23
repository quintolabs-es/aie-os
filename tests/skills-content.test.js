const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const skillsRoot = path.join(__dirname, "..", "content", "skills");

// The references several skills share. Each skill holds its own copy, so that a skill folder is
// self-contained; every copy must stay the same.
const sharedReferences = [
  "builder-check.md",
  "collaboration.md",
  "conventions.md",
  "feature-state-format.md",
  "plan-format.md",
  "review-report.md",
  "review-target.md",
  "rules-review-categories.md",
];

function filesUnder(directory) {
  return fs.readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath ?? entry.path, entry.name));
}

function skillDirectories() {
  return fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(skillsRoot, entry.name));
}

test("Every copy of a shared reference is the same in every skill that holds it", () => {
  for (const name of sharedReferences) {
    const copies = skillDirectories()
      .map((directory) => path.join(directory, "references", name))
      .filter((file) => fs.existsSync(file));
    const distinct = new Set(copies.map((file) => fs.readFileSync(file, "utf8")));

    assert.ok(copies.length > 0, `No skill holds ${name}`);
    assert.equal(distinct.size, 1, `The copies of ${name} differ:\n${copies.join("\n")}`);
  }
});

test("Every relative link in a skill, outside its templates, resolves inside that skill", () => {
  const broken = [];

  for (const directory of skillDirectories()) {
    // Templates in assets/ link the files of what they produce, not of the skill.
    const documents = filesUnder(directory)
      .filter((candidate) => candidate.endsWith(".md") && !candidate.startsWith(path.join(directory, "assets") + path.sep));
    for (const file of documents) {
      const contents = fs.readFileSync(file, "utf8").replace(/```[\s\S]*?```/gu, "");
      for (const [, target] of contents.matchAll(/\]\(([^)\s]+)\)/gu)) {
        if (/^[a-z]+:|^#/u.test(target) || target.includes("<") || target.includes("{")) {
          continue;
        }
        const resolved = path.resolve(path.dirname(file), target.split("#")[0]);
        if (!fs.existsSync(resolved) || !resolved.startsWith(directory + path.sep)) {
          broken.push(`${path.relative(skillsRoot, file)}: ${target}`);
        }
      }
    }
  }

  assert.deepEqual(broken, []);
});

test("Every skill has its name, a description within the spec limit and its Codex interface", () => {
  for (const directory of skillDirectories()) {
    const name = path.basename(directory);
    const skill = fs.readFileSync(path.join(directory, "SKILL.md"), "utf8");
    const interfaceFile = path.join(directory, "agents", "openai.yaml");

    assert.match(skill, new RegExp(`^---\\nname: ${name}\\n`, "u"), `${name}/SKILL.md names another skill`);
    const description = skill.match(/^description: (.*)$/mu);
    assert.ok(description && description[1].length <= 1024, `${name}: the description must be 1 to 1024 characters`);
    assert.ok(fs.existsSync(interfaceFile), `${name} has no agents/openai.yaml`);
    assert.match(fs.readFileSync(interfaceFile, "utf8"), new RegExp(`\\$${name}\\b`, "u"), `${name}/agents/openai.yaml`);
  }
});
