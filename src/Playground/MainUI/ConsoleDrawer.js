const ICONS = {
  terminal: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
  code: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  chevronDown: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  chevronUp: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

class ConsoleDrawer {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.container = null;
    this.dom = {};
    this.activeTab = "console"; // "console" | "code"
    this.collapsed = false;
    this.logs = [];
    this.compiledPreview = "// No compiled output yet.";
  }

  mount(container) {
    if (!container) return this;
    this.container = container;

    container.innerHTML = `
      <section class="glb-ide-bottom">
        <div class="glb-ide-bottom-bar">
          <div class="glb-ide-bottom-tabs">
            <button type="button" class="glb-ide-dock-tab active" data-tab="console">
              ${ICONS.terminal}
              <span>Console</span>
            </button>
            <button type="button" class="glb-ide-dock-tab" data-tab="code">
              ${ICONS.code}
              <span>Compiled Output</span>
            </button>
          </div>
          <div class="glb-ide-bottom-actions">
            <button type="button" class="glb-ide-mini-icon" data-ref="btnClear" title="Clear Console">
              ${ICONS.trash}
            </button>
            <button type="button" class="glb-ide-mini-icon" data-ref="btnToggle" title="Collapse / Expand Drawer">
              ${ICONS.chevronDown}
            </button>
          </div>
        </div>
        <div class="glb-ide-bottom-content" data-ref="content"></div>
      </section>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    this.container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.tab;
        if (this.collapsed) {
          this.collapsed = false;
          this.callbacks.onToggleCollapse?.(this.collapsed);
        }
        this.render();
      });
    });

    this.dom.btnClear.addEventListener("click", () => {
      this.logs = [];
      this.render();
    });

    this.dom.btnToggle.addEventListener("click", () => {
      this.collapsed = !this.collapsed;
      this.callbacks.onToggleCollapse?.(this.collapsed);
      this.render();
    });

    this.render();
    return this;
  }

  log(message, level = "info") {
    const time = new Date().toLocaleTimeString([], {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    this.logs.push({ time, level, message: String(message) });
    if (this.logs.length > 250) this.logs.shift();
    if (this.activeTab === "console") this.render();
  }

  setCompiledOutput(text) {
    this.compiledPreview = text || "// No compiled output.";
    if (this.activeTab === "code") this.render();
  }

  render() {
    if (!this.container || !this.dom.content) return;

    this.container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === this.activeTab);
    });

    this.dom.btnToggle.innerHTML = this.collapsed ? ICONS.chevronUp : ICONS.chevronDown;
    this.dom.btnClear.hidden = this.activeTab !== "console";

    if (this.activeTab === "console") {
      if (this.logs.length === 0) {
        this.dom.content.innerHTML = `<div class="glb-ide-empty">Console ready.</div>`;
        return;
      }
      this.dom.content.innerHTML = this.logs
        .map(
          (entry) =>
            `<div class="glb-ide-log-line is-${entry.level}"><span class="glb-ide-log-time">[${entry.time}]</span> ${escapeHtml(entry.message)}</div>`
        )
        .join("");
      this.dom.content.scrollTop = this.dom.content.scrollHeight;
    } else {
      this.dom.content.innerHTML = `<pre class="glb-ide-code-pre">${escapeHtml(this.compiledPreview)}</pre>`;
    }
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }
}

export { ConsoleDrawer };
