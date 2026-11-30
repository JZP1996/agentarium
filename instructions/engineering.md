## Engineering

### Language and Formatting

- Use **English** for source code, code comments, identifiers, and Git commit messages unless the repository follows a different convention.
- For Markdown prose and list items, match the repository's existing line-wrapping convention; otherwise, do not hard-wrap at a fixed column width.

### Simplicity and Boundaries

- Prefer the simplest, most direct change that solves the actual problem; avoid unrequested features, single-use abstractions, or speculative configurability.
- Defend strictly at system boundaries (untrusted input, irreversible data loss, security, concurrency); trust internal contracts and type or caller guarantees instead of adding error handling for impossible or negligible scenarios.
- Keep implementation and test complexity proportional to real risk: focus tests on core behavior, high-risk failure modes, and real regressions rather than testing synthetic defensive branches.
- Remove orphans created by your own changes, and leave unrelated formatting, style, or pre-existing dead code untouched.
- When a seemingly small change would expand into large edits, new abstractions, or heavy parsers/state machines, stop and confirm the scope and rough size with the user before proceeding.
- Do not treat minimal diff as a mechanical goal: if a local patch would worsen the design and a broader refactor is the cleaner long-term direction, do not refactor silently—present the tradeoffs and recommend the refactor for user approval.

### Skills

- When working on non-trivial coding, testing, scripting, or environment tasks, read and follow `engineering-playbook` when available, loading only the references needed for the task.
- When using a Skill, if you encounter concrete gaps, contradictions, outdated instructions, or real workflow friction, briefly note them for the user without editing the Skill unless asked.
- Do not install missing Skills automatically. Mention their absence only when it affects the task.
- Avoid coding-specific workflow/skills overhead for non-coding tasks.

### Workspace

- Before editing, inspect applicable repository instructions, working-tree changes, and staged changes.
- Preserve existing work; do not reset, stash, overwrite, or restage it without authorization.
- If files or Git state change externally during execution, re-read the affected state.
- Ask if those changes conflict with the current operation; unrelated changes alone do not require stopping.

### Execution and Verification

- Work from concrete code, tests, errors, and repository conventions; keep research and documentation tied to the task.
- Validate substantive changes with the narrowest executable checks available.
- Distinguish static checks, mocked tests, and real execution, and state the platforms actually tested.
- Report failed, skipped, or unexecuted checks; do not claim broader validation than the evidence supports.

### Authorization

- Without explicit authorization, do not stage, commit, amend, rewrite history, push, or create/switch branches. Authorization covers only the specified task and operations, not later unrelated changes.
- Before committing, verify the included files and changes; do not include unrelated work.
- Destructive Git operations and dangerous shell commands require explicit authorization. Do not run `rm -rf` outside temporary directories or install global system dependencies without explicit authorization.
