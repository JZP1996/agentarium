# Persistent Session Registry

Only `Athena` uses this guide, after delivery setup approval, for persistent or resumable children. Omit the registry for discovery alone and for one-shot workers. Each coordinator owns one gitignored file, normally `.local/atelier/<athena-id>.md`. Use the actual coordinator session ID or a stable local slug if unavailable. Use the workspace's configured private location or session scratch outside product sources; clarify an ambiguous location before writing.

Record the coordinator session link, one-line scope, checkout and `BASE_SHA`, optionally the owning status document, then a row per active child with role, session link or ID, and checkout or scope. Use actual identifiers only. Keep model preferences, progress, PRs, CI runs and evidence out of the registry file. Never commit it or link to it from tracked documents.

Check sibling registries read-only for possible conflicts. A private registry is not a [shared writer claim](writers.md). Update only your own rows after verified lifecycle changes. When all children are finished, include your registry and associated run directories in the cleanup proposal. Archive or remove them only as authorized.
