# Experiment Records

Record an experiment, pilot, drill, smoke test, or evaluation under the owning effort, mission, or task after it actually runs. By default, give each run its own directory following the [filenames and time rules](documentation.md#filenames-and-time); when rerunning the same topic inside the same `experiments/` directory, keep incrementing the sequence number across dates and preserve prior runs. Follow the workspace's existing experiment paths and real job identifiers when present. Ordinary meeting notes or retrospectives without separate run artifacts can be written as a single document.

```text
experiments/
└── 2026-11-01-one-target-01/
    ├── README.md
    ├── inputs/
    └── results/
```

- In each run's `README.md`, state the purpose, run time and timezone, actual steps and conditions, inputs or participant scope, result summary, and conclusion boundaries. Add commands, source commits or deployment versions, sampling method, and exact differences between control and treatment groups as needed. Pilot samples, job submission receipts, and passing smoke tests each have limited scope and do not prove full-scale outcomes or production readiness.
- When debugging or validating changes, record the exact code and environment tested. Distinguish static checks, mocks, local runs, and real-environment verification, and note failures and unexecuted items; one passing run does not automatically cover untested platforms or configurations.
- Create `inputs/` only when there are configurations or samples that actually need to be stored. Prefer linking existing inputs and their versions; copy only when exact raw bytes must be frozen. Commit only authorized materials needed for reproduction. For inputs that cannot be shared, record their required conditions or identifiers in the report without writing credentials.
- Create `results/` only when raw outputs exist. Store raw logs, exported data, screenshots, and similar artifacts there with their original contents and timestamps. The template uses `**/experiments/*/results/` to scope Git ignores; if an existing layout differs, verify that the actual output path is covered by the corresponding ignore rule. Even if raw outputs are unavailable, `README.md` should stand on its own to explain the conclusions, noting when evidence is available only locally or in an approved storage location.
- Preserve real commands, receipts, and failure logs for failed runs as well; do not reconstruct missing results as verified facts. Add a separate runbook only when reproduction genuinely needs standalone operating steps.
