import { expect, it, vi } from 'vitest';
import { collectSources } from './capability/index.mjs';
vi.mock('node:child_process', () => ({ execFile: vi.fn(() => { throw Error('Process access forbidden'); }), spawn: vi.fn(() => { throw Error('Process access forbidden'); }), exec: vi.fn(() => { throw Error('Process access forbidden'); }) }));
it('works from only explicit adapters and returns failures independently without secret error text', async () => {
  const { execFile, spawn, exec } = await import('node:child_process');
    const result = await collectSources({ sources: ['good', 'bad', 'missing'], checkedAt: '2026-10-30T00:00:00Z', adapters: { good: async () => [{ id: 'real' }], bad: async () => { throw Error('credential=private'); } } });
    expect(result.automations).toEqual([{ id: 'real' }]);
    expect(result.coverage.map(item => item.status)).toEqual(['ok', 'error', 'unsupported']);
    expect(JSON.stringify(result)).not.toContain('private'); expect(spawn).not.toHaveBeenCalled(); expect(execFile).not.toHaveBeenCalled(); expect(exec).not.toHaveBeenCalled();
});
it('rejects invalid inputs and reports bounded truncation', async () => {
  await expect(collectSources({ sources: ['x', 'x'], adapters: {}, checkedAt: 'now' })).rejects.toThrow();
  const result = await collectSources({ sources: ['x'], adapters: { x: async () => [1, 2] }, checkedAt: 'now', limit: 1 });
  expect(result.automations).toEqual([1]); expect(result.coverage[0].status).toBe('partial');
});
