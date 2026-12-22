---
name: review-feedback
description: Use when explicitly asked to assess existing code-review feedback, address it locally, draft or publish replies, or resolve review threads. Not for a new code review, general issue triage, or source-code comment cleanup.
---

# Review Feedback Addresser

Work through existing review feedback. Combine only the actions the user authorized.

## Establish Context and Authority

- Identify the repository, review target, relevant revision, and feedback from the user's supplied context. Inspect local repository metadata or available read-only integrations as needed; do not assume a hosting provider, remote name, default branch, CLI, API, model, or delegation facility.
- Read applicable repository guidance. Use the platform and tools already configured for that repository; do not install tools or change authentication just to follow this skill.
- Assessment alone is read-only. An unqualified "address feedback" means assess and apply appropriate local fixes. Honor narrower instructions; do not turn a request for analysis or replies into code changes.
- Return requested drafts in chat. Publishing a reply and resolving a thread each require explicit authorization; neither implies the other. Do not infer permission to react, commit, or push.
- Clarify only gaps that block the requested action. If remote access is unavailable, use supplied comments and code, state coverage limits, and identify any unperformed actions. Avoid unrelated threads or a new full review.

## Assess and Implement

1. Read each comment in its thread context and check it against the current code. Distinguish valid, already addressed, outdated, disputed, and unclear feedback; do not accept a suggestion merely because it was posted by a reviewer.
2. Identify the actual behavior or requirement at issue. Group duplicate requests while retaining enough identifiers to report the outcome of every in-scope thread.
3. For valid feedback within the authorized edit scope, make the smallest useful change and preserve existing user modifications. Keep unrelated cleanup out of the patch.
4. Run focused validation for the changed behavior and inspect the final diff for follow-on issues. Report checks that could not run and do not substitute a proposed fix for verified completion.
5. For disagreement or ambiguity, explain the evidence or ask a targeted question. Leave unresolved decisions open rather than implementing a harmful suggestion or claiming completion.

## Reply and Resolve

- Draft concise, factual replies that match the actual outcome. Do not force every reply into one sentence, add automatic reactions, or claim a fix is published when it exists only locally.
- Before any authorized remote action, confirm the repository, review identifier, thread identifier, and current state. Check for existing replies and resolved threads to avoid duplicate actions on retries.
- Publish only when explicitly requested. Use the available native integration without prescribing a specific CLI or transport.
- Resolve only when explicitly requested, the feedback is addressed on the reviewed revision, and no discussion remains. A local fix is not published evidence: leave the thread open until you verify the fix on that revision.
- Report failed remote actions separately from successful local work. Do not blindly retry non-idempotent actions when the result is uncertain; inspect the remote state first.
- If the platform lacks a requested capability, explain the limitation. Do not silently replace resolution with closing the review, approving it, or another unrelated state change.

## Report

For each relevant comment or grouped request, identify its disposition, any changed files, validation evidence, and reply or thread state. Clearly distinguish draft, local fix, published reply, resolved, blocked, and needs-discussion outcomes.

End with remaining blockers and the next action. No commit, push, approval, merge, or unrelated remote mutation is implied by this workflow.
