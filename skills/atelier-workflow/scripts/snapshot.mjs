import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  chmodSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, writeFileSync,
} from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const usage = `Run from the Git checkout root with a dedicated local snapshot directory:
  node snapshot.mjs capture --run <dir> -- <path> ...
  node snapshot.mjs freeze --run <dir> --round <N> [-- <delivery-path> ...]
  node snapshot.mjs verify --run <dir> --round <N>
  node snapshot.mjs check-live --run <dir> --round <N> -- <delivery-path> ...
Capture checkout-relative paths before first edit, including paths not yet created.
Freeze all registered paths; optional delivery paths must already be registered.
Verify checks a self-contained before/after pair. Reviews start at 1; use 0 to check captures.
Check-live also compares the exact delivery set and working files to the frozen after tree.`;
const root = realpathSync.native(process.cwd());
const hash = data => createHash('sha256').update(data).digest('hex');
const stat = path => lstatSync(path, { throwIfNoEntry: false });
const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args],
  { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });

function inside(parent, path) {
  const rel = relative(parent, path);
  return !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`);
}

function runDirectory(input) {
  // Resolve existing parents before allowing a new directory inside the checkout.
  const path = resolve(root, input);
  let parent = path;
  while (!stat(parent)) {
    const next = dirname(parent);
    if (next === parent) throw new Error(`Unavailable snapshot location: ${input}`);
    parent = next;
  }
  const run = resolve(realpathSync.native(parent), relative(parent, path));
  if (inside(run, root) || inside(join(root, '.git'), run)) throw new Error(`Invalid snapshot location: ${run}`);
  if (inside(root, run)) {
    try { git('check-ignore', '-q', '--', './' + relative(root, run).split(sep).join('/') + '/'); }
    catch (error) {
      if (error.status !== 1) throw error;
      throw new Error(`Use a gitignored snapshot directory or external scratch space: ${run}`);
    }
  }
  return run;
}

function taskPath(input, run) {
  const path = resolve(root, input);
  if (!input || isAbsolute(input) || path === root || !inside(root, path) || inside(run, path)) {
    throw new Error(`Expected a checkout-relative task file: ${input}`);
  }
  const parts = relative(root, path).split(sep);
  if (parts.some(part => part.toLowerCase() === '.git')) throw new Error(`Not a task file: ${input}`);
  return parts.join('/');
}

function targetFile(path, exactName = false) {
  let file = root;
  for (const part of path.split('/')) {
    file = join(file, part);
    const info = stat(file);
    if (!info) break;
    if (info.isSymbolicLink()) throw new Error(`Cannot snapshot a symlink: ${path}`);
    // A case-insensitive lookup can still succeed after a case-only rename.
    if (exactName && !readdirSync(dirname(file)).includes(part)) throw new Error(`Live path spelling differs: ${path}`);
    if (info.isDirectory() && stat(join(file, '.git'))) {
      throw new Error(`NEEDS_CONTEXT: nested Git checkout for ${path}; use its root and a separate run.`);
    }
  }
  return join(root, path);
}

function fileKey(file) {
  const info = lstatSync(file, { bigint: true, throwIfNoEntry: false });
  if (!info?.isFile()) return null;
  return info.ino === 0n ? realpathSync.native(file) : `${info.dev}:${info.ino}`;
}

// A staged deletion has no inode. Use an existing sibling to establish case sensitivity
// at the first differing component; with no witness, stop rather than assume ownership.
function ambiguousDeletion(path, candidate) {
  if (path.toUpperCase() !== candidate.toUpperCase()) return false;
  const parts = path.split('/');
  const other = candidate.split('/');
  const index = parts.findIndex((part, i) => part !== other[i]);
  const parent = join(root, ...parts.slice(0, index));
  if (!stat(parent)?.isDirectory()) return true;
  const names = readdirSync(parent);
  const sibling = names.find(name => /[a-z]/i.test(name));
  if (!sibling) return true;
  const alternate = sibling.replace(/[a-z]/i, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  return !names.includes(alternate) && Boolean(stat(join(parent, alternate)));
}

function checkStaged(paths, staged) {
  const names = new Set(paths);
  const keys = new Set();
  const missing = [];
  for (const path of names) {
    const key = fileKey(targetFile(path));
    if (key) keys.add(key);
    else missing.push(path);
  }
  for (const path of staged) {
    const key = fileKey(join(root, path));
    if (names.has(path) || keys.has(key) || (!key && missing.some(name => ambiguousDeletion(path, name)))) {
      throw new Error(`NEEDS_CONTEXT: staged changes in ${path}`);
    }
  }
}

function read(file) {
  const info = stat(file);
  if (!info) return null;
  if (!info.isFile()) throw new Error(`Expected a regular file: ${file}`);
  // Git tracks the owner's execute bit. Windows does not expose a comparable POSIX mode.
  const executable = process.platform === 'win32' ? null : Boolean(info.mode & 0o100);
  const bytes = readFileSync(file);
  return { bytes, sha256: hash(bytes), executable };
}

function same(a, b) {
  return a?.sha256 === b?.sha256 && a?.executable === b?.executable;
}

function copy(files, path, content) {
  if (!content) return null;
  const target = join(files, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content.bytes, { flag: 'wx', mode: 0o600 });
  if (content.executable) chmodSync(target, 0o700);
  return { sha256: content.sha256, executable: content.executable };
}

function saveManifest(dir, body) {
  const manifest = { ...body, digest: hash(JSON.stringify(body)) };
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
}

function manifest(dir, round) {
  if (!stat(dir)?.isDirectory()) throw new Error(`Missing snapshot: ${dir}`);
  const { digest, ...body } = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
  if (digest !== hash(JSON.stringify(body)) || body.root !== root || body.round !== round) {
    throw new Error(`Wrong checkout, round or damaged manifest: ${dir}`);
  }
  return body;
}

function checkFiles(dir, files, prefix = '') {
  if (!stat(dir)?.isDirectory()) throw new Error(`Missing snapshot directory: ${dir}`);
  let count = 0;
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const path = prefix + item.name;
    const file = join(dir, item.name);
    if (item.isDirectory()) count += checkFiles(file, files, path + '/');
    else if (item.isFile() && files[path] && same(files[path], read(file))) count++;
    else throw new Error(`Unexpected or changed snapshot file: ${path}`);
  }
  if (!prefix && count !== Object.values(files).filter(value => value !== null).length) {
    throw new Error(`Missing snapshot files: ${dir}`);
  }
  return count;
}

function verify(run, round) {
  const dir = join(run, `round-${round}`);
  const body = manifest(dir, round);
  checkFiles(join(dir, 'before'), body.before);
  checkFiles(join(dir, 'after'), body.after);
  if (body.statusHash !== hash(readFileSync(join(dir, 'git-status.txt')))) {
    throw new Error(`Changed git-status.txt: ${dir}`);
  }
  return body.after;
}

function checkLive(run, round, paths) {
  const after = verify(run, round);
  const delivery = new Set(paths);
  for (const path of Object.keys(after)) {
    if (!delivery.has(path)) throw new Error(`Missing delivery path: ${path}`);
  }
  for (const path of delivery) {
    if (!Object.hasOwn(after, path)) throw new Error(`Unreviewed delivery path: ${path}`);
    const file = targetFile(path, true);
    if (!same(after[path], read(file))) throw new Error(`Live file differs from round-${round}: ${path}`);
  }
  console.log(`Live delivery matches round-${round}`);
}

// The run manifest commits complete batches together and detects a missing batch directory.
function captures(run) {
  const entries = new Map();
  if (!stat(join(run, 'manifest.json'))) {
    if (stat(run) && readdirSync(run).some(name => /^(capture-|round-)/.test(name))) {
      throw new Error('Missing capture manifest or legacy layout; do not recapture edited files.');
    }
    return { entries, batches: {} };
  }
  const { batches } = manifest(run, 0);
  for (const [name, files] of Object.entries(batches)) {
    const folder = join(run, name, 'files');
    checkFiles(folder, files);
    for (const [path, state] of Object.entries(files)) {
      if (entries.has(path)) throw new Error(`Duplicate baseline: ${path}`);
      entries.set(path, { folder, state });
    }
  }
  if (!entries.size && stat(join(run, 'round-1'))) throw new Error('Missing original captures.');
  return { entries, batches };
}

function capture(run, paths) {
  const { entries, batches } = captures(run);
  const staged = git('diff', '--cached', '--name-only', '--no-renames', '-z').split('\0').filter(Boolean);
  checkStaged(paths, staged);
  const pending = paths.filter(path => !entries.has(path));
  if (!pending.length) return console.log('Reusing existing baselines.');
  mkdirSync(run, { recursive: true });
  const temp = mkdtempSync(join(run, '.capture-'));
  const folder = join(temp, 'files');
  mkdirSync(folder);
  const files = Object.create(null);
  for (const path of pending) files[path] = copy(folder, path, read(targetFile(path)));
  const index = join(run, 'manifest.json');
  // Even an interruption between the first directory rename and index swap leaves a valid index.
  if (!stat(index)) {
    saveManifest(temp, { root, round: 0, batches });
    renameSync(join(temp, 'manifest.json'), index);
  }
  const name = basename(temp).slice(1);
  batches[name] = files;
  saveManifest(temp, { root, round: 0, batches });
  const dir = join(run, name);
  renameSync(temp, dir);
  renameSync(join(dir, 'manifest.json'), index);
  for (const path of pending) console.log(`${files[path] ? 'captured' : 'absent'}: ${path}`);
}

function freeze(run, round, delivery) {
  const dir = join(run, `round-${round}`);
  if (stat(dir)) throw new Error(`Snapshot already exists: ${dir}`);
  const { entries: baseline } = captures(run);
  if (!baseline.size) throw new Error('No captured paths.');
  const previous = round === 1 ? {} : verify(run, round - 1);
  const paths = [...baseline.keys()].sort();
  for (const path of [...delivery, ...Object.keys(previous)]) {
    if (!baseline.has(path)) throw new Error(`Missing pre-edit baseline: ${path}`);
  }

  const rows = git('status', '--porcelain=v1', '--no-renames', '--untracked-files=all', '-z').split('\0').filter(Boolean);
  checkStaged(paths, rows.filter(row => row[0] !== ' ' && row[0] !== '?').map(row => row.slice(3)));
  for (const row of rows) {
    const path = row.slice(3);
    if (!baseline.has(path)) console.warn(`Unregistered change; check ownership: ${path}`);
  }

  // Publish only a complete round. Earlier rounds and live task files are never rewritten.
  const temp = mkdtempSync(join(run, `.round-${round}-`));
  const before = Object.create(null), after = Object.create(null);
  mkdirSync(join(temp, 'before'));
  mkdirSync(join(temp, 'after'));
  for (const path of paths) {
    const prior = Object.hasOwn(previous, path)
      ? { folder: join(run, `round-${round - 1}`, 'after'), state: previous[path] }
      : baseline.get(path);
    const original = read(join(prior.folder, path));
    if (!same(prior.state, original)) throw new Error(`Changed baseline: ${path}`);
    before[path] = copy(join(temp, 'before'), path, original);
    after[path] = copy(join(temp, 'after'), path, read(targetFile(taskPath(path, run), true)));
    if (!same(before[path], after[path])) {
      const change = !before[path] ? 'added' : !after[path] ? 'deleted' : 'modified';
      console.log(`${change}: ${path}`);
    }
  }
  const status = rows.map(row => row.slice(0, 3) + JSON.stringify(row.slice(3)) + '\n').join('');
  writeFileSync(join(temp, 'git-status.txt'), status);
  saveManifest(temp, { root, round, before, after, statusHash: hash(status) });
  renameSync(temp, dir);
  console.log(`Frozen: ${dir}`);
}

function main() {
  const { values, positionals: [action, ...args] } = parseArgs({
    options: { run: { type: 'string' }, round: { type: 'string' }, help: { type: 'boolean' } },
    allowPositionals: true,
  });
  if (values.help) return console.log(usage);
  if (!values.run || !['capture', 'freeze', 'verify', 'check-live'].includes(action)) throw new Error(usage);
  const round = Number(values.round);
  if (action === 'capture') {
    if (!args.length || values.round !== undefined) throw new Error(usage);
  } else {
    if (!Number.isSafeInteger(round) || round < 0 || !values.round?.trim()) throw new Error(usage);
    if (action !== 'verify' && !round) throw new Error(usage);
    if ((action === 'verify' && args.length) || (action === 'check-live' && !args.length)) throw new Error(usage);
  }
  if (git('rev-parse', '--is-inside-work-tree', '--show-prefix').trim() !== 'true') {
    throw new Error('Run from the checkout root.');
  }
  const run = runDirectory(values.run);
  const paths = [...new Set(args.map(path => taskPath(path, run)))];
  if (action === 'capture') return capture(run, paths);
  if (action === 'freeze') return freeze(run, round, paths);
  if (action === 'check-live') return checkLive(run, round, paths);
  if (round) verify(run, round);
  else if (!captures(run).entries.size) throw new Error('No captured paths.');
  console.log(round ? `Verified: round-${round}` : 'Verified: capture batches');
}

try { main(); }
catch (error) { console.error(error.message); process.exitCode = 1; }
