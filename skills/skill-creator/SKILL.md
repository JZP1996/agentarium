---
name: skill-creator
description: Create or refine a reusable Skill when the user explicitly asks to author or improve one, including its trigger description, workflow, and supporting resources. Follow existing repository conventions; not for ordinary task execution or unsolicited Skill installation.
---

# Skill Creator

Author concise, narrowly scoped Skills that work across coding agents without assuming a specific model, CLI, hosting service, or execution backend.

## Clarify Scope First

Before creating or changing a Skill, establish:

- The problem it solves, typical user requests, expected outputs, and clear non-goals.
- Allowed side effects and what requires explicit user confirmation.
- Whether the work targets a new Skill or an existing one.

When editing an existing Skill, read its entire directory and check relevant callers or validation tests first. Preserve unrelated edits and resources. Do not rename, delete, install, or commit files without explicit authorization.

## Design a Focused Skill

- Use a stable lowercase hyphenated `name` and a single-line `description` stating both when to trigger and when not to trigger. Do not broaden the description just to increase invocation frequency.
- Put workflow rules and decision criteria in `SKILL.md`, not in `description`. Focus on non-obvious decisions, edge cases, and boundaries rather than generic advice or ceremony.
- Keep `SKILL.md` lean and use progressive disclosure: add `references/` for detailed guides, `assets/` for real templates, and `scripts/` only for genuinely repeatable operations. Never create empty directories or placeholder files.
- Prefer self-contained Skills that work independently. Avoid hardcoding other Skill names or assuming they are installed. Let users and workspace instructions combine Skills as needed. If a dependency is genuinely necessary, explain why and ask the user before introducing it.
- Stay portable across agents: follow the repository's language, conventions, and permission rules without hardcoding a specific model, provider-specific metadata, or fixed subagent topology.
- Unless the target repository specifies otherwise, use Title Case for English headings and bold labels that serve as headings, including in numbered lists. Preserve identifiers and ordinary emphasis in prose.
- State inputs, outputs, failure behavior, and confirmation gates clearly. A Skill never grants permission to mutate external state, git history, or remote services without authorization.
- Check for naming collisions with existing Skills and report any conflict instead of silently overwriting one.

## Verify Before Delivering

- Check frontmatter validity, relative links, section anchors, and any repository validation tests.
- Check realistic requests that should trigger the Skill, near misses that should not, edge or failure cases, and regressions in behavior that should stay intact.
- For material behavior changes, compare the previous and revised versions on the same inputs and criteria, scaling the A/B comparison to the risk. Do not launch agents by default. Stay within the approved budget and permissions; obtain approval before exceeding either.
- Distinguish static walkthroughs from actual runs. Report observed differences and gaps without inventing metrics or outcomes.

## Deliver

Report the files changed, validation actually run, observed limitations, and any remaining choices. Keep editing source files separate from installing, committing, or publishing unless explicitly requested.
