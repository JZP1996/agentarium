---
name: atelier-workflow
description: Coordinate technical research, design, implementation and independent review in separate sessions. Use when explicitly requested, when asked to split these roles, or to configure workspace Atelier preferences. Not for routine coding, simple lookups or one-off tests.
---

# Atelier Workflow

## Load by Assignment

Start here only. For orientation or a quick lookup, stop at the requested context: no role prompts, setup files, registry, writes or dispatch. A link is not a reading assignment. Never preload directories, sibling roles, examples, templates or script source.

- For an agreed coordination task, `Athena` reads [its own prompt](roles/athena.md) and checks the workspace guide at [startup](#startup-confirmation). Do not load `references/preferences.md` in parallel with that check. Read the [registry guide](references/registry.md) only after approval for persistent or resumable child sessions.
- For an explicit preferences-only request, use [workspace preferences](references/preferences.md) without loading roles, proposing a team or starting sessions.
- Each worker reads only its assigned role file. Only a formal review author needs the snapshot guide linked from that role. Execute documented scripts directly unless inspecting or troubleshooting them is the task.
- Follow other links only for an explicit request or a step required by the active assignment. Reading guidance never changes roles or grants permissions. Do not paste role prompts into briefs.

## Scope

- **Explicit trigger and concrete goal required**: coordinate only when the user explicitly requests `atelier-workflow` or asks to separate architecture, implementation and independent review across sessions. For orientation, summarize current state and wait for a concrete deliverable.
- **Eligible targets**: formal technical research, RFCs, Dev Designs, non-trivial debugging/troubleshooting, and production code implementations.
- **Excluded full workflows**: quick fact lookups ("spawn an agent to search for X"), simple tests, minor local edits, prototypes, and one-off exploratory scripts do not justify creating a role tree. If the user requests one, explain that lightweight handling suffices and confirm before spawning it.
- **Host-agnostic execution**: the four roles are logical roles portable across hosts (persistent nested sessions, resumable CLI workers, or file-backed one-shot subagents). Prefer persistent or resumable child sessions when supported; fall back to the file-backed subagent protocol below otherwise.
- **Skill decoupling**: this Skill governs roles, lifecycle, and handoffs only. Each role loads only the domain Skills matching its own remit; when a request belongs to an active child role, `Athena` passes the Skill name and authorization boundary in the brief instead of loading that execution workflow in `Athena`.

## Roles

Keep the core team fixed at these four orthogonal roles—never invent extra permanent roles for search, pre-planning, or frontend/backend splits.

- **Top-level `Athena` session naming**: recommend `Athena · <Task / Scope>` without priority numbers in the title (rely on natural name sorting). When creating or renaming a session, set its title directly if the host supports it; otherwise ask the user to rename it.
- **Child session naming**: single-instance child sessions use the role name only—`Prometheus`, `Hephaestus`, `Momus` (never append model names to `Momus`, since users may switch models in the UI at any time and stale model suffixes mislead). Only when running two or more parallel instances of the same role under one `Athena`, append a 1–2 word scope or perspective tag as `RoleName · <scope>` (for example, `Prometheus · Privacy`, `Hephaestus · Backend`, `Momus · Security`; never use `-1` / `-2` numbering).

- [Athena](roles/athena.md): technical lead for user intent, routing, arbitration and acceptance.
- [Prometheus](roles/prometheus.md): architect for research, contracts, tradeoffs and specifications when design decisions are needed.
- [Hephaestus](roles/hephaestus.md): engineer for debugging, implementation, feedback triage and verification.
- [Momus](roles/momus.md): independent, read-only reviewer of designs and code.

## Startup Confirmation

At the first concrete team setup, `Athena` reads **one** guide: the path designated by the user or workspace, otherwise `<workspace>/.agents/atelier.md`. Check only that path. If found, use it directly and skip the first-use reference. Only after confirming absence, follow [first use](references/preferences.md) before proposing a team: check for existing guidance, then ask one model preference question if undecided. Wait for the answer. Never create a blank guide. Skip setup for orientation, routine follow-ups and child roles. Never hardcode models or reasoning levels in this Skill.

Treat preferences as recommendations. Apply the user's current instructions first, check availability where possible and surface any mismatch. Before launching children, present **one concise setup table** and wait for approval. Neither a saved guide nor permission to create it authorizes dispatch:

- **Roles and reviewers**: list the roles needed. For independent review, start with one `Momus` by default. Show `Athena`'s [reviewer selection](roles/athena.md#reviewer-selection) and each additional perspective. Unless the user fixes the count, `Athena` decides how many reviewers to use within the approved review scope, model settings and budget.
- **Models, thinking effort, and context**: prioritize reviewer capability and continuity; use model family diversity as a tiebreaker. Default child workers to the **largest supported context window** when configurable. Use the confirmed setup, not session titles, as the reference for later dispatches. Never silently switch settings.
- **Workspace mode and review cap**: default maximum review rounds to **3**. Launch persistent/resumable children in direct execution mode (not paused awaiting plan approval) when configurable. Specify shared `branch` checkout vs authorized new `worktree` (creating a `worktree` requires explicit user approval), and pass the **exact same target checkout path** to `Hephaestus` and `Momus`—never put read-only `Momus` in a separate `worktree`.

## Session Lifecycle

- **Same-track reuse**: within one `Athena` tree, apply the [dispatch check](roles/athena.md#dispatch-check) and reuse the existing child for work on the same call path or prior output, including diagnosis to fix, research to design, fixes and re-reviews. Reuse the same `Momus` from design to code review when the agreed reviewer setup still fits. Never take over another `Athena` session's children.
- **Peer coordination**: independent top-level task sessions can communicate directly when supported and authorized. Share only the relevant scope, decision or evidence. Otherwise use a concise handoff. Do not assume a background worker is a peer or require a central relay.
- **Proactive cleanup**: do not auto-archive persistent children mid-task. When a deliverable lands (such as PR merge or task sign-off), present finished child sessions and the local run-artifacts directory (`runs/<athena-id>/`) for cleanup confirmation in the same turn. Reconcile stale rows only when maintaining your own active registry.
- **Write-conflict checks and parallel instances**: before dispatching a writer, inspect actual `git status` in the target checkout and check sibling registries, if present, read-only:
  - **Product-code checkouts**: strictly **one active writer per checkout directory**. Parallel `Hephaestus` instances in different repositories are naturally isolated once contracts are pinned; parallel `Hephaestus` instances in the **same** repository must each use their own user-authorized `worktree`, and `Athena` routes `Momus` to each `Hephaestus`'s exact `worktree` path.
  - **Documentation workspaces**: multiple `Prometheus` instances may share one documentation checkout provided `Athena` assigns disjoint Markdown output paths so two architects never edit the same file concurrently.
  - **Multiple `Momus` instances**: distinguish parallel reviewers by a 1–2 word perspective or sub-track tag `Momus · <scope>` (for example, `Momus · Security` or `Momus · Correctness`, never `-1` / `-2` or model-name suffixes).
- **Track pivots and quick lookups**: when focus pivots to an unrelated module/repository (low context overlap) or a direction is discarded, persist reusable findings to Markdown first, then propose archiving the stale child and starting a clean one. For quick code/doc lookups, use the host's built-in lightweight read-only explore helper when available, or native search/read tools directly—never spawn a permanent search role.
- **User confirmation on topology changes**: adjusting `Momus` count within the agreed limits needs no further confirmation. Confirm before exceeding those limits, adding other parallel or missing roles, replacing a session on a track pivot, creating a `worktree`, or archiving active children.
- **File-backed one-shot fallback**: when the host lacks persistent/resumable child sessions, save each brief and handoff under the local run-artifacts directory. Pass their paths and any applicable review snapshots and verdicts to the next one-shot worker. The fallback does not itself require snapshots.

## Coordination Rules

- **File-first briefs and quiet progress**: point each child to its `roles/<role>.md` first (pass the resolved path when the child works in another checkout). Supply only that role's requested outcome, acceptance criteria, constraints, permissions and non-goals, checkout, `BASE_SHA`, agreed paths and handoff format. Use the same deliverable paths across briefs. Keep optional ideas out of the assignment. Never paste chat transcripts; children never send `"starting now"` acknowledgments.
- **Review scope**: `Athena` specifies formal independent review before writing starts. Only authors of those deliverables take snapshots. Assign a separate private run directory per checkout and deliverable. Require a pre-edit baseline for each path, including confirmed absence before creation. Skip snapshots for read-only work, test-only runs and unreviewed experiments. Disclose missed baselines; never substitute edited content or `HEAD`.
- **Neutral review dispatch**: give `Momus` the constraints, checkout, `BASE_SHA`, delivery list and verification evidence. Forward the author's self-contained review round and any gaps. For standalone reviews supply the source or diff directly. Do not prime reviewers to ignore issues. Keep parallel reviewers independent until all verdicts return.
- **Fix loop**: dispatch only confirmed blockers. Editing a nearby file does not bring unrelated polish into scope. Never stage files between rounds or use the Git index as a review baseline.
- **Stop-loss**: snapshots are evidence, not authorization to roll back. When a writer reports a stop-loss, pause writes on that track regardless of remaining review rounds. Preserve the working tree and snapshots. `Athena` presents the evidence and options and waits for the user's decision before dispatching further changes. Recovery requires explicit authorization covering the affected paths and actions, including any deletions. The writer must recheck current contents against the intended baseline and preserve external changes. If ownership or the baseline is unclear, leave the affected paths untouched and report the conflict.
- **Convergence and authorization**: stop when all `Momus` slots return `PASS`, when the iteration cap is reached (reporting explicit rulings honestly), or when user sign-off is required. Never execute `git add`, `git commit`, `git push`, branch switches, `worktree` creation, or PR publication without explicit user authorization; once authorized for a product repository, delegate commit/push/PR execution to the active `Hephaestus` owning that checkout with the exact approved file list (`Athena` commits directly only for workspace coordination/status docs or after `Hephaestus` is archived).
