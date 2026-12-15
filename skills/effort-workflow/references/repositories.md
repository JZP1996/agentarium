# Effort Repositories

## Repository Register

When an effort needs a reusable repository list, maintain `.effort/repositories.json` at the effort root. Link it from root `CONTEXT.md` instead of repeating the entries. Skip it for one-off observations or when there are no repositories. Preserve existing registers unless migration is requested.

```json
{
  "repositories": {
    "catalog": {
      "path": "sources/catalog",
      "purpose": "Serves product listings.",
      "role": "Read-only reference for field names, not a compatibility baseline.",
      "stack": ["TypeScript"],
      "guides": ["CONTRIBUTING.md"],
      "references": ["docs/api.md"]
    }
  }
}
```

- Key `repositories` by a stable ID such as `catalog-api`, unique ignoring case. Start with an ASCII letter or digit and use only those characters plus `.`, `_` and `-`. For portability, the part before the first dot must not be a Windows device name (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`, case-insensitive). Keep the ID when the checkout moves. Update only the relevant entries.
- Require three nonempty strings: `path` (default checkout), `purpose` (what the repository does), and `role` (how this effort uses it, including material exclusions or prerequisites). Confirm unclear roles. Registration grants no permission to modify a repository.
- Optional string arrays: `stack` for main technologies, `guides` for repository-relative development instructions, and `references` for other durable repository-relative paths or URLs. Omit unknown or unused fields. Link to original guidance rather than copying commands or rules.

Record dated observations only in the owning effort, mission, or task `CONTEXT.md`: repository ID, check date and timezone, actual checkout or worktree if different, branch (including detached or unborn state), `HEAD` if available, and relevant working-tree status. Preserve the supplied and resolved paths when they differ. A task worktree does not replace the registered default. Recheck the baseline before implementation.

## Repository Paths

Accept platform-native input. Store paths with `/` separators. For `path`, use the first matching form, comparing whole path components:

1. Inside the effort: relative to the effort root, e.g. `sources/catalog`, never relative to `.effort/` or the current task directory.
2. Elsewhere under the user's home: `$HOME/Projects/sources/catalog`.
3. Otherwise: a full absolute path, e.g. `/opt/catalog`, `D:/Projects/catalog` or `//server/share/catalog`. Preserve the UNC prefix.

Only expand `$HOME` as the first complete segment of `path`, using the current runtime's home directory (in Node.js, `os.homedir()` and `node:path`). Never evaluate paths in a shell. Do not store or expand `~`, `${HOME}`, `%USERPROFILE%` or other variables. Report unsupported forms or foreign absolute paths instead of guessing a local mapping.

Resolve `guides` and file `references` from the repository root, using the task's actual checkout when working there. Leave URLs unchanged.

## Repository Intake

1. Inspect only the supplied checkout, read-only. Verify its Git root; if the path is missing or resolves to an unexpected enclosing repository, clarify the target before registration. Compare the resolved root with the existing [register](#repository-register). Reuse the ID for an alias of the same checkout. If a derived ID is taken, choose a distinct, descriptive ID without asking. Never overwrite another entry or silently substitute an explicitly required ID.
2. Read applicable instructions and the root README when present. If a material fact is missing, consult the nearest relevant project manifest or linked development guide. Stop once the entry is supported. Do not inventory a monorepo, scan for Skills, or run setup during intake.
3. Use the user's stated role or one already established in the effort. Preserve exclusions such as “historical reference only, not a compatibility baseline.” If unclear, ask only about the role and wait; repository contents alone cannot establish it. Keep inferences distinct from verified facts and omit unsupported optional fields.
4. Check branch and working-tree status with `git --no-optional-locks status --short --branch` and the current commit with `git rev-parse --verify HEAD` when available. Record local changes as observations; do not fetch, switch, stage, or change configuration. Verify remote identity only if needed and never record embedded credentials.
5. Apply the [path conventions](#repository-paths) and update only the agreed effort records. Check that the JSON parses and the entry points resolve, and report any remaining uncertainty.

## Skill Discovery

For substantive development, debugging, design, research or repository-specific workflows, consult only the target [registered repository](#repository-register)'s `.effort/skills/<id>.json`. Reuse it across sessions, even when `skills` is an empty array. Do not initiate discovery at startup, during registration, for quick explanations, lookups, status checks or minor edits.

If the index is missing, the task session can run the [bundled script](../scripts/discover-skills.mjs) directly from the effort root, then consult the result. Use the ID from `.effort/repositories.json`, not the checkout directory name. For example, for `api`:

```sh
node "<skill-dir>/scripts/discover-skills.mjs" api
```

Pass only missing IDs for multi-repository work. Refresh existing indexes on request or when relevant Skill paths change. Omit IDs only for an explicitly requested full refresh. If the register is absent or empty, do not search parent directories.

Each repository refresh is independent. The script reports successful and failed IDs, summarizes the counts, and exits nonzero if any failed. Use successful results even after a partial failure. A failed ID keeps its previous index, if any; do not treat it as current or as a zero result. If discovery is unavailable or fails, use available repository guidance and continue unless the missing capability is required.

Git's index supplies tracked `SKILL.md` files at any depth. Untracked files, including ignored installs, are checked only under `.agents/skills/`, `.github/skills/` and `.claude/skills/` at each checkout root. This search does not follow directory symlinks or descend into nested Git checkouts. Register a nested repository separately when needed. Leave global and effort-level Skills to the host's native discovery.

Each JSON index contains a UTC `discoveredAt` timestamp and a `skills` array. Each entry contains the full `name` and `description`, optional `compatibility`, and a repository-relative `path` to `SKILL.md` with `/` separators. Keep all candidates with nonempty name and description text, even in tests, examples or archives. Identical names at different paths remain separate. The script reads common plain, quoted and block text fields, not arbitrary YAML, and reports skipped files.

Resolve `path` from the task's actual worktree root, or the registered checkout by default, never from the index directory. Check the path and role, then read the original Skill before use. Reserve `.effort/skills/<id>.json` for generated data; do not hand-edit indexes or copy them into other documents. Discovery does not install, activate, or run Skills.
