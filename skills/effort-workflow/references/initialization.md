# Initialize Effort

Initialize a new personal effort once as an independent local Git repository. Keep the current role unless the user explicitly assigns stewardship. For an existing effort, resume from its instructions and context instead of regenerating files. Do not configure a remote or publish documents without explicit authorization. Initialization creates the skeleton only: do not start research, experiments, implementation, deployment, source migration, or archiving, and do not create implementation worktrees, feature branches, or commits.

## Intake and Read-Only Inspection

Ask for missing details one at a time, adapting to each answer unless the user requests the full list:

- Effort name, objective, expected outcome, and key scope exclusions.
- Parent directory and target location. Accept the user's platform-native path format; resolve relative paths from an agreed starting point and confirm the resulting absolute path.
- Relevant source repositories and their roles, if any. Efforts that do not involve source code (such as product, operations, or research work) need not link any source repository.
- Document language. If not yet specified, ask: "Which language should this effort's documents use?" Wait for the answer before writing files rather than inferring from the conversation language.

For each supplied source repository, follow [Repository Intake](repositories.md#repository-intake) through the read-only checks. Defer writing effort records until the generation step below.

For paths containing spaces or symlinks, preserve the user-supplied path and confirm the resolved destination before writing. Quote paths or pass argument arrays in commands, without assuming a particular shell. Check whether the target or its resolved parent lies inside another Git repository. If nested, explain the tracking and repository-detection risks and confirm whether to keep that path or choose another, without modifying the enclosing repository's ignore rules.

When the target already exists, inspect it read-only first, even if it is an empty directory or a symlink to an existing location. Report its directory contents and Git state, and wait for confirmation of the specific additions or edits before writing. When approved to add files, create only the agreed missing files; when approved to edit, change only the confirmed content. Repeated invocation does not authorize refreshing templates, resetting context, or appending duplicate sections; if already initialized and no new changes are requested, report the current state and stop.

## Generate Files from Maintained Templates

1. Confirm the actual target, document language, relevant repository roles, and scope before writing to disk. Verify Git is available and all [five effort templates](../assets/effort-template/) are readable; if anything is missing, report the exact gap and stop.
2. Render the templates from confirmed inputs and actual observations. Write headings, fixed prose, and inserted prose in `AGENTS.md`, `CONTEXT.md`, `README.md`, and any separately approved document in the selected language. Fill `{{DOCUMENT_LANGUAGE}}` in `AGENTS.md` with the language name; if the selected language is English, omit or simplify the redundant note that established technical terms may stay in English. Preserve the meaning of the working rules, Markdown structure, filenames, paths, identifiers, code, commands, and link targets; technical terms may remain in English. Copy `.gitignore` and `.vscode/settings.json` unchanged.
3. Keep at least the title and purpose in `README.md`. Do not add navigation when only the initial skeleton files such as `CONTEXT.md` exist; generate a navigation section with `{{NAVIGATION}}` only when additional stable entry points (such as `missions/` or `docs/`) already exist or are confirmed for creation now, otherwise remove the placeholder and extra blank lines. Record progress, decisions, blockers, and dated repository snapshots in `CONTEXT.md`. Keep long-term rules in `AGENTS.md`; one-time initialization instructions stay in this guide.
4. In root `CONTEXT.md`, record the objective, scope, non-goals, and immediate next steps. Add decisions, blockers, unknowns, or evidence links only when concrete content exists. Initialization is the only completed work so far; do not fabricate research or other results. If a reusable repository list is part of the agreed scope, follow [Repository Register](repositories.md#repository-register) to create and link `.effort/repositories.json`. Otherwise keep relevant observations in `CONTEXT.md` alone.
5. For a new target, create only the confirmed location and write files using exclusive creation. If a concurrent conflicting file appears, stop writing and report the conflict. Initialize Git only in the independent effort directory; do not reinitialize an existing effort repository. If copying, writing, or Git initialization fails, report the failed step and the files already written while preserving the current state; re-inspect the target and confirm specific recovery actions before retrying.

The default skeleton is exactly `AGENTS.md`, `CONTEXT.md`, `README.md`, `.gitignore`, and `.vscode/settings.json`. Create `docs/`, `plans/`, `samples/`, `missions/`, `experiments/`, `archive/`, `.local/`, `.tmp/`, and `worktrees/` only as actual use requires; listing them in ignore or editor exclusion rules neither creates nor authorizes creating those directories.

## Existing Workflows

Initialization and registration do not trigger Skill discovery. Only if separately requested, follow [Skill Discovery](repositories.md#skill-discovery) after creating the skeleton.

For [external workflows](documentation.md#external-workflows) mentioned by the user or repository documentation, inspect only the supplied locations and relevant entry points. Take tool locations from the user or environment.

## Completion Checks

- Read back generated files, resolve all `{{...}}` placeholders, remove empty optional sections, and keep genuine unknowns explicit.
- Verify the headings, prose, and recorded language in `AGENTS.md`; confirm that working-rule meanings and technical identifiers were not altered by translation.
- Verify all five skeleton files (including `.vscode/settings.json`), actual entry links, and a static `README.md`. Confirm that `.gitignore` ignores only designated items—OS files, machine-local state and environments, scratch files, script caches, worktrees, and raw experiment outputs—without blanket-ignoring reports, samples, or evidence directories; confirm that `.vscode/settings.json` is valid JSON.
- Verify the Git root is exactly the approved target location and inspect staged and untracked status. Do not stage or commit files in this step.
- Compare each relevant source repository's status and `HEAD` against the initial snapshot. Report unexpected differences as observations without reverting them or guessing their cause.

Report the resolved absolute path, created files, scope, relevant repository roles and dated observations (if any), checks performed, and remaining unknowns. State clearly that only initialization was completed, and separate executed, failed, and unrun checks.
