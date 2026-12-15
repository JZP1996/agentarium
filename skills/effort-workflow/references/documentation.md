# Effort Documentation Guide

Write for the user and future sessions in this private workspace. Lead with the problem or conclusion. Use the agreed language for headings and prose; preserve filenames, paths, identifiers, code and commands. Technical terms such as `worktree` may stay in English. Documenting work does not authorize executing it, moving files or publishing content.

## Standing Entry Points

- `README.md`: title and purpose. Add navigation only to useful, existing, stable entry points.
- `AGENTS.md`: lasting rules for reading order, permissions, verification and language. Nested files add only rules specific to their scope.
- `CONTEXT.md`: update goals, scope, non-goals, decisions, blockers, next steps and evidence links in place. Keep current state, not a running log.

## Topic Documents

Use the existing record or `CONTEXT.md` for small changes and routine checks. Create a separate document only for independent review, repeated reference or a different maintenance lifecycle. Choose the relevant guide, not a sequence of mandatory documents:

- [Research](research.md): preserve observations, reproduction steps and evidence that others will need to revisit.
- Requirements: define the audience, problem, scope and acceptance criteria. Expand an existing brief into a PRD as needed; a short design can share the document.
- [Proposals, decisions and specifications](specifications.md): compare viable options before deciding. Record the confirmed choice, date and rationale in the proposal unless a separate decision record is useful. Specify the chosen behavior and contracts when they need independent maintenance.
- [Plans](plans.md): describe intended steps, prerequisites, checks and recovery. Keep reusable procedures in a runbook and execution-specific owners and dates in the plan.
- [Experiments](experiments.md): record what actually ran when preserving comparisons, reruns or raw outputs matters. Track progress in `CONTEXT.md` or the existing tracker.
- Meetings and delivery: retain only relevant facts, open questions and commitments. Update decisions and actions where they belong; link the version sent when traceability matters.
- [Repositories](repositories.md): consult only for registration, checkout paths, intake or repository Skill discovery.

## Management and Maintenance

- Keep one owning record per fact. Link existing issues, source documents, PRs and evidence with a short summary instead of copying diffs, comments or logs. Omit empty sections.
- Separate verified facts, inferences and unknowns. Record observation dates, relevant versions or changes, checks, results, limits and the next check. Reconfirm dated Git snapshots before implementation.
- When approval matters, distinguish draft, pending confirmation, confirmed and superseded work. A filename never implies approval. Link superseded records to the current one and preserve original evidence and dates.

## Hierarchy and Ownership

- Read root `CONTEXT.md` first, then the relevant mission and task contexts and applicable `AGENTS.md` files. Consult archives only as evidence requires.
- Track effort-wide and simple work at the root. Split independent work into `missions/<mission>/`, each with its own `CONTEXT.md`. A simple mission needs no task directory. For separately tracked tasks use `missions/<mission>/task-<deliverable>/CONTEXT.md`. Parents retain only summaries, links and cross-child decisions.
- Follow the existing layout at the owning level. Use `docs/` until volume justifies subdivisions and `samples/` for concrete inputs. Do not pre-create empty directories, indexes or task lists.

## Filenames and Time

- Follow existing conventions. Otherwise use the creation date and a short hyphenated description: `YYYY-MM-DD-<simple-description>.md`. Edit living documents in place, retaining their creation date even when moved. Fixed entry files keep their names.
- For independent records on the same topic in the same directory, append `-NN` before the extension. Start at `01` and continue across dates. Experiment directories use the run start date and sequence without `.md`.
- Prefer the user's timezone, then the effort's, then the local machine's. Include an explicit UTC offset for exact times. Preserve raw log timestamps, label converted times and record observation dates separately from filenames.

## Local Files and Archiving

- Keep machine-local files needed across sessions in `.local/`, shared runtimes in `.local/environments/<name>/`, and disposable scratch files in `.tmp/`. Ignore rules do not authorize creating files or worktrees.
- Keep raw experiment outputs in each run's ignored `results/` and durable conclusions in the experiment record. Do not blanket-ignore reports, samples or evidence.
- Archive only with authorization, following the existing layout. Preserve evidence and observation dates, repair links and anchors, and keep parent work active unless it too is complete.

## Optional Workspace Steward (`Zeus`)

An effort may have at most one standing steward session, named exactly `Zeus`. It can maintain root files, shared environments, tools, rules, the register and Skill indexes; coordinate cleanup, archiving, summaries and handoffs; and create sibling task sessions on demand.

Task sessions are peers, never children of `Zeus`. They own architecture, implementation, deep troubleshooting and review. Do not require a steward, dedicated directory or extra approval step.

## External Workflows

Record the original entry point, purpose, applicable scope, and prerequisites without copying an entire Skill or workflow. Read the current original before use and follow applicable instructions. When tools, access, or credentials are unavailable, mark it as reference material and do not report reading it as execution. Omit the section when there are no relevant workflows.
