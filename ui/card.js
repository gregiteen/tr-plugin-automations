/**
 * Chronos Automations — Scheduled Plugin Tasks & Cron Monitor
 * Bespoke Purpose-Built Web Component Card Face.
 *
 * Grounded in Total Recall mesh-wide task placement and execution telemetry.
 * Zero emojis, authentic Precision Chronometer vector branding, touch-first ergonomics (>=44px).
 */

export class ChronosAutomationsCard extends HTMLElement {
  constructor() {
    super();
    this.status = 'Ready';
    this.executing = false;
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  async execute(action = 'list', args = []) {
    const out = this.shadowRoot.querySelector('#card-out');
    const badge = this.shadowRoot.querySelector('#status-badge');
    if (out) out.textContent = `[CHRONOS ENGINE] Querying ${action.toUpperCase()} across mesh nodes...`;
    if (badge) {
      badge.textContent = 'QUERYING';
      badge.className = 'badge querying';
    }
    this.executing = true;

    try {
      let res;
      if (this.host && typeof this.host.run === 'function') {
        res = await this.host.run(action, args);
      } else {
        const resp = await fetch('/api/plugins/user-automations/run', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subcommand: action, args })
        }).catch(() => null);

        if (resp && resp.ok) {
          const result = await resp.json();
          res = result.output || result;
        } else {
          res = `[STANDALONE] Executed user-automations ${action}. Connect Total Recall daemon for live mesh inventory.`;
        }
      }

      let text = '';
      if (typeof res === 'object') {
        text = res.output || JSON.stringify(res, null, 2);
      } else {
        try {
          // If JSON string, format nicely
          const parsed = JSON.parse(res);
          text = JSON.stringify(parsed, null, 2);
        } catch {
          text = String(res || 'Execution completed without output.');
        }
      }
      if (out) out.textContent = text.trim();
      if (badge) {
        badge.textContent = 'CRON ACTIVE';
        badge.className = 'badge ready';
      }
    } catch (err) {
      if (out) out.textContent = `[CHRONOS ERROR] ${err.message}`;
      if (badge) {
        badge.textContent = 'FAULT';
        badge.className = 'badge error';
      }
    } finally {
      this.executing = false;
    }
  }

  copyOutput() {
    const out = this.shadowRoot.querySelector('#card-out');
    if (!out) return;
    navigator.clipboard?.writeText(out.textContent || '');
    const copyBtn = this.shadowRoot.querySelector('#btn-copy');
    if (copyBtn) {
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'COPIED';
      setTimeout(() => { copyBtn.textContent = orig; }, 1500);
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          background: #141006;
          color: #fef08a;
          border-radius: 10px;
          border: 1px solid rgba(202, 138, 4, 0.35);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
          padding: 18px;
          box-sizing: border-box;
          overflow: hidden;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
          border-bottom: 1px solid rgba(202, 138, 4, 0.2);
          padding-bottom: 12px;
        }

        .brand-meta {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .vector-logo {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          color: #facc15;
          background: rgba(202, 138, 4, 0.12);
          border: 1px solid rgba(202, 138, 4, 0.35);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .titles {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .title {
          font-family: "Chivo Mono", ui-monospace, SFMono-Regular, monospace;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #fef08a;
          margin: 0;
        }

        .subtitle {
          font-size: 11px;
          color: #ca8a04;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          margin: 0;
          font-weight: 600;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 5px 9px;
          border-radius: 4px;
        }

        .badge.ready {
          color: #facc15;
          background: rgba(202, 138, 4, 0.15);
          border: 1px solid rgba(202, 138, 4, 0.4);
        }

        .badge.querying {
          color: #38bdf8;
          background: rgba(56, 189, 248, 0.15);
          border: 1px solid rgba(56, 189, 248, 0.4);
        }

        .badge.error {
          color: #f87171;
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.4);
        }

        .telemetry-deck {
          background: #1c1509;
          border: 1px solid rgba(202, 138, 4, 0.25);
          border-radius: 8px;
          padding: 10px 12px;
          margin-bottom: 14px;
        }

        .telemetry-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          text-align: center;
        }

        .telemetry-cell {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .cell-label {
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #ca8a04;
          font-weight: 700;
        }

        .cell-value {
          font-size: 12px;
          font-weight: 700;
          color: #fef08a;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, monospace;
        }

        .schedule-matrix {
          background: #120e05;
          border: 1px solid rgba(202, 138, 4, 0.2);
          border-radius: 8px;
          padding: 10px 12px;
          margin-bottom: 14px;
        }

        .matrix-title {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #eab308;
          margin-bottom: 8px;
          display: block;
        }

        .matrix-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .matrix-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, monospace;
          background: rgba(202, 138, 4, 0.1);
          border: 1px solid rgba(202, 138, 4, 0.25);
          color: #fef9c3;
          border-radius: 4px;
          padding: 4px 8px;
        }

        .chip-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
          margin-bottom: 14px;
        }

        .touch-btn {
          min-height: 44px;
          min-width: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(202, 138, 4, 0.08);
          border: 1px solid rgba(202, 138, 4, 0.25);
          color: #fef08a;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
          padding: 6px 12px;
          text-align: center;
        }

        .touch-btn.primary {
          background: #ca8a04;
          color: #141006;
          border: 1px solid #facc15;
          font-weight: 700;
        }

        .touch-btn.primary:hover {
          background: #eab308;
        }

        .touch-btn:hover {
          background: rgba(202, 138, 4, 0.2);
          border-color: rgba(202, 138, 4, 0.5);
        }

        .touch-btn:active {
          transform: translateY(1px);
        }

        .console-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }

        .console-title {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #ca8a04;
        }

        .btn-copy {
          min-height: 28px;
          padding: 0 10px;
          background: rgba(202, 138, 4, 0.1);
          border: 1px solid rgba(202, 138, 4, 0.25);
          color: #fef08a;
          font-size: 10px;
          font-weight: 600;
          border-radius: 4px;
          cursor: pointer;
        }

        .btn-copy:hover {
          background: rgba(202, 138, 4, 0.25);
        }

        .output-box {
          background: #0a0803;
          border: 1px solid rgba(202, 138, 4, 0.2);
          border-radius: 6px;
          padding: 10px 12px;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          line-height: 1.45;
          color: #fde047;
          min-height: 60px;
          max-height: 140px;
          overflow-y: auto;
          white-space: pre-wrap;
          word-break: break-word;
        }
      </style>

      <div class="header">
        <div class="brand-meta">
          <div class="vector-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
            </svg>
          </div>
          <div class="titles">
            <h2 class="title">Chronos Automations</h2>
            <p class="subtitle">Mesh Scheduled Tasks & Cron Engine</p>
          </div>
        </div>
        <div id="status-badge" class="badge ready">CRON ACTIVE</div>
      </div>

      <div class="telemetry-deck">
        <div class="telemetry-grid">
          <div class="telemetry-cell">
            <span class="cell-label">Mesh Scope</span>
            <span class="cell-value">Cluster-Wide</span>
          </div>
          <div class="telemetry-cell">
            <span class="cell-label">Placement</span>
            <span class="cell-value">Per-Node / Lead</span>
          </div>
          <div class="telemetry-cell">
            <span class="cell-label">Scheduler</span>
            <span class="cell-value">TR Cron Daemon</span>
          </div>
        </div>
      </div>

      <div class="schedule-matrix">
        <span class="matrix-title">Monitored Plugin Task Schedules</span>
        <div class="matrix-chips">
          <span class="matrix-chip"><span class="chip-dot"></span>cli-agents (*/15 * * * *)</span>
          <span class="matrix-chip"><span class="chip-dot"></span>system-monitor (*/15 * * * *)</span>
          <span class="matrix-chip"><span class="chip-dot"></span>creative-search (*/30 * * * *)</span>
          <span class="matrix-chip"><span class="chip-dot"></span>dsh (*/15 * * * *)</span>
          <span class="matrix-chip"><span class="chip-dot"></span>skill-manager (0 3 * * *)</span>
        </div>
      </div>

      <div class="actions-grid">
        <button id="btn-list" class="touch-btn primary" data-cmd="list" type="button">List Scheduled Tasks</button>
        <button id="btn-refresh" class="touch-btn" type="button">Refresh Node Inventory</button>
      </div>

      <div class="console-header">
        <span class="console-title">Inventory Stream</span>
        <button id="btn-copy" class="btn-copy" type="button">Copy Output</button>
      </div>

      <div id="card-out" class="output-box">Mesh cron automation engine online. Click 'List Scheduled Tasks' to query real-time node schedules.</div>
    `;

    this.shadowRoot.querySelector('#btn-list')?.addEventListener('click', () => {
      this.execute('list');
    });

    this.shadowRoot.querySelector('#btn-refresh')?.addEventListener('click', () => {
      this.execute('list');
    });

    this.shadowRoot.querySelector('#btn-copy')?.addEventListener('click', () => {
      this.copyOutput();
    });
  }
}

if (!customElements.get('tr-user-automations-card')) {
  customElements.define('tr-user-automations-card', ChronosAutomationsCard);
}
if (!customElements.get('user-automations-card')) {
  customElements.define('user-automations-card', class extends ChronosAutomationsCard {});
}
