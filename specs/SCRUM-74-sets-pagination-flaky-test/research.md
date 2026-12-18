# Research

## Ordering TC-004 after all other tests

**Decision**: a project `run-last-gate` that matches no file and has `teardown: "alone"`. `tickets` and `regression` depend on it. `alone` matches `regression/**/*.alone.spec.ts` with `workers: 1`; `regression` ignores those files.

**Rationale** (tried with Playwright 1.66): the teardown runs after every dependent project, also when tests fail, with a path filter, and with `--project=regression` or `--project=tickets`, so no workflow command changes and there is one report.

**Behaviour to know**:
- `--repeat-each` does not repeat a teardown project, so the repeat step runs TC-004 once. `--project=alone --repeat-each=3` repeats it, one at a time.
- A path filter does not apply to it, so TC-004 also runs on filtered runs.

**Alternatives rejected**:
- `dependencies` on the other projects: the test is skipped when another fails, and `--project=regression` would not include it.
- A second command in each workflow: two reports, and every new way of running the suite must remember it.
- Dating the test sets so nothing sorts above them: it would push other tests' sets off page 1.
