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

const ICONS = {
  plus: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

class RightSidebar {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.container = null;
    this.dom = {};
  }

  mount(container) {
    if (!container) return this;
    this.container = container;

    container.innerHTML = `
      <aside class="glb-ide-right">
        <div class="glb-ide-right-head">
          <span data-ref="title">Inspector</span>
          <span class="glb-ide-tag" data-ref="badge">Scene</span>
        </div>
        <div class="glb-ide-dock-scroll" data-ref="body"></div>
      </aside>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    return this;
  }

  update(state) {
    if (!this.container || !state?.project) return;

    if (state.selectedNode) {
      this.dom.title.textContent = state.selectedNode.title || "Block Node";
      this.dom.badge.textContent = state.selectedNode.kind || "node";
      this._renderBlockNodeInspector(state);
      CustomSelect.enhanceAll(this.dom.body);
      return;
    }

    const scene = state.project.getActiveScene();
    const obj = scene?.objects?.find((o) => o.id === state.selectedObjectId) || null;

    if (obj) {
      this.dom.title.textContent = obj.name || "Object";
      this.dom.badge.textContent = obj.primitive || obj.type || "object";
      this._renderObjectInspector(state, obj);
      CustomSelect.enhanceAll(this.dom.body);
      return;
    }

    this.dom.title.textContent = "Scene Settings";
    this.dom.badge.textContent = state.project.engineType.toUpperCase();
    this._renderSceneSettingsInspector(state, scene);
    CustomSelect.enhanceAll(this.dom.body);
  }

  /* =========================================================================
   * 1. Selected Graph Node Inspector
   * ========================================================================= */

  _renderBlockNodeInspector(state) {
    const { selectedNode, activeBlockDef } = state;
    const body = this.dom.body;
    body.innerHTML = "";

    const metaSec = this._createSection("Node Info");
    metaSec.innerHTML += `
      <div class="glb-ide-field">
        <label>Title</label>
        <input type="text" class="glb-ide-input" data-node-title value="${escapeHtml(selectedNode.title)}" />
      </div>
      <div class="glb-ide-field-inline">
        <span>Type ID</span>
        <code>${escapeHtml(selectedNode.typeId)}</code>
      </div>
    `;
    metaSec.querySelector("[data-node-title]").addEventListener("input", (e) => {
      selectedNode.title = e.target.value.trim() || selectedNode.title;
      this.callbacks.onGraphMutated?.();
    });
    body.appendChild(metaSec);

    if (Array.isArray(selectedNode.inputs) && selectedNode.inputs.length > 0) {
      const inputsSec = this._createSection(
        selectedNode.kind === "swallow" ? "Exposed Swallow Inputs" : "Parameters"
      );

      selectedNode.inputs.forEach((pin) => {
        if (pin.type === "exec") return;
        const defPin = activeBlockDef?.inputs?.find((p) => p.id === pin.id);
        const options = defPin?.options || pin.options;

        const row = document.createElement("div");
        row.className = "glb-ide-field";

        const lbl = document.createElement("label");
        lbl.textContent = `${pin.label || pin.id} (${pin.type})`;
        row.appendChild(lbl);

        if (Array.isArray(options) && options.length > 0) {
          const sel = document.createElement("select");
          sel.className = "glb-ide-select glb-ide-select-full";
          options.forEach((optVal) => {
            const opt = document.createElement("option");
            opt.value = optVal;
            opt.textContent = String(optVal);
            opt.selected = String(pin.literal ?? defPin?.literal) === String(optVal);
            sel.appendChild(opt);
          });
          sel.addEventListener("change", () => {
            pin.literal = sel.value;
            this.callbacks.onGraphMutated?.();
          });
          row.appendChild(sel);
        } else if (pin.type === "boolean") {
          row.className = "glb-ide-field-inline";
          const chk = document.createElement("input");
          chk.type = "checkbox";
          chk.className = "glb-ide-switch";
          chk.checked = Boolean(pin.literal);
          chk.addEventListener("change", () => {
            pin.literal = chk.checked;
            this.callbacks.onGraphMutated?.();
          });
          row.appendChild(chk);
        } else if (
          typeof pin.literal === "number" ||
          pin.type === "number" ||
          pin.type === "glslFloat" ||
          pin.type === "glslInt"
        ) {
          const num = document.createElement("input");
          num.type = "number";
          num.step = "any";
          num.className = "glb-ide-input";
          num.value = Number(pin.literal ?? 0);
          num.addEventListener("input", () => {
            pin.literal = Number(num.value) || 0;
            this.callbacks.onGraphMutated?.();
          });
          row.appendChild(num);
        } else if (typeof pin.literal === "string" || pin.type === "string") {
          const txt = document.createElement("input");
          txt.type = "text";
          txt.className = "glb-ide-input";
          txt.value = String(pin.literal ?? "");
          txt.addEventListener("input", () => {
            pin.literal = txt.value;
            this.callbacks.onGraphMutated?.();
          });
          row.appendChild(txt);
        }

        inputsSec.appendChild(row);
      });

      body.appendChild(inputsSec);
    }

    if (selectedNode.typeId === "logic.flow.switch") {
      const cases = Array.isArray(selectedNode.data.cases) ? selectedNode.data.cases : [];
      const switchSec = this._createSection("Switch Cases");

      cases.forEach((caseVal, idx) => {
        const row = document.createElement("div");
        row.className = "glb-ide-btn-row";
        row.style.marginBottom = "6px";

        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "glb-ide-input";
        inp.value = String(caseVal);
        inp.addEventListener("input", () => {
          selectedNode.data.cases[idx] = inp.value;
          const outPin = selectedNode.outputs.find((p) => p.id === `case_${idx}`);
          if (outPin) outPin.label = `Case: ${inp.value}`;
          this.callbacks.onGraphMutated?.();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "glb-ide-btn";
        delBtn.title = "Remove Case";
        delBtn.innerHTML = ICONS.trash;
        delBtn.addEventListener("click", () => {
          selectedNode.data.cases.splice(idx, 1);
          this._syncSwitchOutputs(selectedNode);
          this.callbacks.onGraphMutated?.();
        });

        row.append(inp, delBtn);
        switchSec.appendChild(row);
      });

      const addCaseBtn = document.createElement("button");
      addCaseBtn.type = "button";
      addCaseBtn.className = "glb-ide-btn glb-ide-btn-full";
      addCaseBtn.innerHTML = `${ICONS.plus}<span>Add Switch Case</span>`;
      addCaseBtn.addEventListener("click", () => {
        if (!Array.isArray(selectedNode.data.cases)) selectedNode.data.cases = [];
        const nextIdx = selectedNode.data.cases.length;
        selectedNode.data.cases.push(`case_${nextIdx}`);
        this._syncSwitchOutputs(selectedNode);
        this.callbacks.onGraphMutated?.();
      });

      switchSec.appendChild(addCaseBtn);
      body.appendChild(switchSec);
    }
  }

  _syncSwitchOutputs(switchNode) {
    const cases = switchNode.data.cases || [];
    const casePins = cases.map((c, idx) => ({
      id: `case_${idx}`,
      label: `Case: ${c}`,
      type: "exec"
    }));
    switchNode.outputs = [
      ...casePins,
      { id: "defaultExec", label: "Default", type: "exec" },
      { id: "nextExec", label: "After", type: "exec" }
    ];
  }

  /* =========================================================================
   * 2. Selected Scene Object Inspector
   * ========================================================================= */

  _renderObjectInspector(state, obj) {
    const { project } = state;
    const is2D = project.engineType === "2d";
    const body = this.dom.body;
    body.innerHTML = "";

    const genSec = this._createSection("General");
    genSec.innerHTML += `
      <div class="glb-ide-field">
        <label>Name</label>
        <input type="text" class="glb-ide-input" data-obj-name value="${escapeHtml(obj.name)}" />
      </div>
      ${
        !is2D && obj.type === "mesh3d"
          ? `
        <div class="glb-ide-field">
          <label>Geometry Shape</label>
          <select class="glb-ide-select glb-ide-select-full" data-obj-primitive>
            ${PRIMITIVES_3D.map(
              (p) =>
                `<option value="${p.value}" ${(obj.primitive || "box") === p.value ? "selected" : ""}>${p.label}</option>`
            ).join("")}
          </select>
        </div>
      `
          : ""
      }
      <div class="glb-ide-field-inline">
        <label for="glb-obj-vis">Visible</label>
        <input id="glb-obj-vis" type="checkbox" class="glb-ide-switch" data-obj-vis ${obj.visible !== false ? "checked" : ""} />
      </div>
    `;

    genSec.querySelector("[data-obj-name]").addEventListener("input", (e) => {
      obj.name = e.target.value.trim() || "Object";
      this.callbacks.onObjectMutated?.(obj);
    });

    genSec.querySelector("[data-obj-primitive]")?.addEventListener("change", (e) => {
      obj.primitive = e.target.value;
      this.callbacks.onObjectMutated?.(obj);
    });

    genSec.querySelector("[data-obj-vis]").addEventListener("change", (e) => {
      obj.visible = e.target.checked;
      this.callbacks.onObjectMutated?.(obj);
    });
    body.appendChild(genSec);

    // Transform
    const trSec = this._createSection("Transform");
    if (is2D) {
      trSec.appendChild(
        this._createVec2Row("Position", obj.transform.position, () => this.callbacks.onObjectMutated?.(obj))
      );
      const rotRow = document.createElement("div");
      rotRow.className = "glb-ide-field";
      rotRow.innerHTML = `<label>Rotation (Deg)</label><input type="number" step="1" class="glb-ide-input" value="${Number(obj.transform.rotation || 0)}" />`;
      rotRow.querySelector("input").addEventListener("input", (e) => {
        obj.transform.rotation = Number(e.target.value) || 0;
        this.callbacks.onObjectMutated?.(obj);
      });
      trSec.appendChild(rotRow);
      trSec.appendChild(
        this._createVec2Row("Scale", obj.transform.scale, () => this.callbacks.onObjectMutated?.(obj))
      );
    } else {
      trSec.appendChild(
        this._createVec3Row("Position", obj.transform.position, () => this.callbacks.onObjectMutated?.(obj))
      );
      trSec.appendChild(
        this._createVec3Row("Rotation", obj.transform.rotation, () => this.callbacks.onObjectMutated?.(obj))
      );
      trSec.appendChild(
        this._createVec3Row("Scale", obj.transform.scale, () => this.callbacks.onObjectMutated?.(obj))
      );
    }
    body.appendChild(trSec);

    // Appearance
    const appSec = this._createSection("Appearance");
    appSec.innerHTML += `
      <div class="glb-ide-field-inline">
        <label>Color</label>
        <input type="color" data-obj-color value="${escapeHtml(obj.appearance?.color || "#2563eb")}" />
      </div>
    `;
    appSec.querySelector("[data-obj-color]").addEventListener("input", (e) => {
      if (!obj.appearance) obj.appearance = {};
      obj.appearance.color = e.target.value;
      this.callbacks.onObjectMutated?.(obj);
    });

    if (is2D) {
      appSec.innerHTML += `
        <div class="glb-ide-vec-row">
          <label>W <input type="number" data-w value="${obj.appearance?.width ?? 64}" /></label>
          <label>H <input type="number" data-h value="${obj.appearance?.height ?? 64}" /></label>
        </div>
      `;
      appSec.querySelector("[data-w]").addEventListener("input", (e) => {
        obj.appearance.width = Number(e.target.value) || 1;
        this.callbacks.onObjectMutated?.(obj);
      });
      appSec.querySelector("[data-h]").addEventListener("input", (e) => {
        obj.appearance.height = Number(e.target.value) || 1;
        this.callbacks.onObjectMutated?.(obj);
      });
    } else if (project.shaders.length > 0) {
      const shdRow = document.createElement("div");
      shdRow.className = "glb-ide-field";
      shdRow.innerHTML = `<label>Assigned Shader</label>`;
      const sel = document.createElement("select");
      sel.className = "glb-ide-select glb-ide-select-full";
      sel.innerHTML =
        `<option value="">Default PBR</option>` +
        project.shaders
          .map(
            (s) =>
              `<option value="${s.id}" ${obj.appearance?.shaderId === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`
          )
          .join("");
      sel.addEventListener("change", () => {
        obj.appearance.shaderId = sel.value || null;
        this.callbacks.onObjectMutated?.(obj);
      });
      shdRow.appendChild(sel);
      appSec.appendChild(shdRow);
    }
    body.appendChild(appSec);

    // Physics
    const physSec = this._createSection("Physics");
    physSec.innerHTML += `
      <div class="glb-ide-field-inline">
        <label>Enable RigidBody</label>
        <input type="checkbox" class="glb-ide-switch" data-phys-en ${obj.physics?.enabled ? "checked" : ""} />
      </div>
      <div class="glb-ide-field">
        <label>Body Type</label>
        <select class="glb-ide-select glb-ide-select-full" data-phys-type>
          <option value="dynamic" ${obj.physics?.bodyType === "dynamic" ? "selected" : ""}>Dynamic</option>
          <option value="static" ${obj.physics?.bodyType === "static" ? "selected" : ""}>Static</option>
          <option value="kinematic" ${obj.physics?.bodyType === "kinematic" ? "selected" : ""}>Kinematic</option>
        </select>
      </div>
    `;
    physSec.querySelector("[data-phys-en]").addEventListener("change", (e) => {
      if (!obj.physics) obj.physics = {};
      obj.physics.enabled = e.target.checked;
      this.callbacks.onObjectMutated?.(obj);
    });
    physSec.querySelector("[data-phys-type]").addEventListener("change", (e) => {
      if (!obj.physics) obj.physics = {};
      obj.physics.bodyType = e.target.value;
      this.callbacks.onObjectMutated?.(obj);
    });
    body.appendChild(physSec);

    // Attached Logic & Scripts
    const logicSec = this._createSection("Logic & Scripts");
    if (!Array.isArray(obj.codeBlockIds)) obj.codeBlockIds = [];
    if (!Array.isArray(obj.scriptIds)) obj.scriptIds = [];

    if (project.codeBlocks.length === 0 && project.scripts.length === 0) {
      const hint = document.createElement("div");
      hint.className = "glb-ide-res-empty";
      hint.textContent = "No block graphs or scripts created yet.";
      logicSec.appendChild(hint);
    } else {
      project.codeBlocks.forEach((cb) => {
        const checked = obj.codeBlockIds.includes(cb.id);
        const row = document.createElement("div");
        row.className = "glb-ide-field-inline";
        row.innerHTML = `
          <label class="glb-ide-check-label">
            <input type="checkbox" ${checked ? "checked" : ""} />
            <span>${escapeHtml(cb.name)}</span>
          </label>
          <span class="glb-ide-tag">blocks</span>
        `;
        row.querySelector("input").addEventListener("change", (e) => {
          if (e.target.checked) {
            if (!obj.codeBlockIds.includes(cb.id)) obj.codeBlockIds.push(cb.id);
          } else {
            obj.codeBlockIds = obj.codeBlockIds.filter((id) => id !== cb.id);
          }
          this.callbacks.onObjectMutated?.(obj);
        });
        logicSec.appendChild(row);
      });

      project.scripts.forEach((sc) => {
        const checked = obj.scriptIds.includes(sc.id);
        const row = document.createElement("div");
        row.className = "glb-ide-field-inline";
        row.innerHTML = `
          <label class="glb-ide-check-label">
            <input type="checkbox" ${checked ? "checked" : ""} />
            <span>${escapeHtml(sc.name)}</span>
          </label>
          <span class="glb-ide-tag">js</span>
        `;
        row.querySelector("input").addEventListener("change", (e) => {
          if (e.target.checked) {
            if (!obj.scriptIds.includes(sc.id)) obj.scriptIds.push(sc.id);
          } else {
            obj.scriptIds = obj.scriptIds.filter((id) => id !== sc.id);
          }
          this.callbacks.onObjectMutated?.(obj);
        });
        logicSec.appendChild(row);
      });
    }
    body.appendChild(logicSec);
  }

  /* =========================================================================
   * 3. Scene Settings Inspector (Shown when no object is selected)
   * ========================================================================= */

  _renderSceneSettingsInspector(state, scene) {
    const { project } = state;
    const body = this.dom.body;
    body.innerHTML = "";

    if (scene) {
      const sec = this._createSection("Active Scene");
      sec.innerHTML += `
        <div class="glb-ide-field">
          <label>Scene Name</label>
          <input type="text" class="glb-ide-input" data-scene-name value="${escapeHtml(scene.name)}" />
        </div>
      `;
      sec.querySelector("[data-scene-name]").addEventListener("input", (e) => {
        scene.name = e.target.value.trim() || "Scene";
        this.callbacks.onSceneMutated?.();
      });
      body.appendChild(sec);
    }

    const worldSec = this._createSection("World & Physics");
    worldSec.innerHTML += `
      <div class="glb-ide-field-inline">
        <label>Clear Color</label>
        <input type="color" data-bg-color value="${escapeHtml(project.config.viewport.backgroundColor)}" />
      </div>
      <div class="glb-ide-field-inline">
        <label>Physics Enabled</label>
        <input type="checkbox" class="glb-ide-switch" data-world-phys ${project.config.physics.enabled ? "checked" : ""} />
      </div>
    `;
    worldSec.querySelector("[data-bg-color]").addEventListener("input", (e) => {
      project.config.viewport.backgroundColor = e.target.value;
      this.callbacks.onSceneMutated?.();
    });
    worldSec.querySelector("[data-world-phys]").addEventListener("change", (e) => {
      project.config.physics.enabled = e.target.checked;
      this.callbacks.onSceneMutated?.();
    });
    body.appendChild(worldSec);
  }

  _createSection(title) {
    const sec = document.createElement("div");
    sec.className = "glb-ide-insp-section";
    const head = document.createElement("div");
    head.className = "glb-ide-insp-head";
    head.textContent = title;
    sec.appendChild(head);
    return sec;
  }

  _createVec2Row(label, vec, onChange) {
    const wrap = document.createElement("div");
    wrap.className = "glb-ide-field";
    wrap.innerHTML = `
      <label>${label}</label>
      <div class="glb-ide-vec-row">
        <label>X <input type="number" step="0.5" data-axis="x" value="${Number(vec?.x ?? 0)}" /></label>
        <label>Y <input type="number" step="0.5" data-axis="y" value="${Number(vec?.y ?? 0)}" /></label>
      </div>
    `;
    wrap.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("input", () => {
        vec[inp.dataset.axis] = Number(inp.value) || 0;
        onChange();
      });
    });
    return wrap;
  }

  _createVec3Row(label, vec, onChange) {
    const wrap = document.createElement("div");
    wrap.className = "glb-ide-field";
    wrap.innerHTML = `
      <label>${label}</label>
      <div class="glb-ide-vec-row">
        <label>X <input type="number" step="0.5" data-axis="x" value="${Number(vec?.x ?? 0)}" /></label>
        <label>Y <input type="number" step="0.5" data-axis="y" value="${Number(vec?.y ?? 0)}" /></label>
        <label>Z <input type="number" step="0.5" data-axis="z" value="${Number(vec?.z ?? 0)}" /></label>
      </div>
    `;
    wrap.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("input", () => {
        vec[inp.dataset.axis] = Number(inp.value) || 0;
        onChange();
      });
    });
    return wrap;
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }
}

export { RightSidebar };
