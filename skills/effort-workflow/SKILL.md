---
name: effort-workflow
description: Initialize or maintain a personal effort, organize missions and tasks, manage repository records, or serve as Alfred — Effort Steward only when explicitly assigned. Use for effort documents and repository Skill discovery on request or when required by effort rules. Not for routine code tasks or general Skill searches.
compatibility: Git is required for initialization and repository intake. Optional Skill discovery uses Node.js 20+ and Git.
---

# Effort Workflow

The **effort** is the root. It can contain **missions**, each with optional **tasks**.

## Load by Request

Keep your assigned role. Opening a folder, loading this Skill or initializing an effort does not appoint a steward. In an existing effort, read root `CONTEXT.md` first, then only applicable instructions and relevant child contexts. For orientation, stop there. Do not initialize, scan or write by default.

Use only the route explicitly requested or required by the current assignment or effort rules. Links are navigation, not a reading list. Never preload folders. Follow a further link only for a required step. Load templates only to create the corresponding artifact. Run documented scripts directly; inspect their source only to explain, change or troubleshoot them.

- **Explicitly assigned to serve as or resume Alfred**: read [Alfred — Effort Steward](roles/alfred.md). This is the only role trigger. If also asked to initialize, follow the initialization route too.
- **Create a new effort**: [Initialization](references/initialization.md). Do not repeat setup when resuming.
- **Organize a mission or task, manage shared resources, archive or prepare a peer handoff**: [Effort Operations](references/workspace.md).
- **Register a checkout or refresh its Skill index**: [Repository Intake](references/repositories.md#repository-intake) or [Skill Discovery](references/repositories.md#skill-discovery), respectively. Reuse existing indexes, including empty results.
- **Write or revise a specific document**: use just its guide — [research](references/research.md), [proposals, decisions and specifications](references/specifications.md), [plans](references/plans.md) or [experiment records](references/experiments.md). Do not load the general guide first.
- **General writing rules**: use [Documentation](references/documentation.md) only for a general request or a concrete naming, structure or evidence question left open by local conventions.
- **Update existing status**: edit the owning `CONTEXT.md` in place under the existing rules. No extra guide is needed when the location and conventions are clear.
