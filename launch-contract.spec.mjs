import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const architecture = read('docs/projects/in-progress/ALL_AUTOMATIONS/ALL_AUTOMATIONS_ARCHITECTURE.md');
const audit = read('docs/projects/in-progress/ALL_AUTOMATIONS/ALL_AUTOMATIONS_AUDIT.md');
const tracker = read('docs/projects/in-progress/ALL_AUTOMATIONS/ALL_AUTOMATIONS_PROJECT_TRACKER.md');

function section(markdown, heading) {
  const start = markdown.indexOf(heading);
  if (start < 0) return null;
  const rest = markdown.slice(start + heading.length);
  const next = rest.search(/\n## /);
  return next < 0 ? rest : rest.slice(0, next);
}

describe('Metaharness managed-execution launch contract (A-030)', () => {
  const contract = section(architecture, '## Metaharness managed-execution launch contract (A-030)');

  it('is recorded in the Automations architecture', () => {
    expect(contract).not.toBeNull();
    expect(contract).toContain('live `total-recall meta-harness <operation> --help` output');
    expect(contract).toContain('ea9a469');
  });

  it('records the foreground timeout bounds and default', () => {
    expect(contract).toContain('1 to 540000 ms');
    expect(contract).toContain('defaults to 300000 ms');
  });

  it('records the priority levels and their drain order', () => {
    expect(contract).toContain('usage-priority <job> --priority mission|critical');
    expect(contract).toContain('`mission` drains first');
    expect(contract).toContain('`critical` carries operator alerts');
  });

  it('records follow-up, control and queue operations', () => {
    expect(contract).toContain('`watch <job> --json`');
    expect(contract).toContain('`process logs <job> --json`');
    expect(contract).toContain('`cancel <job>` waits up to 60 seconds');
    expect(contract).toContain('`queued: true` with a `queueId`');
    expect(contract).toContain('`lessonQueueMaxAgeHours` (default six hours)');
  });

  it('records result semantics that forbid treating submission as success', () => {
    expect(contract).toContain('`commandExecutionVerified`');
    expect(contract).toContain('`failureKind`');
    expect(contract).toContain('A schedule match, a submission or a queued result never proves a run succeeded.');
  });

  it('lists every unverified item that blocks wakeup wiring', () => {
    const unverified = section(contract, '### Unverified items');
    expect(unverified).not.toBeNull();
    const items = unverified.split('\n').filter(line => /^\d+\. /.test(line));
    expect(items).toHaveLength(4);
    expect(unverified).toContain('agent-train wakeup design');
  });

  it('is referenced by the audit finding and the tracker task', () => {
    expect(audit).toContain('Launch contract gap — A-030');
    expect(tracker).toContain('Inventory the Metaharness launch contract');
  });
});
