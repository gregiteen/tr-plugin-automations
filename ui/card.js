/**
 * Chronos Automations — Scheduled Plugin Tasks & Cron Monitor
 * Bespoke Animated Web Component Card Face with Live Chronos Dial Visualizer.
 *
 * Zero emojis, authentic commercial brand identity, touch-first ergonomics (>=44px).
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
    this.initClockAnimation();
  }

  async execute(action, args = []) {
    const out = this.shadowRoot.querySelector('#card-out');
    const badge = this.shadowRoot.querySelector('#status-badge');
    if (out) out.textContent = `[CHRONOS SCHEDULER] Reading ${action.toUpperCase()}...`;
    if (badge) badge.textContent = 'QUERYING';
    this.executing = true;

    try {
      const res = await this.host?.run(action, args);
      let text = '';
      if (typeof res === 'object') {
        text = res.output || JSON.stringify(res, null, 2);
      } else {
        text = String(res || 'Execution completed without output.');
      }
      if (out) out.textContent = text.trim();
      if (badge) badge.textContent = 'SCHEDULED';
    } catch (err) {
      if (out) out.textContent = `[CHRONOS ERROR] ${err.message}`;
      if (badge) badge.textContent = 'STANDBY';
    } finally {
      this.executing = false;
    }
  }

  initClockAnimation() {
    const canvas = this.shadowRoot.querySelector('#clock-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let sec = 0;
    const draw = () => {
      if (!this.isConnected) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = 24;

      // Clock perimeter
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Hour ticks
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const x1 = cx + Math.cos(a) * (r - 4);
        const y1 = cy + Math.sin(a) * (r - 4);
        const x2 = cx + Math.cos(a) * r;
        const y2 = cy + Math.sin(a) * r;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Sweeping hand
      const handAngle = (sec * 0.05) % (Math.PI * 2);
      const hx = cx + Math.cos(handAngle) * (r - 6);
      const hy = cy + Math.sin(handAngle) * (r - 6);
      ctx.strokeStyle = this.executing ? '#f43f5e' : '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Hand tip node
      ctx.fillStyle = '#bae6fd';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      sec += this.executing ? 2.5 : 1;
      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          background: #08101a;
          color: #e0f2fe;
          border-radius: 8px;
          border: 1px solid rgba(56, 189, 248, 0.35);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
          padding: 18px;
          box-sizing: border-box;
          overflow: hidden;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 14px;
        }
        .brand-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .title {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #bae6fd;
          margin: 0;
        }
        .subtitle {
          font-size: 11px;
          color: #38bdf8;
          letter-spacing: 0.02em;
          margin: 0;
        }
        .badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #38bdf8;
          background: rgba(56, 189, 248, 0.12);
          border: 1px solid rgba(56, 189, 248, 0.3);
          border-radius: 4px;
          padding: 4px 8px;
        }
        .visual-display {
          position: relative;
          background: #02070d;
          border: 1px solid rgba(56, 189, 248, 0.2);
          border-radius: 6px;
          margin-bottom: 14px;
          overflow: hidden;
        }
        canvas {
          display: block;
          width: 100%;
          height: 64px;
        }
        .telemetry-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 10px;
          background: rgba(255, 255, 255, 0.03);
          border-top: 1px solid rgba(56, 189, 248, 0.15);
          font-family: monospace;
          font-size: 11px;
          color: #7dd3fc;
        }
        .actions-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 8px;
          margin-bottom: 12px;
        }
        .touch-btn {
          min-height: 44px;
          min-width: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(56, 189, 248, 0.08);
          border: 1px solid rgba(56, 189, 248, 0.25);
          color: #bae6fd;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
          padding: 6px 8px;
          text-align: center;
        }
        .touch-btn:hover {
          background: rgba(56, 189, 248, 0.18);
          border-color: rgba(56, 189, 248, 0.5);
        }
        .touch-btn:active {
          transform: translateY(1px);
        }
        .output-box {
          background: #010408;
          border: 1px solid rgba(56, 189, 248, 0.2);
          border-radius: 6px;
          padding: 8px 10px;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          line-height: 1.45;
          color: #38bdf8;
          min-height: 48px;
          max-height: 85px;
          overflow-y: auto;
          white-space: pre-wrap;
          word-break: break-word;
        }
      </style>

      <div class="header">
        <div class="brand-meta">
          <h2 class="title">Chronos Automations</h2>
          <p class="subtitle">Scheduled Plugin Tasks & Cron Monitor</p>
        </div>
        <div id="status-badge" class="badge">READY</div>
      </div>

      <div class="visual-display">
        <canvas id="clock-canvas" width="340" height="64"></canvas>
        <div class="telemetry-row">
          <span>Cron: Active</span>
          <span>Placement: Mesh-Wide</span>
        </div>
      </div>

      <div class="actions-grid">
        <button id="btn-list" class="touch-btn" type="button">Scheduled Tasks</button>
      </div>

      <div id="card-out" class="output-box">Cron task dispatcher online. Select scheduled tasks to inspect registered daemon jobs.</div>
    `;

    this.shadowRoot.querySelector('#btn-list')?.addEventListener('click', () => {
      this.execute('list');
    });
  }
}

if (!customElements.get('tr-user-automations-card')) {
  customElements.define('tr-user-automations-card', ChronosAutomationsCard);
}
