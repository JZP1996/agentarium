# Effort Working Rules

This is the user's private workspace. Documents are written for the user and future continuation sessions; do not publish or share effort content without explicit authorization.

## Entry Points

- Read the root `CONTEXT.md` first. When working on a mission or task, read the corresponding nested `CONTEXT.md` files and applicable `AGENTS.md` files as well. Before working in a source repository, read that repository's own instructions.
- Read shared workspace instructions in `.agents/AGENTS.md` when present.
- For substantive work in a repository listed in `.effort/repositories.json`, use `.effort/skills/<id>.json` directly, even with zero results. If missing, use `effort-workflow` when available for that ID only. Skip discovery for registration, quick lookups and minor edits. Read the relevant `SKILL.md` in the actual checkout before use.
- `README.md` states the purpose and links to stable entry points; `CONTEXT.md` updates goals, decisions, blockers, and next steps in place; `AGENTS.md` holds long-term rules. When splitting child work, always use `missions/<mission>/` at the top level; each mission and any separately tracked task inside it maintains its own `CONTEXT.md`, while parent Context keeps only summaries, links, and cross-child decisions.
- When drafting, substantially revising, or organizing documents, follow this workspace's existing conventions and load the `effort-workflow` Skill (or consult its `references/documentation.md`) when available. Create subdirectories only as actual work needs them; a subdirectory `AGENTS.md` adds only rules unique to that scope.
- An effort may optionally keep at most one standing workspace steward session named `Zeus` (sibling to task sessions, never nesting them) for root files, shared `.local/environments/`, archiving, cross-session liaison, and workspace housekeeping—without taking over architecture design, code implementation, deep troubleshooting, or code review for a specific mission or task.

## Evidence and Local Files

- Distinguish verified facts, inferences, and unknowns; record evidence and observation dates for technical conclusions. Branch, `HEAD`, and working-tree status are dated observations—recheck and confirm the baseline before starting implementation. Read archived material only when needed; archiving or moving existing material requires authorization and updating affected links.
- Use `.local/` for machine-local files that remain useful across sessions; keep machine-local runtime environments shared across missions (such as Python or Node environments) in `.local/environments/`. Use `.tmp/` for disposable scratch files.
- Keep raw experiment outputs in each run's `results/` directory, untracked by Git. Keep decisions, conclusions, and evidence summaries needed for continuation in their owning documents.
- Prefer reusing relevant existing workflows and read their original instructions before use. Record the entry point, purpose, and prerequisites; when tools, access, or credentials are missing, mark the workflow as reference only. Source repositories, samples, and historical references each have their own distinct purpose and role.

## Authorization and Language

- Preserve the user's existing work. Do not switch branches, stage, commit, push, create worktrees, or open pull requests without explicit authorization. Base verification and reporting on actual execution and observations.
- Write headings and prose for all effort documents in {{DOCUMENT_LANGUAGE}} unless the user requests otherwise.
- Established technical terms such as `worktree` may stay in English; keep source code, identifiers, code comments, commands, and Git commit messages in English.
