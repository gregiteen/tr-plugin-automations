# Automations quick start

Inspect scheduled tasks, observed outcomes, queue depth and coverage by owner. The host also uses this plugin to run declared scheduled tasks.

[Plugin overview](../README.md)

## Prerequisites and limits

Use an active compatible Total Recall host. Fleet coverage requires approved mesh access and can be partial. A schedule or handled slot does not establish a successful execution.

## First workflow

```sh
total-recall automations --help
total-recall automations list --local --source task-queue --json
```

Help lists operations. The second command reads local task-queue inventory and returns records with coverage status. It does not run, cancel or reschedule work.

## Next workflow

```sh
total-recall automations show <stable-automation-id> --local
```

Select an ID exactly as returned by local inventory. Inspect the source-owned state and observed outcome together. Missing outcomes remain unknown. `cancel` changes a pending local task through its owner, and `dream --all-brains` runs work, so neither belongs in a read-only check.

## Local verification

Executed `node node_modules/vitest/vitest.mjs run cli.spec.mjs` on the Mac. Thirty-three CLI tests passed with injected inventory and subprocess fixtures (exit 0).

The owner CLI fixture injects inventory sources and subprocess results. It does not inspect a live task queue or mesh.

The image shows captured CLI or test output in a local viewer. Temporary paths may be abbreviated.

![Actual Automations command output](evidence/quickstart-cli.png)
