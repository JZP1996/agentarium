const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { test } = require('node:test');

const script = resolve(__dirname, '../skills/effort-workflow/scripts/discover-skills.mjs');

function fixture(t) {
  const root = fs.mkdtempSync(join(tmpdir(), 'skill-discovery-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const cwd = join(root, 'efforts', 'demo');
  const index = id => join(cwd, '.effort', 'skills', `${id}.json`);
  const registry = join(cwd, '.effort', 'repositories.json');
  const env = { ...process.env, HOME: root, USERPROFILE: root };
  const runFrom = (dir, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, env, encoding: 'utf8' });
  const run = (...args) => runFrom(cwd, ...args);
  fs.mkdirSync(join(cwd, '.effort'), { recursive: true });
  fs.writeFileSync(join(cwd, 'CONTEXT.md'), '# Demo\n');
  function register(paths) {
    const repositories = {};
    for (const [id, path] of Object.entries(paths)) repositories[id] = { path, purpose: id, role: 'Reference' };
    fs.writeFileSync(registry, JSON.stringify({ repositories }));
  }
  return { root, cwd, index, registry, register, run, runFrom };
}

function git(cwd, ...args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}

function skill(dir, name) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(join(dir, 'SKILL.md'), `---\r\nname: ${name}\r\ndescription: >-\r\n  A short\r\n  summary\r\n---\r\nPrivate body`);
}

test('discovery uses registered checkouts, Git tracked paths and only standard local roots', t => {
  const { root, cwd, index, register, run } = fixture(t);
  const source = join(root, 'sources', 'web app');
  const embedded = join(cwd, 'sources', 'embedded');
  const empty = join(root, 'empty');
  for (const repo of [source, embedded, empty]) git(cwd, 'init', '-q', repo);
  register({ web: '$HOME/sources/web app', nested: 'sources/embedded', empty: empty.replaceAll('\\', '/') });

  skill(join(root, '.agents/skills/global'), 'global');
  skill(join(cwd, '.agents/skills/shared'), 'shared');
  skill(join(cwd, 'sources/unregistered/.agents/skills/other'), 'outside');
  skill(join(source, 'tools/web app #1'), 'tracked');
  skill(join(source, 'tools/untracked'), 'untracked');
  skill(join(source, '.agents/skills/tracked'), 'once');
  git(source, 'add', '-f', 'tools/web app #1/SKILL.md', '.agents/skills/tracked/SKILL.md');
  skill(embedded, 'root');
  git(embedded, 'add', '-f', 'SKILL.md');
  fs.writeFileSync(join(embedded, '.gitignore'), '.agents/\n');
  for (const dir of ['agents', 'github', 'claude']) skill(join(embedded, `.${dir}/skills/example`), dir);

  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readdirSync(join(cwd, '.effort/skills')).sort(), ['empty.json', 'nested.json', 'web.json']);
  const roots = { empty, nested: embedded, web: source };
  const expected = { empty: [], nested: ['agents', 'claude', 'github', 'root'], web: ['once', 'tracked'] };
  for (const [id, names] of Object.entries(expected)) {
    const data = JSON.parse(fs.readFileSync(index(id), 'utf8'));
    assert.deepEqual(Object.keys(data).sort(), ['discoveredAt', 'skills']);
    assert.equal(new Date(data.discoveredAt).toISOString(), data.discoveredAt);
    assert.deepEqual(data.skills.map(item => item.name).sort(), names);
    for (const item of data.skills) {
      assert.equal(item.description, 'A short summary');
      assert.ok(fs.existsSync(join(roots[id], item.path)));
      assert.doesNotMatch(item.path, /\\|\.\.\//);
    }
  }
  const web = JSON.parse(fs.readFileSync(index('web'), 'utf8'));
  assert.equal(web.skills.find(item => item.name === 'tracked').path, 'tools/web app #1/SKILL.md');
});

test('index keeps full candidate metadata at every path and skips incomplete frontmatter', t => {
  const { cwd, register, index, run } = fixture(t);
  const repo = join(cwd, 'sources/app');
  git(cwd, 'init', '-q', repo);
  register({ app: 'sources/app' });
  const legacy = join(cwd, '.effort/skills.md');
  fs.writeFileSync(legacy, 'Previous combined index\n');
  const long = 'A detailed description. '.repeat(20) + 'Only use when requested.';
  const headers = {
    'tests/fixtures/demo': `name: 'demo'\ndescription: "${long}"\ncompatibility: >-\n  Needs Git\n  and Node.js`,
    'examples/sample': "name: demo\ndescription: 'Don''t skip #1'",
    'archive/old': 'name: old\ndescription: |-\n  First line.\n  Second line.',
    missing: 'description: No name',
    blank: 'name: blank\ndescription: "  "',
    nested: 'name: nested\nmetadata:\n  description: Not top-level',
    invalid: 'name: invalid\ndescription: [not, text]',
    empty: 'name: empty\ndescription: # comment',
  };
  for (const [dir, header] of Object.entries(headers)) {
    fs.mkdirSync(join(repo, dir), { recursive: true });
    fs.writeFileSync(join(repo, dir, 'SKILL.md'), `---\n${header}\n---\nPrivate body`);
  }
  fs.writeFileSync(join(repo, 'SKILL.md'), '# Just Markdown\nname: body\ndescription: No header');
  git(repo, 'add', '-f', '.');
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr.match(/Skipping /g).length, 6);
  const { skills } = JSON.parse(fs.readFileSync(index('app'), 'utf8'));
  assert.deepEqual(skills, [
    { name: 'old', description: 'First line.\nSecond line.', path: 'archive/old/SKILL.md' },
    { name: 'demo', description: "Don't skip #1", path: 'examples/sample/SKILL.md' },
    { name: 'demo', description: long, compatibility: 'Needs Git and Node.js', path: 'tests/fixtures/demo/SKILL.md' },
  ]);
  assert.equal(fs.readFileSync(legacy, 'utf8'), 'Previous combined index\n');
});

test('block headers allow trailing whitespace and tab-separated comments', t => {
  const { cwd, index, register, run } = fixture(t);
  git(cwd, 'init', '-q', 'sources/app');
  register({ app: 'sources/app' });
  const dir = join(cwd, 'sources/app/.agents/skills');
  for (const [name, header] of [['folded', '>-   '], ['literal', '| '], ['tab', '>-\t# note']]) {
    fs.mkdirSync(join(dir, name), { recursive: true });
    fs.writeFileSync(join(dir, name, 'SKILL.md'),
      `---\nname: ${name}\ndescription: ${header}\n  Line one\n  Line two\ncompatibility: |+\t \n  Node.js\n---\n`);
  }
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  const { skills } = JSON.parse(fs.readFileSync(index('app'), 'utf8'));
  assert.deepEqual(skills.map(s => [s.name, s.description, s.compatibility]), [
    ['folded', 'Line one Line two', 'Node.js'],
    ['literal', 'Line one\nLine two', 'Node.js'],
    ['tab', 'Line one Line two', 'Node.js'],
  ]);
});

test('checkout identity respects filesystem case semantics and effort root aliases', t => {
  const { root, cwd, register, runFrom, index } = fixture(t);
  const alias = join(root, 'linked-effort');
  fs.symlinkSync(cwd, alias, 'junction');
  git(cwd, 'init', '-q');
  git(cwd, 'init', '-q', 'sources/Api');
  const same = fs.existsSync(join(cwd, 'sources/api'));
  if (!same) git(cwd, 'init', '-q', 'sources/api');
  register({
    first: 'sources/Api', second: 'sources/api',
    self: same ? '$HOME/efforts/DEMO' : '$HOME/linked-effort',
    third: '$HOME/linked-effort/sources/Api',
  });
  const result = runFrom(alias);
  assert.equal(result.status, 1);
  assert.ok(result.stdout.startsWith(`${join('.effort', 'skills', 'first.json')}: 0 skills`), result.stdout);
  assert.match(result.stderr, /\(self\): Effort root or duplicate checkout/);
  assert.match(result.stderr, /\(third\): Effort root or duplicate checkout/);
  assert.equal(fs.existsSync(index('second')), !same);
  if (same) assert.match(result.stderr, /\(second\): Effort root or duplicate checkout/);
});

test('repository IDs reject Windows device names on every platform without blocking valid IDs', t => {
  const { cwd, register, run } = fixture(t);
  const reserved = ['con', 'PRN', 'Aux.tools', 'nul', 'COM1', 'com9.logs', 'Lpt1', 'lpt9'];
  git(cwd, 'init', '-q', 'sources/app');
  register(Object.fromEntries([...reserved, 'auxiliary'].map(id => [id, 'sources/app'])));
  const result = run();
  assert.equal(result.status, 1);
  for (const id of reserved) assert.ok(result.stderr.includes(`(${id}): Reserved Windows device name`), result.stderr);
  assert.deepEqual(fs.readdirSync(join(cwd, '.effort/skills')), ['auxiliary.json']);
});

test('targeted discovery only visits requested IDs and preserves other cached results', t => {
  const { cwd, index, register, run } = fixture(t);
  const api = join(cwd, 'sources/api');
  const web = join(cwd, 'sources/web');
  for (const repo of [api, web]) git(cwd, 'init', '-q', repo);
  register({ api: 'sources/api', web: 'sources/web', unavailable: 'sources/missing' });

  const first = run('api');
  assert.equal(first.status, 0, first.stderr);
  const cached = fs.readFileSync(index('api'), 'utf8');
  assert.deepEqual(JSON.parse(cached).skills, []);
  assert.ok(!fs.existsSync(index('web')));
  assert.ok(!fs.existsSync(index('unavailable')));

  skill(join(api, '.agents/skills/api'), 'api-skill');
  skill(join(web, '.agents/skills/web'), 'web-skill');
  const second = run('web');
  assert.equal(second.status, 0, second.stderr);
  assert.equal(JSON.parse(fs.readFileSync(index('web'), 'utf8')).skills[0].name, 'web-skill');
  assert.equal(fs.readFileSync(index('api'), 'utf8'), cached);

  const partial = run('api', 'unknown');
  assert.equal(partial.status, 1);
  assert.match(partial.stderr, /\(unknown\): Unknown repository ID/);
  assert.equal(JSON.parse(fs.readFileSync(index('api'), 'utf8')).skills[0].name, 'api-skill');
  const refresh = run('web', 'api', 'api');
  assert.equal(refresh.status, 0, refresh.stderr);
  assert.equal(refresh.stdout.match(/api\.json/g).length, 1);
  assert.equal(JSON.parse(fs.readFileSync(index('api'), 'utf8')).skills[0].name, 'api-skill');

  register({ api: 'sources/api', API: 'sources/web' });
  assert.notEqual(run('api').status, 0);
});

test('a full refresh publishes successes on both sides of failures and preserves failed destinations', t => {
  const { cwd, index, register, run } = fixture(t);
  const paths = { api: 'sources/api', docs: 'sources/docs', notes: 'sources/notes', web: 'sources/web' };
  for (const path of Object.values(paths)) git(cwd, 'init', '-q', path);
  register(paths);
  skill(join(cwd, paths.docs, '.agents/skills/help'), 'help');
  const initial = run('api', 'docs');
  assert.equal(initial.status, 0, initial.stderr);
  assert.match(initial.stdout, /2 refreshed, 0 failed/);
  const previous = fs.readFileSync(index('docs'), 'utf8');
  fs.writeFileSync(index('notes'), 'Manual notes');
  skill(join(cwd, paths.api, '.agents/skills/check'), 'check');
  register({ ...paths, docs: 'sources/offline', missing: 'sources/missing' });

  const result = run();
  assert.equal(result.status, 1);
  assert.match(result.stdout, /2 refreshed, 3 failed/);
  for (const id of ['docs', 'missing', 'notes']) assert.ok(result.stderr.includes(`(${id})`));
  assert.equal(JSON.parse(fs.readFileSync(index('api'), 'utf8')).skills[0].name, 'check');
  assert.deepEqual(JSON.parse(fs.readFileSync(index('web'), 'utf8')).skills, []);
  assert.equal(fs.readFileSync(index('docs'), 'utf8'), previous);
  assert.equal(fs.readFileSync(index('notes'), 'utf8'), 'Manual notes');
  assert.deepEqual(fs.readdirSync(join(cwd, '.effort/skills')).sort(), ['api.json', 'docs.json', 'notes.json', 'web.json']);
});

test('missing registers, invalid targets and obsolete arguments cannot replace the affected index', t => {
  const { root, cwd, index, registry, register, run, runFrom } = fixture(t);
  git(cwd, 'init', '-q');
  git(cwd, 'init', '-q', 'sources/empty');
  const previous = JSON.stringify({ discoveredAt: '2026-10-10T11:00:00Z', skills: [] });
  const help = runFrom(root, '--help');
  assert.equal(help.status, 0, help.stderr);
  assert.ok(help.stdout.includes('in .effort/repositories.json'));
  assert.notEqual(run().status, 0);
  assert.ok(!fs.existsSync(index('empty')));
  fs.mkdirSync(join(cwd, '.effort/skills'));
  fs.writeFileSync(index('empty'), previous);
  fs.writeFileSync(registry, '{');
  assert.notEqual(run().status, 0);
  register({});
  assert.notEqual(run().status, 0);
  const foreign = process.platform === 'win32' ? '/opt/test' : 'D:/test';
  for (const path of ['.', 'sources', 'missing', '$HOME_OLD/repo', '${HOME}/repo', '~/repo', '%USERPROFILE%/repo', foreign]) {
    register({ invalid: path });
    const result = run();
    assert.notEqual(result.status, 0, path);
    assert.match(result.stderr, /repositories\.json \(invalid\)/);
    assert.ok(!fs.existsSync(index('invalid')));
  }
  register({ '../escape': 'sources/empty' });
  assert.notEqual(run().status, 0);
  assert.ok(!fs.existsSync(join(cwd, '.effort/escape.json')));
  register({ empty: 'sources/empty' });
  assert.notEqual(run('sources/empty').status, 0);
  assert.equal(fs.readFileSync(index('empty'), 'utf8'), previous);
  for (const manual of ['# Manual notes', '{', JSON.stringify({ ...JSON.parse(previous), notes: 'Keep me' })]) {
    fs.writeFileSync(index('empty'), manual);
    assert.notEqual(run().status, 0);
    assert.equal(fs.readFileSync(index('empty'), 'utf8'), manual);
  }
});
