import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, realpathSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const usage = `Run from the checkout root:
  node writer-lock.mjs claim <coordinator-id>
  node writer-lock.mjs check <claim-id>
  node writer-lock.mjs release <claim-id>`;

function main() {
  const [action, value, ...extra] = process.argv.slice(2);
  if (!['claim', 'check', 'release'].includes(action) || !value?.trim() || extra.length) throw new Error(usage);
  if (process.env.GIT_DIR || process.env.GIT_WORK_TREE || process.env.GIT_COMMON_DIR) {
    throw new Error('Run without Git directory overrides.');
  }
  const root = realpathSync.native(process.cwd());
  const [inside, prefix, gitDir] = execFileSync('git',
    ['rev-parse', '--is-inside-work-tree', '--show-prefix', '--absolute-git-dir'],
    { cwd: root, encoding: 'utf8' }).split(/\r?\n/);
  if (inside !== 'true' || prefix !== '' || !gitDir) throw new Error('Run from the checkout root.');

  // Git gives linked worktrees distinct administrative directories, even through checkout aliases.
  const lock = join(realpathSync.native(gitDir), 'atelier-writer.lock');
  if (action === 'claim') {
    const id = randomUUID();
    try { mkdirSync(lock, { mode: 0o700 }); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      throw new Error(`Writer claim already exists: ${lock}. Stop; do not break it.`);
    }
    // An interruption leaves the checkout reserved, even if the marker was never completed.
    writeFileSync(join(lock, id), JSON.stringify({ root, owner: value }), { flag: 'wx', mode: 0o600 });
    return console.log(id);
  }

  if (!/^[0-9a-f-]{36}$/.test(value)) throw new Error(usage);
  const marker = join(lock, value);
  if (!lstatSync(lock, { throwIfNoEntry: false })?.isDirectory() ||
      !lstatSync(marker, { throwIfNoEntry: false })?.isFile() ||
      JSON.parse(readFileSync(marker, 'utf8')).root !== root) {
    throw new Error(`No matching writer claim for ${root}. Stop and reconcile ownership.`);
  }
  if (action === 'release') {
    // Only the process that removes this exact marker may remove the empty directory.
    unlinkSync(marker);
    rmdirSync(lock);
  }
  console.log(action === 'release' ? 'Released writer claim.' : 'Writer claim matches.');
}

try { main(); }
catch (error) { console.error(error.message); process.exitCode = 1; }
