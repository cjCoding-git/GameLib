import { CustomSelect } from "../MainUI/CustomSelect.js";

const ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
  box: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  light: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/></svg>`,
  code: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  blocks: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="8" y="14" width="8" height="7" rx="1"/></svg>`,
  asset: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`
};

const PRIMITIVE_LABELS = {
  box: "Cube",
  sphere: "Sphere",
  cylinder: "Cylinder",
  cone: "Cone",
  pyramid: "Pyramid",
  torus: "Torus",
  capsule: "Capsule",
  plane: "Plane"
};

function normalizePrimitiveName(raw) {
  const key = String(raw || "box").trim().toLowerCase();
  if (key === "cube") return "box";
  return PRIMITIVE_LABELS[key] ? key : "box";
}

class LeftSidebar {
  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-left-sidebar-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-left-sidebar-styles";
    style.textContent = LeftSidebar.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.selectedObjectId = options.selectedObjectId || null;
    this.activeResource = options.activeResource || null;

    this.onSelectObject = typeof options.onSelectObject === "function" ? options.onSelectObject : null;
    this.onAddObject = typeof options.onAddObject === "function" ? options.onAddObject : null;
    this.onDeleteObject = typeof options.onDeleteObject === "function" ? options.onDeleteObject : null;
    this.onSelectScene = typeof options.onSelectScene === "function" ? options.onSelectScene : null;
    this.onSelectResource = typeof options.onSelectResource === "function" ? options.onSelectResource : null;
    this.onDeleteResource = typeof options.onDeleteResource === "function" ? options.onDeleteResource : null;
    this.onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;

    this.container = null;
    this.dom = {};
  }

  async mount(container) {
    if (!container) return this;
    LeftSidebar.ensureStyles();
    this.destroy();
    this.container = container;

    const is2D = this.project?.engineType === "2d";

    container.innerHTML = `
      <aside class="glb-lsb-root" aria-label="Scene and Resources">
        <!-- Scene Selector -->
        <div class="glb-lsb-section">
          <div class="glb-lsb-header">
            <span class="glb-lsb-title">Scene</span>
            <div class="glb-lsb-header-actions">
              <button type="button" class="glb-lsb-icon-btn" data-ref="btnAddScene" title="New Scene">
                ${ICONS.plus}
              </button>
              <button type="button" class="glb-lsb-icon-btn danger" data-ref="btnDeleteScene" title="Delete Active Scene">
                ${ICONS.trash}
              </button>
            </div>
          </div>
          <select class="glb-lsb-select" data-ref="sceneSelect" aria-label="Active Scene"></select>
        </div>

        <!-- Scene Hierarchy -->
        <div class="glb-lsb-section glb-lsb-grow">
          <div class="glb-lsb-header">
            <span class="glb-lsb-title">Hierarchy</span>
            <div class="glb-lsb-header-actions">
              ${
                is2D
                  ? `<button type="button" class="glb-lsb-chip-btn" data-add-sprite="sprite2d">${ICONS.plus} Sprite</button>`
                  : `
                    <select class="glb-lsb-select glb-lsb-select-compact" data-ref="primitiveSelect" aria-label="Add 3D Shape">
                      <option value="" selected disabled>+ Shape...</option>
                      <option value="box">Cube</option>
                      <option value="sphere">Sphere</option>
                      <option value="cylinder">Cylinder</option>
                      <option value="cone">Cone</option>
                      <option value="pyramid">Pyramid</option>
                      <option value="torus">Torus</option>
                      <option value="capsule">Capsule</option>
                      <option value="plane">Plane</option>
                    </select>
                    <button type="button" class="glb-lsb-chip-btn" data-ref="btnAddLight" title="Add Point Light">${ICONS.plus} Light</button>
                  `
              }
            </div>
          </div>
          <div class="glb-lsb-list" data-ref="hierarchyList" role="listbox" aria-label="Scene Objects"></div>
        </div>

        <!-- Resources (Block Graphs, Scripts, Assets) -->
        <div class="glb-lsb-section glb-lsb-grow">
          <div class="glb-lsb-header">
            <span class="glb-lsb-title">Resources</span>
            <div class="glb-lsb-header-actions">
              <button type="button" class="glb-lsb-chip-btn" data-ref="btnAddBlocks" title="New Visual Block Graph">
                ${ICONS.plus} Blocks
              </button>
              <button type="button" class="glb-lsb-chip-btn" data-ref="btnAddScript" title="New JS Script">
                ${ICONS.plus} Script
              </button>
            </div>
          </div>
          <div class="glb-lsb-list" data-ref="resourceList" role="listbox" aria-label="Project Resources"></div>
        </div>
      </aside>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    CustomSelect.enhanceAll(this.container);
    this._bindEvents();
    this.render();
    return this;
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  setProject(project) {
    this.project = project;
    this.render();
  }

  setSelectedObject(objectId) {
    this.selectedObjectId = objectId || null;
    this._renderHierarchy();
  }

  setActiveResource(resource) {
    this.activeResource = resource || null;
    this._renderResources();
  }

  render() {
    if (!this.container || !this.project) return;
    this._renderScenes();
    this._renderHierarchy();
    this._renderResources();
  }

  createPrimitiveObject(rawPrimitive = "box") {
    if (!this.project) return null;
    const scene = this.project.getActiveScene();
    if (!scene) return null;

    const primitive = normalizePrimitiveName(rawPrimitive);
    const label = PRIMITIVE_LABELS[primitive] || "Cube";
    const count = (scene.objects || []).filter(
      (o) => normalizePrimitiveName(o.primitive || o.shape) === primitive
    ).length;
    const name = `${label} ${count + 1}`;

    const baseProps = {
      name,
      type: "mesh3d",
      primitive,
      shape: primitive,
      visible: true,
      transform: {
        position: { x: 0, y: primitive === "plane" ? 0 : 0.5, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: primitive === "plane" ? { x: 8, y: 1, z: 8 } : { x: 1, y: 1, z: 1 }
      },
      appearance: {
        color: "#2563eb"
      }
    };

    let created = null;
    if (typeof this.project.addObject === "function") {
      created = this.project.addObject(baseProps, scene.id);
    }
    if (!created) {
      created = {
        id: `obj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        ...baseProps
      };
      scene.objects = scene.objects || [];
      scene.objects.push(created);
    }

    // Force-assign primitive & shape in case Project.addObject defaulted primitive to "box"
    created.type = "mesh3d";
    created.primitive = primitive;
    created.shape = primitive;

    this.selectedObjectId = created.id;
    this.render();
    this.onAddObject?.(created);
    this.onSelectObject?.(created.id);
    this.onChange?.();
    return created;
  }

  createLightObject(lightType = "point") {
    if (!this.project) return null;
    const scene = this.project.getActiveScene();
    if (!scene) return null;

    const count = (scene.objects || []).filter((o) => o.type === "light").length;
    const props = {
      name: `Point Light ${count + 1}`,
      type: "light",
      visible: true,
      transform: {
        position: { x: 0, y: 4, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 }
      },
      light: {
        lightType,
        color: "#ffffff",
        intensity: 1.2,
        range: 18
      }
    };

    const created =
      typeof this.project.addObject === "function"
        ? this.project.addObject(props, scene.id)
        : {
            id: `light_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            ...props
          };

    if (!scene.objects.includes(created)) {
      scene.objects.push(created);
    }

    this.selectedObjectId = created.id;
    this.render();
    this.onAddObject?.(created);
    this.onSelectObject?.(created.id);
    this.onChange?.();
    return created;
  }

  deleteObject(objectId) {
    if (!this.project || !objectId) return false;
    const scene = this.project.getActiveScene();
    if (!scene || !Array.isArray(scene.objects)) return false;

    const idx = scene.objects.findIndex((o) => o.id === objectId);
    if (idx === -1) return false;
    const [removed] = scene.objects.splice(idx, 1);

    if (this.selectedObjectId === objectId) {
      this.selectedObjectId = scene.objects[0]?.id || null;
      this.onSelectObject?.(this.selectedObjectId);
    }

    this.render();
    this.onDeleteObject?.(removed.id);
    this.onChange?.();
    this.onLog?.(`Deleted "${removed.name}".`);
    return true;
  }

  deleteResource(kind, id) {
    if (!this.project || !id) return false;

    const detachFromSceneObjects = (propKey) => {
      for (const scene of this.project.scenes || []) {
        for (const obj of scene.objects || []) {
          if (Array.isArray(obj[propKey])) {
            obj[propKey] = obj[propKey].filter((entryId) => entryId !== id);
          }
        }
      }
    };

    let deletedName = "Resource";

    if (kind === "codeBlock") {
      const list = this.project.codeBlocks || [];
      const target = list.find((cb) => cb.id === id);
      if (!target) return false;
      deletedName = target.name;
      this.project.codeBlocks = list.filter((cb) => cb.id !== id);
      detachFromSceneObjects("codeBlockIds");

      if (this.project.codeBlocks.length === 0 && typeof this.project.addCodeBlockWorkspace === "function") {
        this.project.addCodeBlockWorkspace({ name: "Main Logic" });
      }
    } else if (kind === "script") {
      const list = this.project.scripts || [];
      const target = list.find((sc) => sc.id === id);
      if (!target) return false;
      deletedName = target.name;
      this.project.scripts = list.filter((sc) => sc.id !== id);
      detachFromSceneObjects("scriptIds");
    } else if (kind === "scene") {
      const list = this.project.scenes || [];
      if (list.length <= 1) {
        this.onLog?.("Cannot delete the last remaining scene.", "warn");
        return false;
      }
      const target = list.find((sc) => sc.id === id);
      if (!target) return false;
      deletedName = target.name;
      this.project.scenes = list.filter((sc) => sc.id !== id);
      if (this.project.activeSceneId === id) {
        this.project.activeSceneId = this.project.scenes[0].id;
        this.onSelectScene?.(this.project.getActiveScene());
      }
    } else {
      const assetKeys = ["assets", "models", "textures", "audio", "materials", "sprites", "resources"];
      let found = false;
      for (const key of assetKeys) {
        if (!Array.isArray(this.project[key])) continue;
        const match = this.project[key].find((item) => item.id === id);
        if (match) {
          deletedName = match.name || deletedName;
          this.project[key] = this.project[key].filter((item) => item.id !== id);
          found = true;
        }
      }
      if (!found) return false;

      for (const scene of this.project.scenes || []) {
        for (const obj of scene.objects || []) {
          if (obj.assetId === id) obj.assetId = null;
          if (obj.modelId === id) obj.modelId = null;
          if (obj.materialId === id) obj.materialId = null;
          if (obj.appearance?.textureId === id) obj.appearance.textureId = null;
        }
      }
    }

    if (this.activeResource?.id === id) {
      const fallback =
        this.project.codeBlocks?.[0]
          ? { ...this.project.codeBlocks[0], kind: "codeBlock" }
          : this.project.scripts?.[0]
            ? { ...this.project.scripts[0], kind: "script" }
            : null;
      this.activeResource = fallback;
      this.onSelectResource?.(fallback);
    }

    this.render();
    this.onDeleteResource?.(kind, id);
    this.onChange?.();
    this.onLog?.(`Deleted ${kind === "codeBlock" ? "block graph" : kind} "${deletedName}".`);
    return true;
  }

  _renderScenes() {
    const select = this.dom.sceneSelect;
    if (!select || !this.project) return;
    const activeScene = this.project.getActiveScene();

    select.innerHTML = "";
    for (const sc of this.project.scenes || []) {
      const opt = document.createElement("option");
      opt.value = sc.id;
      opt.textContent = sc.name;
      opt.selected = sc.id === activeScene?.id;
      select.appendChild(opt);
    }
    select._customSelect?.sync();

    if (this.dom.btnDeleteScene) {
      this.dom.btnDeleteScene.disabled = (this.project.scenes || []).length <= 1;
    }
  }

  _renderHierarchy() {
    const host = this.dom.hierarchyList;
    if (!host || !this.project) return;
    const scene = this.project.getActiveScene();
    const objects = scene?.objects || [];

    host.innerHTML = "";
    if (objects.length === 0) {
      host.innerHTML = `<div class="glb-lsb-empty">No objects in scene</div>`;
      return;
    }

    for (const obj of objects) {
      const isSelected = obj.id === this.selectedObjectId;
      const primTag =
        obj.type === "light"
          ? obj.light?.lightType || "light"
          : normalizePrimitiveName(obj.primitive || obj.shape);

      const row = document.createElement("div");
      row.className = `glb-lsb-item${isSelected ? " active" : ""}`;
      row.tabIndex = 0;
      row.innerHTML = `
        <span class="glb-lsb-item-icon">${obj.type === "light" ? ICONS.light : ICONS.box}</span>
        <span class="glb-lsb-item-name">${this._escapeHtml(obj.name)}</span>
        <span class="glb-lsb-item-badge">${this._escapeHtml(primTag)}</span>
        <button type="button" class="glb-lsb-del-btn" title="Delete ${this._escapeHtml(obj.name)}" aria-label="Delete ${this._escapeHtml(obj.name)}">
          ${ICONS.trash}
        </button>
      `;

      row.addEventListener("click", () => {
        this.selectedObjectId = obj.id;
        this._renderHierarchy();
        this.onSelectObject?.(obj.id);
      });

      row.addEventListener("keydown", (e) => {
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          this.deleteObject(obj.id);
        }
      });

      row.querySelector(".glb-lsb-del-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        this.deleteObject(obj.id);
      });

      host.appendChild(row);
    }
  }

  _renderResources() {
    const host = this.dom.resourceList;
    if (!host || !this.project) return;

    const entries = [];

    for (const cb of this.project.codeBlocks || []) {
      entries.push({ id: cb.id, kind: "codeBlock", name: cb.name, badge: "Blocks", icon: ICONS.blocks, raw: cb });
    }
    for (const sc of this.project.scripts || []) {
      entries.push({ id: sc.id, kind: "script", name: sc.name, badge: "JS", icon: ICONS.code, raw: sc });
    }

    const assetCollections = [
      ["assets", "Asset"],
      ["models", "Model"],
      ["textures", "Texture"],
      ["audio", "Audio"],
      ["materials", "Material"],
      ["sprites", "Sprite"],
      ["resources", "Resource"]
    ];
    for (const [key, badge] of assetCollections) {
      for (const item of this.project[key] || []) {
        entries.push({
          id: item.id,
          kind: item.kind || key,
          name: item.name || item.id,
          badge: item.type || badge,
          icon: ICONS.asset,
          raw: item
        });
      }
    }

    host.innerHTML = "";
    if (entries.length === 0) {
      host.innerHTML = `<div class="glb-lsb-empty">No scripts or resources</div>`;
      return;
    }

    for (const entry of entries) {
      const isSelected =
        this.activeResource?.id === entry.id &&
        (!this.activeResource?.kind || this.activeResource.kind === entry.kind);

      const row = document.createElement("div");
      row.className = `glb-lsb-item${isSelected ? " active" : ""}`;
      row.tabIndex = 0;
      row.innerHTML = `
        <span class="glb-lsb-item-icon">${entry.icon}</span>
        <span class="glb-lsb-item-name">${this._escapeHtml(entry.name)}</span>
        <span class="glb-lsb-item-badge">${this._escapeHtml(entry.badge)}</span>
        <button type="button" class="glb-lsb-del-btn" title="Delete ${this._escapeHtml(entry.name)}" aria-label="Delete ${this._escapeHtml(entry.name)}">
          ${ICONS.trash}
        </button>
      `;

      row.addEventListener("click", () => {
        const resourcePayload = { ...entry.raw, kind: entry.kind };
        this.activeResource = resourcePayload;
        this._renderResources();
        this.onSelectResource?.(resourcePayload);
      });

      row.addEventListener("keydown", (e) => {
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          this.deleteResource(entry.kind, entry.id);
        }
      });

      row.querySelector(".glb-lsb-del-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        this.deleteResource(entry.kind, entry.id);
      });

      host.appendChild(row);
    }
  }

  _bindEvents() {
    this.dom.sceneSelect?.addEventListener("change", () => {
      if (!this.project) return;
      this.project.activeSceneId = this.dom.sceneSelect.value;
      const activeScene = this.project.getActiveScene();
      this.selectedObjectId = activeScene?.objects?.[0]?.id || null;
      this.render();
      this.onSelectScene?.(activeScene);
    });

    this.dom.btnAddScene?.addEventListener("click", () => {
      if (!this.project) return;
      const created =
        typeof this.project.addScene === "function"
          ? this.project.addScene()
          : null;
      if (created) {
        this.project.activeSceneId = created.id;
        this.selectedObjectId = null;
        this.render();
        this.onSelectScene?.(created);
        this.onChange?.();
      }
    });

    this.dom.btnDeleteScene?.addEventListener("click", () => {
      const activeScene = this.project?.getActiveScene();
      if (activeScene) this.deleteResource("scene", activeScene.id);
    });

    this.dom.primitiveSelect?.addEventListener("change", () => {
      const chosen = this.dom.primitiveSelect.value;
      if (!chosen) return;
      this.createPrimitiveObject(chosen);
      this.dom.primitiveSelect.value = "";
      this.dom.primitiveSelect._customSelect?.sync();
    });

    this.dom.btnAddLight?.addEventListener("click", () => {
      this.createLightObject("point");
    });

    this.container.querySelector("[data-add-sprite]")?.addEventListener("click", () => {
      if (!this.project) return;
      const scene = this.project.getActiveScene();
      const count = (scene?.objects || []).length;
      const spriteProps = {
        name: `Sprite ${count + 1}`,
        type: "sprite2d",
        visible: true,
        transform: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 } },
        appearance: { width: 64, height: 64, color: "#2563eb" }
      };
      const created =
        typeof this.project.addObject === "function"
          ? this.project.addObject(spriteProps, scene?.id)
          : { id: `spr_${Date.now().toString(36)}`, ...spriteProps };
      if (!scene.objects.includes(created)) scene.objects.push(created);
      this.selectedObjectId = created.id;
      this.render();
      this.onAddObject?.(created);
      this.onSelectObject?.(created.id);
      this.onChange?.();
    });

    this.dom.btnAddBlocks?.addEventListener("click", () => {
      if (!this.project || typeof this.project.addCodeBlockWorkspace !== "function") return;
      const created = this.project.addCodeBlockWorkspace();
      const resourcePayload = { ...created, kind: "codeBlock" };
      this.activeResource = resourcePayload;
      this.render();
      this.onSelectResource?.(resourcePayload);
      this.onChange?.();
    });

    this.dom.btnAddScript?.addEventListener("click", () => {
      if (!this.project) return;
      const created =
        typeof this.project.addScript === "function"
          ? this.project.addScript()
          : {
              id: `scr_${Date.now().toString(36)}`,
              name: `Script ${(this.project.scripts?.length || 0) + 1}.js`,
              source: "// Write game logic here\n"
            };
      if (!this.project.scripts.includes(created)) this.project.scripts.push(created);
      const resourcePayload = { ...created, kind: "script" };
      this.activeResource = resourcePayload;
      this.render();
      this.onSelectResource?.(resourcePayload);
      this.onChange?.();
    });
  }

  _escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
}

LeftSidebar.STYLES = `
.glb-lsb-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  overflow: hidden;
  user-select: none;
}

.glb-lsb-section {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  border-bottom: 1px solid #e2e8f0;
  gap: 6px;
}

.glb-lsb-grow {
  flex: 1;
  min-height: 0;
}

.glb-lsb-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.glb-lsb-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #475569;
}

.glb-lsb-header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.glb-lsb-chip-btn,
.glb-lsb-icon-btn {
  height: 23px;
  padding: 0 7px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  background: #f8fafc;
  color: #1e293b;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  cursor: pointer;
}

.glb-lsb-icon-btn {
  padding: 0 5px;
}

.glb-lsb-chip-btn:hover:not(:disabled),
.glb-lsb-icon-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
  background: #eff6ff;
}

.glb-lsb-icon-btn.danger:hover:not(:disabled) {
  border-color: #dc2626;
  color: #dc2626;
  background: #fef2f2;
}

.glb-lsb-icon-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.glb-lsb-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.glb-lsb-item {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 27px;
  padding: 0 6px;
  border-radius: 6px;
  font-size: 12px;
  color: #1e293b;
  cursor: pointer;
}

.glb-lsb-item:hover {
  background: #f1f5f9;
}

.glb-lsb-item.active {
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
}

.glb-lsb-item-icon {
  display: inline-flex;
  color: #64748b;
  flex-shrink: 0;
}

.glb-lsb-item.active .glb-lsb-item-icon {
  color: #2563eb;
}

.glb-lsb-item-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glb-lsb-item-badge {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #64748b;
  text-transform: capitalize;
  flex-shrink: 0;
}

.glb-lsb-del-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  flex-shrink: 0;
}

.glb-lsb-del-btn:hover {
  background: #fee2e2;
  color: #dc2626;
}

.glb-lsb-empty {
  padding: 12px 6px;
  font-size: 11.5px;
  color: #94a3b8;
  text-align: center;
}
`;

export { LeftSidebar };
