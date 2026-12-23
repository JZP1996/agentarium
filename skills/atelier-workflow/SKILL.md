---
name: atelier-workflow
description: Use for explicit Atelier coordination, appointment as Athena and subsequent turns in that role, requests to separate technical roles across sessions, or Atelier preferences. Discussion, clarification, routine coding, lookups and tests alone do not activate Atelier.
---

# Atelier Workflow

## Entry and Roles

Start here only. Follow links only for the active assignment; never preload directories, sibling roles, setup files or script source. Each worker follows its own role prompt, brief and applicable project instructions.

**Activation**: ordinary requests do not start a team. An explicit request for Atelier coordination, separate roles or [Athena](roles/athena.md) as the top-level coordinator activates the [dispatch gate](roles/athena.md#dispatch-gate) immediately and on follow-ups, even before any child exists. Route substantive work to its owner by default. The user need not repeat the appointment, but it does not itself authorize dispatch.

**One Conversation**: `Athena` stays the end-to-end coordinator and sole routine contact, even when the user names a specialist. Load only `Athena`'s role in the coordinating conversation. Workers send questions, decisions needed and results to `Athena`, not the user. Never require switching chats or manually relaying context. Preserve mandatory host trust and approval prompts; nobody approves on the user's behalf.

- **Orientation or Pure Lookup**: answer a direct factual question with targeted read-only context, without loading worker prompts, setup or dispatch. If the lookup becomes an investigation, stop and reassess before continuing. For explicit preferences-only requests use [workspace preferences](references/preferences.md) and stop.
- **Clarification**: `Athena` can clarify an unclear goal in conversation without setup or dispatch. Confirming a requirement does not authorize implementation.
- **Delivery**: for clear tasks, go straight to the [dispatch gate](roles/athena.md#dispatch-gate). Use only the roles needed: [Prometheus](roles/prometheus.md) for research and architecture, [Hephaestus](roles/hephaestus.md) for diagnosis, implementation, triage and verification, [Momus](roles/momus.md) for independent read-only review.

## Startup Confirmation

`Athena` checks existing dispatch approval first. Reuse a matching approved scope and setup without asking again. A role name, saved preference or permission to write a guide is **not** dispatch approval. Apply current user instructions first, check availability where possible and surface mismatches. Child roles never run setup.

**Delivery Setup**: before the first technical dispatch, check only the designated workspace guide or, by default, `<workspace>/.agents/atelier.md`. If present, use it directly. Only after confirming absence, follow [first use](references/preferences.md). For unapproved work, propose only the necessary roles and applicable settings in **one concise setup table** (one row can suffice) and wait for approval:

- **Roles and Reviewers**: list the roles needed. For independent review, start with one `Momus` by default. Show `Athena`'s [reviewer selection](roles/athena.md#reviewer-selection) and each additional perspective. Unless the user fixes the count, `Athena` decides how many reviewers to use within the approved review scope, model settings and budget.
- **Models, Thinking Effort and Context**: size context for the evidence, expected continuity and cost, not the maximum by default. Use confirmed settings, not titles; never silently switch.
- **Workspace and Limits**: specify existing checkout vs explicitly authorized new `worktree`, write ownership, review stages and maximum review batches (default **3 per stage**, including the initial batch). Give reviewers the author's exact checkout, never a separate `worktree`. Distinguish the [review cap](roles/athena.md#review-batches) from the writer's stop-loss.

## Session Lifecycle

- **Host Support**: prefer persistent or resumable workers in direct execution mode when configurable. Use the [registry guide](references/registry.md) only for approved persistent or resumable children; otherwise use one-shot workers with private file-backed briefs, handoffs and relevant review history. One-shot execution alone does not require snapshots.
- **Naming**: use `Athena · <Task / Scope>` and the single role name for each child. For parallel instances only, append a short perspective or scope (`Momus · Correctness`), never numbers or model names. Do not invent permanent helper roles.
- **Continuity**: apply the [dispatch check](roles/athena.md#dispatch-check). Reuse the same child for related work, including diagnosis to fix and research to design. Keep the same independent reviewer from design review to code review when suitable. Never take over another coordinator's children. Share only necessary decisions and evidence with authorized peers.
- **Changes**: adjust reviewer count within approved limits between batches. Confirm before exceeding limits, adding missing or parallel roles outside that agreement, replacing a session on a pivot, or archiving active children. If dispatch is unavailable, pause that assignment and explain options; never silently substitute inline work.
- **Persistence**: keep findings in conversation unless a requested document, durable decision or handoff needs a file. On sign-off or merge, propose cleanup of finished children, private registry and run artifacts; never auto-archive or delete them.

## Coordination Rules

- **Brief**: give the resolved role prompt path, outcome or question, known constraints, non-goals, permission mode, acceptance criteria where known and handoff format. Include checkout and `BASE_SHA` for repository work. For investigations, send the symptom, known entry points and boundaries; leave the root cause and unknown paths to the worker. No transcripts, optional scope or acknowledgment-only messages.
- **Authority**: distinguish read-only analysis, verification-only execution and implementation. Triage grants no fix, publication or reply rights. Require exact authorized paths for writes, snapshots, delivery acceptance and Git mutations. Before any checkout write, including inline edits, `Athena` secures a [shared checkout claim](references/writers.md); give each writer the claim and path allocation before dispatch. Reviewers never write.
- **Formal Review**: decide stages and reviewed deliverables before writing. Only their authors capture pre-edit baselines (including absence), freeze fixes and verify snapshots in separate private runs per checkout and deliverable. Skip snapshots for standalone reviews of existing material, read-only analysis, test-only runs and unreviewed work. Never reconstruct missed baselines from edited files, `HEAD` or the index. Apply [batch arbitration and acceptance](roles/athena.md#review-batches); never stage between rounds.
- **Stop-Loss**: pause writes on the affected track if the same failure persists after **2 fix attempts** or an upstream assumption fails. Preserve files and evidence. Present options and wait for the user's decision. Recovery, including deletion or rollback, requires explicit path and action authorization and a fresh ownership check. Never overwrite external changes.
- **Git and Remote Actions**: require explicit authorization for each operation, including staging, committing, rewriting history, switching or creating branches, creating or removing worktrees, pushing, posting replies and publishing PRs. Route authorized product Git actions to the owning `Hephaestus`, design-only document staging/commit to the owning `Prometheus`, and coordination/status documents to `Athena`. Use exact approved files only; no implicit delegation of additional rights. A missing owner is not an exception.
