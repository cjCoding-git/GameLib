import { Styles } from "./Styles.js";
import { CustomSelect } from "./CustomSelect.js";

const PROJECT_SETTINGS_CSS = `
  .pg-settings-root {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--pg-bg-subtle, #f8fafc);
    color: var(--pg-text-primary, #0f172a);
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }

  .pg-settings-root .pg-btn {
    height: 32px;
    padding: 0 12px;
    border-radius: var(--pg-radius-sm, 6px);
    border: 1px solid var(--pg-border-strong, #cbd5e1);
    background: var(--pg-bg-surface, #ffffff);
    color: var(--pg-text-primary, #0f172a);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    transition: border-color 0.12s ease, background-color 0.12s ease;
  }

  .pg-settings-root .pg-btn:hover:not(:disabled) {
    border-color: var(--pg-accent, #2563eb);
    background: var(--pg-bg-subtle, #f8fafc);
  }

  .pg-settings-root .pg-btn:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .pg-settings-root .pg-btn-primary {
    background: var(--pg-accent, #2563eb);
    border-color: var(--pg-accent, #2563eb);
    color: #ffffff;
  }

  .pg-settings-root .pg-btn-primary:hover:not(:disabled) {
    background: #1d4ed8;
    border-color: #1d4ed8;
  }

  .pg-settings-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px 24px;
    background: var(--pg-bg-surface, #ffffff);
    border-bottom: 1px solid var(--pg-border, #e2e8f0);
    flex-shrink: 0;
  }

  .pg-settings-heading-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .pg-settings-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .pg-settings-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: var(--pg-text-primary, #0f172a);
  }

  .pg-settings-subtitle {
    margin: 0;
    font-size: 12px;
    color: var(--pg-text-secondary, #475569);
  }

  .pg-settings-dirty-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
  }

  .pg-settings-dirty-badge[hidden],
  .pg-settings-status[hidden],
  .pg-settings-error[hidden],
  .pg-settings-field-error[hidden] {
    display: none;
  }

  .pg-settings-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .pg-settings-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
  }

  .pg-settings-form {
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .pg-settings-status {
    padding: 10px 14px;
    border-radius: var(--pg-radius-sm, 6px);
    font-size: 12.5px;
    background: #ecfdf5;
    color: #047857;
    border: 1px solid #a7f3d0;
  }

  .pg-settings-error {
    padding: 10px 14px;
    border-radius: var(--pg-radius-sm, 6px);
    font-size: 12.5px;
    background: #fef2f2;
    color: var(--pg-danger, #dc2626);
    border: 1px solid #fecaca;
  }

  .pg-settings-card {
    background: var(--pg-bg-surface, #ffffff);
    border: 1px solid var(--pg-border, #e2e8f0);
    border-radius: var(--pg-radius-md, 10px);
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .pg-settings-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--pg-border, #e2e8f0);
  }

  .pg-settings-card-title {
    margin: 0;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pg-text-primary, #0f172a);
  }

  .pg-settings-card-desc {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--pg-text-secondary, #475569);
  }

  .pg-settings-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .pg-settings-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .pg-settings-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }

  .pg-settings-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .pg-settings-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--pg-text-primary, #0f172a);
  }

  .pg-settings-hint {
    font-size: 11px;
    color: var(--pg-text-secondary, #475569);
  }

  .pg-settings-input,
  .pg-settings-textarea,
  .pg-settings-select {
    width: 100%;
    padding: 0 10px;
    border: 1px solid var(--pg-border-strong, #cbd5e1);
    border-radius: var(--pg-radius-sm, 6px);
    background: var(--pg-bg-surface, #ffffff);
    color: var(--pg-text-primary, #0f172a);
    font-family: inherit;
    font-size: 13px;
    transition: border-color 0.12s ease, box-shadow 0.12s ease;
    box-sizing: border-box;
  }

  .pg-settings-input,
  .pg-settings-select {
    height: 34px;
  }

  .pg-settings-input:disabled {
    opacity: 0.55;
    background: var(--pg-bg-subtle, #f8fafc);
    cursor: not-allowed;
  }

  .pg-settings-textarea {
    min-height: 78px;
    padding: 8px 10px;
    resize: vertical;
    line-height: 1.45;
  }

  .pg-settings-input:focus,
  .pg-settings-textarea:focus,
  .pg-settings-select:focus {
    outline: none;
    border-color: var(--pg-accent, #2563eb);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
  }

  .pg-settings-input.is-invalid {
    border-color: var(--pg-danger, #dc2626);
  }

  .pg-settings-field-error {
    margin: 0;
    font-size: 11.5px;
    color: var(--pg-danger, #dc2626);
  }

  .pg-settings-meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding-top: 4px;
  }

  .pg-settings-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: var(--pg-radius-sm, 6px);
    background: var(--pg-bg-subtle, #f8fafc);
    border: 1px solid var(--pg-border, #e2e8f0);
    font-size: 11.5px;
    color: var(--pg-text-secondary, #475569);
  }

  .pg-settings-chip strong {
    color: var(--pg-text-primary, #0f172a);
    font-weight: 600;
  }

  .pg-settings-toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 10px 12px;
    border: 1px solid var(--pg-border, #e2e8f0);
    border-radius: var(--pg-radius-sm, 6px);
    background: var(--pg-bg-subtle, #f8fafc);
  }

  .pg-settings-toggle-row.is-disabled {
    opacity: 0.65;
  }

  .pg-settings-toggle-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .pg-settings-toggle-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .pg-settings-toggle-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--pg-text-primary, #0f172a);
  }

  .pg-settings-dialect-pill {
    font-size: 10.5px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--pg-accent-soft, #eff6ff);
    color: var(--pg-accent, #2563eb);
    border: 1px solid var(--pg-border-strong, #cbd5e1);
  }

  .pg-settings-toggle-desc {
    margin: 0;
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--pg-text-secondary, #475569);
  }

  .pg-settings-switch {
    position: relative;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    cursor: pointer;
  }

  .pg-settings-switch.is-disabled {
    cursor: not-allowed;
  }

  .pg-settings-switch-input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }

  .pg-settings-switch-track {
    width: 40px;
    height: 22px;
    border-radius: 999px;
    background: var(--pg-border-strong, #cbd5e1);
    position: relative;
    transition: background-color 0.14s ease;
  }

  .pg-settings-switch-track::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25);
    transition: transform 0.14s ease;
  }

  .pg-settings-switch-input:checked + .pg-settings-switch-track {
    background: var(--pg-accent, #2563eb);
  }

  .pg-settings-switch-input:checked + .pg-settings-switch-track::after {
    transform: translateX(18px);
  }

  .pg-settings-switch-input:focus-visible + .pg-settings-switch-track {
    outline: 2px solid var(--pg-accent, #2563eb);
    outline-offset: 2px;
  }

  .pg-settings-color-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .pg-settings-color-swatch {
    width: 36px;
    height: 34px;
    padding: 2px;
    border: 1px solid var(--pg-border-strong, #cbd5e1);
    border-radius: var(--pg-radius-sm, 6px);
    background: var(--pg-bg-surface, #ffffff);
    cursor: pointer;
    flex-shrink: 0;
  }

  .pg-settings-empty {
    max-width: 520px;
    margin: 48px auto;
    padding: 28px;
    text-align: center;
    background: var(--pg-bg-surface, #ffffff);
    border: 1px solid var(--pg-border, #e2e8f0);
    border-radius: var(--pg-radius-md, 10px);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .pg-settings-empty h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
  }

  .pg-settings-empty p {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.5;
    color: var(--pg-text-secondary, #475569);
  }

  @media (max-width: 680px) {
    .pg-settings-scroll {
      padding: 14px;
    }

    .pg-settings-grid-2,
    .pg-settings-grid-3 {
      grid-template-columns: 1fr;
    }
  }
`;

const DEFAULT_VIEWPORT_SETTINGS = Object.freeze({
  webgl2: true,
  antialias: true,
  preserveDrawingBuffer: false,
  backgroundColor: "#000000",
  pixelRatio: 1,
  width: 1280,
  height: 720,
  targetFps: 60,
  autoPauseOnBlur: true
});

function createSvgIcon(paths, size = 14) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  for (const d of paths) {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }
  return svg;
}

function clampInt(val, min, max, fallback) {
  if (val === "" || val === null || val === undefined) return fallback;
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function toFiniteNum(val, fallback) {
  if (val === "" || val === null || val === undefined) return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeHex(val, fallback = DEFAULT_VIEWPORT_SETTINGS.backgroundColor) {
  const str = String(val || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(str)) return str.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(str)) {
    const r = str[1];
    const g = str[2];
    const b = str[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

function getProjectGLSLVersion(project) {
  return project?.config?.viewport?.webgl2 !== false ? 300 : 100;
}

function readProjectState(project) {
  const meta = project?.metadata || {};
  const vp = project?.config?.viewport || {};
  const phys = project?.config?.physics || {};
  const is2D = project?.engineType === "2d";

  return {
    name: String(meta.name || ""),
    description: String(meta.description || ""),
    author: String(meta.author || ""),
    version: String(meta.version || "0.1.0"),
    tags: Array.isArray(meta.tags) ? meta.tags.join(", ") : "",
    webgl2: vp.webgl2 !== false,
    antialias: vp.antialias !== false,
    preserveDrawingBuffer: Boolean(vp.preserveDrawingBuffer),
    backgroundColor: normalizeHex(vp.backgroundColor, DEFAULT_VIEWPORT_SETTINGS.backgroundColor),
    pixelRatio: String(vp.pixelRatio ?? DEFAULT_VIEWPORT_SETTINGS.pixelRatio),
    width: clampInt(vp.width, 128, 4096, DEFAULT_VIEWPORT_SETTINGS.width),
    height: clampInt(vp.height, 128, 4096, DEFAULT_VIEWPORT_SETTINGS.height),
    targetFps: String(vp.targetFps ?? DEFAULT_VIEWPORT_SETTINGS.targetFps),
    autoPauseOnBlur: vp.autoPauseOnBlur !== false,
    physicsEnabled: phys.enabled !== false,
    gravityX: toFiniteNum(phys.gravity?.x, 0),
    gravityY: toFiniteNum(phys.gravity?.y, is2D ? 9.81 : -9.81),
    gravityZ: toFiniteNum(phys.gravity?.z, 0)
  };
}

class ProjectSettings {
  #container = null;
  #rootEl = null;
  #project = null;
  #snapshot = null;
  #draft = null;
  #autoSave = true;
  #isSaving = false;
  #selects = [];
  #dom = {};
  #statusTimer = null;
  #handleKeyDown = null;

  #onSave = null;
  #onChange = null;
  #onBack = null;

  constructor(options = {}) {
    this.#project = options.project || null;
    this.#autoSave = options.autoSave !== false;
    this.#onSave = typeof options.onSave === "function" ? options.onSave : null;
    this.#onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.#onBack = typeof options.onBack === "function" ? options.onBack : null;
  }

  mount(container) {
    if (!container) return this;
    Styles.register("project-settings", PROJECT_SETTINGS_CSS);
    this.destroy();

    this.#container = container;
    this.#syncStateFromProject();
    this.#render();
    this.#bindGlobalKeys();
    return this;
  }

  setProject(project) {
    this.#project = project || null;
    if (!this.#container) return;
    this.#syncStateFromProject();
    this.#render();
  }

  syncExternalName(name) {
    if (!this.#draft || !this.#snapshot) return;
    const next = String(name || "");
    this.#draft.name = next;
    this.#snapshot.name = next;
    if (this.#dom.nameInput && document.activeElement !== this.#dom.nameInput) {
      this.#dom.nameInput.value = next;
    }
    if (next.trim()) this.#setNameError("");
    this.#syncActionState();
  }

  refresh() {
    if (!this.#container || !this.#project) return;
    if (!this.isDirty()) {
      this.#syncStateFromProject();
      this.#populateFields();
    }
    this.#syncActionState();
  }

  isDirty() {
    if (!this.#snapshot || !this.#draft) return false;
    return JSON.stringify(this.#snapshot) !== JSON.stringify(this.#draft);
  }

  getGLSLVersion() {
    return this.#draft?.webgl2 !== false ? 300 : 100;
  }

  flush() {
    if (!this.#project || !this.#draft) {
      return { ok: false, changed: false, error: "No active project." };
    }
    const isPure =
      typeof this.#project.isPure === "function"
        ? this.#project.isPure()
        : this.#project.config?.projectType === "pure";
    if (isPure) {
      return { ok: false, changed: false, error: "Project settings are disabled for Pure projects." };
    }

    const name = this.#draft.name.trim();
    if (!name) {
      this.#setNameError("Project name cannot be empty.");
      this.#dom.nameInput?.focus();
      return { ok: false, changed: false, error: "Project name cannot be empty." };
    }

    const is2D = this.#project.engineType === "2d";
    const changed = this.isDirty();
    const width = clampInt(this.#draft.width, 128, 4096, DEFAULT_VIEWPORT_SETTINGS.width);
    const height = clampInt(this.#draft.height, 128, 4096, DEFAULT_VIEWPORT_SETTINGS.height);
    const bgHex = normalizeHex(this.#draft.backgroundColor, DEFAULT_VIEWPORT_SETTINGS.backgroundColor);
    const parsedTags = this.#draft.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const gravityX = toFiniteNum(this.#draft.gravityX, 0);
    const gravityY = toFiniteNum(this.#draft.gravityY, is2D ? 9.81 : -9.81);
    const gravityZ = is2D ? 0 : toFiniteNum(this.#draft.gravityZ, 0);

    this.#draft.name = name;
    this.#draft.description = this.#draft.description.trim();
    this.#draft.author = this.#draft.author.trim();
    this.#draft.version = this.#draft.version.trim() || "0.1.0";
    this.#draft.tags = parsedTags.join(", ");
    this.#draft.width = width;
    this.#draft.height = height;
    this.#draft.backgroundColor = bgHex;
    this.#draft.gravityX = gravityX;
    this.#draft.gravityY = gravityY;
    this.#draft.gravityZ = gravityZ;

    this.#project.metadata = {
      ...(this.#project.metadata || {}),
      name: this.#draft.name,
      description: this.#draft.description,
      author: this.#draft.author,
      version: this.#draft.version,
      tags: parsedTags,
      updatedAt: Date.now()
    };

    const pixelRatioValue =
      this.#draft.pixelRatio === "auto"
        ? "auto"
        : Number(this.#draft.pixelRatio) || DEFAULT_VIEWPORT_SETTINGS.pixelRatio;
    const targetFpsValue = Number(this.#draft.targetFps);

    this.#project.config = {
      ...(this.#project.config || {}),
      viewport: {
        ...(this.#project.config?.viewport || {}),
        webgl2: Boolean(this.#draft.webgl2),
        width,
        height,
        backgroundColor: bgHex,
        pixelRatio: pixelRatioValue,
        antialias: Boolean(this.#draft.antialias),
        preserveDrawingBuffer: Boolean(this.#draft.preserveDrawingBuffer),
        targetFps: Number.isFinite(targetFpsValue) ? targetFpsValue : DEFAULT_VIEWPORT_SETTINGS.targetFps,
        autoPauseOnBlur: Boolean(this.#draft.autoPauseOnBlur)
      },
      physics: {
        ...(this.#project.config?.physics || {}),
        enabled: Boolean(this.#draft.physicsEnabled),
        gravity: { x: gravityX, y: gravityY, z: gravityZ }
      }
    };

    this.#snapshot = { ...this.#draft };
    this.#populateFields();
    this.#syncActionState();
    return { ok: true, changed, error: null };
  }

  destroy() {
    if (this.#handleKeyDown) {
      document.removeEventListener("keydown", this.#handleKeyDown);
      this.#handleKeyDown = null;
    }
    if (this.#statusTimer) {
      clearTimeout(this.#statusTimer);
      this.#statusTimer = null;
    }
    for (const sel of this.#selects) {
      sel?._customSelect?.destroy();
    }
    this.#selects = [];
    if (this.#rootEl) {
      this.#rootEl.remove();
      this.#rootEl = null;
    }
    this.#dom = {};
    this.#container = null;
  }

  #syncStateFromProject() {
    const state = readProjectState(this.#project);
    this.#snapshot = { ...state };
    this.#draft = { ...state };
  }

  #bindGlobalKeys() {
    this.#handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        if (!this.#rootEl) return;
        const active = document.activeElement;
        if (active && active !== document.body && !this.#container?.contains(active)) return;
        event.preventDefault();
        if (!this.#isSaving) {
          void this.#handleSave();
        }
      }
    };
    document.addEventListener("keydown", this.#handleKeyDown);
  }

  #render() {
    for (const sel of this.#selects) {
      sel?._customSelect?.destroy();
    }
    this.#selects = [];
    this.#container.innerHTML = "";
    this.#dom = {};

    const root = document.createElement("div");
    root.className = "pg-settings-root";
    this.#rootEl = root;

    const isPure =
      typeof this.#project?.isPure === "function"
        ? this.#project.isPure()
        : this.#project?.config?.projectType === "pure";
    const is2D = this.#project?.engineType === "2d";

    if (!this.#project || isPure) {
      const empty = document.createElement("div");
      empty.className = "pg-settings-empty";

      const h3 = document.createElement("h3");
      h3.textContent = isPure ? "Project Settings Unavailable" : "No Project Loaded";

      const p = document.createElement("p");
      p.textContent = isPure
        ? "Pure projects manage rendering and canvas setup directly in main.js. Open a standard 2D or 3D project to configure project settings."
        : "Select or create a project to edit its settings.";

      empty.append(h3, p);

      if (this.#onBack) {
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "pg-btn pg-btn-primary";
        backBtn.textContent = "Back to Editor";
        backBtn.addEventListener("click", () => this.#onBack?.());
        empty.appendChild(backBtn);
      }

      root.appendChild(empty);
      this.#container.appendChild(root);
      return;
    }

    // Top Bar
    const topbar = document.createElement("div");
    topbar.className = "pg-settings-topbar";

    const headingWrap = document.createElement("div");
    headingWrap.className = "pg-settings-heading-wrap";

    const titleRow = document.createElement("div");
    titleRow.className = "pg-settings-title-row";

    const title = document.createElement("h2");
    title.className = "pg-settings-title";
    title.textContent = "Project Settings";

    const dirtyBadge = document.createElement("span");
    dirtyBadge.className = "pg-settings-dirty-badge";
    dirtyBadge.textContent = "Unsaved changes";
    dirtyBadge.hidden = true;
    this.#dom.dirtyBadge = dirtyBadge;

    titleRow.append(title, dirtyBadge);

    const subtitle = document.createElement("p");
    subtitle.className = "pg-settings-subtitle";
    subtitle.textContent = "Rename your project, edit metadata, and configure rendering and physics defaults.";

    headingWrap.append(titleRow, subtitle);

    const actions = document.createElement("div");
    actions.className = "pg-settings-actions";

    if (this.#onBack) {
      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "pg-btn";
      backBtn.append(createSvgIcon(["M15 18L9 12L15 6"], 14), document.createTextNode("Back"));
      backBtn.addEventListener("click", () => this.#onBack?.());
      actions.appendChild(backBtn);
    }

    const revertBtn = document.createElement("button");
    revertBtn.type = "button";
    revertBtn.className = "pg-btn";
    revertBtn.textContent = "Revert";
    revertBtn.addEventListener("click", () => this.#handleRevert());
    this.#dom.revertBtn = revertBtn;

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "pg-btn pg-btn-primary";
    saveBtn.textContent = "Save Settings";
    saveBtn.addEventListener("click", () => void this.#handleSave());
    this.#dom.saveBtn = saveBtn;

    actions.append(revertBtn, saveBtn);
    topbar.append(headingWrap, actions);

    // Scrollable Form Area
    const scroll = document.createElement("div");
    scroll.className = "pg-settings-scroll";

    const form = document.createElement("form");
    form.className = "pg-settings-form";
    form.noValidate = true;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      void this.#handleSave();
    });

    const statusBanner = document.createElement("div");
    statusBanner.className = "pg-settings-status";
    statusBanner.setAttribute("role", "status");
    statusBanner.hidden = true;
    this.#dom.statusBanner = statusBanner;

    const errorBanner = document.createElement("div");
    errorBanner.className = "pg-settings-error";
    errorBanner.setAttribute("role", "alert");
    errorBanner.hidden = true;
    this.#dom.errorBanner = errorBanner;

    form.append(
      statusBanner,
      errorBanner,
      this.#buildGeneralCard(is2D),
      this.#buildRenderingCard(is2D),
      this.#buildDisplayCard(),
      this.#buildPhysicsCard(is2D)
    );

    scroll.appendChild(form);
    root.append(topbar, scroll);
    this.#container.appendChild(root);

    this.#populateFields();
    CustomSelect.enhanceAll(root);
    this.#selects = Array.from(root.querySelectorAll("select"));
    this.#syncActionState();
  }

  #buildGeneralCard(is2D) {
    const card = this.#createCard("General", "Project identity and metadata shown on the start page.");

    const nameField = document.createElement("div");
    nameField.className = "pg-settings-field";
    const nameLabel = document.createElement("label");
    nameLabel.className = "pg-settings-label";
    nameLabel.htmlFor = "pg-settings-name";
    nameLabel.textContent = "Project Name";

    const nameInput = document.createElement("input");
    nameInput.id = "pg-settings-name";
    nameInput.type = "text";
    nameInput.className = "pg-settings-input";
    nameInput.maxLength = 80;
    nameInput.placeholder = "e.g. Space Runner";
    nameInput.addEventListener("input", () => {
      this.#draft.name = nameInput.value;
      if (nameInput.value.trim()) this.#setNameError("");
      this.#markDraftChanged();
    });
    this.#dom.nameInput = nameInput;

    const nameError = document.createElement("p");
    nameError.className = "pg-settings-field-error";
    nameError.hidden = true;
    this.#dom.nameError = nameError;

    nameField.append(nameLabel, nameInput, nameError);

    const descField = document.createElement("div");
    descField.className = "pg-settings-field";
    const descLabelRow = document.createElement("div");
    descLabelRow.className = "pg-settings-label-row";
    const descLabel = document.createElement("label");
    descLabel.className = "pg-settings-label";
    descLabel.htmlFor = "pg-settings-desc";
    descLabel.textContent = "Description";
    const descCount = document.createElement("span");
    descCount.className = "pg-settings-hint";
    this.#dom.descCount = descCount;
    descLabelRow.append(descLabel, descCount);

    const descInput = document.createElement("textarea");
    descInput.id = "pg-settings-desc";
    descInput.className = "pg-settings-textarea";
    descInput.maxLength = 500;
    descInput.placeholder = "Short summary of what this project does...";
    descInput.addEventListener("input", () => {
      this.#draft.description = descInput.value;
      this.#syncDescCount();
      this.#markDraftChanged();
    });
    this.#dom.descInput = descInput;
    descField.append(descLabelRow, descInput);

    const metaGrid = document.createElement("div");
    metaGrid.className = "pg-settings-grid-2";

    const authorField = document.createElement("div");
    authorField.className = "pg-settings-field";
    const authorLabel = document.createElement("label");
    authorLabel.className = "pg-settings-label";
    authorLabel.htmlFor = "pg-settings-author";
    authorLabel.textContent = "Author";
    const authorInput = document.createElement("input");
    authorInput.id = "pg-settings-author";
    authorInput.type = "text";
    authorInput.className = "pg-settings-input";
    authorInput.maxLength = 80;
    authorInput.placeholder = "Optional";
    authorInput.addEventListener("input", () => {
      this.#draft.author = authorInput.value;
      this.#markDraftChanged();
    });
    this.#dom.authorInput = authorInput;
    authorField.append(authorLabel, authorInput);

    const versionField = document.createElement("div");
    versionField.className = "pg-settings-field";
    const versionLabel = document.createElement("label");
    versionLabel.className = "pg-settings-label";
    versionLabel.htmlFor = "pg-settings-version";
    versionLabel.textContent = "Version";
    const versionInput = document.createElement("input");
    versionInput.id = "pg-settings-version";
    versionInput.type = "text";
    versionInput.className = "pg-settings-input";
    versionInput.maxLength = 32;
    versionInput.placeholder = "0.1.0";
    versionInput.addEventListener("input", () => {
      this.#draft.version = versionInput.value;
      this.#markDraftChanged();
    });
    this.#dom.versionInput = versionInput;
    versionField.append(versionLabel, versionInput);

    metaGrid.append(authorField, versionField);

    const tagsField = document.createElement("div");
    tagsField.className = "pg-settings-field";
    const tagsLabel = document.createElement("label");
    tagsLabel.className = "pg-settings-label";
    tagsLabel.htmlFor = "pg-settings-tags";
    tagsLabel.textContent = "Tags (comma-separated)";
    const tagsInput = document.createElement("input");
    tagsInput.id = "pg-settings-tags";
    tagsInput.type = "text";
    tagsInput.className = "pg-settings-input";
    tagsInput.maxLength = 160;
    tagsInput.placeholder = "e.g. arcade, prototype, multiplayer";
    tagsInput.addEventListener("input", () => {
      this.#draft.tags = tagsInput.value;
      this.#markDraftChanged();
    });
    this.#dom.tagsInput = tagsInput;
    tagsField.append(tagsLabel, tagsInput);

    const metaRow = document.createElement("div");
    metaRow.className = "pg-settings-meta-row";

    const modeLabel = this.#project.scriptingMode === "text" ? "Text Code" : "Visual Blocks";
    const updatedAt = this.#project.metadata?.updatedAt
      ? new Date(this.#project.metadata.updatedAt).toLocaleString()
      : "—";

    for (const [k, v] of [
      ["ID", this.#project.id],
      ["Engine", is2D ? "2D Engine" : "3D Engine"],
      ["Scripting", modeLabel],
      ["Last Saved", updatedAt]
    ]) {
      const chip = document.createElement("span");
      chip.className = "pg-settings-chip";
      chip.innerHTML = `${k}: <strong></strong>`;
      chip.querySelector("strong").textContent = String(v || "—");
      metaRow.appendChild(chip);
    }

    card.append(nameField, descField, metaGrid, tagsField, metaRow);
    return card;
  }

  #buildRenderingCard(is2D) {
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "pg-btn";
    resetBtn.textContent = "Reset Defaults";
    resetBtn.addEventListener("click", () => {
      this.#draft.webgl2 = DEFAULT_VIEWPORT_SETTINGS.webgl2;
      this.#draft.antialias = DEFAULT_VIEWPORT_SETTINGS.antialias;
      this.#draft.preserveDrawingBuffer = DEFAULT_VIEWPORT_SETTINGS.preserveDrawingBuffer;
      this.#draft.backgroundColor = DEFAULT_VIEWPORT_SETTINGS.backgroundColor;
      this.#draft.pixelRatio = String(DEFAULT_VIEWPORT_SETTINGS.pixelRatio);
      this.#populateFields();
      this.#markDraftChanged();
    });

    const card = this.#createCard(
      "Rendering & Graphics",
      "Control WebGL context creation, shader version targeting, and canvas appearance.",
      resetBtn
    );

    const webglRow = this.#createToggleRow({
      id: "pg-settings-webgl2",
      title: "Use WebGL 2",
      badgeText: () => (this.#draft.webgl2 ? "GLSL ES 3.00" : "GLSL ES 1.00"),
      description: is2D
        ? "Applies to 3D WebGL contexts. This 2D project uses the Canvas 2D renderer, so this setting is stored for compatibility only."
        : "Enabled by default. Targets WebGL 2 and GLSL 300 es for shaders and preview. Turn off to fall back to WebGL 1 / GLSL 100.",
      disabled: is2D,
      onToggle: (checked) => {
        this.#draft.webgl2 = checked;
        this.#syncDialectBadge();
        this.#markDraftChanged();
      }
    });
    this.#dom.webgl2Input = webglRow.input;
    this.#dom.webgl2Badge = webglRow.badge;

    const aaRow = this.#createToggleRow({
      id: "pg-settings-antialias",
      title: "Antialiasing",
      description: "Smooths jagged polygon edges when supported by the rendering context (stored in viewport config).",
      onToggle: (checked) => {
        this.#draft.antialias = checked;
        this.#markDraftChanged();
      }
    });
    this.#dom.antialiasInput = aaRow.input;

    const preserveRow = this.#createToggleRow({
      id: "pg-settings-preserve-buffer",
      title: "Preserve Drawing Buffer",
      description: "Keeps the previous frame available for screenshots or canvas reads when supported by the context.",
      disabled: is2D,
      onToggle: (checked) => {
        this.#draft.preserveDrawingBuffer = checked;
        this.#markDraftChanged();
      }
    });
    this.#dom.preserveBufferInput = preserveRow.input;

    const grid = document.createElement("div");
    grid.className = "pg-settings-grid-2";

    const colorField = document.createElement("div");
    colorField.className = "pg-settings-field";
    const colorLabel = document.createElement("label");
    colorLabel.className = "pg-settings-label";
    colorLabel.htmlFor = "pg-settings-bg-color-text";
    colorLabel.textContent = "Viewport Background Color";

    const colorWrap = document.createElement("div");
    colorWrap.className = "pg-settings-color-wrap";

    const colorSwatch = document.createElement("input");
    colorSwatch.type = "color";
    colorSwatch.className = "pg-settings-color-swatch";
    colorSwatch.setAttribute("aria-label", "Pick viewport background color");

    const colorText = document.createElement("input");
    colorText.id = "pg-settings-bg-color-text";
    colorText.type = "text";
    colorText.className = "pg-settings-input";
    colorText.maxLength = 7;
    colorText.spellcheck = false;
    colorText.placeholder = "#000000";

    colorSwatch.addEventListener("input", () => {
      this.#draft.backgroundColor = colorSwatch.value.toLowerCase();
      colorText.value = this.#draft.backgroundColor;
      this.#markDraftChanged();
    });

    colorText.addEventListener("input", () => {
      const val = colorText.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(val)) {
        this.#draft.backgroundColor = val.toLowerCase();
        colorSwatch.value = this.#draft.backgroundColor;
        this.#markDraftChanged();
      }
    });

    colorText.addEventListener("blur", () => {
      const normalized = normalizeHex(colorText.value, this.#draft.backgroundColor);
      this.#draft.backgroundColor = normalized;
      colorText.value = normalized;
      colorSwatch.value = normalized;
      this.#markDraftChanged();
    });

    this.#dom.bgColorSwatch = colorSwatch;
    this.#dom.bgColorText = colorText;
    colorWrap.append(colorSwatch, colorText);
    colorField.append(colorLabel, colorWrap);

    const dprField = document.createElement("div");
    dprField.className = "pg-settings-field";
    const dprLabel = document.createElement("label");
    dprLabel.className = "pg-settings-label";
    dprLabel.htmlFor = "pg-settings-dpr";
    dprLabel.textContent = "Pixel Ratio";

    const dprSelect = document.createElement("select");
    dprSelect.id = "pg-settings-dpr";
    dprSelect.className = "pg-settings-select";
    for (const [value, label] of [
      ["1", "1x (Default)"],
      ["1.5", "1.5x (Balanced)"],
      ["2", "2x (Sharp)"],
      ["auto", "Auto (Device Default)"]
    ]) {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = label;
      dprSelect.appendChild(opt);
    }
    dprSelect.addEventListener("change", () => {
      this.#draft.pixelRatio = dprSelect.value;
      this.#markDraftChanged();
    });
    this.#dom.dprSelect = dprSelect;
    dprField.append(dprLabel, dprSelect);

    grid.append(colorField, dprField);
    card.append(webglRow.el, aaRow.el, preserveRow.el, grid);
    return card;
  }

  #buildDisplayCard() {
    const card = this.#createCard(
      "Display & Runtime",
      "Default launch dimensions and loop behavior when running your project."
    );

    const grid = document.createElement("div");
    grid.className = "pg-settings-grid-2";

    const widthField = document.createElement("div");
    widthField.className = "pg-settings-field";
    const widthLabel = document.createElement("label");
    widthLabel.className = "pg-settings-label";
    widthLabel.htmlFor = "pg-settings-width";
    widthLabel.textContent = "Default Canvas Width (px)";
    const widthInput = document.createElement("input");
    widthInput.id = "pg-settings-width";
    widthInput.type = "number";
    widthInput.min = "128";
    widthInput.max = "4096";
    widthInput.step = "1";
    widthInput.className = "pg-settings-input";
    widthInput.addEventListener("input", () => {
      this.#draft.width = widthInput.value === "" ? "" : Number(widthInput.value);
      this.#markDraftChanged();
    });
    widthInput.addEventListener("blur", () => {
      const clamped = clampInt(widthInput.value, 128, 4096, DEFAULT_VIEWPORT_SETTINGS.width);
      this.#draft.width = clamped;
      widthInput.value = String(clamped);
      this.#markDraftChanged();
    });
    this.#dom.widthInput = widthInput;
    widthField.append(widthLabel, widthInput);

    const heightField = document.createElement("div");
    heightField.className = "pg-settings-field";
    const heightLabel = document.createElement("label");
    heightLabel.className = "pg-settings-label";
    heightLabel.htmlFor = "pg-settings-height";
    heightLabel.textContent = "Default Canvas Height (px)";
    const heightInput = document.createElement("input");
    heightInput.id = "pg-settings-height";
    heightInput.type = "number";
    heightInput.min = "128";
    heightInput.max = "4096";
    heightInput.step = "1";
    heightInput.className = "pg-settings-input";
    heightInput.addEventListener("input", () => {
      this.#draft.height = heightInput.value === "" ? "" : Number(heightInput.value);
      this.#markDraftChanged();
    });
    heightInput.addEventListener("blur", () => {
      const clamped = clampInt(heightInput.value, 128, 4096, DEFAULT_VIEWPORT_SETTINGS.height);
      this.#draft.height = clamped;
      heightInput.value = String(clamped);
      this.#markDraftChanged();
    });
    this.#dom.heightInput = heightInput;
    heightField.append(heightLabel, heightInput);

    grid.append(widthField, heightField);

    const fpsField = document.createElement("div");
    fpsField.className = "pg-settings-field";
    const fpsLabel = document.createElement("label");
    fpsLabel.className = "pg-settings-label";
    fpsLabel.htmlFor = "pg-settings-fps";
    fpsLabel.textContent = "Target Frame Rate";
    const fpsSelect = document.createElement("select");
    fpsSelect.id = "pg-settings-fps";
    fpsSelect.className = "pg-settings-select";
    for (const [value, label] of [
      ["0", "Uncapped (Display Refresh)"],
      ["30", "30 FPS"],
      ["60", "60 FPS"],
      ["120", "120 FPS"]
    ]) {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = label;
      fpsSelect.appendChild(opt);
    }
    fpsSelect.addEventListener("change", () => {
      this.#draft.targetFps = fpsSelect.value;
      this.#markDraftChanged();
    });
    this.#dom.fpsSelect = fpsSelect;
    fpsField.append(fpsLabel, fpsSelect);

    const pauseRow = this.#createToggleRow({
      id: "pg-settings-auto-pause",
      title: "Pause When Window Loses Focus",
      description: "Automatically pauses gameplay updates when switching away from the Play window.",
      onToggle: (checked) => {
        this.#draft.autoPauseOnBlur = checked;
        this.#markDraftChanged();
      }
    });
    this.#dom.autoPauseInput = pauseRow.input;

    card.append(grid, fpsField, pauseRow.el);
    return card;
  }

  #buildPhysicsCard(is2D) {
    const card = this.#createCard(
      "Physics",
      "Default simulation toggle and world gravity vector stored in project.config.physics."
    );

    const enabledRow = this.#createToggleRow({
      id: "pg-settings-physics-enabled",
      title: "Enable Physics",
      description: "Controls whether rigid bodies are added when launching the project.",
      onToggle: (checked) => {
        this.#draft.physicsEnabled = checked;
        this.#markDraftChanged();
      }
    });
    this.#dom.physicsEnabledInput = enabledRow.input;

    const gravGrid = document.createElement("div");
    gravGrid.className = "pg-settings-grid-3";

    const makeAxisInput = (axis, disabled = false) => {
      const key = `gravity${axis}`;
      const field = document.createElement("div");
      field.className = "pg-settings-field";
      const label = document.createElement("label");
      label.className = "pg-settings-label";
      label.htmlFor = `pg-settings-grav-${axis.toLowerCase()}`;
      label.textContent = `Gravity ${axis}`;
      const input = document.createElement("input");
      input.id = `pg-settings-grav-${axis.toLowerCase()}`;
      input.type = "number";
      input.step = "0.01";
      input.className = "pg-settings-input";
      input.disabled = disabled;
      input.addEventListener("input", () => {
        this.#draft[key] = input.value === "" ? "" : Number(input.value);
        this.#markDraftChanged();
      });
      input.addEventListener("blur", () => {
        const fallback = axis === "Y" ? (is2D ? 9.81 : -9.81) : 0;
        const val = toFiniteNum(input.value, fallback);
        this.#draft[key] = val;
        input.value = String(val);
        this.#markDraftChanged();
      });
      this.#dom[`${key}Input`] = input;
      field.append(label, input);
      return field;
    };

    gravGrid.append(
      makeAxisInput("X"),
      makeAxisInput("Y"),
      makeAxisInput("Z", is2D)
    );

    card.append(enabledRow.el, gravGrid);
    return card;
  }

  #createCard(titleText, descText, headerActionEl = null) {
    const card = document.createElement("section");
    card.className = "pg-settings-card";

    const head = document.createElement("div");
    head.className = "pg-settings-card-head";

    const textWrap = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "pg-settings-card-title";
    title.textContent = titleText;

    const desc = document.createElement("p");
    desc.className = "pg-settings-card-desc";
    desc.textContent = descText;

    textWrap.append(title, desc);
    head.appendChild(textWrap);
    if (headerActionEl) head.appendChild(headerActionEl);

    card.appendChild(head);
    return card;
  }

  #createToggleRow({ id, title, badgeText = null, description, disabled = false, onToggle }) {
    const row = document.createElement("div");
    row.className = "pg-settings-toggle-row" + (disabled ? " is-disabled" : "");

    const info = document.createElement("div");
    info.className = "pg-settings-toggle-info";

    const titleRow = document.createElement("div");
    titleRow.className = "pg-settings-toggle-title-row";

    const titleLabel = document.createElement("label");
    titleLabel.className = "pg-settings-toggle-title";
    titleLabel.htmlFor = id;
    titleLabel.textContent = title;
    titleRow.appendChild(titleLabel);

    let badge = null;
    if (typeof badgeText === "function") {
      badge = document.createElement("span");
      badge.className = "pg-settings-dialect-pill";
      badge.textContent = badgeText();
      titleRow.appendChild(badge);
    }

    const desc = document.createElement("p");
    desc.className = "pg-settings-toggle-desc";
    desc.textContent = description;

    info.append(titleRow, desc);

    const switchLabel = document.createElement("label");
    switchLabel.className = "pg-settings-switch" + (disabled ? " is-disabled" : "");

    const input = document.createElement("input");
    input.id = id;
    input.type = "checkbox";
    input.className = "pg-settings-switch-input";
    input.setAttribute("role", "switch");
    input.disabled = disabled;
    input.addEventListener("change", () => {
      input.setAttribute("aria-checked", input.checked ? "true" : "false");
      onToggle(input.checked);
    });

    const track = document.createElement("span");
    track.className = "pg-settings-switch-track";
    track.setAttribute("aria-hidden", "true");

    switchLabel.append(input, track);
    row.append(info, switchLabel);

    return { el: row, input, badge };
  }

  #populateFields() {
    if (!this.#draft || !this.#dom.nameInput) return;
    this.#dom.nameInput.value = this.#draft.name;
    this.#dom.descInput.value = this.#draft.description;
    this.#dom.authorInput.value = this.#draft.author;
    this.#dom.versionInput.value = this.#draft.version;
    this.#dom.tagsInput.value = this.#draft.tags;
    this.#syncDescCount();

    this.#dom.webgl2Input.checked = this.#draft.webgl2;
    this.#dom.webgl2Input.setAttribute("aria-checked", this.#draft.webgl2 ? "true" : "false");
    this.#syncDialectBadge();

    this.#dom.antialiasInput.checked = this.#draft.antialias;
    this.#dom.antialiasInput.setAttribute("aria-checked", this.#draft.antialias ? "true" : "false");

    this.#dom.preserveBufferInput.checked = this.#draft.preserveDrawingBuffer;
    this.#dom.preserveBufferInput.setAttribute("aria-checked", this.#draft.preserveDrawingBuffer ? "true" : "false");

    this.#dom.bgColorSwatch.value = this.#draft.backgroundColor;
    this.#dom.bgColorText.value = this.#draft.backgroundColor;

    this.#dom.dprSelect.value = this.#draft.pixelRatio;
    this.#dom.dprSelect._customSelect?.sync();

    this.#dom.widthInput.value = String(this.#draft.width);
    this.#dom.heightInput.value = String(this.#draft.height);

    this.#dom.fpsSelect.value = this.#draft.targetFps;
    this.#dom.fpsSelect._customSelect?.sync();

    this.#dom.autoPauseInput.checked = this.#draft.autoPauseOnBlur;
    this.#dom.autoPauseInput.setAttribute("aria-checked", this.#draft.autoPauseOnBlur ? "true" : "false");

    this.#dom.physicsEnabledInput.checked = this.#draft.physicsEnabled;
    this.#dom.physicsEnabledInput.setAttribute("aria-checked", this.#draft.physicsEnabled ? "true" : "false");
    this.#dom.gravityXInput.value = String(this.#draft.gravityX);
    this.#dom.gravityYInput.value = String(this.#draft.gravityY);
    this.#dom.gravityZInput.value = String(this.#draft.gravityZ);
  }

  #syncDescCount() {
    if (this.#dom.descCount) {
      this.#dom.descCount.textContent = `${this.#draft.description.length} / 500`;
    }
  }

  #syncDialectBadge() {
    if (this.#dom.webgl2Badge) {
      this.#dom.webgl2Badge.textContent = this.#draft.webgl2 ? "GLSL ES 3.00" : "GLSL ES 1.00";
    }
  }

  #markDraftChanged() {
    this.#hideBanners();
    this.#syncActionState();
    this.#onChange?.(this.#draft, { dirty: this.isDirty() });
  }

  #syncActionState() {
    const dirty = this.isDirty();
    if (this.#dom.dirtyBadge) this.#dom.dirtyBadge.hidden = !dirty;
    if (this.#dom.revertBtn) this.#dom.revertBtn.disabled = !dirty || this.#isSaving;
    if (this.#dom.saveBtn) {
      this.#dom.saveBtn.disabled = !dirty || this.#isSaving;
      this.#dom.saveBtn.textContent = this.#isSaving ? "Saving..." : "Save Settings";
    }
  }

  #setNameError(message) {
    if (!this.#dom.nameError || !this.#dom.nameInput) return;
    this.#dom.nameError.textContent = message;
    this.#dom.nameError.hidden = !message;
    this.#dom.nameInput.classList.toggle("is-invalid", Boolean(message));
    this.#dom.nameInput.setAttribute("aria-invalid", message ? "true" : "false");
  }

  #showStatus(message) {
    if (!this.#dom.statusBanner) return;
    this.#hideBanners();
    this.#dom.statusBanner.textContent = message;
    this.#dom.statusBanner.hidden = false;
    if (this.#statusTimer) clearTimeout(this.#statusTimer);
    this.#statusTimer = setTimeout(() => {
      if (this.#dom.statusBanner) this.#dom.statusBanner.hidden = true;
      this.#statusTimer = null;
    }, 3000);
  }

  #showError(message) {
    if (!this.#dom.errorBanner) return;
    this.#hideBanners();
    this.#dom.errorBanner.textContent = message;
    this.#dom.errorBanner.hidden = false;
  }

  #hideBanners() {
    if (this.#statusTimer) {
      clearTimeout(this.#statusTimer);
      this.#statusTimer = null;
    }
    if (this.#dom.statusBanner) this.#dom.statusBanner.hidden = true;
    if (this.#dom.errorBanner) this.#dom.errorBanner.hidden = true;
  }

  #handleRevert() {
    if (!this.#snapshot) return;
    this.#draft = { ...this.#snapshot };
    this.#setNameError("");
    this.#hideBanners();
    this.#populateFields();
    this.#syncActionState();
    this.#onChange?.(this.#draft, { dirty: false });
  }

  async #handleSave() {
    if (this.#isSaving) return;
    const result = this.flush();
    if (!result.ok) return;

    this.#isSaving = true;
    this.#syncActionState();

    try {
      if (this.#autoSave && typeof this.#project.save === "function") {
        await this.#project.save();
      }
      const saved = await this.#onSave?.(this.#project);
      if (saved === false) {
        this.#showError("Failed to save project settings.");
        return;
      }
      this.#showStatus("Project settings saved.");
      this.#onChange?.(this.#draft, { dirty: false });
    } catch (err) {
      console.error("[Playground] Failed to save project settings:", err);
      this.#showError(err instanceof Error ? err.message : "Failed to save project settings.");
    } finally {
      this.#isSaving = false;
      this.#syncActionState();
    }
  }
}

export { ProjectSettings, DEFAULT_VIEWPORT_SETTINGS, getProjectGLSLVersion };
