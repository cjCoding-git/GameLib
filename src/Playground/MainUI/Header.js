import { CustomSelect } from "./CustomSelect.js";
import { attachHeaderTabOverflow } from "./HeaderTabOverflow.js";

const ICONS = {
  back: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  edit: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  split: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`,
  play: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  pause: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
  stop: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>`,
  save: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
  export: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
};

class Header {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.container = null;
    this.dom = {};
    this.lastState = null;
    this.isRenamingScene = false;
    this._tabOverflow = null;
  }

  mount(container) {
    if (!container) return this;
    this.container = container;

    container.innerHTML = `
      <header class="glb-ide-header">
        <div class="glb-ide-header-left">
          <button type="button" class="glb-ide-btn glb-ide-btn-ghost" data-ref="btnProjects" title="Back to Start Page">
            ${ICONS.back}
            <span>Projects</span>
          </button>
          <span class="glb-ide-engine-badge" data-ref="engineBadge">3D</span>
          <input type="text" class="glb-ide-project-title" data-ref="projectTitle" aria-label="Project Name" />

          <div class="glb-ide-scene-picker" data-ref="scenePicker">
            <div class="glb-ide-scene-select-wrap" data-ref="sceneSelectWrap">
              <select class="glb-ide-select" data-ref="sceneSelect" aria-label="Active Scene"></select>
            </div>
            <input type="text" class="glb-ide-scene-rename-input" data-ref="sceneRenameInput" aria-label="Rename Active Scene" hidden />
            <button type="button" class="glb-ide-icon-btn" data-ref="btnRenameScene" title="Rename Active Scene">
              ${ICONS.edit}
            </button>
            <button type="button" class="glb-ide-icon-btn" data-ref="btnAddScene" title="New Scene">
              ${ICONS.plus}
            </button>
            <button type="button" class="glb-ide-icon-btn glb-ide-icon-btn-danger" data-ref="btnDeleteScene" title="Delete Active Scene">
              ${ICONS.trash}
            </button>
          </div>
        </div>

        <nav class="glb-ide-tabs" aria-label="Editor Workspaces">
          <button type="button" class="glb-ide-tab" data-workspace="scene" data-ref="tabScene">Scene</button>
          <button type="button" class="glb-ide-tab" data-workspace="logic" data-ref="tabLogic">Logic</button>
          <button type="button" class="glb-ide-tab" data-workspace="text" data-ref="tabText">Script</button>
          <button type="button" class="glb-ide-tab" data-workspace="image" data-ref="tabImage">Image</button>
          <button type="button" class="glb-ide-tab" data-workspace="model" data-ref="tabModel">Model</button>
          <button type="button" class="glb-ide-tab" data-workspace="shader" data-ref="tabShader">Shader</button>
          <button type="button" class="glb-ide-tab" data-workspace="terrain" data-ref="tabTerrain">Terrain</button>
          <button type="button" class="glb-ide-tab" data-workspace="loading" data-ref="tabLoading">Loading</button>
          <button type="button" class="glb-ide-tab" data-workspace="settings" data-ref="tabSettings">Settings</button>
        </nav>

        <div class="glb-ide-header-right">
          <button type="button" class="glb-ide-btn" data-ref="btnSplit" title="Toggle Scene + Editor Split View">
            ${ICONS.split}
            <span>Split</span>
          </button>

          <div class="glb-ide-transport" role="group" aria-label="Playback Controls">
            <button type="button" class="glb-ide-btn glb-ide-btn-play" data-ref="btnPlay" title="Play">
              ${ICONS.play}
              <span>Play</span>
            </button>
            <button type="button" class="glb-ide-btn" data-ref="btnPause" title="Pause" disabled>
              ${ICONS.pause}
            </button>
            <button type="button" class="glb-ide-btn" data-ref="btnStop" title="Stop" disabled>
              ${ICONS.stop}
            </button>
          </div>

          <button type="button" class="glb-ide-btn" data-ref="btnExport" title="Export Project (.glproj)">
            ${ICONS.export}
            <span data-ref="exportLabel">Export</span>
          </button>

          <button type="button" class="glb-ide-btn glb-ide-btn-primary" data-ref="btnSave" title="All changes saved" disabled>
            ${ICONS.save}
            <span data-ref="saveLabel">Save</span>
          </button>
        </div>
      </header>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    CustomSelect.enhance(this.dom.sceneSelect);
    this._bindEvents();

    this._tabOverflow?.destroy();
    this._tabOverflow = attachHeaderTabOverflow({
      headerEl: container.querySelector(".glb-ide-header"),
      tabsEl: container.querySelector(".glb-ide-tabs"),
      primaryKeys: ["scene", "logic", "text"]
    });
    return this;
  }

  _startSceneRename() {
    const activeScene = this.lastState?.project?.getActiveScene?.();
    if (!activeScene) return;

    this.isRenamingScene = true;
    this.dom.sceneSelectWrap.hidden = true;
    this.dom.sceneRenameInput.hidden = false;
    this.dom.sceneRenameInput.value = activeScene.name;
    this.dom.sceneRenameInput.focus();
    this.dom.sceneRenameInput.select();
  }

  _commitSceneRename(save = true) {
    if (!this.isRenamingScene) return;
    this.isRenamingScene = false;

    const activeScene = this.lastState?.project?.getActiveScene?.();
    const nextName = this.dom.sceneRenameInput.value.trim();

    this.dom.sceneRenameInput.hidden = true;
    this.dom.sceneSelectWrap.hidden = false;

    if (save && activeScene && nextName && nextName !== activeScene.name) {
      this.callbacks.onRenameScene?.(activeScene.id, nextName);
    }
  }

  _bindEvents() {
    this.dom.btnProjects.addEventListener("click", () => this.callbacks.onBackToStart?.());
    this.dom.projectTitle.addEventListener("input", () => {
      this.callbacks.onRenameProject?.(this.dom.projectTitle.value);
      this._syncProjectTitleWidth();
    });
    this.dom.sceneSelect.addEventListener("change", () => {
      this.callbacks.onSelectScene?.(this.dom.sceneSelect.value);
    });
    this.dom.btnRenameScene.addEventListener("click", () => {
      if (this.isRenamingScene) this._commitSceneRename(true);
      else this._startSceneRename();
    });
    this.dom.sceneRenameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        this._commitSceneRename(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        this._commitSceneRename(false);
      }
    });
    this.dom.sceneRenameInput.addEventListener("blur", () => this._commitSceneRename(true));
    this.dom.btnAddScene.addEventListener("click", () => {
      this._commitSceneRename(false);
      this.callbacks.onAddScene?.();
    });
    this.dom.btnDeleteScene.addEventListener("click", () => {
      const activeScene = this.lastState?.project?.getActiveScene?.();
      if (!activeScene) return;
      this._commitSceneRename(false);
      this.callbacks.onDeleteScene?.(activeScene.id);
    });

    this.container.querySelectorAll("[data-workspace]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.callbacks.onSelectWorkspace?.(btn.dataset.workspace);
      });
    });

    this.dom.btnSplit.addEventListener("click", () => this.callbacks.onToggleSplit?.());
    this.dom.btnPlay.addEventListener("click", () => this.callbacks.onTransport?.("running"));
    this.dom.btnPause.addEventListener("click", () => this.callbacks.onTransport?.("paused"));
    this.dom.btnStop.addEventListener("click", () => this.callbacks.onTransport?.("stopped"));
    this.dom.btnExport.addEventListener("click", () => this.callbacks.onExportBundle?.());
    this.dom.btnSave.addEventListener("click", () => this.callbacks.onSave?.());
  }

  update(state) {
    this.lastState = state;
    if (!this.container || !state?.project) return;
    const { project, activeWorkspace, splitView, transportMode, dirty, isSaving, isExporting } = state;
    const is2D = project.engineType === "2d";
    const isPure = project.config?.projectType === "pure";
  
    this.dom.engineBadge.textContent = isPure
      ? `PURE ${project.engineType.toUpperCase()}`
      : project.engineType.toUpperCase();
    this.dom.engineBadge.classList.toggle("is-2d", is2D);
    this.dom.engineBadge.classList.toggle("is-pure", isPure);
  
    if (document.activeElement !== this.dom.projectTitle) {
      this.dom.projectTitle.value = project.metadata?.name || "Untitled Project";
    }
    this._syncProjectTitleWidth();
    this.dom.dirtyDot.hidden = !dirty;
  
    // No scene picker or split view in Pure mode
    this.dom.scenePicker.hidden = isPure;
    this.dom.btnSplit.hidden = isPure || activeWorkspace === "settings";
  
    // Pure mode is always single-script; hide visual Scene & Logic tabs
    const isVisualProject = !isPure && project.scriptingMode !== "text";
    this.dom.tabScene.hidden = isPure;
    this.dom.tabLogic.hidden = !isVisualProject;
    this.dom.tabText.hidden = isVisualProject;
  
    // Keep image (2D/3D) and model (3D only); hide shader, terrain, and loading screen
    this.dom.tabImage.hidden = false;
    this.dom.tabModel.hidden = is2D;
    this.dom.tabShader.hidden = is2D || isPure;
    this.dom.tabTerrain.hidden = is2D || isPure;
    this.dom.tabLoading.hidden = isPure;
    this.dom.tabSettings.hidden = isPure;
  
    const scenes = project.scenes || [];
    const activeSceneId = project.config.activeSceneId;
    this.dom.sceneSelect.innerHTML = "";
    project.scenes.forEach((scene) => {
      const opt = document.createElement("option");
      opt.value = scene.id;
      opt.textContent = scene.name;
      opt.selected = scene.id === activeSceneId;
      this.dom.sceneSelect.appendChild(opt);
    });
    this.dom.sceneSelect._customSelect?.sync();
    this.dom.btnDeleteScene.disabled = project.scenes.length <= 1;

    this.container.querySelectorAll("[data-workspace]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.workspace === activeWorkspace);
    });

    this.dom.btnSplit.classList.toggle("active", Boolean(splitView));

    this.dom.btnPlay.disabled = transportMode === "running";
    this.dom.btnPause.disabled = transportMode !== "running";
    this.dom.btnStop.disabled = transportMode === "stopped";

    this.dom.btnExport.disabled = Boolean(isExporting);
    this.dom.exportLabel.textContent = isExporting ? "Exporting..." : "Export";

    const canSave = Boolean(dirty) && !isSaving;
    this.dom.btnSave.disabled = !canSave;
    this.dom.saveLabel.textContent = isSaving ? "Saving..." : "Save";
    this.dom.btnSave.title = isSaving
      ? "Saving project..."
      : dirty
        ? "Save project (Ctrl+S)"
        : "All changes saved";

    this._tabOverflow?.update();
  }

  _syncProjectTitleWidth() {
    const input = this.dom.projectTitle;
    if (!input) return;
    const text = input.value || input.placeholder || "";
    if (!this._titleSizer) {
      const sizer = document.createElement("span");
      const cs = getComputedStyle(input);
      sizer.style.position = "fixed";
      sizer.style.top = "-9999px";
      sizer.style.visibility = "hidden";
      sizer.style.whiteSpace = "pre";
      sizer.style.font = cs.font;
      sizer.style.letterSpacing = cs.letterSpacing;
      sizer.style.paddingLeft = cs.paddingLeft;
      sizer.style.paddingRight = cs.paddingRight;
      sizer.style.borderLeft = cs.borderLeft;
      sizer.style.borderRight = cs.borderRight;
      sizer.style.boxSizing = "border-box";
      document.body.appendChild(sizer);
      this._titleSizer = sizer;
    }
    this._titleSizer.textContent = text;
    const measured = Math.ceil(this._titleSizer.getBoundingClientRect().width) + 6;
    const clamped = Math.max(48, Math.min(260, measured));
    input.style.width = `${clamped}px`;
  }

  destroy() {
    this._titleSizer?.remove();
    this._titleSizer = null;
    this._tabOverflow?.destroy();
    this._tabOverflow = null;
    this.dom.sceneSelect?._customSelect?.destroy();
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }
}

export { Header };
