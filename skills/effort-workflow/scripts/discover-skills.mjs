import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import {
  closeSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve } from 'node:path';

const effortRoot = realpathSync(process.cwd());
const register = '.effort/repositories.json';
const outputDir = join(effortRoot, '.effort', 'skills');
const localDirs = ['.agents/skills', '.github/skills', '.claude/skills'];
const reservedDevice = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;

function directoryKey(root) {
  // Use filesystem identity rather than assuming path case rules for an entire OS.
  const { dev, ino } = statSync(root, { bigint: true });
  return ino === 0n ? realpathSync.native(root) : `${dev}:${ino}`;
}

function checkoutPath(path) {
  if (typeof path !== 'string' || !path.trim() || path.includes('\\')) {
    throw new Error('Expected a nonempty path with / separators.');
  }
  const parts = path.split('/');
  const fromHome = parts[0] === '$HOME';
  if (fromHome) parts.shift();
  if (parts.some(part => /^(?:~|\$|%[^%]+%)/.test(part) || part === '..')) {
    throw new Error(`Unsupported repository path: ${path}`);
  }
  if (fromHome) return join(homedir(), ...parts);
  if (/^[A-Za-z]:|^\//.test(path)) {
    const native = process.platform === 'win32' ? /^(?:[A-Za-z]:\/|\/\/[^/]+\/[^/]+)/ : /^\/(?!\/)/;
    if (!native.test(path)) throw new Error(`Expected a native absolute path: ${path}`);
  }
  return resolve(effortRoot, path);
}

function repositorySkills(root) {
  if (!existsSync(join(root, '.git'))) throw new Error(`Expected a Git checkout: ${root}`);
  const list = (mode, patterns) => execFileSync('git', ['ls-files', '-z', mode, '--', ...patterns],
    { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const tracked = list('--cached', [':(glob)**/SKILL.md']);
  // Include ignored local installs without walking unrelated untracked directories.
  const local = list('--others', localDirs.map(dir => `:(glob)${dir}/**/SKILL.md`));
  // Git already returns repository-relative paths with forward slashes on every platform.
  return [...new Set([...tracked, ...local])].filter(path => existsSync(join(root, path)));
}

// Read common top-level text scalars, not nested metadata or the Markdown body.
function field(header, key) {
  const match = header.match(new RegExp(`^${key}:[ \\t]*(.*(?:\\n[ \\t].*|\\n(?=\\n))*)`, 'm'));
  if (!match) return '';
  const raw = match[1].trim();
  if (/^[>|][-+]?(?:[ \t]+(?:#.*)?)?\n/.test(raw)) {
    const block = raw.slice(raw.indexOf('\n') + 1).replace(/^[ \t]+/gm, '');
    return raw[0] === '|' ? block.trim() : block.replace(/\n(\n*)/g, (_, breaks) => breaks || ' ').trim();
  }
  const value = raw.replace(/\n[ \t]*/g, ' ');
  if (value.startsWith("'")) {
    const quoted = value.match(/^'((?:[^']|'')*)'(?:\s+#.*)?$/);
    return quoted ? quoted[1].replaceAll("''", "'").trim() : '';
  }
  if (value.startsWith('"')) {
    const quoted = value.match(/^"(?:[^"\\]|\\.)*"(?=\s+#|$)/)?.[0];
    if (!quoted) return '';
    try { return JSON.parse(quoted).trim(); } catch { return ''; }
  }
  const plain = value.replace(/(?:^|\s+)#.*$/, '').trim();
  return /^(?:[\[{>|]|- |(?:null|true|false|~|[0-9]+)$)/i.test(plain) ? '' : plain;
}

function entry(root, path) {
  const file = join(root, path);
  const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  const header = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text)?.[1] ?? '';
  const name = field(header, 'name');
  const description = field(header, 'description');
  if (!name || !description) {
    console.warn(`Skipping ${file}: expected text fields name and description in frontmatter.`);
    return null;
  }
  const compatibility = field(header, 'compatibility');
  return { name, description, compatibility: compatibility || undefined, path };
}

function isIndexEntry(skill) {
  const text = value => typeof value === 'string' && value.trim() !== '';
  return text(skill?.name) && text(skill.description) && text(skill.path) &&
    (skill.compatibility === undefined || text(skill.compatibility)) &&
    Object.keys(skill).every(key => ['name', 'description', 'compatibility', 'path'].includes(key));
}

function checkDestination(output) {
  const stat = lstatSync(output, { throwIfNoEntry: false });
  if (!stat) return;
  if (!stat.isFile()) throw new Error(`Expected a regular index file: ${output}`);
  const previous = JSON.parse(readFileSync(output, 'utf8'));
  const { discoveredAt, skills } = previous ?? {};
  if (typeof discoveredAt !== 'string' || !discoveredAt.endsWith('Z') || !Number.isFinite(Date.parse(discoveredAt)) ||
      Object.keys(previous).length !== 2 || !Array.isArray(skills) || !skills.every(isIndexEntry)) {
    throw new Error(`Refusing to overwrite an unrecognized index: ${output}`);
  }
}

function publishIndex(output, skills) {
  const text = JSON.stringify({ discoveredAt: new Date().toISOString(), skills }, null, 2) + '\n';
  mkdirSync(outputDir, { recursive: true });
  const temporary = join(outputDir, `.${randomUUID()}.tmp`);
  const fd = openSync(temporary, 'wx');
  try {
    try { writeFileSync(fd, text); }
    finally { closeSync(fd); }
    checkDestination(output);
    renameSync(temporary, output);
  } catch (error) {
    rmSync(temporary, { force: true });
    throw error;
  }
}

function generate(requested) {
  if (!existsSync(join(effortRoot, 'CONTEXT.md'))) throw new Error('Run from the effort root containing CONTEXT.md.');
  const { repositories } = JSON.parse(readFileSync(join(effortRoot, register), 'utf8')) ?? {};
  if (!repositories || typeof repositories !== 'object' || Array.isArray(repositories) || !Object.keys(repositories).length) {
    throw new Error(`Expected a nonempty repositories object in ${register}.`);
  }
  const ids = Object.keys(repositories);
  const targets = new Set(requested.length ? requested : ids);
  const filenameCounts = new Map();
  for (const id of ids) {
    const key = id.toLowerCase();
    filenameCounts.set(key, (filenameCounts.get(key) ?? 0) + 1);
  }
  if (lstatSync(outputDir, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error(`Expected a local directory: ${outputDir}`);

  let failed = 0;
  const seen = new Set([directoryKey(effortRoot)]);
  for (const id of [...targets].sort()) {
    try {
      if (!Object.hasOwn(repositories, id)) throw new Error('Unknown repository ID.');
      if (reservedDevice.test(id)) throw new Error('Reserved Windows device name; choose a different repository ID.');
      if (!/^[a-z0-9][a-z0-9._-]*$/i.test(id) || filenameCounts.get(id.toLowerCase()) !== 1) {
        throw new Error('Expected a unique, filename-safe repository ID.');
      }
      const root = realpathSync(checkoutPath(repositories[id]?.path));
      const key = directoryKey(root);
      if (seen.has(key)) throw new Error(`Effort root or duplicate checkout: ${root}`);
      seen.add(key);
      const output = join(outputDir, `${id}.json`);
      const skills = repositorySkills(root).sort().map(path => entry(root, path)).filter(Boolean);
      publishIndex(output, skills);
      console.log(`${relative(effortRoot, output)}: ${skills.length} skills`);
    } catch (error) {
      failed++;
      console.error(`${register} (${id}): ${error.message}`);
    }
  }
  console.log(`Skill indexes: ${targets.size - failed} refreshed, ${failed} failed.`);
  if (failed) process.exitCode = 1;
}

const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log(`Usage: node discover-skills.mjs [id ...]\nFrom the effort root, write .effort/skills/<id>.json for the named IDs in ${register}. Omit IDs for a full refresh.`);
} else {
  try { generate(args); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
