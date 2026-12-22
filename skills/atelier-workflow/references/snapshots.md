# Review Snapshots for Authors

Only the author of a deliverable assigned to formal independent review runs [snapshot.mjs](../scripts/snapshot.mjs). Follow the [writer protocol](writers.md) first. Use Node.js 20+ and Git from the target checkout root. Replace `<script>` with the resolved script path and `<run>` with the same private directory throughout the review. Use a separate run per checkout and deliverable in ignored local storage or external scratch space, with one writer. Keep it out of Git.

```sh
node "<script>" capture --run "<run>" -- src/existing.js src/new.js
node "<script>" freeze --run "<run>" --round 1 -- src/existing.js src/new.js
node "<script>" verify --run "<run>" --round 1
```

1. **Capture before editing, creating or deleting.** Pass checkout-relative regular files, including both paths of a rename. Capture the actual working content, even for clean or untracked files. Record absence before creation. Repeat as scope grows; each successful batch adds only new paths. Staged targets (including aliases) and nested checkouts require `NEEDS_CONTEXT`. Use a separate run from each checkout root. Do not follow symlinks, copy whole directories or use the Git index as a baseline.
2. **Freeze before each handoff.** Start at round 1 and advance in order. Pass the delivery paths after `--`: any listed path without a capture blocks freezing. All registered paths are frozen even if the list is omitted. Like `check-live`, `freeze` requires exact spelling for every existing path component, even on case-insensitive volumes. A mismatch blocks publication; report it rather than renaming files to force a match. Check warnings about other Git changes; status cannot prove authorship or detect every omission. Never recapture an already edited file to fill a gap.
3. **Verify before sending.** `verify --round N` checks only that round's manifest, both file trees and `git-status.txt`. File records include SHA-256 and the owner execute bit on POSIX (`null` for the bit on Windows). `verify --round 0` checks the separate capture batches. Verification covers stored evidence, not the live checkout or authorship. Report gaps and failures to `Athena`; never present incomplete evidence as verified.

Only `capture-*` batches listed in the run's `manifest.json` count as captured. An interrupted write may leave unlisted directories; never use these as evidence. If a staged deletion makes path casing ambiguous, stop for `NEEDS_CONTEXT`. Start a fresh run for new work rather than mixing layouts with an older run.

## Handoff

Send `Athena` the full reviewed path list (including deleted and unchanged registered paths), deletions, verification outcome, gaps and the current `round-N/` directory containing `before/`, `after/`, `manifest.json` and `git-status.txt`. Retain every round from the original delivery for replacement and one-shot reviewers. Include paths to prior evidence, not just the final delta.

Each pair is self-contained. `before/` copies the previous round's `after/` for already reviewed paths and the original capture for newly registered paths. `after/` copies the current working files. A `null` path entry means confirmed absence on that side; a missing key is not evidence of absence. Never edit a frozen round or use snapshots for automatic recovery.

## Live Comparison

Before final acceptance and again immediately before each authorized staging or commit operation, use the **passed** round number and the independently agreed full delivery list, not a list inferred from the snapshot:

```sh
node "<script>" check-live --run "<run>" --round 2 -- src/existing.js src/new.js
```

This read-only check first verifies the archive, then requires an exact path set and compares live path spelling, bytes, absence and owner execute bits where supported against `after`. Use the actual directory entry spelling even on case-insensitive volumes. It is a point-in-time comparison, not a scan for unlisted edits or a check of the Git index. Reconcile status, new files, ownership and staged contents separately. `verify` alone never checks live files.

On any mismatch, stop acceptance and Git actions. Report paths and evidence to `Athena`, preserve current files and determine attribution. Changed deliverables require fresh review; never silently drop paths, overwrite edits, recreate missing files or restore a snapshot to force a match.
