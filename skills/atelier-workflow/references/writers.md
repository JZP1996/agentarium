# Checkout Writer Protocol

Use for shared checkout writes, including documentation, fixes and later Git actions. Read-only work needs no claim. A claim coordinates cooperating sessions; it grants no permission, does not protect against outside edits and is not a Git index lock.

## Reserve Before Dispatch

`Athena` confirms the actual checkout root, baseline, operation and path ownership. Inspect staged, unstaged and untracked changes and any visible sibling registries. These are evidence, **never exclusion**: two coordinators can both observe a clean checkout.

From that checkout root, use Node.js 20+ and Git with [writer-lock.mjs](../scripts/writer-lock.mjs). Use the same mechanism across all sessions. With permission for local coordination metadata, run:

```sh
node "<script>" claim "<coordinator-id>"
```

This atomically creates `atelier-writer.lock` in the checkout's own Git administrative directory, not the common repository directory, a branch key or private session storage. Keep the returned unique claim ID with the owning coordinator and pass it to assigned writers. Never adopt an existing claim, even under the same coordinator name.

- One active product writer per checkout. Parallel product writers need separate checkouts, with explicit user approval for new worktrees.
- Under **one** coordinator's claim, parallel `Prometheus` authors in a documentation checkout may write only disjoint, explicitly allocated Markdown paths. Resolve aliases first; serialize if independence is uncertain. Never overlap product writes or Git operations with another writer. `Momus` and `Metis` never receive write access.
- If Git metadata cannot be shared reliably, atomic directory creation is unsupported or the helper cannot be used, require an equivalent verifiable host-wide exclusive reservation keyed to the real checkout. If unavailable, stop before dispatching writes and report the limitation. Never mix independent lock mechanisms.

## Check and Release

The writer checks the assigned claim from the exact checkout **before first write and each resumed write phase**, including fixes and staging/commit:

```sh
node "<script>" check "<claim-id>"
```

Recheck `git status --porcelain`, staged and working diffs, baseline and assigned paths under the claim. Stop for pre-existing staged targets, conflicting changes or unclear attribution (`NEEDS_CONTEXT`). Preserve external changes. Before committing, inspect the actual staged paths, contents and modes against the authorized delivery; stop for unrelated staged work or discrepancies. Never unstage someone else's work.

Keep the claim through review, acceptance and any immediately authorized Git actions. After all assigned writers and in-flight operations have stopped, including on cancellation or a paused handoff, only the owning `Athena` releases its exact claim:

```sh
node "<script>" release "<claim-id>"
```

Reacquire and recheck before later writes. On contention, failed checks, unexpected exits, partial metadata or uncertain release, stop and report the conflict. Do not infer abandonment from age, process exit, idle sessions or missing registry rows. Never steal, expire, delete or repair a claim automatically. For an orphan, establish ownership and writer inactivity and obtain explicit user authorization for the exact recovery action; otherwise leave it intact.
