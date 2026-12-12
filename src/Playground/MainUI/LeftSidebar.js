const ICONS = {
  sprite: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  mesh: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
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
    this.activeTab = "hierarchy"; // "hierarchy" | "resources"
    this.lastState = null;
  }

  mount(container) {
    if (!container) return this;
    this.container = container;

    container.innerHTML = `
      <aside class="glb-ide-left">
        <div class="glb-ide-dock-tabs">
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
        this.activeTab = btn.dataset.tab;
        if (this.lastState) this.update(this.lastState);
      });
    });

    return this;
  }

  update(state) {
    this.lastState = state;
    if (!this.container || !state?.project) return;

    this.container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === this.activeTab);
    });

    if (this.activeTab === "hierarchy") {
      this._renderHierarchy(state);
    } else {
      this._renderResources(state);
    }
  }

  _renderHierarchy(state) {
    const { project, selectedObjectId } = state;
    const is2D = project.engineType === "2d";
    const scene = project.getActiveScene();
    const objects = scene?.objects || [];

    this.dom.toolbar.innerHTML = is2D
      ? `<button type="button" class="glb-ide-btn glb-ide-btn-full" data-add-obj="sprite2d">${ICONS.plus}<span>Add Sprite</span></button>`
      : `
        <div class="glb-ide-btn-row">
          <button type="button" class="glb-ide-btn" data-add-obj="box">${ICONS.plus}<span>Cube</span></button>
          <button type="button" class="glb-ide-btn" data-add-obj="sphere">${ICONS.plus}<span>Sphere</span></button>
          <button type="button" class="glb-ide-btn" data-add-obj="plane">${ICONS.plus}<span>Plane</span></button>
        </div>
      `;

    this.dom.toolbar.querySelectorAll("[data-add-obj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.callbacks.onAddObject?.(btn.dataset.addObj);
      });
    });

    if (objects.length === 0) {
      this.dom.content.innerHTML = `<div class="glb-ide-empty">No objects in "${escapeHtml(scene?.name || "Scene")}".</div>`;
      return;
    }

    this.dom.content.innerHTML = "";
    objects.forEach((obj) => {
      const row = document.createElement("div");
      row.className = "glb-ide-tree-item" + (obj.id === selectedObjectId ? " selected" : "");

      const left = document.createElement("div");
      left.className = "glb-ide-tree-main";
      left.innerHTML = `
        <span class="glb-ide-tree-icon">${obj.type === "sprite2d" ? ICONS.sprite : ICONS.mesh}</span>
        <span class="glb-ide-tree-name">${escapeHtml(obj.name)}</span>
      `;

      const actions = document.createElement("div");
      actions.className = "glb-ide-tree-actions";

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

      actions.append(visBtn, delBtn);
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

    this.dom.content.innerHTML = "";

    const sections = [
      { kind: "codeBlock", label: "Block Graphs", items: project.codeBlocks, badge: "blocks" },
      { kind: "script", label: "Scripts", items: project.scripts, badge: "js" },
      ...(!is2D
        ? [
            { kind: "shader", label: "Shaders", items: project.shaders, badge: "glsl" },
            { kind: "terrain", label: "Terrains", items: project.terrains, badge: "ast", canCreate: true },
            { kind: "material", label: "Materials", items: project.materials, badge: "mat", canCreate: true },
            { kind: "model", label: "Models", items: project.models, badge: "gml" }
          ]
        : []),
      { kind: "asset", label: "Assets", items: project.assets, badge: null }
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
          row.innerHTML = `
            <span class="glb-ide-tree-name">${escapeHtml(item.name)}</span>
            <span class="glb-ide-tag">${escapeHtml(sec.badge || item.category || "file")}</span>
          `;
          row.addEventListener("click", () => {
            this.callbacks.onOpenResource?.(sec.kind, item.id);
          });
          group.appendChild(row);
        });
      }

      this.dom.content.appendChild(group);
    });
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
