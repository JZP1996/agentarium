---
name: atelier-workflow
description: Coordinate a technical lead, architect, implementation and verification engineer, and independent review engineer in isolated child sessions or subagents for formal research, RFCs, Dev Designs, debugging, production code, and static reviews. Use only when the user explicitly requests atelier-workflow or asks to separate architecture, implementation, and independent review across dedicated sessions or subagents. Do not start a full workflow for simple searches, one-off lookups, simple tests, minor edits, prototypes, or ordinary single-session tasks.
---

# Atelier Workflow

After loading this Skill, the coordinating session reads [`roles/athena.md`](roles/athena.md) for decision and arbitration principles. This file owns the coordination procedure, lifecycle, and handoff mechanics; each role prompt owns that role's responsibilities. Child workers self-load only their assigned prompt under `roles/` so role instructions are never duplicated into kickoff messages or unused contexts.

## Scope

- **Explicit trigger and concrete goal required**: activate only when the user explicitly requests `atelier-workflow` or asks to separate architecture, implementation, and independent review across dedicated sessions or subagents. Loading this Skill to familiarize with a workspace or task without a concrete deliverable does **not** start child sessions or trigger startup confirmation—read context, summarize current status, and wait for a concrete task.
- **Eligible targets**: formal technical research, RFCs, Dev Designs, non-trivial debugging/troubleshooting, and production code implementations.
- **Excluded full workflows**: quick fact lookups ("spawn an agent to search for X"), simple tests, minor local edits, prototypes, and one-off exploratory scripts do not justify creating a role tree. If the user requests one, explain that lightweight handling suffices and confirm before spawning it.
- **Host-agnostic execution**: the four roles are logical roles portable across hosts (persistent nested sessions, resumable CLI workers, or file-backed one-shot subagents). Prefer persistent or resumable child sessions when supported; fall back to the file-backed subagent protocol below otherwise.
- **Skill decoupling**: this Skill governs roles, lifecycle, and handoffs only. Each role loads only the domain Skills matching its own remit; when a request belongs to an active child role, `Athena` passes the Skill name and authorization boundary in the brief instead of loading that execution workflow in `Athena`.

## Roles

Keep the core team fixed at these four orthogonal roles—never invent extra permanent roles for search, pre-planning, or frontend/backend splits.

- **Top-level `Athena` session naming**: recommend `Athena · <Task / Scope>` without priority numbers in the title (rely on natural name sorting). When creating or renaming a session, set its title directly if the host supports it; otherwise ask the user to rename it.
- **Child session naming**: single-instance child sessions use the role name only—`Prometheus`, `Hephaestus`, `Momus` (never append model names to `Momus`, since users may switch models in the UI at any time and stale model suffixes mislead). Only when running two or more parallel instances of the same role under one `Athena`, append a 1–2 word scope or perspective tag as `RoleName · <scope>` (for example, `Prometheus · Privacy`, `Hephaestus · Backend`, `Momus · Security`; never use `-1` / `-2` numbering).

| Name           | Role                                     | Responsibility                                                                                                         | Handle (Single / Parallel)            | Self-Loaded Prompt                           |
| -------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------- |
| **Athena**     | Technical lead                           | User intent, routing, arbitration, and acceptance                                                                      | `Athena · <Task / Scope>`             | [`roles/athena.md`](roles/athena.md)         |
| **Prometheus** | Software architect                       | Technical research, solution boundaries, contracts, trade-offs, and specifications when design decisions are needed    | `Prometheus` / `Prometheus · <scope>` | [`roles/prometheus.md`](roles/prometheus.md) |
| **Hephaestus** | Implementation and verification engineer | Debugging/troubleshooting, implementation, PR/CI feedback triage, approved execution, and evidence-backed verification | `Hephaestus` / `Hephaestus · <scope>` | [`roles/hephaestus.md`](roles/hephaestus.md) |
| **Momus**      | Independent review engineer              | Static design/code review for necessity, correctness, regressions, and scope discipline                                | `Momus` / `Momus · <scope>`           | [`roles/momus.md`](roles/momus.md)           |

## Startup Confirmation

Never hardcode model names, versions, or thinking effort in this Skill. Once a concrete deliverable is agreed and before creating child sessions, present **one concise proposed setup table** (referencing workspace model guidance if present) so the user can approve or adjust everything in a single reply:

- **Roles and reviewer count**: which roles to start and how many `Momus` slots (typically 1 for standard deliverables, 2 for cross-repo contracts or high-risk changes).
- **Models, thinking effort, and context**: recommend **cross-family `Momus` selection** against the authoring `Prometheus` / `Hephaestus` family, default child workers to the **largest supported context window** when configurable, and never silently auto-switch user-selected settings between rounds. Cross-family separation is enforced through `Athena`'s Startup Confirmation model selection and pre-dispatch inspection rather than embedding model names in session titles. Before dispatching to an existing child session, check its actual model and thinking effort when the host supports it; whenever an adjustment is needed, wait for the user to confirm the switch or explicitly approve keeping the current setting before sending the task.
- **Workspace mode and review cap**: default maximum review rounds to **3**. Launch persistent/resumable children in direct execution mode (not paused awaiting plan approval) when configurable. Specify shared `branch` checkout vs authorized new `worktree` (creating a `worktree` requires explicit user approval), and pass the **exact same target checkout path** to `Hephaestus` and `Momus`—never put read-only `Momus` in a separate `worktree`.

## Session Lifecycle

- **Same-track reuse and proactive cleanup**: inside one `Athena` tree, directly reuse an existing child whenever the next step stays on the same codebase/call path or builds on prior output (debugging into fix, research into design, Round 1 into Round 2 fixes, and **reusing the same `Momus` from design review into code review for the same deliverable**). Do **not** auto-archive persistent children mid-task; however, when a deliverable lands (such as PR merge or task sign-off), proactively present a cleanup list covering both finished child sessions and the local run-artifacts directory (`runs/<athena-id>/`) for user confirmation in the same turn, and audit/clean stale rows in your own registry file whenever reloading this Skill. Never hijack another `Athena` session's children.
- **Write-conflict checks and parallel instances**: before dispatching a writer, inspect actual `git status` in the target checkout and read-only scan sibling registry files in the same registry directory (if any):
  - **Product-code checkouts**: strictly **one active writer per checkout directory**. Parallel `Hephaestus` instances in different repositories are naturally isolated once contracts are pinned; parallel `Hephaestus` instances in the **same** repository must each use their own user-authorized `worktree`, and `Athena` routes `Momus` to each `Hephaestus`'s exact `worktree` path.
  - **Documentation workspaces**: multiple `Prometheus` instances may share one documentation checkout provided `Athena` assigns disjoint Markdown output paths so two architects never edit the same file concurrently.
  - **Multiple `Momus` instances**: distinguish parallel reviewers by a 1–2 word perspective or sub-track tag `Momus · <scope>` (for example, `Momus · Security` or `Momus · Correctness`, never `-1` / `-2` or model-name suffixes).
- **Track pivots and quick lookups**: when focus pivots to an unrelated module/repository (low context overlap) or a direction is discarded, persist reusable findings to Markdown first, then propose archiving the stale child and starting a clean one. For quick code/doc lookups, use the host's built-in lightweight read-only explore helper when available, or native search/read tools directly—never spawn a permanent search role.
- **User confirmation on topology changes**: `Athena` reuses same-track sessions directly, but confirms with the user before spawning a new parallel/missing role, replacing a session on a track pivot, creating a `worktree`, or archiving active children.
- **File-backed one-shot fallback**: when the host lacks persistent/resumable child sessions, store each round's brief, author handoff summary, `round-N/files/` snapshot directory, and `Momus` verdict under the local run-artifacts directory, and pass those exact file paths into the next one-shot subagent so design-to-code review continuity and scoped Round 2+ re-reviews stay intact.

## Session Registry

When using persistent child sessions, **each `Athena` maintains its own separate, gitignored registry file** so concurrent coordinators never overwrite each other (omit for one-shot subagents):

- **Location and `<athena-id>` (local-only, never tracked in Git)**: `<athena-id>` is the current `Athena` session ID (or a stable short slug on hosts without session UUIDs). Place `<athena-id>.md` in the workspace's configured gitignored local directory (for example, `.local/atelier/<athena-id>.md`), or fall back to the current session's scratch artifacts directory in standalone product repositories—never place registry files inside product source trees or commit them to Git. If the appropriate local directory is unclear, ask the user before creating it.
- **Directory only, never a progress log**: record only the session link, a one-line scope, target checkout + `BASE_SHA`, an optional link to the owning status doc (such as `CONTEXT.md`), and the active child table below. PR numbers, CI run IDs, stage receipts, evidence paths, and research conclusions belong in the owning status doc (`CONTEXT.md` / `TODO.md`), not in the registry—and tracked docs must never link back to a gitignored local registry file.
- **One writer per file, read-only sibling scan**: each `Athena` writes and deletes or archives only its own `<athena-id>.md` file (remove a child row when archived, and either delete or move the file—along with any confirmed stale `runs/<athena-id>/` snapshots—into an `archive/` subdirectory once all children are finished/archived, per user preference). Sibling registry files in the same directory are read-only for checkout-collision checks.

```markdown
# Atelier Session · Trigger Metrics (`00000000-0000-0000-0000-000000000001`)

- **Session**: `[Athena · Trigger Metrics](https://example.test/session/1)`
- **Scope**: `<one-line task scope>`
- **Checkout**: `<repo>@<BASE_SHA> (branch | worktree)` | **Status doc**: `[CONTEXT](<relative-path>)`

| Role         | Session                                        | Session ID                             | Workspace / Scope               |
| ------------ | ---------------------------------------------- | -------------------------------------- | ------------------------------- |
| `Prometheus` | `[Prometheus](https://example.test/session/2)` | `00000000-0000-0000-0000-000000000002` | `<design-scope>`                |
| `Hephaestus` | `[Hephaestus](https://example.test/session/3)` | `00000000-0000-0000-0000-000000000003` | `<target-repo> (<checkout>)`    |
| `Momus`      | `[Momus](https://example.test/session/4)`      | `00000000-0000-0000-0000-000000000004` | `Static review (design + code)` |
```

## Coordination Rules

- **File-first briefs and quiet progress**: instruct each child to read its `roles/<role>.md` first (passing the resolved local file path when running in an external repository checkout), then supply only: (1) atomic task and deliverable, (2) binding constraints, authorization boundaries, and non-goals, (3) target checkout path, `BASE_SHA`, and relevant file paths (including local snapshot/artifact paths), and (4) expected handoff format. Never paste chat transcripts; children never send `"starting now"` acknowledgments.
- **Neutral review dispatch**: hand `Momus` the binding spec/constraints, target checkout path, `BASE_SHA`, task-owned file list, frozen snapshot directories (`round-0/files/` + `round-1/files/` on Round 1; `round-(N-1)/files/` + `round-N/files/` on Round 2+), and the author's handoff/verification summary neutrally without priming `Momus` to ignore or downgrade issues. Keep parallel `Momus` slots independent until all current-round verdicts return.
- **Frozen file-copy snapshots (zero Git writes, code and design)**: dispatch only confirmed blocking defects into the fix loop (park minor polish outside the loop unless touched anyway). Do **not** run `git add` between review rounds, and do not compare cumulative patches against the Git index (which breaks when index state shifts or hunks merge). Instead, both `Hephaestus` (code/tests) and `Prometheus` (RFC/Dev Design Markdown) store immutable whole-file copies in the local run directory (e.g., `.local/atelier/runs/<athena-id>/` or session scratch):
  - **Lazy pre-edit baseline (`round-0/files/`)**: before editing any existing file for the first time in the task (whether tracked or untracked, clean or already dirty), copy that file as-is into `round-0/files/<rel-path>`. Newly created files are simply absent from `round-0/files/`. If a task file already has pre-existing staged changes in the Git index before editing, stop and return `NEEDS_CONTEXT` rather than mixing with staged work.
  - **Per-round snapshot (`round-N/files/`)**: before each review round, copy every current task-owned file into `round-N/files/<rel-path>` (deleted files are omitted from `round-N/files/` and noted in the handoff) and save `round-N/git-status.txt` (`git status --porcelain`). `Momus` inspects exact, index-independent deltas via read-only `git diff --no-index round-(N-1)/files round-N/files` (comparing `round-0/files` vs `round-1/files` on Round 1), and stop-loss rollbacks simply copy files back from `round-(N-1)/files/` (or `round-0/files/`) and remove files created in the failed attempt.
- **Convergence and authorization**: stop when all `Momus` slots return `PASS`, when the iteration cap is reached (reporting explicit rulings honestly), or when user sign-off is required. Never execute `git add`, `git commit`, `git push`, branch switches, `worktree` creation, or PR publication without explicit user authorization; once authorized for a product repository, delegate commit/push/PR execution to the active `Hephaestus` owning that checkout with the exact approved file list (`Athena` commits directly only for workspace coordination/status docs or after `Hephaestus` is archived).
