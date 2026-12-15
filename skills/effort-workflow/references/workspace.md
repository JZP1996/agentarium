# Workspace Operations

Use this guide for workspace changes. Any authorized session can perform them without becoming the steward. Read the root `CONTEXT.md`, then only the applicable mission and task contexts and `AGENTS.md` files. Consult archives only as evidence requires. Preserve existing work and update records in place.

## Missions and Tasks

- Keep simple work at the root. For an independent workstream, use `missions/<mission>/CONTEXT.md`. A simple mission needs no extra task directory. For independently tracked deliverables within a mission, use `missions/<mission>/task-<deliverable>/CONTEXT.md`.
- Reuse an existing owner when possible. Create only the requested structure and record the supplied objective, constraints, known state and next step. Do not invent requirements, plans or progress. Creating a directory is not permission to start its work.
- Parents keep summaries, links and cross-child decisions only. Add local `AGENTS.md` files only for scope-specific rules. Use `docs/` for documents and `samples/` for concrete inputs when needed. Do not pre-create empty directories, indexes or lists.

## Local Files and Archiving

- Keep machine-local files needed across sessions in `.local/`, shared runtimes in `.local/environments/<name>/`, and disposable scratch files in `.tmp/`. Reuse existing tools. Ignore rules do not authorize provisioning, removing environments or creating worktrees.
- Keep raw experiment outputs in each run's ignored `results/` and durable conclusions in the experiment record. Do not blanket-ignore reports, samples or evidence.
- Archive only with authorization, following the existing layout. Preserve evidence and observation dates, repair links and anchors, and keep parent work active unless it too is complete.

## Peer Sessions

On request, prepare a short kickoff with the workspace, task context paths, user-supplied goal, boundaries and first action. Use the workspace's own instructions for names, tools and task procedures. Reuse the intended session when available.

Start a peer only when authorized and the host supports a separate, user-accessible top-level session with its own lifecycle and the delegation it needs. Prefer detached operation without automatic delivery of results to the creator. A background child or a suppressed notification alone does not establish independence. If unavailable or uncertain, give the user the kickoff to paste into a new top-level session. Report whether a session was actually created.

Peers may communicate directly when supported and authorized. Otherwise exchange concise handoffs through their owning documents. No mandatory relay, monitoring or completion report to the steward.
