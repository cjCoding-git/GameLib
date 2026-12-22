import { CustomSelect } from "./CustomSelect.js";

const PRIMITIVES_3D = [
  { value: "box", label: "Cube" },
  { value: "sphere", label: "Sphere" },
  { value: "plane", label: "Plane" },
  { value: "cylinder", label: "Cylinder" },
  { value: "cone", label: "Cone" },
  { value: "torus", label: "Torus" },
  { value: "capsule", label: "Capsule" }
];

const LIGHT_TYPES = [
  { value: "directional", label: "Directional Light" },
  { value: "point", label: "Point Light" },
  { value: "spot", label: "Spot Light" },
  { value: "ambient", label: "Ambient Light" }
];

const ICONS = {
  sprite: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  box: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
  sphere: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3.5"/></svg>`,
  plane: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 4 22 12 12 20 2 12 12 4"/></svg>`,
  cylinder: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v14c0 1.66 3.13 3 7 3s7-1.34 7-3V5"/></svg>`,
  cone: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L4 18c0 1.66 3.58 3 8 3s8-1.34 8-3L12 3z"/></svg>`,
  torus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="9" ry="5"/><ellipse cx="12" cy="12" rx="3.5" ry="1.8"/></svg>`,
  capsule: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="5"/></svg>`,
  light: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/></svg>`,
  eye: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
  plus: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

class LeftSidebar {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.container = null;
    this.dom = {};
    this.activeTab = "hierarchy";
    this.selectedPrimitive = "box";
    this.selectedLightType = "point";
    this.lastState = null;
  }

  mount(container) {
    if (!container) return this;
    this.container = container;

    container.innerHTML = `
      <aside class="glb-ide-left">
        <div class="glb-ide-dock-tabs" data-ref="dockTabs">
          <button type="button" class="glb-ide-dock-tab active" data-tab="hierarchy">Hierarchy</button>
          <button type="button" class="glb-ide-dock-tab" data-tab="resources">Resources</button>
        </div>
        <div class="glb-ide-dock-toolbar" data-ref="toolbar"></div>
        <div class="glb-ide-dock-scroll" data-ref="content"></div>
      </aside>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    this.container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.lastState?.project?.config?.projectType === "pure" && btn.dataset.tab === "hierarchy") {
          return;
        }
        this.activeTab = btn.dataset.tab;
        if (this.lastState) this.update(this.lastState);
      });
    });

    return this;
  }

  update(state) {
    this.lastState = state;
    if (!this.container || !state?.project) return;

    const isPure = state.project.config?.projectType === "pure";
    if (state.project.id !== this._lastProjectId) {
      this._lastProjectId = state.project.id;
      this.activeTab = isPure ? "resources" : "hierarchy";
    }
    if (isPure) {
      this.activeTab = "resources";
    }

    if (this.dom.dockTabs) {
      this.dom.dockTabs.hidden = isPure;
    }

    this.container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === this.activeTab);
    });

    if (!isPure && this.activeTab === "hierarchy") {
      this._renderHierarchy(state);
    } else {
      this._renderResources(state);
    }
  }

  _renderHierarchy(state) {
    if (this.dom.toolbar) this.dom.toolbar.hidden = false;
    const { project, selectedObjectId } = state;
    const is2D = project.engineType === "2d";
    const scene = project.getActiveScene();
    const objects = scene?.objects || [];

    if (is2D) {
      this.dom.toolbar.innerHTML = `
        <div class="glb-ide-btn-row">
          <button type="button" class="glb-ide-btn" data-add-sprite>
            ${ICONS.plus}
            <span>Sprite</span>
          </button>
          <button type="button" class="glb-ide-btn" data-add-2d-light>
            ${ICONS.light}
            <span>Light</span>
          </button>
        </div>
      `;
      this.dom.toolbar.querySelector("[data-add-sprite]")?.addEventListener("click", () => {
        this.callbacks.onAddObject?.("sprite2d");
      });
      this.dom.toolbar.querySelector("[data-add-2d-light]")?.addEventListener("click", () => {
        this.callbacks.onAddLight?.("point");
      });
    } else {
      this.dom.toolbar.innerHTML = `
        <div class="glb-ide-add-shape-bar" style="margin-bottom:6px;">
          <select class="glb-ide-select glb-ide-select-full" data-primitive-select aria-label="3D Geometry Shape">
            ${PRIMITIVES_3D.map(
              (p) =>
                `<option value="${p.value}" ${this.selectedPrimitive === p.value ? "selected" : ""}>${p.label}</option>`
            ).join("")}
          </select>
          <button type="button" class="glb-ide-btn glb-ide-btn-primary" data-add-primitive title="Add Selected Geometry">
            ${ICONS.plus}
            <span>Mesh</span>
          </button>
        </div>
        <div class="glb-ide-add-shape-bar">
          <select class="glb-ide-select glb-ide-select-full" data-light-select aria-label="Light Type">
            ${LIGHT_TYPES.map(
              (l) =>
                `<option value="${l.value}" ${this.selectedLightType === l.value ? "selected" : ""}>${l.label}</option>`
            ).join("")}
          </select>
          <button type="button" class="glb-ide-btn" data-add-light title="Add Light Object">
            ${ICONS.light}
            <span>Light</span>
          </button>
        </div>
      `;

      const primSel = this.dom.toolbar.querySelector("[data-primitive-select]");
      CustomSelect.enhance(primSel);
      primSel.addEventListener("change", () => {
        this.selectedPrimitive = primSel.value;
      });
      this.dom.toolbar.querySelector("[data-add-primitive]").addEventListener("click", () => {
        const chosenPrim = primSel.value || this.selectedPrimitive || "box";
        this.selectedPrimitive = chosenPrim;
        this.callbacks.onAddObject?.(chosenPrim);
        const added = scene?.objects?.[scene.objects.length - 1];
        if (added && added.type === "mesh3d" && added.primitive !== chosenPrim) {
          added.primitive = chosenPrim;
          this.update(this.lastState);
        }
      });

      const lightSel = this.dom.toolbar.querySelector("[data-light-select]");
      CustomSelect.enhance(lightSel);
      lightSel.addEventListener("change", () => {
        this.selectedLightType = lightSel.value;
      });
      this.dom.toolbar.querySelector("[data-add-light]").addEventListener("click", () => {
        this.callbacks.onAddLight?.(this.selectedLightType);
      });
    }

    if (objects.length === 0) {
      this.dom.content.innerHTML = `<div class="glb-ide-empty">No objects in "${escapeHtml(scene?.name || "Scene")}".</div>`;
      return;
    }

    this.dom.content.innerHTML = "";
    objects.forEach((obj) => {
      const row = document.createElement("div");
      row.className = "glb-ide-tree-item" + (obj.id === selectedObjectId ? " selected" : "");

      const isLight = obj.type === "light";
      const shapeKey = isLight ? "light" : obj.type === "sprite2d" ? "sprite" : obj.primitive || "box";
      const iconSvg = ICONS[shapeKey] || ICONS.box;

      const left = document.createElement("div");
      left.className = "glb-ide-tree-main";
      left.innerHTML = `
        <span class="glb-ide-tree-icon">${iconSvg}</span>
        <span class="glb-ide-tree-name">${escapeHtml(obj.name)}</span>
      `;

      const actions = document.createElement("div");
      actions.className = "glb-ide-tree-actions";

      const shapeTag = document.createElement("span");
      shapeTag.className = "glb-ide-tag";
      shapeTag.textContent = isLight
        ? obj.light?.lightType || "light"
        : obj.type === "sprite2d"
          ? "2d"
          : obj.primitive || "mesh";

      const visBtn = document.createElement("button");
      visBtn.type = "button";
      visBtn.className = "glb-ide-mini-icon" + (obj.visible === false ? " is-muted" : "");
      visBtn.title = obj.visible === false ? "Show Object" : "Hide Object";
      visBtn.innerHTML = obj.visible === false ? ICONS.eyeOff : ICONS.eye;
      visBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onToggleObjectVisibility?.(obj.id);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "glb-ide-mini-icon danger";
      delBtn.title = "Delete Object";
      delBtn.innerHTML = ICONS.trash;
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onDeleteObject?.(obj.id);
      });

      actions.append(shapeTag, visBtn, delBtn);
      row.append(left, actions);
      row.addEventListener("click", () => {
        this.callbacks.onSelectObject?.(obj.id);
      });

      this.dom.content.appendChild(row);
    });
  }

  _renderResources(state) {
    const { project, activeResource } = state;
    const is2D = project.engineType === "2d";
    const isPure = project.config?.projectType === "pure";

    if (this.dom.toolbar) {
      this.dom.toolbar.hidden = isPure;
    }

    if (isPure) {
      this.dom.toolbar.innerHTML = "";
    } else {
      this.dom.toolbar.innerHTML = `
        <div class="glb-ide-btn-row">
          <button type="button" class="glb-ide-btn" data-create-res="codeBlock">${ICONS.plus}<span>Blocks</span></button>
          <button type="button" class="glb-ide-btn" data-create-res="script">${ICONS.plus}<span>Script</span></button>
          ${is2D ? "" : `<button type="button" class="glb-ide-btn" data-create-res="shader">${ICONS.plus}<span>Shader</span></button>`}
        </div>
      `;

      this.dom.toolbar.querySelectorAll("[data-create-res]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.callbacks.onCreateResource?.(btn.dataset.createRes);
        });
      });
    }

    this.dom.content.innerHTML = "";

    const sections = isPure
      ? [
          {
            kind: "script",
            label: "Script",
            items: (project.scripts || []).slice(0, 1),
            badge: "js",
            noDelete: true
          },
          ...(!is2D
            ? [
                // Remove this Materials line if you only want Images and Models in Pure 3D
                { kind: "material", label: "Materials", items: project.materials || [], badge: "mat", canCreate: true },
                { kind: "model", label: "Models", items: project.models || [], badge: "gml" }
              ]
            : []),
          { kind: "asset", label: "Assets", items: project.assets || [], badge: null }
        ]
      : [
          { kind: "codeBlock", label: "Block Graphs", items: project.codeBlocks || [], badge: "blocks" },
          { kind: "script", label: "Scripts", items: project.scripts || [], badge: "js" },
          ...(!is2D
            ? [
                { kind: "shader", label: "Shaders", items: project.shaders || [], badge: "glsl" },
                { kind: "terrain", label: "Terrains", items: project.terrains || [], badge: "ast", canCreate: true },
                { kind: "material", label: "Materials", items: project.materials || [], badge: "mat", canCreate: true },
                { kind: "model", label: "Models", items: project.models || [], badge: "gml" }
              ]
            : []),
          { kind: "asset", label: "Assets", items: project.assets || [], badge: null }
        ];

    sections.forEach((sec) => {
      const group = document.createElement("div");
      group.className = "glb-ide-res-group";

      const head = document.createElement("div");
      head.className = "glb-ide-res-head";
      head.innerHTML = `<span>${sec.label} (${sec.items.length})</span>`;

      if (sec.canCreate) {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "glb-ide-mini-icon";
        addBtn.innerHTML = ICONS.plus;
        addBtn.title = `New ${sec.label.slice(0, -1)}`;
        addBtn.addEventListener("click", () => this.callbacks.onCreateResource?.(sec.kind));
        head.appendChild(addBtn);
      }

      group.appendChild(head);

      if (sec.items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "glb-ide-res-empty";
        empty.textContent = "None";
        group.appendChild(empty);
      } else {
        sec.items.forEach((item) => {
          const isSelected = activeResource?.kind === sec.kind && activeResource?.id === item.id;
          const row = document.createElement("div");
          row.className = "glb-ide-tree-item" + (isSelected ? " selected" : "");

          const main = document.createElement("div");
          main.className = "glb-ide-tree-main";
          main.innerHTML = `<span class="glb-ide-tree-name">${escapeHtml(item.name)}</span>`;

          const actions = document.createElement("div");
          actions.className = "glb-ide-tree-actions";

          const tag = document.createElement("span");
          tag.className = "glb-ide-tag";
          tag.textContent = sec.badge || item.category || "file";

          actions.append(tag);

          if (!sec.noDelete) {
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "glb-ide-mini-icon danger";
            delBtn.title = `Delete ${item.name}`;
            delBtn.innerHTML = ICONS.trash;
            delBtn.addEventListener("click", (e) => {
              e.stopPropagation();
              this._deleteResource(state, sec.kind, item.id);
            });
            actions.append(delBtn);
          }

          row.append(main, actions);
          row.addEventListener("click", () => {
            this.callbacks.onOpenResource?.(sec.kind, item.id);
          });
          group.appendChild(row);
        });
      }

      this.dom.content.appendChild(group);
    });
  }

  _deleteResource(state, kind, id) {
    if (typeof this.callbacks.onDeleteResource === "function") {
      this.callbacks.onDeleteResource(kind, id);
      return;
    }

    const project = state?.project;
    if (!project || !id) return;

    const isPure = project.config?.projectType === "pure";
    if (isPure && ["script", "codeBlock", "shader", "terrain"].includes(kind)) {
      return;
    }

    const detachFromObjects = (prop) => {
      for (const sc of project.scenes || []) {
        for (const obj of sc.objects || []) {
          if (Array.isArray(obj[prop])) {
            obj[prop] = obj[prop].filter((x) => x !== id);
          }
        }
      }
    };

    const collectionMap = {
      codeBlock: "codeBlocks",
      script: "scripts",
      shader: "shaders",
      terrain: "terrains",
      material: "materials",
      model: "models",
      asset: "assets"
    };

    const listKey = collectionMap[kind];
    if (listKey && Array.isArray(project[listKey])) {
      project[listKey] = project[listKey].filter((entry) => entry.id !== id);
    }

    if (kind === "codeBlock") {
      detachFromObjects("codeBlockIds");
      if (project.codeBlocks.length === 0 && typeof project.addCodeBlockWorkspace === "function") {
        project.addCodeBlockWorkspace({ name: "Main Logic" });
      }
    } else if (kind === "script") {
      detachFromObjects("scriptIds");
    } else if (kind === "material" || kind === "model" || kind === "asset") {
      for (const sc of project.scenes || []) {
        for (const obj of sc.objects || []) {
          if (obj.materialId === id) obj.materialId = null;
          if (obj.modelId === id) obj.modelId = null;
          if (obj.assetId === id) obj.assetId = null;
        }
      }
    }

    if (state.activeResource?.kind === kind && state.activeResource?.id === id) {
      const next = isPure
        ? project.scripts?.[0]
          ? { kind: "script", id: project.scripts[0].id }
          : null
        : project.codeBlocks?.[0]
          ? { kind: "codeBlock", id: project.codeBlocks[0].id }
          : project.scripts?.[0]
            ? { kind: "script", id: project.scripts[0].id }
            : null;
      if (next) {
        this.callbacks.onOpenResource?.(next.kind, next.id);
      }
    }

    this.callbacks.onChange?.();
    this.update(state);
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }
}

export { LeftSidebar };
