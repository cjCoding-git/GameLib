import { TextEditor } from "../TextEditor/index.js";
import { detectLanguageFromFilename, getLanguage } from "../TextEditor/Languages/index.js";
import { CustomSelect } from "../MainUI/CustomSelect.js";

const ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  target: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`
};

const DEFAULT_JS_TEMPLATE = [
  "game.onStart(() => {",
  "  // Runs once when the scene starts",
  "});",
  "",
  "game.onTick((dt) => {",
  "  // Runs every frame (dt = delta time in seconds)",
  "});",
  ""
].join("\n");

function resolveScriptLanguage(script) {
  const name = String(script?.name || "").trim();
  if (name.includes(".")) {
    return detectLanguageFromFilename(name);
  }
  if (script?.language && script.language !== "javascript") {
    return getLanguage(script.language);
  }
  return getLanguage("js");
}

function getStarterSourceForFilename(filename) {
  const lang = detectLanguageFromFilename(filename);
  if (lang.id === "json") return "{\n  \n}\n";
  if (lang.id === "glsl") {
    return [
      "void main() {",
      "  gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);",
      "}",
      ""
    ].join("\n");
  }
  return DEFAULT_JS_TEMPLATE;
}

class ScriptEditor {
  static async init() {
    await TextEditor.init();
    return true;
  }

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-script-editor-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-script-editor-styles";
    style.textContent = ScriptEditor.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.activeScriptId = options.resource?.kind === "script" ? options.resource.id : null;
    this.onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.onRun = typeof options.onRun === "function" ? options.onRun : null;
    this.onSave = typeof options.onSave === "function" ? options.onSave : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;

    this.container = null;
    this.dom = {};
    this._isHydrating = false;
    this._resizeObserver = null;

    this.textEditor = new TextEditor({
      language: "js",
      onChange: (code) => {
        if (this._isHydrating) return;
        const script = this._getActiveScript();
        if (script) {
          script.source = code;
          script.updatedAt = Date.now();
        }
        this.onChange?.(code);
      },
      onRun: (code) => {
        this.flush();
        this.onRun?.(code);
      },
      onSave: (code) => {
        this.flush();
        this.onSave?.(code);
      }
    });
  }

  async mount(container) {
    if (!container) return this;
    ScriptEditor.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-script-root">
        <div class="glb-script-bar" data-ref="toolbar">
          <div class="glb-script-bar-group">
            <label class="glb-script-label">Script</label>
            <select class="glb-script-select" data-ref="scriptSelect" aria-label="Script File"></select>
            <input type="text" class="glb-script-input" data-ref="scriptName" aria-label="Script File Name" spellcheck="false" />
            <button type="button" class="glb-script-btn" data-ref="btnNewScript" title="New Script">
              ${ICONS.plus}
              <span>New</span>
            </button>
            <button type="button" class="glb-script-btn glb-script-btn-danger" data-ref="btnDeleteScript" title="Delete Script">
              ${ICONS.trash}
            </button>
          </div>

          <div class="glb-script-bar-group">
            <span class="glb-script-icon">${ICONS.target}</span>
            <label class="glb-script-label">Target Object</label>
            <select class="glb-script-select" data-ref="targetObjectSelect" aria-label="Target Scene Object"></select>
          </div>
        </div>

        <div class="glb-script-editor-host" data-ref="editorHost"></div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    CustomSelect.enhanceAll(this.container);
    await this.textEditor.mount(this.dom.editorHost);

    if (typeof ResizeObserver === "function") {
      this._resizeObserver = new ResizeObserver(() => {
        this.textEditor.refresh();
      });
      this._resizeObserver.observe(this.dom.editorHost);
    }

    this._bindEvents();
    this._ensureScriptSelected();
    this._loadActiveScript();
    this._renderToolbar();
    return this;
  }

  destroy() {
    this.flush();
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;

    this.dom.scriptSelect?._customSelect?.destroy();
    this.dom.targetObjectSelect?._customSelect?.destroy();
    this.textEditor.destroy();

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  setResource(resource) {
    if (!resource || resource.kind !== "script") return;
    if (this.activeScriptId === resource.id) return;
    this.flush();
    this.activeScriptId = resource.id;
    this._loadActiveScript();
    this._renderToolbar();
  }

  refresh() {
    this.textEditor.refresh();
    this._renderToolbar();
    this.flush();
  }

  setRunning(running) {
    if (running) {
      this.flush();
    }
  }

  flush() {
    const script = this._getActiveScript();
    if (!script || !this.container) return;

    const code = this.textEditor.getValue();
    script.source = code;
    script.updatedAt = Date.now();
    this.onChange?.(code);
  }

  _isPureProject() {
    return this.project?.config?.projectType === "pure";
  }

  _ensureScriptSelected() {
    if (!this.project) return;
    if (this.project.scripts.length === 0) {
      const created = this.project.addScript({
        name: "main.js",
        source: DEFAULT_JS_TEMPLATE
      });
      this.activeScriptId = created.id;
      return;
    }
    const exists = this.project.scripts.some((s) => s.id === this.activeScriptId);
    if (!exists) {
      this.activeScriptId = this.project.scripts[0].id;
    }
  }

  _getActiveScript() {
    if (!this.project || !this.activeScriptId) return null;
    return this.project.scripts.find((s) => s.id === this.activeScriptId) || null;
  }

  _loadActiveScript() {
    const script = this._getActiveScript();
    if (!script) return;

    this._isHydrating = true;
    const lang = resolveScriptLanguage(script);
    this.textEditor.setLanguage(lang);
    this.textEditor.setValue(script.source ?? "", { silent: true, resetHistory: true });
    this._isHydrating = false;

    this.flush();
  }

  _renderToolbar() {
    if (!this.container || !this.project) return;
    const isPure = this._isPureProject();
    if (this.dom.toolbar) {
      this.dom.toolbar.hidden = isPure;
    }
    if (isPure) return;
    const script = this._getActiveScript();

    this.dom.scriptSelect.innerHTML = "";
    this.project.scripts.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.name;
      opt.selected = s.id === this.activeScriptId;
      this.dom.scriptSelect.appendChild(opt);
    });
    this.dom.scriptSelect._customSelect?.sync();

    if (script && document.activeElement !== this.dom.scriptName) {
      this.dom.scriptName.value = script.name;
    }
    this.dom.btnDeleteScript.disabled = this.project.scripts.length <= 1;

    const scene = this.project.getActiveScene();
    const objects = scene?.objects || [];
    this.dom.targetObjectSelect.innerHTML = `<option value="">Scene Global (No Object)</option>`;
    objects.forEach((obj) => {
      const opt = document.createElement("option");
      opt.value = obj.id;
      opt.textContent = obj.name;
      opt.selected = script?.targetObjectId === obj.id;
      this.dom.targetObjectSelect.appendChild(opt);
    });
    this.dom.targetObjectSelect._customSelect?.sync();
  }

  _bindEvents() {
    this.dom.scriptSelect.addEventListener("change", () => {
      this.flush();
      this.activeScriptId = this.dom.scriptSelect.value;
      this._loadActiveScript();
      this._renderToolbar();
    });

    this.dom.scriptName.addEventListener("input", () => {
      const script = this._getActiveScript();
      if (!script) return;
      const nextName = this.dom.scriptName.value.trim() || "script.js";
      script.name = nextName;

      const lang = resolveScriptLanguage(script);
      script.language = lang.id === "js" ? "javascript" : lang.id;
      this.textEditor.setLanguage(lang);

      this._renderToolbar();
      this.flush();
    });

    this.dom.btnNewScript.addEventListener("click", () => {
      if (!this.project || this._isPureProject()) return;
      this.flush();
      const nextName = `Script_${this.project.scripts.length + 1}.js`;
      const created = this.project.addScript({
        name: nextName,
        source: getStarterSourceForFilename(nextName)
      });
      this.activeScriptId = created.id;
      this._loadActiveScript();
      this._renderToolbar();
      this.textEditor.focus();
      this.onLog?.(`Created script "${created.name}".`);
    });

    this.dom.btnDeleteScript.addEventListener("click", () => {
      if (!this.project || this._isPureProject() || this.project.scripts.length <= 1) return;
      const idx = this.project.scripts.findIndex((s) => s.id === this.activeScriptId);
      if (idx === -1) return;
      const [removed] = this.project.scripts.splice(idx, 1);

      // Remove deleted script ID from any scene objects
      for (const scene of this.project.scenes || []) {
        for (const obj of scene.objects || []) {
          if (Array.isArray(obj.scriptIds)) {
            obj.scriptIds = obj.scriptIds.filter((id) => id !== removed.id);
          }
        }
      }

      this.activeScriptId = this.project.scripts[0].id;
      this._loadActiveScript();
      this._renderToolbar();
      this.onLog?.(`Deleted script "${removed.name}".`);
    });

    this.dom.targetObjectSelect.addEventListener("change", () => {
      const script = this._getActiveScript();
      if (!script) return;
      const nextObjId = this.dom.targetObjectSelect.value || null;
      script.targetObjectId = nextObjId;

      const scene = this.project.getActiveScene();
      for (const obj of scene?.objects || []) {
        if (!Array.isArray(obj.scriptIds)) obj.scriptIds = [];
        if (obj.id === nextObjId) {
          if (!obj.scriptIds.includes(script.id)) obj.scriptIds.push(script.id);
        } else {
          obj.scriptIds = obj.scriptIds.filter((id) => id !== script.id);
        }
      }
      this.flush();
    });
  }
}

ScriptEditor.STYLES = `
.glb-script-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f8fafc;
}

.glb-script-bar {
  min-height: 36px;
  height: auto;
  padding: 4px 12px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  flex-shrink: 0;
}

.glb-script-bar[hidden] {
  display: none;
}

.glb-script-bar-group {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.glb-script-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}

.glb-script-icon {
  display: inline-flex;
  color: #64748b;
  flex-shrink: 0;
}

.glb-script-input {
  height: 27px;
  width: 145px;
  padding: 0 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
}

.glb-script-input:focus {
  outline: none;
  border-color: #2563eb;
}

.glb-script-btn {
  height: 27px;
  padding: 0 9px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  cursor: pointer;
}

.glb-script-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-script-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.glb-script-btn-danger:hover:not(:disabled) {
  border-color: #dc2626;
  color: #dc2626;
  background: #fef2f2;
}

.glb-script-editor-host {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
}
`;

export { ScriptEditor };
