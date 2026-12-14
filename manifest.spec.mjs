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
  expect(manifest.ui.elements.map(element => element.tag)).toEqual(['tr-automations']);
  expect(manifest.ui.home).toBe('automations');
  expect(manifest.card_face).toBeUndefined();
  expect(HELP).toContain('Usage: total-recall automations');
});
it('schedules one dream task per node and keeps decay within dream', () => {
  expect(manifest.tasks).toEqual([{ intent: 'Dream every brain on this node', schedule: '0 3 * * 0', command: 'dream --all-brains --scheduled', placement: 'per-node', cost_tier: 'local' }]);
  const task = manifest.tasks[0];
  expect(splitTaskCommand(task.command)).toEqual({ subcommand: 'dream', args: ['--all-brains', '--scheduled'] });
  expect(parseArgs(['node', 'handler', 'automations', 'dream', '--all-brains', '--scheduled'])).toEqual({ command: 'dream', scheduled: true });
  expect(taskRunsOnNode(task, {}, { hostname: 'cloud' })).toBe(true);
  expect(taskRunsOnNode(task, {}, { hostname: 'another-node' })).toBe(true);
  expect(cronMatches(parseCron(task.schedule), new Date(2026, 10, 8, 3, 0))).toBe(true);
  expect(cronMatches(parseCron(task.schedule), new Date(2026, 10, 9, 3, 41))).toBe(false);
  expect(taskTimeoutMs(task, manifest)).toBe(600000); // the host caps plugin commands at 10 minutes
  expect(manifest.cli.subcommands.find(command => command.name === 'dream')).toMatchObject({ effect: 'write', output: 'json' });
  expect(manifest.runtime).toEqual({ modules: { scheduler: 'scheduler.mjs' }, daemon: ['scheduler'] });
});

it('passes the installer validation from Total Recall core', async () => {
  const { validatePluginManifest } = await import('total-recall-brain/src/core/plugin-loader.mjs');
  expect(validatePluginManifest(manifest)).toMatchObject({ valid: true, errors: [] });
});
it('ships every local module that a shipped module imports', () => {
  const { files } = read('./package.json');
  const shipped = file => files.some(entry => entry === file || (entry.endsWith('/') && file.startsWith(entry)));
  const seen = new Set(), queue = files.filter(file => file.endsWith('.mjs') || file.endsWith('.js'));
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    for (const [, spec] of source.matchAll(/(?:import|export)\s[^'"]*?from\s+['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g).map(m => [m[0], m[1] || m[2]])) {
      const target = new URL(spec, new URL(file, import.meta.url)).pathname.slice(new URL('./', import.meta.url).pathname.length);
      expect(shipped(target), `${file} imports ${target}, which package.json "files" leaves out`).toBe(true);
      queue.push(target);
    }
  }
});
