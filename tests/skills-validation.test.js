const assert = require("node:assert/strict");
const { existsSync, readFileSync, readdirSync } = require("node:fs");
const { dirname, join, resolve, sep } = require("node:path");
const { test } = require("node:test");

const skills = resolve(__dirname, "../skills");

test("local Skills have valid metadata and resource links", () => {
  for (const entry of readdirSync(skills, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const directory = join(skills, entry.name);
    const text = readFileSync(join(directory, "SKILL.md"), "utf8");
    const metadata = text.split(/^---\s*$/m)[1];
    assert.ok(metadata, `Missing metadata: ${entry.name}`);
    assert.equal(metadata.match(/^name:\s*(.+)$/m)?.[1], entry.name);
    assert.ok(metadata.match(/^description:[ \t]*(\S[^\r\n]*)$/m), entry.name);
    for (const link of text.matchAll(/\]\(((?:references|roles|assets|scripts)\/[^)]+)\)/g)) {
      assert.ok(
        existsSync(join(directory, link[1].split("#")[0])),
        `${entry.name}: ${link[1]}`,
      );
    }
    const file = join(directory, "evals/evals.json");
    if (!existsSync(file)) continue;
    const evaluation = JSON.parse(readFileSync(file, "utf8"));
    assert.equal(evaluation.skill_name, entry.name);
    assert.ok(Array.isArray(evaluation.evals), file);
    assert.equal(
      new Set(evaluation.evals.map((item) => item.id)).size,
      evaluation.evals.length,
      file,
    );
    for (const item of evaluation.evals) {
      assert.ok(
        item.id !== undefined &&
          item.prompt &&
          item.expected_output &&
          Array.isArray(item.files),
        `${file}: ${item.id}`,
      );
    }
  }
});

function readSkillFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...readSkillFiles(full));
    } else if (entry.isFile()) {
      files.push({ path: full, text: readFileSync(full, "utf8") });
    }
  }
  return files;
}

test("workflow routes resolve inside their own Skill, including section links", () => {
  for (const name of ["effort-workflow", "atelier-workflow"]) {
    const root = join(skills, name);
    for (const { path, text } of readSkillFiles(root)) {
      if (!path.endsWith(".md")) continue;
      const prose = text.replace(/^```[^\n]*\n[\s\S]*?^```/gm, "");
      for (const [, link] of prose.matchAll(/\]\(([^)\n]+)\)/g)) {
        if (/^https?:\/\//.test(link)) continue;
        const [file, section] = link.split("#");
        const target = file ? resolve(dirname(path), file) : path;
        assert.ok(target.startsWith(root + sep) && existsSync(target), `${path}: ${link}`);
        if (!section) continue;
        const headings = readFileSync(target, "utf8").matchAll(/^#+ (.+)$/gm);
        const ids = Array.from(headings, ([, title]) =>
          title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-"),
        );
        assert.ok(ids.includes(section), `${path}: ${link}`);
      }
    }
  }
});

test("Atelier stays independent of effort management and decision support", () => {
  for (const name of ["effort-workflow", "socrates"]) {
    for (const { path, text } of readSkillFiles(join(skills, name))) {
      assert.doesNotMatch(
        text,
        /\b(atelier-workflow|atelier|athena|metis|prometheus|hephaestus|momus|zeus)\b/i,
        `Cross-skill reference in ${path}`,
      );
    }
  }
  for (const { path, text } of readSkillFiles(join(skills, "atelier-workflow"))) {
    assert.doesNotMatch(
      text,
      /\b(effort-workflow|alfred|zeus|socrates|domain skills?)\b/i,
      `Cross-skill reference in ${path}`,
    );
    assert.doesNotMatch(text, /\b(metis|PMs?|product manager)\b/i, `Retired role in ${path}`);
    assert.doesNotMatch(
      text,
      /Momus-[A-Za-z<]/,
      `Legacy model-suffixed Momus handle in ${path}`,
    );
  }
});

test("local Skills avoid agent-specific names and tool parameters", () => {
  const agentSpecific =
    /\b(copilot|ghcp|codex|claude|opencode|cursor|windsurf|create_session|context_tier|long_context)\b/i;
  for (const entry of readdirSync(skills, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    for (const { path, text } of readSkillFiles(join(skills, entry.name))) {
      // Repository discovery recognizes on-disk layouts independently of the running agent.
      const discovery = entry.name === "effort-workflow" &&
        [join("scripts", "discover-skills.mjs"), join("references", "repositories.md")].some(file => path.endsWith(file));
      const wording = discovery ? text.replaceAll(".claude/skills", "") : text;
      assert.doesNotMatch(wording, agentSpecific, `Agent-specific wording in ${path}`);
    }
  }
});
