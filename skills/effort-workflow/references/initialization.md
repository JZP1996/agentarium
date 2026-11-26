# Initialize Effort

Set up the context for a personal effort as an independent local Git repository so the user can resume work across sessions. Do not configure a remote or publish documents without explicit authorization. Initialization creates the skeleton only: do not start research, experiments, implementation, deployment, source migration, or archiving, and do not create implementation worktrees, feature branches, or commits.

## Intake and Read-Only Inspection

Ask only for details not already established:

- Effort name, objective, expected outcome, and key scope exclusions.
- Parent directory and target location. Accept the user's platform-native path format; resolve relative paths from an agreed starting point and confirm the resulting absolute path.
- Relevant source repositories and their roles, if any. Efforts that do not involve source code (such as product, operations, or research work) need not link any source repository.
- Document language. If not yet specified, ask one question: "Which language should this effort's documents use?" Combine it with other open intake items when possible. Wait for the answer before writing files rather than inferring from the conversation language; if already specified, use it directly.

For each relevant repository, inspect its applicable instructions, root documentation, Git root, branch state (including detached HEAD or unborn branch), available `HEAD`, and working-tree status read-only. Disable optional Git index refresh when checking status, for example with `git --no-optional-locks status`. Uncommitted changes or a non-default branch are observations to record, not issues to fix. Do not fetch, pull, switch branches, stage files, or change Git configuration; verify remote identity only when truly needed and never record credentials embedded in URLs.

Distinguish each repository's own **purpose** from its **role** in this effort, such as implementation target, evaluation tooling, read-only reference, or shared tooling. Record explicit non-uses when relevant, especially when a historical reference is excluded as an implementation target, compatibility requirement, migration destination, or behavioral baseline. Confirm unclear roles with the user rather than inferring from repository names. Record branch, `HEAD`, and working-tree status with the check date and timezone; they do not substitute for confirming the baseline before later implementation.

For paths containing spaces or symlinks, preserve the user-supplied path and confirm the resolved destination before writing. Quote paths or pass argument arrays in commands, without assuming a particular shell. Check whether the target or its resolved parent lies inside another Git repository. If nested, explain the tracking and repository-detection risks and confirm whether to keep that path or choose another, without modifying the enclosing repository's ignore rules.

When the target already exists, inspect it read-only first, even if it is an empty directory or a symlink to an existing location. Report its directory contents and Git state, and wait for confirmation of the specific additions or edits before writing. When approved to add files, create only the agreed missing files; when approved to edit, change only the confirmed content. Repeated invocation does not authorize refreshing templates, resetting context, or appending duplicate sections; if already initialized and no new changes are requested, report the current state and stop.

## Generate Files from Maintained Templates

1. Confirm the actual target, document language, relevant repository roles, and scope before writing to disk. Verify Git is available and all [five effort templates](../assets/effort-template/) are readable; if anything is missing, report the exact gap and stop.
2. Render the templates from confirmed inputs and actual observations. Write headings, fixed prose, and inserted prose in `AGENTS.md`, `CONTEXT.md`, `README.md`, and any separately approved document in the selected language. Fill `{{DOCUMENT_LANGUAGE}}` in `AGENTS.md` with the language name; if the selected language is English, omit or simplify the redundant note that established technical terms may stay in English. Preserve the meaning of the working rules, Markdown structure, filenames, paths, identifiers, code, commands, and link targets; technical terms may remain in English. Copy `.gitignore` and `.vscode/settings.json` unchanged.
3. Keep at least the title and purpose in `README.md`. Do not add navigation when only the initial skeleton files such as `CONTEXT.md` exist; generate a navigation section with `{{NAVIGATION}}` only when additional stable entry points (such as `missions/`, `repositories.md`, or `docs/`) already exist or are confirmed for creation now, otherwise remove the placeholder and extra blank lines. Record progress, decisions, blockers, and dated repository snapshots in `CONTEXT.md`. Keep long-term rules in `AGENTS.md`; one-time initialization instructions stay in this guide.
4. In root `CONTEXT.md`, record the objective, scope, non-goals, and immediate next steps. Add decisions, blockers, unknowns, or evidence links only when concrete content exists. Initialization is the only completed work so far; do not fabricate research or other results. Maintain a compact repository table in `CONTEXT.md` when there are few relevant repositories; when the list is long, use an agreed standalone `repositories.md` linked from `CONTEXT.md`. Omit the register when there are no relevant repositories. See [Repository Register](documentation.md#repository-register).
5. For a new target, create only the confirmed location and write files using exclusive creation. If a concurrent conflicting file appears, stop writing and report the conflict. Initialize Git only in the independent effort directory; do not reinitialize an existing effort repository. If copying, writing, or Git initialization fails, report the failed step and the files already written while preserving the current state; re-inspect the target and confirm specific recovery actions before retrying.

The default skeleton is exactly `AGENTS.md`, `CONTEXT.md`, `README.md`, `.gitignore`, and `.vscode/settings.json`. Create `docs/`, `plans/`, `samples/`, `missions/`, `experiments/`, `archive/`, `.local/`, `.tmp/`, and `worktrees/` only as actual use requires; listing them in ignore or editor exclusion rules neither creates nor authorizes creating those directories.

## Existing Workflows

When the user or a relevant repository's entry documentation mentions a reusable Skill or workflow, record its original entry point, purpose, applicable scope, and known prerequisites as needed. Read the current original before actual use rather than copying the whole workflow. Inspect only user-supplied locations and relevant entry points; do not scan all repositories. Take tool locations from the user or environment; when tools, access, or credentials are missing, label the workflow as reference material. Do not create an empty index when no relevant workflow exists.

## Completion Checks

- Read back generated files, resolve all `{{...}}` placeholders, remove empty optional sections, and keep genuine unknowns explicit.
- Verify the headings, prose, and recorded language in `AGENTS.md`; confirm that working-rule meanings and technical identifiers were not altered by translation.
- Verify all five skeleton files (including `.vscode/settings.json`), actual entry links, and a static `README.md`. Confirm that `.gitignore` ignores only designated items—OS files, machine-local state and environments, scratch files, script caches, worktrees, and raw experiment outputs—without blanket-ignoring reports, samples, or evidence directories; confirm that `.vscode/settings.json` is valid JSON.
- Verify the Git root is exactly the approved target location and inspect staged and untracked status. Do not stage or commit files in this step.
- Compare each relevant source repository's status and `HEAD` against the initial snapshot. Report unexpected differences as observations without reverting them or guessing their cause.

Report the resolved absolute path, created files, scope, relevant repository roles and dated observations (if any), checks performed, and remaining unknowns. State clearly that only initialization was completed, and separate executed, failed, and unrun checks.
