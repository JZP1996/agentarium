# Proposals, Decisions, and Specifications

Use only the matching template when creating a new document. For advice, comparisons, decision records or revisions to existing documents, follow the existing structure without loading templates unless explicitly requested.

- [Proposal or RFC](../assets/rfc-template.md): Compare genuinely viable directions when a choice is needed. Cover goals, constraints, options, evaluation criteria, tradeoffs, and a recommendation; when the direction is already clear, go straight to defining the task or approach. Leave detailed schemas and implementation steps for the selected design.
- Decision record: State the choice, rationale, applicable scope, confirmation date, and conditions that would trigger revisiting it. You can record the outcome directly in an existing proposal; use a standalone record only for decisions that need independent long-term reference, while `CONTEXT.md` keeps the current summary and link.
- Approach or specification: Detail the concrete behavior of the selected direction so it can be delivered and verified. For example, interaction specs, operational rules, or campaign rules should cover participants, actions, exceptions, and acceptance criteria as needed. For technical delivery, use a [Dev Design](../assets/dev-design-template.md) to cover component responsibilities, contracts, compatibility, failure behavior, and verification.

## Drafting and Maintenance

- Clarify the audience and the decision or delivery the document needs to support. Read existing requirements, relevant evidence, and current designs first. Resolve gaps that affect direction or behavior before guessing requirements or contracts.
- Draft the hardest part first, such as the key differences between options, core behavior, or technical contracts. Select template sections as needed and omit any without real substance. Write headings and prose in the effort's agreed document language.
- In a Dev Design, specify the relevant source baseline, how affected callers and legacy data continue to work, and what state remains after errors or partial failures. Cover retries, compatibility, and rollback proportionate to impact, and define observable acceptance criteria. Record actual executed verification results in `CONTEXT.md`, PRs, or experiment records.
- Make the document understandable without prior chat or earlier drafts. Explain diagram takeaways in prose. Do an independent cold read of substantial specifications to catch undefined terms, missed cases, and internal contradictions.
- Collect open questions together with their impact on decisions and known owners. Update the active design in place to avoid multiple active versions on the same topic; when multi-round review feedback needs its own trail, save separate `-NN` review records. Keep current status in `CONTEXT.md`, execution sequence in plans, and evidence from actual runs in experiment records.
