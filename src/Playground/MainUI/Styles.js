const registeredBlocks = new Set();

const BASE_LIGHT_THEME_CSS = `
  :root {
    --pg-bg-app: #f1f5f9;
    --pg-bg-surface: #ffffff;
    --pg-bg-subtle: #f8fafc;
    --pg-bg-hover: #eff6ff;
    --pg-border: #e2e8f0;
    --pg-border-strong: #cbd5e1;
    --pg-text-primary: #0f172a;
    --pg-text-secondary: #475569;
    --pg-text-muted: #94a3b8;
    --pg-accent: #2563eb;
    --pg-accent-hover: #1d4ed8;
    --pg-accent-soft: #eff6ff;
    --pg-success: #059669;
    --pg-warning: #d97706;
    --pg-danger: #dc2626;
    --pg-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
    --pg-radius-sm: 6px;
    --pg-radius-md: 8px;
    --pg-font-sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --pg-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  #playground-root {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--pg-bg-app);
    color: var(--pg-text-primary);
    font-family: var(--pg-font-sans);
    font-size: 13px;
    line-height: 1.45;
  }

  .pg-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 30px;
    padding: 0 10px;
    border: 1px solid var(--pg-border-strong);
    border-radius: var(--pg-radius-sm);
    background: var(--pg-bg-surface);
    color: var(--pg-text-primary);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
  }

  .pg-btn:hover {
    background: var(--pg-bg-subtle);
    border-color: var(--pg-accent);
  }

  .pg-btn:focus-visible {
    outline: 2px solid var(--pg-accent);
    outline-offset: 1px;
  }

  .pg-btn-primary {
    background: var(--pg-accent);
    border-color: var(--pg-accent);
    color: #ffffff;
  }

  .pg-btn-primary:hover {
    background: var(--pg-accent-hover);
    border-color: var(--pg-accent-hover);
  }

  #playground-root *::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  #playground-root *::-webkit-scrollbar-track {
    background: transparent;
  }

  #playground-root *::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }

  #playground-root *::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`;

export const Styles = {
  getStyleElement() {
    let styleEl = document.head.querySelector("style");
    if (!styleEl) {
      styleEl = document.createElement("style");
      document.head.appendChild(styleEl);
    }
    return styleEl;
  },

  register(id, cssText) {
    if (!id || registeredBlocks.has(id)) {
      return;
    }
    registeredBlocks.add(id);
    const styleEl = this.getStyleElement();
    styleEl.appendChild(document.createTextNode(`\n/* [Playground:${id}] */\n${cssText}`));
  },

  init() {
    this.register("base-light-theme", BASE_LIGHT_THEME_CSS);
  }
};
