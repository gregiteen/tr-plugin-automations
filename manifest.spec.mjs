import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { HELP, parseArgs } from './cli.mjs';
import { splitTaskCommand, taskTimeoutMs, taskRunsOnNode, cronMatches, parseCron } from './scheduler.mjs';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const manifest = read('./plugin.json');
it('declares the Automations identity and keeps the owned-command gate', () => {
  expect(manifest).toMatchObject({ id: 'automations', name: 'Automations', cli: { command: 'automations' } });
  expect(read('./package.json').name).toBe('tr-plugin-automations');
  expect(read('./package-lock.json').name).toBe('tr-plugin-automations');
  expect(read('./package-lock.json').packages[''].name).toBe('tr-plugin-automations');
  expect(manifest.gate.owned_commands).toEqual([{ pattern: '(crontab\\s+-l\\b|launchctl\\s+list\\b)', use: 'total-recall automations list --json' }]);
  expect(manifest.ui.elements.map(element => element.tag)).toEqual(['tr-automations', 'tr-automations-card']);
  expect(HELP).toContain('Usage: total-recall automations');
});
it('schedules one dream task per node and keeps decay within dream', () => {
  expect(manifest.tasks).toEqual([{ intent: 'Dream every brain on this node', schedule: '40 3 * * *', command: 'dream --all-brains', placement: 'per-node' }]);
  const task = manifest.tasks[0];
  expect(splitTaskCommand(task.command)).toEqual({ subcommand: 'dream', args: ['--all-brains'] });
  expect(parseArgs(['node', 'handler', 'automations', 'dream', '--all-brains'])).toEqual({ command: 'dream' });
  expect(taskRunsOnNode(task, {}, { hostname: 'cloud' })).toBe(true);
  expect(taskRunsOnNode(task, {}, { hostname: 'another-node' })).toBe(true);
  expect(cronMatches(parseCron(task.schedule), new Date(2026, 10, 9, 3, 40))).toBe(true);
  expect(cronMatches(parseCron(task.schedule), new Date(2026, 10, 9, 3, 41))).toBe(false);
  expect(taskTimeoutMs(task, manifest)).toBe(600000); // the host caps plugin commands at 10 minutes
  expect(manifest.cli.subcommands.find(command => command.name === 'dream')).toMatchObject({ effect: 'write', output: 'json' });
  expect(manifest.runtime).toEqual({ modules: { scheduler: 'scheduler.mjs' }, daemon: ['scheduler'] });
});

it('passes the installer validation from Total Recall core', async () => {
  const { validateCardContract } = await import('total-recall-brain/src/core/plugin-contracts/card.mjs').catch(() => import(new URL('./node_modules/total-recall-brain/src/core/plugin-contracts/card.mjs', import.meta.url).href));
  const result = validateCardContract(manifest);
  expect(result.errors ?? result).toEqual([]);
});
