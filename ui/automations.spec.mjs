// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import './automations.js';

describe('User Automations plugin element', () => {
  it('shows task schedules and explicit offline status from the plugin CLI', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ success: true, output: JSON.stringify({
        checked_at: '2026-10-02T12:00:00.000Z',
        nodes: [
          { hostname: 'local', status: 'ok', automations: [{ plugin_id: 'example', plugin_name: 'Example', command: 'refresh', intent: 'Refresh leads', schedule: '0 6 * * *', last_handled_slot: null }] },
          { hostname: 'remote', status: 'offline', automations: [] },
        ],
      }) }),
    }));
    try {
      const element = document.createElement('tr-user-automations');
      document.body.append(element);
      await vi.waitFor(() => expect(element.shadowRoot.textContent).toContain('Refresh leads'));
      expect(element.shadowRoot.textContent).toContain('0 6 * * *');
      expect(element.shadowRoot.textContent).toContain('Unavailable: offline');
      expect(globalThis.fetch).toHaveBeenCalledWith('/api/plugins/user-automations/run', expect.objectContaining({ method: 'POST' }));
      element.remove();
    } finally { globalThis.fetch = originalFetch; }
  });
});
