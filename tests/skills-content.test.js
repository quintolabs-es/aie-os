const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const skillsRoot = path.join(__dirname, "..", "content", "skills");

// The references several skills share. Each skill holds its own copy, so that a skill folder is
// self-contained; every copy must stay the same.
const sharedReferences = ["builder-check.md", "collaboration.md", "conventions.md", "plan-format.md"];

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
