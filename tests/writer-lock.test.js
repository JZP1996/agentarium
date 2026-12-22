const assert = require('node:assert/strict');
const { execFile, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { test } = require('node:test');
const { promisify } = require('node:util');

const script = resolve(__dirname, '../skills/atelier-workflow/scripts/writer-lock.mjs');
const run = promisify(execFile);
const lock = async (cwd, ...args) => (await run(process.execPath, [script, ...args], { cwd })).stdout.trim();

function fixture(t) {
  const temp = fs.mkdtempSync(join(tmpdir(), 'atelier-writer-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const cwd = join(temp, 'target checkout');
  execFileSync('git', ['init', '-q', cwd]);
  return { temp, cwd };
}

test('concurrent claims through checkout aliases have one winner and stale releases cannot unlock a successor', async t => {
  const { temp, cwd } = fixture(t);
  const alias = join(temp, 'alias');
  fs.symlinkSync(cwd, alias, 'junction');
  const results = await Promise.allSettled([lock(cwd, 'claim', 'first'), lock(alias, 'claim', 'second')]);
  const winners = results.filter(result => result.status === 'fulfilled');
  assert.equal(winners.length, 1);
  assert.match(results.find(result => result.status === 'rejected').reason.stderr, /already exists/);
  const id = winners[0].value;
  await lock(alias, 'check', id);
  await lock(cwd, 'release', id);
  const next = await lock(alias, 'claim', 'next');
  await assert.rejects(lock(cwd, 'release', id), /No matching writer claim/);
  await lock(cwd, 'check', next);
  await lock(alias, 'release', next);
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd, encoding: 'utf8' }), '');
});

test('incomplete claims block dispatch without being removed or repaired', async t => {
  const { cwd } = fixture(t);
  const dir = join(cwd, '.git', 'atelier-writer.lock');
  fs.mkdirSync(dir);
  await assert.rejects(lock(cwd, 'claim', 'other'), /already exists/);
  await assert.rejects(lock(cwd, 'release', '0'.repeat(36)), /No matching writer claim/);
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('claims are scoped to a checkout root, not its repository or a subdirectory', async t => {
  const { temp, cwd } = fixture(t);
  const git = (...args) => execFileSync('git', args, { cwd });
  git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.org', '-c', 'commit.gpgSign=false',
    'commit', '--allow-empty', '-qm', 'baseline');
  const other = join(temp, 'linked');
  git('worktree', 'add', '--quiet', '--detach', other);
  const sub = join(cwd, 'sub');
  fs.mkdirSync(sub);
  await assert.rejects(lock(sub, 'claim', 'wrong-root'), /checkout root/);
  const id = await lock(cwd, 'claim', 'first');
  const second = await lock(other, 'claim', 'second');
  await assert.rejects(lock(other, 'check', id), /No matching writer claim/);
  await lock(other, 'release', second);
  await lock(cwd, 'release', id);
});
