// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './automations.js';
import { decodeInventory } from './home.js';

const fixture = (name = 'Refresh research') => ({
  schema_version: 1, checked_at: '2026-10-02T12:00:00.000Z', complete: false,
  nodes: [
    { node_id: 'local', hostname: 'Local node', ip: '100.64.0.2', status: 'partial', coverage: [
      { source: 'task-queue', status: 'ok', checked_at: '2026-10-02T12:00:00Z' },
      { source: 'agent-platforms', status: 'unsupported', error: 'No configured adapter' },
    ], automations: [{ id: 'task-1', node_id: 'local', source: 'task-queue', name,
      origin: 'task:task-1', trigger: { kind: 'manual', summary: 'Queued intent' }, state: 'pending',
      enabled: true, runner_available: null, last_handled_slot: '2026-10-02T11:00', last_run: null,
      actions: [{ command: 'cancel', label: 'Cancel task', args: ['task-1'], effect: 'write' }],
    }] },
    { node_id: 'peer', hostname: 'Remote node', status: 'offline', coverage: [], automations: [] },
  ],
});
const ready = async (element) => vi.waitFor(() => expect(element.phase).toBe('ready'));
const mount = (run = vi.fn(async () => ({ success: true, output: JSON.stringify(fixture()) })), tag = 'tr-automations') => {
  const element = document.createElement(tag);
  element.host = { run }; document.body.append(element); return element;
};
afterEach(() => { document.body.replaceChildren(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('Automations control ledger', () => {
  it('renders real records, unknown runner and separate handled/outcome evidence', async () => {
    const element = mount(); await ready(element);
    expect(element.shadowRoot.textContent).toContain('Refresh research');
    expect(element.shadowRoot.textContent).toContain('Partial discovery');
    expect(element.shadowRoot.textContent).toContain('— not reported');
    expect(element.shadowRoot.textContent).toContain('— no run outcome recorded');
    expect(element.shadowRoot.textContent).toContain('2026-10-02T11:00');
    expect(element.shadowRoot.textContent).not.toContain('CRON ACTIVE');
    expect(element.host.run).toHaveBeenCalledWith('list', ['--local']);
    element.shadowRoot.querySelector('[data-action=scope]').click();
    await ready(element);
    expect(element.host.run).toHaveBeenLastCalledWith('list', []);
  });

  it('shows queue depth in the status line and highlights the warning only when reported', async () => {
    const plain = mount(); await ready(plain);
    expect(plain.shadowRoot.querySelector('.queue-depth')).toBeNull();
    document.body.replaceChildren();
    const calm = mount(vi.fn(async () => ({ ...fixture(), pendingCount: 3, queueDepthThreshold: 100, queueDepthWarning: false }))); await ready(calm);
    const depth = calm.shadowRoot.querySelector('.status-line .queue-depth');
    expect(depth.textContent).toBe('Queue depth 3 / 100');
    expect(depth.classList.contains('bad')).toBe(false);
    document.body.replaceChildren();
    const hot = mount(vi.fn(async () => ({ ...fixture(), pendingCount: 101, queueDepthThreshold: 100, queueDepthWarning: true }))); await ready(hot);
    const warning = hot.shadowRoot.querySelector('.status-line .queue-depth');
    expect(warning.textContent).toBe('Queue depth warning · 101 / 100');
    expect(warning.classList.contains('bad')).toBe(true);
  });

  it.each([
    [{ pendingCount: 0, queueDepthThreshold: 100 }, 'Queue depth 0 / 100', false],
    [{ pendingCount: 3 }, 'Queue depth 3 / — threshold not reported', false],
    [{ queueDepthThreshold: 100 }, 'Queue depth — pending not reported / 100', false],
    [{ queueDepthWarning: true }, 'Queue depth warning · — pending not reported / — threshold not reported', true],
    [{ pendingCount: 101, queueDepthThreshold: 100, queueDepthWarning: 'true' }, 'Queue depth 101 / 100', false],
  ])('preserves optional queue metadata without inventing values or warnings: %j', async (metadata, text, warned) => {
    const element = mount(vi.fn(async () => ({ ...fixture(), ...metadata }))); await ready(element);
    const depth = element.shadowRoot.querySelector('.status-line .queue-depth');
    expect(depth.textContent).toBe(text);
    expect(depth.classList.contains('bad')).toBe(warned);
    expect(depth.dataset.queueWarning).toBe(String(warned));
  });

  it('shows explicit node and source failures without invented tasks', async () => {
    const element = mount(); await ready(element); element.selectScreen('nodes');
    expect(element.shadowRoot.textContent).toContain('Remote node');
    expect(element.shadowRoot.textContent).toContain('offline');
    expect(element.shadowRoot.textContent).toContain('No configured adapter');
    expect(element.shadowRoot.textContent).toContain('source coverage was not reported');
  });

  it('clears stale successful figures after host rejection', async () => {
    const run = vi.fn().mockResolvedValueOnce(fixture()).mockRejectedValueOnce(new Error('Access denied'));
    const element = mount(run); await ready(element);
    element.shadowRoot.querySelector('[data-action=inventory-json]').click();
    await element.refresh();
    expect(element.phase).toBe('error');
    expect(element.shadowRoot.textContent).toContain('Access denied');
    expect(element.shadowRoot.textContent).not.toContain('Refresh research');
    expect(element.shadowRoot.querySelector('[data-action=inventory-json]').disabled).toBe(true);
    expect(element.shadowRoot.querySelector('#inventory-json-value')).toBeNull();
  });

  it('rejects invalid JSON and unsuccessful wrappers instead of showing success', () => {
    expect(() => decodeInventory({ success: false, output: JSON.stringify(fixture()) })).toThrow('failed');
    expect(() => decodeInventory({ success: true, output: 'not json' })).toThrow('invalid JSON');
    expect(() => decodeInventory({ nodes: [{ hostname: 'broken' }] })).toThrow('incomplete');
  });

  it('escapes source text and provides labeled state/trigger filters', async () => {
    const element = mount(vi.fn(async () => fixture('<img src=x onerror=alert(1)>'))); await ready(element);
    expect(element.shadowRoot.querySelector('img')).toBeNull();
    expect(element.shadowRoot.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(element.shadowRoot.querySelectorAll('label select')).toHaveLength(4);
    const filter = element.shadowRoot.querySelector('[data-filter=trigger]');
    filter.value = 'manual'; filter.dispatchEvent(new Event('change', { bubbles: true }));
    expect(element.filteredRecords()).toHaveLength(1);
    element.filters.state = 'failed'; element.render();
    expect(element.shadowRoot.textContent).toContain('No records match these filters');
  });

  it('supports keyboard tab navigation and preserves selection across reconnect', async () => {
    const element = mount(); await ready(element);
    const first = element.shadowRoot.querySelector('[data-screen=scheduled]'); first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(element.screen).toBe('nodes');
    expect(element.shadowRoot.activeElement.dataset.screen).toBe('nodes');
    expect(element.shadowRoot.querySelector('[data-screen=nodes]').getAttribute('aria-selected')).toBe('true');
    element.remove(); document.body.append(element); await ready(element);
    expect(element.screen).toBe('nodes');
    const before = element.host.run.mock.calls.length;
    element.shadowRoot.querySelector('[data-action=refresh]').click();
    await ready(element);
    expect(element.host.run.mock.calls.length).toBe(before + 1);
  });

  it('discards older reads and disconnected results', async () => {
    let firstResolve; let secondResolve;
    const run = vi.fn().mockImplementationOnce(() => new Promise((resolve) => { firstResolve = resolve; }))
      .mockImplementationOnce(() => new Promise((resolve) => { secondResolve = resolve; }));
    const element = mount(run);
    const pending = element.refresh();
    secondResolve(fixture('Newest record')); await pending;
    firstResolve(fixture('Old record')); await Promise.resolve();
    expect(element.shadowRoot.textContent).toContain('Newest record');
    expect(element.shadowRoot.textContent).not.toContain('Old record');
    let detachedResolve;
    run.mockImplementationOnce(() => new Promise((resolve) => { detachedResolve = resolve; }));
    const detachedRead = element.refresh(); element.remove(); detachedResolve(fixture('Detached record')); await detachedRead;
    expect(element.inventory).toBeNull();
  });

  it('selects exact, read-only inventory JSON and returns focus when hidden', async () => {
    const inventory = fixture('</textarea><img src=x onerror=alert(1)>');
    const element = mount(vi.fn(async () => inventory)); await ready(element);
    const button = () => element.shadowRoot.querySelector('[data-action=inventory-json]');
    expect(element.shadowRoot.querySelector('#inventory-json-value')).toBeNull();
    button().click();

    const field = element.shadowRoot.querySelector('#inventory-json-value');
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(field.readOnly).toBe(true);
    expect(JSON.parse(field.value)).toEqual(inventory);
    expect(element.shadowRoot.querySelector('img')).toBeNull();
    expect(element.shadowRoot.activeElement).toBe(field);
    expect(field.selectionStart).toBe(0);
    expect(field.selectionEnd).toBe(field.value.length);

    button().click();
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(element.shadowRoot.querySelector('#inventory-json-value')).toBeNull();
    expect(element.shadowRoot.activeElement).toBe(button());
    expect(element.host.run).toHaveBeenCalledTimes(1);
  });

  it('only invokes source-advertised controls after confirmation and checks failures', async () => {
    const run = vi.fn(async (command) => command === 'list' ? fixture() : { success: false, error: 'Cancellation denied' });
    const element = mount(run); await ready(element); element.selectScreen('run');
    await element.executeControl(0);
    expect(run).toHaveBeenCalledTimes(1);
    expect(element.shadowRoot.querySelector('[data-action=confirm-control]').textContent).toContain('Cancel task');
    await element.executeControl(0, true);
    expect(run).toHaveBeenCalledWith('cancel', ['task-1']);
    expect(element.shadowRoot.textContent).toContain('Action failed: Cancellation denied');
    await element.executeControl(99); expect(run).toHaveBeenCalledTimes(2);
  });

  it.each([
    {
      receipt: { success: true, id: 'task-1', state: 'cancelled' },
      readback: fixture('Updated inventory'), phase: 'ready', feedback: 'Inventory refreshed.',
    },
    {
      receipt: { success: true, output: JSON.stringify({ success: true, id: 'task-1', state: 'cancelled' }) },
      readback: { success: false, error: 'Readback unavailable' }, phase: 'error', feedback: 'Inventory refresh failed.',
    },
  ])('reports the observed post-action readback ($phase)', async ({ receipt, readback, phase, feedback }) => {
    const run = vi.fn()
      .mockResolvedValueOnce(fixture())
      .mockResolvedValueOnce(receipt)
      .mockResolvedValueOnce(readback);
    const element = mount(run);
    await ready(element);
    element.selectScreen('run');
    element.shadowRoot.querySelector('[data-control="0"]').click();
    element.shadowRoot.querySelector('[data-action="confirm-control"]').click();
    await vi.waitFor(() => expect(element.shadowRoot.querySelector('.feedback').textContent).toBe(`Source action completed. ${feedback}`));
    expect(element.phase).toBe(phase);
    expect(run.mock.calls).toEqual([['list', ['--local']], ['cancel', ['task-1']], ['list', ['--local']]]);
  });

  it.each([
    ['missing', undefined],
    ['malformed', { success: true, output: 'not a receipt' }],
    ['missing task ID', { success: true, state: 'cancelled' }],
    ['wrong task', { success: true, id: 'task-2', state: 'cancelled' }],
    ['non-terminal', { success: true, id: 'task-1', state: 'pending' }],
  ])('leaves cancellation unverified for a %s receipt', async (_, receipt) => {
    const run = vi.fn().mockResolvedValueOnce(fixture()).mockResolvedValueOnce(receipt);
    const element = mount(run);
    await ready(element);
    element.selectScreen('run');
    await element.executeControl(0);
    await element.executeControl(0, true);
    expect(element.shadowRoot.querySelector('.feedback').textContent).toContain('Cancellation outcome unverified');
    expect(run.mock.calls).toEqual([['list', ['--local']], ['cancel', ['task-1']]]);
  });

  it('does not claim a superseded post-action readback refreshed inventory', async () => {
    const readback = Promise.withResolvers();
    const run = vi.fn()
      .mockResolvedValueOnce(fixture())
      .mockResolvedValueOnce({ success: true, id: 'task-1', state: 'cancelled' })
      .mockReturnValueOnce(readback.promise)
      .mockResolvedValueOnce({ success: false, error: 'Newer refresh failed' });
    const element = mount(run);
    await ready(element);
    element.selectScreen('run');
    await element.executeControl(0);
    const action = element.executeControl(0, true);
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(3));
    await element.refresh();
    readback.resolve(fixture('Obsolete inventory'));
    await action;
    expect(element.shadowRoot.textContent).toContain('Newer refresh failed');
    expect(element.shadowRoot.querySelector('.feedback').textContent).toBe('No current inventory.');
    expect(element.inventory).toBeNull();
  });

  it('requires the authenticated bridge and makes no direct HTTP request', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const element = document.createElement('tr-automations'); document.body.append(element);
    await element.refresh();
    await vi.waitFor(() => expect(element.phase).toBe('error'));
    expect(element.shadowRoot.textContent).toContain('Authenticated automation bridge unavailable');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('registers the Home under the renamed tag', async () => {
    const { AutomationsElement } = await import('./home.js');
    expect(customElements.get('tr-automations')).toBe(AutomationsElement);
  });

  it('integrates owner screens with the sandbox bridge and rejects unavailable write access', async () => {
    const element = mount(); await ready(element);
    element.host.pluginId = 'automations';
    element.host.screenChanged = vi.fn();
    element.host.operations = ['list', 'show', 'status'];
    window.dispatchEvent(new CustomEvent('plugin-show-screen', { detail: { pluginId: 'another-plugin', screen: 'nodes' } }));
    expect(element.screen).toBe('scheduled');
    window.dispatchEvent(new CustomEvent('plugin-show-screen', { detail: { pluginId: 'automations', screen: 'run' } }));
    expect(element.screen).toBe('run');
    expect(element.host.screenChanged).toHaveBeenCalledWith('run');
    await element.executeControl(0);
    expect(element.shadowRoot.textContent).toContain('Action unavailable for this access level');
    expect(element.host.run).toHaveBeenCalledTimes(1);
  });

  it('invalidates write confirmation after record filters change', async () => {
    const element = mount(); await ready(element); element.selectScreen('run');
    await element.executeControl(0);
    expect(element.pendingControl).not.toBeNull();
    const filter = element.shadowRoot.querySelector('[data-filter=source]');
    filter.value = 'task-queue'; filter.dispatchEvent(new Event('change', { bubbles: true }));
    await element.executeControl(0, true);
    expect(element.host.run).toHaveBeenCalledTimes(1);
    expect(element.pendingControl).toBeNull();
  });
});
