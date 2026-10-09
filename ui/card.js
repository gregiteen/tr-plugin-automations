// Chronos Engine — Bespoke Integration Console
// Real functional Web Component connected via host.run to underlying CLI

export class UserAutomationsCard extends HTMLElement {
  constructor() {
    super();
    this.status = 'READY';
    this.output = '';
    this.busyCmd = null;
    this.lastData = null;
  }

  connectedCallback() {
    this.render();
    if (this.host && typeof this.host.run === 'function') {
      this.execute('list', []);
    }
  }

  async execute(subcommand, args = []) {
    if (!this.host) {
      this.output = 'Host interface unavailable in current context';
      this.render();
      return;
    }

    this.busyCmd = subcommand;
    this.status = 'BUSY';
    this.render();

    try {
      const res = await this.host.run(subcommand, args);
      this.lastData = res;
      this.status = 'ONLINE';
      this.output = typeof res === 'string' ? res : JSON.stringify(res, null, 2);
    } catch (err) {
      this.status = 'ERROR';
      this.output = err.message || 'Operation failed';
    } finally {
      this.busyCmd = null;
      this.render();
    }
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const styles = "\n      :host {\n        display: block;\n        font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"JetBrains Mono\", monospace;\n        color: #f8fafc;\n        background: #1a0f05;\n        border: 2px solid #eab308;\n        border-radius: 12px;\n        overflow: hidden;\n        box-shadow: 0 8px 30px rgba(234, 179, 8, 0.25);\n      }\n      .chron-top {\n        display: flex;\n        justify-content: space-between;\n        align-items: center;\n        padding: 10px 14px;\n        background: #291807;\n        border-bottom: 2px solid #eab308;\n      }\n      .chron-brand {\n        display: flex;\n        align-items: center;\n        gap: 8px;\n      }\n      .chron-brand h3 {\n        margin: 0;\n        font-size: 13px;\n        font-weight: 900;\n        color: #eab308;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .gears-deck {\n        display: flex;\n        align-items: center;\n        justify-content: space-between;\n        padding: 12px 14px;\n        background: #1a0f05;\n      }\n      .gear-box {\n        display: flex;\n        align-items: center;\n        gap: 8px;\n      }\n      .gear-icon {\n        animation: spinGear 8s linear infinite;\n      }\n      @keyframes spinGear {\n        from { transform: rotate(0deg); }\n        to { transform: rotate(360deg); }\n      }\n      .task-count {\n        font-size: 11px;\n        font-weight: 800;\n        color: #fde047;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .chron-actions {\n        display: flex;\n        gap: 6px;\n        padding: 8px 14px;\n        background: #291807;\n        border-top: 1px solid rgba(234, 179, 8, 0.3);\n      }\n      .btn-chron {\n        flex: 1;\n        background: #eab30822;\n        border: 1px solid #eab30866;\n        border-radius: 4px;\n        color: #fde047;\n        font-size: 9px;\n        font-weight: 800;\n        padding: 6px 8px;\n        cursor: pointer;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .btn-chron:hover {\n        background: #eab308;\n        color: #1a0f05;\n      }\n      .chron-stream {\n        padding: 8px 14px;\n        background: #0d0702;\n        font-family: 'JetBrains Mono', monospace;\n        font-size: 10px;\n        color: #fef08a;\n        max-height: 80px;\n        overflow-y: auto;\n        white-space: pre-wrap;\n      }\n    ";
    const body = ((self) => `
      <div class="chron-top">
        <div class="chron-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <h3>[CHRONOS//CRON]</h3>
        </div>
        <span style="font-size: 9px; color: #d97706; font-weight: 800;">HOROLOGY</span>
      </div>
      <div class="gears-deck">
        <div class="gear-box">
          <svg class="gear-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
          <span class="task-count">PRECISION GEARWORK</span>
        </div>
        <span style="font-size: 10px; color: #d97706; font-family: 'JetBrains Mono', monospace; font-weight: 800;">CRON ENGINE ACTIVE</span>
      </div>
      <div class="chron-actions">
        <button class="btn-chron" data-cmd="list">SCHEDULED INVENTORY</button>
      </div>
      <div class="chron-stream">${self.output || 'Horological task automator running.'}</div>
    `)(this);
    root.innerHTML = '<style>' + styles + '</style>' + body;

    
      root.querySelector('.btn-chron').addEventListener('click', () => {
        this.execute('list', []);
      });
    
  }
}

if (!customElements.get('tr-user-automations-card')) {
  customElements.define('tr-user-automations-card', UserAutomationsCard);
}
