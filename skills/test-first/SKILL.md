---
name: test-first
description: Implement a feature or bug fix test-first when the user explicitly requests TDD, a failing regression test before a fix, or test-first development. Confirm behavior and test scope before writing tests; not for ordinary test additions or automatic refactoring.
---

# Test First

Confirm the target behavior, demonstrate a real failing test, and implement only enough to pass it. Follow the repository's existing language, framework, and testing conventions without assuming a specific model, tool, or other Skill.

## Align on Scope First

Inspect the relevant code and test setup read-only. Before writing tests or implementation, propose a short plan covering:

- The behavior to add or fix, the observable interface to test, and expected outcomes.
- Key success, failure, and edge cases, along with explicit exclusions.
- The test command, fixtures or test doubles needed, and any external dependencies or side effects.

Wait for confirmation before editing. Once scope is agreed within the current task, continue through that scope without re-asking for each test; reconfirm only if the interface, behavior, or boundary changes. Do not impose test-first on ordinary bug fixes or test-addition requests unless the user asks for it.

## Red-Green Loop

Work one behavior at a time:

1. **Check baseline**: Run the narrowest relevant existing checks when feasible. Note pre-existing failures separately and do not fix unrelated issues.
2. **Write one failing test (Red)**: Exercise the agreed behavior through its observable interface, deriving expected outputs from the requirement or an independent example rather than duplicating implementation logic.
3. **Verify the failure**: Run the focused test and confirm it fails because the behavior is missing or buggy—not because of syntax errors, missing packages, or broken setup. If it already passes, recheck the requirement or reproduction instead of breaking working code to force a failure.
4. **Implement the minimum (Green)**: Make only the changes required for that behavior, preserving existing user edits and unrelated behavior.
5. **Verify the pass**: Rerun the focused test and relevant neighboring checks. Never weaken assertions or alter expected behavior just to get a green run.
6. **Repeat**: Move to the next agreed slice rather than writing a full speculative suite up front.

For bug fixes, reproduce the reported defect in the red step. If a fix already sits in the working tree, never revert or delete user edits to prove a red step; explain the limitation and ask before using an isolated baseline. If test execution is blocked, report the exact blocker rather than claiming a red-green cycle from reasoning alone.

## Test Design and Doubles

- Test the agreed contract (outputs, errors, and documented side effects) rather than incidental internal calls.
- Prefer real, fast, deterministic collaborators when isolated. Use fixtures, fakes, or mocks for external I/O, time, randomness, or fault injection, and state clearly what a test double does not verify. Never call production services or mutate shared environments.
- Preserve existing tests unless an approved behavior change explicitly supersedes them.

## Keep Refactoring Separate

Do not refactor automatically after tests pass. If cleanup is genuinely worthwhile, summarize the issue, proposed change, affected scope, and option to leave the code as-is, then wait for approval before refactoring and rerunning checks.

## Report Evidence

Report the confirmed scope, tests added, observed failure reason, exact commands and results before and after implementation, and remaining coverage gaps. Keep staging, committing, and pushing separate unless explicitly requested.
