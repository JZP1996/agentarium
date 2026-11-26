<!--
Authoring Guidelines (remove comments when finalizing):
- Write a proposal or RFC ONLY when genuinely viable directions need comparison or ownership boundaries need clarification. When direction is already clear, go straight to a task definition or approach; leave technical details for a Dev Design as needed.
- Focus on impact scope, responsibilities, tradeoffs, and cost. Leave function-level logic, wire-field tables, error codes, and feature-gate mechanics for the follow-up Dev Design once an option is chosen.
- Keep only sections with real substance; never retain a heading just to write "N/A" or filler. Write for readers without chat history: define domain terms and explain key diagram takeaways in prose.
- Use short words or noun phrases for headings. Write prose and headings in the target workspace's document language while keeping system and service identifiers verbatim.
-->

# RFC: <Topic>

<!-- 2-4 sentences stating what direction needs to be decided, which people, teams, or systems are affected, and why a choice is needed now. -->

<!-- Link relevant upstream research using its actual path, when available. -->

## Background and Scope

### Background

<!-- Describe the work goal, current scope, and key constraints driving this choice. -->

### Goals

- <Capability or outcome any chosen approach must satisfy>
- <Non-negotiable operational or compliance constraint>

### Non-Goals

- <Capability or scope explicitly excluded regardless of which option wins>
- <Details deferred to a follow-up specification or plan>

## Evaluation Criteria

<!-- List the 3-5 dimensions reviewers will actually weigh when comparing options, keeping only factors that differentiate candidates. -->

- **Audience impact**: <Effect on users, participants, or operators>
- **Ownership boundary**: <Which teams, processes, or services are involved and how responsibilities split>
- **Data compliance**: <Privacy, identity, or trust-boundary implications>
- **Latency and reliability (when applicable)**: <Impact on the execution path and failure blast radius>
- **Delivery cost**: <Cross-repo coordination, migration effort, and maintenance burden>

## Candidate Options

### Option A: <Short Name>

<!-- Summarize Option A in 1-2 paragraphs from responsibility and process boundaries. Include a small 3-4 node diagram only when the flow differs across options. -->

```mermaid
flowchart LR
    A["Initiator"] --> B["Processor"]
    B --> C["Receiver"]
```

- **Strengths**: <Why this option is attractive>
- **Risks**: <Key downsides, bottlenecks, or cross-team dependencies>

### Option B: <Short Name>

<!-- Summarize Option B at the same level of detail as Option A for a fair comparison. -->

- **Strengths**: <Why this option is attractive>
- **Risks**: <Key downsides, bottlenecks, or cross-team dependencies>

## Comparison

| Dimension                                 | Option A: `<Name>`                                       | Option B: `<Name>`            |
| ----------------------------------------- | -------------------------------------------------------- | ----------------------------- |
| Audience impact                           | <Summary of impact on users, participants, or operators> | <Summary>                     |
| Ownership boundary                        | <Affected teams, processes, or services>                 | <Summary>                     |
| Data compliance                           | <Summary of privacy, identity, or auth boundaries>       | <Summary>                     |
| Latency and reliability (when applicable) | <Execution path and failure blast radius>                | <Summary>                     |
| Delivery cost                             | <Low / Medium / High and why>                            | <Low / Medium / High and why> |

## Recommendation

<!-- State the recommended option and decisive tradeoff; if a specific answer is needed to break a tie, note it in the next section. -->

Recommend **Option <X>** because <decisive reason>. Record the actual decision once direction is confirmed; write follow-up specifications, execution plans, and acceptance checks separately as needed.

## Open Questions

<!-- List directional, product, or ownership questions reviewers need to answer. -->

| Question                             | Impact on Choice                         | Owner          | Status |
| ------------------------------------ | ---------------------------------------- | -------------- | ------ |
| <Question needing reviewer decision> | <What answer flips Option A vs Option B> | <Role or Team> | Open   |

## References

- [1] <Upstream research or product overview, linked at its actual location>
