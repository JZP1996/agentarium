<!--
Authoring Guidelines (remove comments when finalizing):
- Keep ONLY top-level sections (##) and subsections (###) that carry real substance for this change, preserving their relative order.
- Omit sections whose only content would be "N/A", "None", or "No changes". For example, if a change only adjusts internal logic without touching schemas or component boundaries, omit "Architecture" and "Contracts" entirely.
- Keep the document understandable for readers without chat history: define non-obvious domain terms (or link a glossary), and summarize key diagram takeaways in prose. Maintain the active design in place, archiving older versions that need to be preserved when authorized rather than stacking delta-only notes.
- Keep current status in CONTEXT.md. Store checklists, rollout plans, and evidence from actual runs according to the effort's existing layout.
- Use short words or noun phrases for headings. Write prose and headings in the target workspace's document language while keeping code, config keys, and protocol identifiers verbatim.
-->

# <Feature or Component>

<!-- 2-4 sentences stating what this design introduces, why it is needed, and what stays unchanged. Do not add manual Created/Updated/Author headers. -->

Source baseline: `<repo>@<commit-sha>`.

<!-- Link relevant upstream research using its actual path, when available. -->

## Background and Scope

### Background

<!-- State the product or engineering motivation, baseline behavior, and reason for change. Cite verified source code or protocol facts. -->

### Goals

- <Measurable guarantee or capability provided by this design>
- <Compatibility behavior or invariant preserved by default>

### Non-Goals

<!-- Collect explicit scope exclusions here rather than repeating them in later sections. -->

- <Excluded capability, interface, or downstream consumer>
- <Follow-up owned by a separate design>

## Architecture

### Component Responsibilities

| Component               | Responsibility                              | Out of Scope                             |
| ----------------------- | ------------------------------------------- | ---------------------------------------- |
| `<Service or Module A>` | <What it computes, validates, or emits>     | <What it delegates or leaves unchanged>  |
| `<Service or Module B>` | <How it consumes, stores, or presents data> | <Decisions owned upstream or downstream> |

### Execution Flow

<!-- Show the exact integration point and ordering relative to existing stages, such as validation, transformation, persistence, or scrubbing. -->

```mermaid
flowchart LR
    A["Upstream Stage"] --> B["New Handler or Extension Point"]
    B --> C["Contract or Storage"]
    C --> D["Downstream Consumer"]
```

## Contracts

### Schema

<!-- Provide exact HTTP routes, RPC signatures, config keys, or data shapes using realistic synthetic examples. -->

```json
{
  "exampleField": {
    "version": 1,
    "status": "complete",
    "error": null,
    "items": []
  }
}
```

### Field Semantics

<!-- Explicitly distinguish missing/omitted, null, empty collection ([]), zero (0), and error or unsupported states. -->

| Property  | Type      | Nullability | Default | Semantics                                                                                    |
| --------- | --------- | ----------- | ------- | -------------------------------------------------------------------------------------------- |
| `version` | `integer` | required    | `1`     | Schema version. Consumers reject unknown versions rather than treating them as version zero. |
| `status`  | `string`  | required    | —       | `complete` when scanning finished within bounds; `unsupported` when skipped or failed.       |
| `items`   | `array`   | required    | `[]`    | Ordered results. Empty when `status="unsupported"`.                                          |

### Compatibility

- **Default-off behavior**: <Prove protocol payloads and existing callers remain unchanged when disabled.>
- **Forward evolution**: <How older or newer producers and consumers handle unknown optional fields or missing properties.>

## Detailed Design

### Core Logic

<!-- Specify deterministic rules such as state transitions, matching, parsing, decoding, deduplication, idempotency, or metric formulas. Include a minimal worked example when defining aggregations or paired comparisons. -->

1. <Step 1: select inputs and validate context or identity>
2. <Step 2: transform, compute, or execute core rules>
3. <Step 3: return output, update state, or pass to downstream processing>

### Edge Cases

- **Empty inputs**: <Exact behavior on `null`, `""`, `[]`, or placeholder records.>
- **Retries and duplicates**: <How multiple attempts, replays, or partial outputs are handled.>
- **Concurrency and ordering**: <Ordering guarantees, capturing async state before `await`, or isolating concurrent requests and sessions.>

### Error Handling

| Condition                          | Error Code         | Behavior                                                              |
| ---------------------------------- | ------------------ | --------------------------------------------------------------------- |
| <Missing input source>             | `missing_input`    | <Skip or mark `unsupported` without failing the main request.>        |
| <Input exceeds size or item limit> | `limit_exceeded`   | <Drop excess items and record the bounded outcome.>                   |
| <Unexpected runtime exception>     | `execution_failed` | <Isolate the error and record telemetry as required, or fail closed.> |

### Change Scope

| Repository | Path                       | Change                                                                              |
| ---------- | -------------------------- | ----------------------------------------------------------------------------------- |
| `<repo>`   | `<relative/path/to/file>`  | <Added or updated types, handlers, integration points, config, or scrubbing rules.> |
| `<repo>`   | `<relative/path/to/tests>` | <Unit or contract regression tests.>                                                |

## Configuration

### Feature Gates

<!-- Specify each gate's location, default value, precedence, and mutual-exclusion rules. -->

| Gate         | Layer                   | Default | Precedence                                                           |
| ------------ | ----------------------- | ------- | -------------------------------------------------------------------- |
| `<FlagName>` | `<Configuration layer>` | `false` | <Explicit disable overrides enable; interaction with sibling flags.> |

### Rollback

- <Exact configuration change needed to restore behavior without redeployment, if supported.>
- <How disabling avoids leaving orphaned state or breaking downstream consumers.>

## Production Readiness

### Data Protection

- **Classification**: <Whether fields contain user content, PII, or system metadata.>
- **Scrubbing**: <Exact paths such as `$.payload.items[*].<field>`, retention rules, and auth/trust boundaries.>

### Telemetry

- **Events**: <Scope, counter names, emitted dimensions, and how raw user content is kept out of logs.>
- **Outcome semantics**: <How expected skips (`unsupported`, `limit_exceeded`) are distinguished from service errors.>

### Performance

- **Resource bounds**: <Input length, item count, regex or operation timeouts, and memory limits.>
- **External calls**: <Confirm no new network or LLM calls, or quantify added latency and quota impact.>

## Validation

<!-- Choose verification approaches suited to this change, such as unit tests, fixture replay, or staging checks. Note boundaries when local verification is not possible without forcing extra subheadings. -->

- <Verification steps and observable pass criteria suited to this change>

## Alternatives Considered

| Option            | Tradeoff                         | Reason Not Chosen                          |
| ----------------- | -------------------------------- | ------------------------------------------ |
| `<Alternative A>` | <Summary of pros, cons, or cost> | <Concrete technical or maintenance reason> |

## Open Questions

<!-- Record unresolved product or technical questions, candidate options, or recommended defaults. Remove this section once all questions are settled. -->

| Question                   | Options or Impact                         | Owner          | Status |
| -------------------------- | ----------------------------------------- | -------------- | ------ |
| <Choice needing alignment> | <Candidate options and downstream impact> | <Role or Team> | Open   |

## References

- [1] `<repo>` `<path/to/source>` (`<commit-sha>`)
