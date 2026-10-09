class UserAutomationsElement extends HTMLElement {
  connectedCallback() {
    this.root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    this.renderMessage('Checking mesh automations…');
    this.load();
  }

  renderMessage(message) {
    this.root.replaceChildren();
    const p = document.createElement('p');
    p.textContent = message;
    this.root.append(p);
  }

  async load() {
    try {
      const response = await fetch('/api/plugins/user-automations/run', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subcommand: 'list', args: [] }),
      });
      if (!response.ok) throw new Error(`Inventory request failed (${response.status})`);
      const result = await response.json();
      if (!result.success) throw new Error(result.error || result.output || 'Inventory command failed');
      const data = JSON.parse(result.output);
      this.renderNodes(data.nodes || [], data.checked_at);
    } catch (error) {
      this.renderMessage(error.message || 'Automation inventory unavailable.');
    }
  }

  renderNodes(nodes, checkedAt) {
    this.root.replaceChildren();
    const style = document.createElement('style');
    style.textContent = `
      :host { display:block; color:var(--color-text); }
      section { border:1px solid var(--color-border); border-radius:var(--radius-md); background:var(--color-surface); padding:var(--spacing-md); margin:0 0 var(--spacing-md); }
      h2 { font-size:1rem; margin:0 0 .35rem; } h3 { font-size:.9rem; margin:0 0 .25rem; }
      p { margin:.3rem 0; color:var(--color-text-secondary); }
      ul { list-style:none; margin:.5rem 0 0; padding:0; display:grid; gap:.5rem; }
      li { border-top:1px solid var(--color-border); padding:.6rem 0 0; }
      code { overflow-wrap:anywhere; } .ok { color:var(--color-success); } .bad { color:var(--color-error); }
    `;
    this.root.append(style);
    const intro = document.createElement('p');
    intro.textContent = `Installed user automations across the mesh${checkedAt ? ` · checked ${new Date(checkedAt).toLocaleString()}` : ''}. Operating system maintenance jobs are excluded.`;
    this.root.append(intro);
    if (!nodes.length) {
      const p = document.createElement('p'); p.textContent = 'No mesh nodes were reported.'; this.root.append(p); return;
    }
    for (const node of nodes) {
      const section = document.createElement('section');
      const heading = document.createElement('h2'); heading.textContent = node.hostname || node.ip || 'Unknown node'; section.append(heading);
      const status = document.createElement('p');
      status.className = node.status === 'ok' ? 'ok' : 'bad';
      status.textContent = node.status === 'ok' ? 'Available' : `Unavailable: ${String(node.status || 'unknown').replaceAll('_', ' ')}${node.error ? ` · ${node.error}` : ''}`;
      section.append(status);
      if (node.status === 'ok') {
        const tasks = Array.isArray(node.automations) ? node.automations : [];
        if (!tasks.length) {
          const p = document.createElement('p'); p.textContent = 'No installed user automations on this node.'; section.append(p);
        } else {
          const list = document.createElement('ul');
          for (const task of tasks) {
            const item = document.createElement('li');
            const title = document.createElement('h3'); title.textContent = `${task.plugin_name || task.plugin_id} · ${task.command}`; item.append(title);
            const intent = document.createElement('p'); intent.textContent = task.intent || 'No intent recorded'; item.append(intent);
            const schedule = document.createElement('p'); schedule.textContent = `Schedule: ${task.schedule} · Last handled slot: ${task.last_handled_slot || 'none recorded'}`; item.append(schedule);
            if (task.valid === false) { const warning = document.createElement('p'); warning.className = 'bad'; warning.textContent = 'Plugin manifest invalid'; item.append(warning); }
            list.append(item);
          }
          section.append(list);
        }
      }
      this.root.append(section);
    }
  }
}

if (!customElements.get('tr-user-automations')) customElements.define('tr-user-automations', UserAutomationsElement);
