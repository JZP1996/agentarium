# Effort Documentation Guide

An effort is a private workspace for one person's long-term work. Write documents primarily so you and future continuation sessions can recover goals, judgment, evidence, and next steps. Record external dependencies, reviews, or deliverables in the effort only when they affect your own work.

Write headings and prose in the workspace's agreed language while keeping filenames, paths, identifiers, code, and commands intact. Established technical terms such as `worktree` may stay in English. Writing a document does not authorize moving or archiving files, nor does it authorize executing the work described in the document.

## Standing Entry Points

| Document     | Questions Answered                                            | Content Boundary                                                                                                          |
| ------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `README.md`  | What is this workspace for? Where do I enter?                 | Purpose and stable entry points; when there are few entry points, include only the title and purpose.                     |
| `AGENTS.md`  | What long-term working rules apply here?                      | Reading order, authorization, verification, and language rules; nested files add only scope-specific supplements.         |
| `CONTEXT.md` | What is the current state? What was decided? What comes next? | Goals, scope, non-goals, decisions, blockers, next steps, and evidence links. Update in place; do not keep a running log. |

Navigation in `README.md` points to stable entry points that actually exist. `CONTEXT.md` summarizes current state, repository snapshots, and key decisions; when a dedicated document exists, the status summary links to the owning record, which maintains the details.

## Topic Documents

Choose the document based on the question the reader needs answered. The names below are common examples; follow whatever terms the workspace already uses.

| Purpose                                                   | Questions Answered and Content Boundary                                                                                                  | Common Documents                                                                              |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [Record evidence](research.md)                            | What do we know? Based on which observations? What remains unverified? Separate evidence from interpretation.                            | User research, data analysis, current-state investigation, technical research                 |
| Define task or requirements                               | For whom are we solving what problem? What counts as success? Record scope, non-goals, priorities, and acceptance criteria.              | Brief, project overview, PRD, campaign goals                                                  |
| [Compare options and record decisions](specifications.md) | What viable directions exist? What was chosen after tradeoffs, and why? Distinguish proposals awaiting review from confirmed decisions.  | Proposal, RFC, decision record                                                                |
| [Specify approach and rules](specifications.md)           | Once direction is set, how should it work in detail? Specify rules, responsibilities, interactions, exceptions, and acceptance criteria. | Interaction spec, campaign rules, operational rules, Dev Design                               |
| [Plan execution](plans.md)                                | In what order should we proceed? What are the prerequisites, checkpoints, and exit criteria?                                             | Implementation plan, launch plan, campaign schedule, runbook                                  |
| Record what happened and outcomes                         | What actually ran, what happened, and what did we learn? Keep traceable records along with conclusions and limitations.                  | Meeting notes, execution review, retrospective, [experiment or pilot records](experiments.md) |
| Communication and delivery                                | When there is a concrete delivery need, what should be drafted or summarized traceably?                                                  | PR description draft, release notes, briefing materials, handoff brief                        |

- **Requirements and specifications**: A Brief or PRD defines the problem, goals, and required outcomes; a design or specification explains how the chosen approach satisfies them. When concise, they can live in separate sections of one document. A PRD does not need a separate Brief first; expand the original definition into a PRD when complexity grows.
- **Proposals and decisions**: A proposal helps choose a direction; a decision record explains what was chosen and why. When a proposal already exists, you can record the decision, date, and rationale directly in it once confirmed; maintain a standalone decision record (linked from the proposal) only when the decision needs independent long-term reference.
- **Plans and run records**: A plan captures intended sequence, ownership, and conditions; a run record captures what actually occurred. Current progress lives in `CONTEXT.md` or an existing task tracker. Keep repeatable procedures in a reusable runbook, and keep owners and dates specific to one execution in that execution's plan.
- **Meetings and briefings**: Retain only facts, open questions, or commitments relevant to your own work. Update decisions and actions in their owning records; when traceability matters, link to the version actually sent.

For example, a PM can use interview summaries and funnel data inside an effort to record requirement judgments, hypotheses to test, and next steps, linking to an existing PRD rather than duplicating it. When there is no technical behavior to specify separately, there is no need to write a Dev Design.

## Software Development Examples

Start by recording the problem to solve and the next step in the owning `CONTEXT.md`. Add dedicated documents only when you need to reproduce an issue, compare options, lock down behavior, or preserve useful verification evidence; these are not mandatory steps for every change.

| Scenario                                                      | Minimum Record                                                                                           | When to Write a Separate Document                                                                                                                                                       |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Learning a codebase or troubleshooting                        | Expected vs. actual behavior, relevant versions, verified clues, and the next check                      | Write a [research or troubleshooting record](research.md) when reproduction steps, call chains, configuration precedence, or evidence boundaries are worth keeping for later reference. |
| Fixing a bug or making a small change                         | Affected repositories, intended behavior change, existing behavior to preserve, and verification results | Keep it in `CONTEXT.md` or an existing issue/PR when scope and verification fit in a few sentences; do not add a separate design document.                                              |
| Choosing among multiple approaches                            | Viable options, decision, rationale, and applicability conditions                                        | Write a [proposal or decision record](specifications.md) when the choice affects architecture, compatibility, or future maintenance and a brief note is not enough.                     |
| Changing interfaces, persisted state, or cross-repo contracts | Observable behavior of the chosen approach, affected callers, and compatibility/failure constraints      | Write a [Dev Design](../assets/dev-design-template.md) when these constraints need standalone maintenance or cannot be inferred from the current codebase.                              |
| Migrations, launches, or multi-stage execution                | Prerequisites, verification gates, stop conditions, and rollback criteria                                | Write a [plan](plans.md) when the sequence and recovery steps will be followed step by step.                                                                                            |
| Running checks or validation                                  | Exact version or current changes tested, environment, commands, results, and uncovered scope             | Write an [experiment record](experiments.md) when reruns, configuration comparisons, or raw outputs need to be preserved. Keep routine check results in `CONTEXT.md` or an existing PR. |

Make it clear to the next session which version it is picking up, which facts are already verified, and what to check next. An effort links to source code, PRs, and actual verification evidence to preserve current judgment; do not copy existing diffs, PR comments, or full logs.

## Management and Maintenance

- Keep one owning record for each fact. When an existing issue tracker, team knowledge base, or source-repo doc owns a fact, record only its entry link and necessary summary. Put the problem, purpose, or conclusion first so readers do not depend on chat history.
- Prefer updating an existing document or the relevant section of `CONTEXT.md`. Split out a standalone document only when the content needs independent review, frequent reference, or a different maintenance lifecycle. Keep optional sections only when they have substance.
- When document status affects whether the next session can proceed, label it as draft, pending confirmation, confirmed, or superseded. Note external responses or sources being waited on only when a real external dependency exists; filenames and formatting do not imply approval. Link superseded material to the active entry point, and preserve original evidence and dates on historical records.

## Hierarchy and Ownership

- Read the root `CONTEXT.md` first to locate the work, then read the relevant mission and task `CONTEXT.md` files and applicable `AGENTS.md` files. Consult historical reports and archived material only as evidence requires.
- Root `CONTEXT.md` maintains effort-wide state and simple work tracked directly at the root. When splitting child work, always use `missions/<mission>/` at the top level and maintain its state in `missions/<mission>/CONTEXT.md`; if a mission has only one simple task, work directly inside `missions/<mission>/` without forcing an extra task directory; when a mission contains multiple separately tracked tasks, split them into `missions/<mission>/task-<deliverable>/CONTEXT.md`. Parent Context keeps only summaries, links, and cross-child decisions for subordinate work.
- Follow the workspace's existing layout. When there are few documents, one `docs/` directory at that level is enough; split by purpose only when volume hurts discovery. Place documents under the work that owns them. Add mission or task directories only for independently tracked work, and add a local `AGENTS.md` only for rules unique to that scope. Place concrete samples and validation inputs in `samples/` as needed. Never pre-create empty directories, indexes, or todo lists.

## Filenames and Time

- Follow the workspace's existing naming rules. When none exist, single-record or living documents updated in place (such as a standalone research note, a Plan, or an active RFC or Dev Design) default to `YYYY-MM-DD-<simple-description>.md` with a short hyphenated description; revise them in place to avoid multiple active files on the same topic causing future sessions to read stale drafts, and keep the original creation date when editing or moving the file.
- When multiple independent records on the same topic live in the same directory (such as multi-round Design Review / Code Review records, recurring retrospectives, or experiment runs), append a two-digit sequence number `-NN` (`YYYY-MM-DD-<simple-description>-NN.md`, omitting `.md` for experiment directories). `NN` starts at `01` and continues incrementing across dates; it identifies independent records or run rounds rather than replacing in-place revision of living documents. When a major historical design version genuinely needs to be preserved, archive the old version with confirmation.
- Fixed entry files such as `README.md`, `AGENTS.md`, and `CONTEXT.md` keep their names. Experiment directories use the run start date; regular documents use the creation date.
- For timestamps, prefer the user-specified timezone, then the effort's agreed timezone, then the local machine timezone. Include an explicit UTC offset for exact times, such as `2026-11-16T14:30:00+08:00`. Keep raw log timestamps verbatim, label converted display times with their timezone, and record evidence observation dates separately rather than inferring them from filenames.

## Repository Register

Keep a compact table in root `CONTEXT.md` when there are few relevant repositories; when there are many, list them in a separate file linked from Context. Distinguish the following for each entry:

- Repository identity, user-supplied path, and resolved path when different. Prefer workspace-relative paths or repository links in shared documents.
- The repository's own purpose, its role in this effort, explicit non-uses, and any roles still pending confirmation.
- Check date and timezone, branch (or detached HEAD / unborn branch), available `HEAD`, and status summary. State honestly when an empty repository has no `HEAD`; list specific modified files only when relevant to the work.

Snapshots go stale; recheck and confirm the baseline and branch before starting implementation. A read-only reference never automatically becomes an implementation target, compatibility requirement, migration destination, or behavioral baseline. Evaluation and shared-tool repositories should also record their applicable scope and prerequisites.

## Local Files and Archiving

- Use `.local/` for files that remain useful across sessions but stay on the local machine, such as review drafts, local session notes, and machine-local runtime environments shared across missions (stored under `.local/environments/<name>/`, such as Python or Node environments); use `.tmp/` for disposable scratch files. Create local files only as needed, not merely because these directories are ignored.
- Put raw output from each experiment run in that run's `results/` directory; keep the result summaries needed for continuation and review in the experiment record. Follow [experiment rules](experiments.md) to ignore only designated output directories rather than blanket-ignoring reports, samples, or evidence. The `worktrees/` ignore rule neither creates nor authorizes creating a worktree. The template's `.vscode/settings.json` hides and excludes scratch files, script caches, local environments, and raw experiment outputs in the editor.
- Archiving a completed task, phase, or experiment does not mean the entire mission or effort is finished. Archive according to the existing layout and user authorization, preserving original evidence and observation dates while repairing affected links and anchors. Create archive directories or indexes only when there is content to archive.

## Optional Workspace Steward (`Zeus`)

An effort repository may optionally keep at most one standing **`Zeus`** session to handle the workspace itself and cross-session shared housekeeping:

- **Responsibilities**: maintaining root `README.md`, `AGENTS.md`, `.gitignore`, and `.vscode/settings.json`; managing shared machine-local runtime environments under `.local/environments/`; syncing external tools or rules; workspace cleanup and archiving; cross-session liaison, summaries, and handoff packaging; creating sibling task sessions on demand; and miscellaneous chores that do not belong to a single task.
- **Naming**: name the session **`Zeus`** with no suffix—starting with `Z` keeps it naturally anchored at the bottom when sorted by name so it does not crowd active task sessions at the top.
- **Boundaries**: keep `Zeus` strictly **sibling** to concrete task sessions (never nest task sessions as children of `Zeus`), and do not let `Zeus` take over architecture design, code implementation, deep troubleshooting, or code review for a specific mission or task. Keep the role lightweight and optional—do not add heavy procedures, mandatory triggers, or dedicated directories for it.

## External Workflows

Record the original entry point, purpose, applicable scope, and missing prerequisites without copying an entire Skill or workflow. Read the current original before use and follow applicable instructions. When tools, access, or credentials are unavailable, mark it as reference material and do not report reading it as execution. Do not create an empty index when no relevant workflow exists.
