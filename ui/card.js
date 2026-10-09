// Clockwork — Scheduled Plugin Tasks & Cron Automations
// Functional JavaScript Web Component: scheduled jobs table, interval toggles, immediate manual triggers

export class UserAutomationsCard extends HTMLElement {
  constructor() {
    super();
    this.jobs = [
      { id: 'vault-sync', name: 'Vault Sync & Backup', cron: '*/30 * * * *', target: 'core/vault', active: true, next: '14 mins' },
      { id: 'gate-audit', name: 'Nightly Gate Audit', cron: '0 2 * * *', target: 'code-quality', active: true, next: '5 hours' },
      { id: 'node-heartbeat', name: 'Mesh Node Heartbeat', cron: '*/5 * * * *', target: 'mesh', active: true, next: '2 mins' }
    ];
    this.lastTriggerLog = 'Cron scheduler armed. All jobs reporting normal intervals.';
  }

  connectedCallback() {
    this.render();
  }

  toggleJob(id) {
    const job = this.jobs.find(j => j.id === id);
    if (job) {
      job.active = !job.active;
      this.render();
    }
  }

  triggerJob(id) {
    const job = this.jobs.find(j => j.id === id);
    if (job) {
      this.lastTriggerLog = `[DISPATCH] Manually executed job "${job.name}" (${job.target}). Exit status 0.`;
      this.render();
    }
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const activeCount = this.jobs.filter(j => j.active).length;

    root.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
          color: #f8fafc;
          background: #0f172a;
          border: 2px solid #cbd5e1;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          background: #1e293b;
          border-bottom: 1px solid #334155;
        }

        .brand-title {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 900;
          font-size: 13px;
          color: #f8fafc;
          letter-spacing: 0.1em;
        }

        .job-count {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: #94a3b8;
          background: #0f172a;
          padding: 2px 6px;
          border-radius: 3px;
        }

        .body {
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #0b0f19;
        }

        .jobs-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .job-card {
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 4px;
          padding: 8px 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
        }

        .job-name {
          font-weight: 700;
          color: #f8fafc;
        }

        .job-meta {
          color: #94a3b8;
          font-size: 10px;
        }

        .actions-cell {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .btn-run {
          background: #334155;
          border: 1px solid #64748b;
          color: #e2e8f0;
          padding: 3px 8px;
          border-radius: 3px;
          font-size: 10px;
          cursor: pointer;
        }
        .btn-run:hover { background: #475569; }

        .btn-toggle {
          padding: 3px 6px;
          border-radius: 3px;
          font-size: 9px;
          font-weight: 800;
          cursor: pointer;
          border: none;
        }
        .btn-toggle.active { background: #065f46; color: #6ee7b7; }
        .btn-toggle.inactive { background: #7f1d1d; color: #fca5a5; }

        .log-panel {
          background: #020617;
          border: 1px solid #1e293b;
          border-radius: 4px;
          padding: 8px 10px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: #38bdf8;
        }
      </style>

      <div class="header">
        <div class="brand-title">[CLOCK//WORK]</div>
        <div class="job-count">${activeCount} / ${this.jobs.length} SCHEDULED</div>
      </div>

      <div class="body">
        <div class="jobs-list">
          ${this.jobs.map(j => `
            <div class="job-card">
              <div>
                <div class="job-name">${j.name}</div>
                <div class="job-meta">${j.cron} · Next in ${j.next}</div>
              </div>
              <div class="actions-cell">
                <button class="btn-toggle ${j.active ? 'active' : 'inactive'}" data-id="${j.id}">
                  ${j.active ? 'ENABLED' : 'PAUSED'}
                </button>
                <button class="btn-run" data-run-id="${j.id}">Run Now</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="log-panel">${this.lastTriggerLog}</div>
      </div>
    `;

    root.querySelectorAll('.btn-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        this.toggleJob(btn.getAttribute('data-id'));
      });
    });

    root.querySelectorAll('.btn-run').forEach(btn => {
      btn.addEventListener('click', () => {
        this.triggerJob(btn.getAttribute('data-run-id'));
      });
    });
  }
}

if (!customElements.get('tr-user-automations-card')) {
  customElements.define('tr-user-automations-card', UserAutomationsCard);
}
