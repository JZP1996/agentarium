---
name: effort-workflow
description: Initialize a personal effort or register a repository on request. Maintain effort documents and discover repository Skills when requested or directed by workspace instructions. Not for general Skill searches or routine code tasks.
compatibility: Git is required for initialization and repository intake. Optional Skill discovery uses Node.js 20+ and Git.
---

# Effort Workflow

Choose the entry point for the current task:

- **Initialize a new effort**: Follow [Initialization](references/initialization.md) to confirm the destination and document language, inspect relevant repositories read-only, and generate the workspace skeleton from the five maintained templates.
- **Register a repository in an existing effort**: Follow [Repository Intake](references/repositories.md#repository-intake) for the supplied checkout and update the effort records only.
- **Draft, revise, or organize documents in an existing effort**: Follow [Documentation](references/documentation.md), and load the research, specifications, plans, or experiment sub-guides and templates only as needed.
- **Discover or refresh repository Skills**: For missing indexes or requested refreshes, follow [Skill Discovery](references/repositories.md#skill-discovery) to run the [bundled script](scripts/discover-skills.mjs) for the relevant repository IDs.
