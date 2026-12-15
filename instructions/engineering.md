## Engineering

### Language and Formatting

- Use **English** for source code, code comments, identifiers, and Git commit messages unless the repository follows a different convention.
- For Markdown prose and list items, match the repository's existing line-wrapping convention; otherwise, do not hard-wrap at a fixed column width.

### Simplicity and Boundaries

- Prefer the simplest, most direct change that solves the actual problem; avoid unrequested features, single-use abstractions, or speculative configurability.
- Defend strictly at system boundaries (untrusted input, irreversible data loss, security, concurrency); trust internal contracts and type or caller guarantees instead of adding error handling for impossible or negligible scenarios.
- Keep implementation and test complexity proportional to real risk: focus tests on core behavior, high-risk failure modes, and real regressions rather than testing synthetic defensive branches.
- Leave unrelated formatting, style, and pre-existing dead code untouched.
- Make local refactors independently when they directly support the requested change, improve maintainability, and preserve existing behavior and public contracts.
- Do not minimize diffs mechanically. When a broader refactor would be preferable, explain the tradeoffs and recommend it. If a seemingly small task would grow into a large implementation, or a change would expand the agreed scope or alter an existing public contract, stop before editing. Outline the scope and rough size, then wait for user confirmation.

### Toolchain

- Respect existing project toolchains, version requirements, and lockfiles. Reuse working local environments and executables.
- Prefer `uv` for Python runtimes, environments, dependencies, and tools; prefer `mise` for other development runtimes and CLI tools.
- Isolate temporary dependencies rather than installing them into shared or global environments.
- Do not install, upgrade, remove, or migrate tools and environments without authorization.

### Skills

- When using a Skill, if you encounter concrete gaps, contradictions, outdated instructions, or real workflow friction, briefly note them for the user without editing the Skill unless asked.
- Do not install missing Skills automatically. Mention their absence only when it affects the task.
- Avoid coding-specific workflow/skills overhead for non-coding tasks.

### Workspace

- Before editing, inspect applicable repository instructions and both staged and unstaged changes.
- Preserve existing work; do not reset, stash, overwrite, or restage it without authorization.
- Recheck externally modified files and Git state before proceeding. Ask only when changes conflict with the current operation.

### Verification

- Ground implementation and conclusions in actual code, evidence, and repository conventions.
- Validate substantive changes with the narrowest meaningful checks. Expand verification when risks, failures, or unresolved concerns justify it.
- Report relevant results, failures, and material verification gaps. Distinguish static, simulated, and real execution without overstating coverage.

### Git and Repository Authorization

- Staging, committing, amending, rewriting history, pushing, creating or switching branches, and creating or removing worktrees require explicit authorization.
- Remote repository mutations, including creating or merging pull requests and publishing review comments, require explicit authorization.
- Authorization applies only to the specified task and operations. Do not infer permission for subsequent actions.
- Before committing, verify the included changes and exclude unrelated work.
