const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { dirname, join, resolve } = require('node:path');
const { test } = require('node:test');

const script = resolve(__dirname, '../skills/atelier-workflow/scripts/snapshot.mjs');

function write(file, bytes) {
  fs.mkdirSync(dirname(file), { recursive: true });
  fs.writeFileSync(file, bytes);
}

function fixture(t) {
  const temp = fs.mkdtempSync(join(tmpdir(), 'review-snapshots-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const cwd = join(temp, 'checkout');
  const run = join(temp, 'run directory');
  fs.mkdirSync(cwd);
  const git = (...args) => execFileSync('git', args, { cwd });
  git('init', '-q');
  const call = (action, ...args) => spawnSync(process.execPath, [script, action, '--run', run, ...args], { cwd, encoding: 'utf8' });
  const ok = (...args) => {
    const result = call(...args);
    assert.equal(result.status, 0, result.stderr);
    return result;
  };
  const fails = (...args) => {
    const result = call(...args);
    assert.equal(result.status, 1, result.stdout);
    return result.stderr;
  };
  return { cwd, run, git, ok, fails };
}

test('review rounds preserve dirty, untracked and absent baselines without changing the Git index', t => {
  const { cwd, run, git, ok, fails } = fixture(t);
  write(join(cwd, 'src/app.js'), 'committed');
  git('add', 'src/app.js');
  git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.org', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'baseline');
  write(join(cwd, 'src/app.js'), 'user edit');
  write(join(cwd, 'notes/v1 plan.md'), Buffer.from([0, 255, 13, 10]));
  write(join(cwd, 'unrelated.txt'), 'staged user work');
  git('add', 'unrelated.txt');
  const index = fs.readFileSync(join(cwd, '.git/index'));
  ok('capture', '--', 'src/app.js', 'notes/v1 plan.md', 'src/new.js');
  write(join(cwd, 'src/app.js'), 'first fix');
  fs.unlinkSync(join(cwd, 'notes/v1 plan.md'));
  write(join(cwd, 'src/new.js'), 'new');
  ok('capture', '--', 'src/app.js', 'src/new.js');
  const first = ok('freeze', '--round', '1', '--', 'src/app.js', 'notes/v1 plan.md', 'src/new.js');
  assert.match(first.stdout, /modified: src\/app\.js/);
  assert.match(first.stdout, /added: src\/new\.js/);
  assert.match(first.stdout, /deleted: notes\/v1 plan\.md/);
  assert.match(first.stderr, /Unregistered change.*unrelated\.txt/);
  assert.equal(fs.readFileSync(join(run, 'round-1/before/src/app.js'), 'utf8'), 'user edit');
  assert.deepEqual(fs.readFileSync(join(run, 'round-1/before/notes/v1 plan.md')), Buffer.from([0, 255, 13, 10]));
  const manifest = JSON.parse(fs.readFileSync(join(run, 'round-1/manifest.json')));
  assert.equal(manifest.before['src/new.js'], null);
  assert.equal(manifest.after['notes/v1 plan.md'], null);
  assert.ok(!fs.existsSync(join(run, 'round-1/after/unrelated.txt')));
  assert.ok(!fs.existsSync(join(run, 'round-1/after/notes/v1 plan.md')));
  write(join(cwd, 'src/app.js'), 'second fix');
  assert.match(fails('freeze', '--round', '1'), /already exists/);
  const second = ok('freeze', '--round', '2');
  assert.match(second.stdout, /modified: src\/app\.js/);
  assert.doesNotMatch(second.stdout, /src\/new\.js/);
  assert.equal(fs.readFileSync(join(run, 'round-1/after/src/app.js'), 'utf8'), 'first fix');
  assert.equal(fs.readFileSync(join(run, 'round-2/before/src/app.js'), 'utf8'), 'first fix');
  assert.equal(fs.readFileSync(join(run, 'round-2/after/src/app.js'), 'utf8'), 'second fix');
  write(join(cwd, 'src/app.js'), 'later user edit');
  ok('verify', '--round', '1');
  ok('verify', '--round', '2');
  assert.match(fails('check-live', '--round', '2', '--', 'src/app.js', 'notes/v1 plan.md', 'src/new.js'), /differs.*src\/app\.js/);
  assert.equal(fs.readFileSync(join(cwd, 'src/app.js'), 'utf8'), 'later user edit');
  assert.deepEqual(fs.readFileSync(join(cwd, '.git/index')), index);
});

test('check-live requires the complete reviewed delivery and preserves later edits and recreations', t => {
  const { cwd, run, ok, fails } = fixture(t);
  const paths = ['new file', 'deleted', 'unchanged'];
  write(join(cwd, 'deleted'), 'original');
  write(join(cwd, 'unchanged'), 'retained');
  ok('capture', '--', ...paths);
  fs.unlinkSync(join(cwd, 'deleted'));
  write(join(cwd, 'new file'), 'reviewed');
  ok('freeze', '--round', '1');
  const check = ['check-live', '--round', '1', '--'];
  write(join(cwd, 'unrelated'), 'not delivered');
  ok(...check, ...paths.toReversed());
  fails('check-live', '--round', '0', '--', ...paths);
  fails('check-live', '--round', '1');
  assert.match(fails(...check, 'new file', 'unchanged'), /Missing delivery path: deleted/);
  assert.match(fails(...check, ...paths, 'unrelated'), /Unreviewed delivery path: unrelated/);
  fs.unlinkSync(join(cwd, 'new file'));
  assert.match(fails(...check, ...paths), /differs.*new file/);
  assert.ok(!fs.existsSync(join(cwd, 'new file')));
  write(join(cwd, 'new file'), 'reviewed');
  write(join(cwd, 'deleted'), 'user recreation');
  assert.match(fails(...check, ...paths), /differs.*deleted/);
  assert.equal(fs.readFileSync(join(cwd, 'deleted'), 'utf8'), 'user recreation');
  ok('verify', '--round', '1');
  fs.unlinkSync(join(cwd, 'deleted'));
  write(join(run, 'round-1/before/deleted'), 'damaged evidence');
  assert.match(fails(...check, ...paths), /changed snapshot file/);
});

test('check-live rejects a directory replaced by a link even with matching content', t => {
  const { cwd, ok, fails } = fixture(t);
  write(join(cwd, 'src/app.js'), 'same bytes');
  ok('capture', '--', 'src/app.js');
  ok('freeze', '--round', '1');
  const outside = join(dirname(cwd), 'elsewhere');
  fs.renameSync(join(cwd, 'src'), outside);
  fs.symlinkSync(outside, join(cwd, 'src'), 'junction');
  assert.match(fails('check-live', '--round', '1', '--', 'src/app.js'), /symlink/);
});

test('freeze rejects a case-only rename before publishing on case-insensitive checkouts', t => {
  const { cwd, run, ok, fails } = fixture(t);
  const path = 'src/app.js';
  write(join(cwd, path), 'unchanged bytes');
  if (!fs.existsSync(join(cwd, 'Src/app.js'))) return t.skip('Case-sensitive checkout');
  ok('capture', '--', path);
  fs.renameSync(join(cwd, 'src'), join(cwd, 'Src'));
  assert.match(fails('freeze', '--round', '1', '--', path), /Live path spelling differs: src\/app\.js/);
  assert.ok(!fs.existsSync(join(run, 'round-1')));
  ok('verify', '--round', '0');
  fs.renameSync(join(cwd, 'Src'), join(cwd, 'src'));
  ok('freeze', '--round', '1', '--', path);
  ok('check-live', '--round', '1', '--', path);
});

test('check-live detects case-only renames on case-insensitive checkouts', t => {
  const { cwd, ok, fails } = fixture(t);
  write(join(cwd, 'app.js'), 'unchanged bytes');
  ok('capture', '--', 'app.js');
  ok('freeze', '--round', '1');
  fs.renameSync(join(cwd, 'app.js'), join(cwd, 'App.js'));
  assert.match(fails('check-live', '--round', '1', '--', 'app.js'), /app\.js/);
  ok('verify', '--round', '1');
});

test('each round replays its own diff even after capture expands the scope', t => {
  const { cwd, run, ok, fails } = fixture(t);
  write(join(cwd, 'existing.md'), 'user draft');
  ok('capture', '--', 'new.md');
  write(join(cwd, 'new.md'), 'first revision');
  ok('freeze', '--round', '1');
  const diff = n => {
    const result = spawnSync('git', ['diff', '--no-index', '--', 'before', 'after'],
      { cwd: join(run, `round-${n}`), encoding: 'utf8' });
    assert.equal(result.status, 1, result.stderr);
    return result.stdout;
  };
  const initial = diff(1);
  assert.match(initial, /\+first revision/);
  const previous = fs.readFileSync(join(run, 'round-1/manifest.json'));
  ok('capture', '--', 'existing.md');
  write(join(cwd, 'existing.md'), 'review fix');
  const result = ok('freeze', '--round', '2', '--', 'new.md', 'existing.md');
  assert.match(result.stdout, /modified: existing\.md/);
  assert.equal(diff(1), initial);
  assert.doesNotMatch(initial, /existing\.md/);
  const revision = diff(2);
  assert.match(revision, /^-user draft$/m);
  assert.match(revision, /^\+review fix$/m);
  assert.doesNotMatch(revision, /new\.md|new file mode/);
  assert.deepEqual(fs.readFileSync(join(run, 'round-1/manifest.json')), previous);
  ok('verify', '--round', '1');
  ok('verify', '--round', '2');
  write(join(run, 'round-1/after/new.md'), 'changed');
  assert.match(fails('verify', '--round', '1'), /changed snapshot file/);
  ok('verify', '--round', '2');
  assert.equal(diff(2), revision);
});

test('capture rejects staged targets and freeze reports potential gaps without adopting them', t => {
  const { cwd, run, git, ok, fails } = fixture(t);
  write(join(cwd, 'staged.md'), 'user');
  git('add', 'staged.md');
  assert.match(fails('capture', '--', 'fresh.md', 'staged.md'), /NEEDS_CONTEXT.*staged\.md/);
  assert.ok(!fs.existsSync(run));
  ok('capture', '--', 'fresh.md');
  write(join(cwd, 'missed.md'), 'edited without capture');
  assert.match(fails('freeze', '--round', '1', '--', 'fresh.md', 'missed.md'), /Missing pre-edit baseline: missed\.md/);
  assert.ok(!fs.existsSync(join(run, 'round-1')));
  const result = ok('freeze', '--round', '1');
  assert.match(result.stderr, /Unregistered change.*missed\.md/);
  assert.ok(!fs.existsSync(join(run, 'round-1/after/missed.md')));
  write(join(cwd, 'fresh.md'), 'now staged');
  git('add', 'fresh.md');
  assert.match(fails('freeze', '--round', '2'), /NEEDS_CONTEXT/);
});

test('verify detects changed, missing and unexpected evidence independently of live files', t => {
  const { cwd, run, ok, fails } = fixture(t);
  write(join(cwd, 'design.md'), 'before');
  ok('capture', '--', 'design.md');
  write(join(cwd, 'design.md'), 'after');
  ok('freeze', '--round', '1');
  const frozen = join(run, 'round-1');
  for (const file of ['before/design.md', 'after/design.md', 'git-status.txt', 'manifest.json']) {
    const path = join(frozen, file);
    const bytes = fs.readFileSync(path);
    write(path, 'replaced');
    fails('verify', '--round', '1');
    write(path, bytes);
  }
  write(join(frozen, 'after/extra.md'), 'unexpected');
  assert.match(fails('verify', '--round', '1'), /Unexpected/);
  fs.unlinkSync(join(frozen, 'after/extra.md'));
  fs.unlinkSync(join(frozen, 'after/design.md'));
  assert.match(fails('verify', '--round', '1'), /Missing snapshot files/);
  assert.match(fails('freeze', '--round', '2'), /Missing snapshot files/);
});

test('nested Git directories and gitfiles are rejected on capture and again on freeze', t => {
  const { cwd, run, git, ok, fails } = fixture(t);
  write(join(cwd, '.gitignore'), 'worktrees/\n');
  const path = 'worktrees/product/src/app.js';
  ok('capture', '--', path);
  git('init', '-q', 'worktrees/product');
  write(join(cwd, path), 'staged in inner checkout');
  git('-C', 'worktrees/product', 'add', 'src/app.js');
  const index = join(cwd, 'worktrees/product/.git/index');
  const before = fs.readFileSync(index);
  assert.match(fails('capture', '--', path), /NEEDS_CONTEXT.*nested/i);
  assert.match(fails('capture', '--', 'worktrees/product/future/file.md'), /NEEDS_CONTEXT.*nested/i);
  assert.match(fails('freeze', '--round', '1'), /NEEDS_CONTEXT.*nested/i);
  assert.deepEqual(fs.readFileSync(index), before);
  assert.ok(!fs.existsSync(join(run, 'round-1')));
  git('init', '-q', '--separate-git-dir', join(dirname(cwd), 'metadata'), 'worktrees/linked');
  assert.match(fails('capture', '--', 'worktrees/linked/absent'), /NEEDS_CONTEXT.*nested/i);
});

test('failed capture cannot publish a partial batch or invalidate the prior review', t => {
  const { cwd, run, ok } = fixture(t);
  for (const f of ['a', 'b', 'c']) write(join(cwd, f), `original ${f}`);
  ok('capture', '--', 'a');
  write(join(cwd, 'a'), 'revision');
  ok('freeze', '--round', '1');
  const fault = join(dirname(cwd), 'fault.cjs');
  write(fault, `const fs = require('node:fs');
    const write = fs.writeFileSync;
    fs.writeFileSync = (path, ...args) => {
      if (require('node:path').basename(path) === 'c') throw new Error('simulated disk full');
      return write(path, ...args);
    };
    require('node:module').syncBuiltinESMExports();`);
  const failed = spawnSync(process.execPath, ['--require', fault, script, 'capture', '--run', run, '--', 'b', 'c'],
    { cwd, encoding: 'utf8' });
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /simulated disk full/);
  ok('verify', '--round', '1');
  ok('verify', '--round', '0');
  assert.equal(fs.readdirSync(run).filter(name => name.startsWith('capture-')).length, 1);
  const published = fs.readFileSync(join(run, 'manifest.json'));
  write(fault, `const fs = require('node:fs');
    const rename = fs.renameSync;
    fs.renameSync = (from, to) => {
      if (require('node:path').basename(to) === 'manifest.json') throw new Error('index swap failed');
      return rename(from, to);
    };
    require('node:module').syncBuiltinESMExports();`);
  const interrupted = spawnSync(process.execPath, ['--require', fault, script, 'capture', '--run', run, '--', 'b', 'c'],
    { cwd, encoding: 'utf8' });
  assert.equal(interrupted.status, 1);
  assert.match(interrupted.stderr, /index swap failed/);
  assert.deepEqual(fs.readFileSync(join(run, 'manifest.json')), published);
  ok('verify', '--round', '0');
  write(join(cwd, 'b'), 'before retry');
  ok('capture', '--', 'b', 'c');
  write(join(cwd, 'b'), 'second fix');
  ok('freeze', '--round', '2');
  assert.equal(fs.readFileSync(join(run, 'round-2/before/b'), 'utf8'), 'before retry');
  ok('verify', '--round', '1');
});

test('a frozen review remains verifiable even if capture evidence is later damaged', t => {
  const { cwd, run, ok, fails } = fixture(t);
  write(join(cwd, 'original'), 'first');
  ok('capture', '--', 'original');
  write(join(cwd, 'original'), 'second');
  ok('freeze', '--round', '1');
  const batch = fs.readdirSync(run).find(name => name.startsWith('capture-'));
  write(join(run, batch, 'files/original'), 'corrupt');
  assert.match(fails('verify', '--round', '0'), /changed snapshot file/);
  assert.match(fails('capture', '--', 'original'), /changed snapshot file/);
  ok('verify', '--round', '1');
});

test('losing a whole capture batch blocks verification and recapture, even before the first freeze', t => {
  const { cwd, run, ok, fails } = fixture(t);
  write(join(cwd, 'a.js'), 'user draft');
  ok('capture', '--', 'a.js');
  const batch = join(run, fs.readdirSync(run).find(name => name.startsWith('capture-')));
  const moved = join(dirname(run), 'missing');
  ok('capture', '--', 'b.js');
  write(join(cwd, 'a.js'), 'edited');
  for (const n of ['1', '2']) {
    fs.renameSync(batch, moved);
    assert.match(fails('verify', '--round', '0'), /Missing snapshot/);
    assert.match(fails('capture', '--', 'a.js'), /Missing snapshot/);
    assert.match(fails('freeze', '--round', n), /Missing snapshot/);
    if (n === '2') ok('verify', '--round', '1');
    fs.renameSync(moved, batch);
    ok('freeze', '--round', n);
  }
  assert.equal(fs.readFileSync(join(run, 'round-1/before/a.js'), 'utf8'), 'user draft');
  fs.renameSync(join(run, 'manifest.json'), moved);
  assert.match(fails('capture', '--', 'a.js'), /Missing capture manifest/);
  ok('verify', '--round', '2');
});

test('a staged deletion blocks ambiguous case aliases even when both names are absent', t => {
  const { cwd, git, ok, fails } = fixture(t);
  write(join(cwd, 'src/App.js'), 'tracked');
  git('add', 'src/App.js');
  git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.org', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'baseline');
  ok('capture', '--', 'src/app.js');
  fs.unlinkSync(join(cwd, 'src/App.js'));
  git('add', '-u');
  assert.match(fails('capture', '--', 'src/app.js'), /NEEDS_CONTEXT.*App\.js/);
  assert.match(fails('freeze', '--round', '1'), /NEEDS_CONTEXT.*App\.js/);
  write(join(cwd, 'src/other'), 'sibling');
  if (!fs.existsSync(join(cwd, 'src/Other'))) ok('freeze', '--round', '1');
  else assert.match(fails('freeze', '--round', '1'), /NEEDS_CONTEXT.*App\.js/);
});

test('staged aliases stop capture and freeze without conflating distinct case-sensitive paths', t => {
  const { cwd, git, ok, fails } = fixture(t);
  const lower = join(cwd, 'app.js');
  const upper = join(cwd, 'App.js');
  ok('capture', '--', 'app.js');
  write(upper, 'staged');
  git('add', 'App.js');
  // On case-sensitive volumes use a second name for the same file to exercise the identity check.
  const sensitive = !fs.existsSync(lower);
  if (sensitive) fs.linkSync(upper, lower);
  assert.match(fails('capture', '--', 'app.js'), /NEEDS_CONTEXT/);
  assert.match(fails('freeze', '--round', '1'), /NEEDS_CONTEXT/);
  if (sensitive) {
    fs.unlinkSync(lower);
    write(lower, 'independent');
    ok('freeze', '--round', '1');
  }
});

test('executable-only changes are reported and verified', { skip: process.platform === 'win32' }, t => {
  const { cwd, run, ok, fails } = fixture(t);
  const file = join(cwd, 'build.sh');
  write(file, '#!/bin/sh\nexit 0\n');
  fs.chmodSync(file, 0o600);
  ok('capture', '--', 'build.sh');
  fs.chmodSync(file, 0o700);
  assert.match(ok('freeze', '--round', '1').stdout, /modified: build\.sh/);
  const dir = join(run, 'round-1');
  const diff = spawnSync('git', ['diff', '--no-index', '--summary', 'before', 'after'], { cwd: dir, encoding: 'utf8' });
  assert.match(diff.stdout, /mode change 100644 => 100755/);
  ok('verify', '--round', '1');
  ok('check-live', '--round', '1', '--', 'build.sh');
  fs.chmodSync(file, 0o600);
  assert.match(fails('check-live', '--round', '1', '--', 'build.sh'), /differs.*build\.sh/);
  ok('verify', '--round', '1');
  fs.chmodSync(join(dir, 'after/build.sh'), 0o600);
  assert.match(fails('verify', '--round', '1'), /changed snapshot file/);
});

test('only checkout files and private run directories are accepted', t => {
  const { cwd, run, ok, fails } = fixture(t);
  const outside = join(dirname(cwd), 'outside');
  write(join(outside, 'other.md'), 'other');
  fs.symlinkSync(outside, join(cwd, 'link'), 'junction');
  for (const path of ['../other.md', '.git/config', 'link/other.md', 'link/new.md', join(cwd, 'absolute.md')]) {
    fails('capture', '--', path);
  }
  assert.ok(!fs.existsSync(run));
  assert.match(fails('capture', '--run', 'visible', '--', 'file.md'), /gitignored/);
  write(join(cwd, '.gitignore'), '.local/\n');
  ok('capture', '--run', '.local/review', '--', 'file.md');
  ok('freeze', '--run', '.local/review', '--round', '1');
  ok('verify', '--run', '.local/review', '--round', '1');
  assert.ok(!fs.existsSync(join(cwd, 'file.md')));
});
