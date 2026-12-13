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

const COLLIDER_SHAPES = [
  { value: "auto", label: "Auto (Match Geometry)" },
  { value: "box", label: "Box Collider" },
  { value: "sphere", label: "Sphere Collider" },
  { value: "capsule", label: "Capsule Collider" },
  { value: "plane", label: "Plane Collider" }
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

function normalizeHexColor(value) {
  const hex = String(value ?? "").trim().replace(/^#/, "");
  if (/^[\da-f]{3}$/i.test(hex)) {
    return `#${hex
      .split("")
      .map((digit) => digit + digit)
      .join("")
      .toLowerCase()}`;
  }
  if (/^[\da-f]{6}$/i.test(hex)) return `#${hex.toLowerCase()}`;
  return null;
}

function colorControlMarkup(label, key, value) {
  const color = normalizeHexColor(value) || "#ffffff";
  return `
    <div class="glb-ide-field glb-ide-color-field">
      <label>${escapeHtml(label)}</label>
      <div class="glb-ide-color-row">
        <input type="color" data-color-picker="${key}" value="${color}" aria-label="${escapeHtml(label)} picker" />
        <input type="text" class="glb-ide-input glb-ide-color-hex" data-color-hex="${key}" value="${color}" maxlength="7" spellcheck="false" aria-label="${escapeHtml(label)} hex value" />
      </div>
    </div>
  `;
}

function bindColorControl(container, key, getValue, setValue, onChange) {
  const picker = container.querySelector(`[data-color-picker="${key}"]`);
  const hexInput = container.querySelector(`[data-color-hex="${key}"]`);
  if (!picker || !hexInput) return;

  const applyColor = (color) => {
    setValue(color);
    picker.value = color;
    onChange?.();
  };

  picker.addEventListener("input", () => {
    hexInput.value = picker.value;
    applyColor(picker.value);
  });
  hexInput.addEventListener("input", () => {
    const color = normalizeHexColor(hexInput.value);
    if (!color) return;
    picker.value = color;
    applyColor(color);
  });
  hexInput.addEventListener("blur", () => {
    const color = normalizeHexColor(hexInput.value) || normalizeHexColor(getValue()) || "#ffffff";
    hexInput.value = color;
    picker.value = color;
    if (color !== normalizeHexColor(getValue())) applyColor(color);
  });
}

function ensurePhysicsDefaults(obj, is2D) {
  if (!obj.physics) obj.physics = {};
  const p = obj.physics;
  if (typeof p.enabled !== "boolean") p.enabled = false;
  if (!p.bodyType) p.bodyType = "dynamic";
  if (!p.colliderShape) p.colliderShape = "auto";
  if (typeof p.mass !== "number") p.mass = 1;
  if (typeof p.gravityScale !== "number") p.gravityScale = 1;
  if (typeof p.restitution !== "number") p.restitution = 0.2;
  if (typeof p.friction !== "number") p.friction = 0.5;
  if (typeof p.linearDamping !== "number") p.linearDamping = 0.05;
  if (typeof p.angularDamping !== "number") p.angularDamping = 0.05;
  if (typeof p.isTrigger !== "boolean") p.isTrigger = false;
  if (!p.lockRotation) {
    p.lockRotation = is2D ? { z: false } : { x: false, y: false, z: false };
  }
  if (!p.initialVelocity) {
    p.initialVelocity = is2D ? { x: 0, y: 0 } : { x: 0, y: 0, z: 0 };
  }
  return p;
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

    this.dom.body.addEventListener("focusout", () => {
      setTimeout(() => {
        if (this.dom.body && !this.dom.body.contains(document.activeElement)) {
          this.callbacks.onInspectorBlur?.();
        }
      }, 0);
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
      this.dom.badge.textContent =
        obj.type === "light" ? obj.light?.lightType || "light" : obj.primitive || obj.type || "object";
      this._renderObjectInspector(state, obj);
      CustomSelect.enhanceAll(this.dom.body);
      return;
    }

    this.dom.title.textContent = "Scene Settings";
    this.dom.badge.textContent = state.project.engineType.toUpperCase();
    this._renderSceneSettingsInspector(state, scene);
    CustomSelect.enhanceAll(this.dom.body);
  }

  updateObjectSummary(obj) {
    if (!obj || !this.dom.title || !this.dom.badge) return;
    this.dom.title.textContent = obj.name || "Object";
    this.dom.badge.textContent =
      obj.type === "light" ? obj.light?.lightType || "light" : obj.primitive || obj.type || "object";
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
   * 2. Selected Scene Object Inspector (Mesh, Sprite, or Light)
   * ========================================================================= */

  _renderObjectInspector(state, obj) {
    const { project } = state;
    const is2D = project.engineType === "2d";
    const isLight = obj.type === "light";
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
      if (!isLight) {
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
      }
    } else {
      trSec.appendChild(
        this._createVec3Row("Position", obj.transform.position, () => this.callbacks.onObjectMutated?.(obj))
      );
      trSec.appendChild(
        this._createVec3Row("Rotation", obj.transform.rotation, () => this.callbacks.onObjectMutated?.(obj))
      );
      if (!isLight) {
        trSec.appendChild(
          this._createVec3Row("Scale", obj.transform.scale, () => this.callbacks.onObjectMutated?.(obj))
        );
      }
    }
    body.appendChild(trSec);

    // Light Properties (when object is a Light)
    if (isLight) {
      if (!obj.light) {
        obj.light = {
          lightType: "point",
          color: "#fffbeb",
          intensity: 1.5,
          range: 18,
          spotAngle: 45,
          castShadows: true
        };
      }
      const lt = obj.light;
      const lightSec = this._createSection("Light Properties");
      lightSec.innerHTML += `
        <div class="glb-ide-field">
          <label>Light Type</label>
          <select class="glb-ide-select glb-ide-select-full" data-light-type>
            ${LIGHT_TYPES.map(
              (t) => `<option value="${t.value}" ${lt.lightType === t.value ? "selected" : ""}>${t.label}</option>`
            ).join("")}
          </select>
        </div>
        ${colorControlMarkup("Light Color", "light", lt.color || "#fffbeb")}
        <div class="glb-ide-field">
          <label>Intensity</label>
          <input type="number" step="0.1" min="0" max="50" class="glb-ide-input" data-light-intensity value="${Number(lt.intensity ?? 1.5)}" />
        </div>
        <div class="glb-ide-field" data-light-range-row ${lt.lightType === "point" || lt.lightType === "spot" ? "" : "hidden"}>
          <label>Range</label>
          <input type="number" step="0.5" min="0.5" max="200" class="glb-ide-input" data-light-range value="${Number(lt.range ?? 18)}" />
        </div>
        <div class="glb-ide-field" data-light-angle-row ${lt.lightType === "spot" ? "" : "hidden"}>
          <label>Spot Angle (Deg)</label>
          <input type="number" step="1" min="5" max="170" class="glb-ide-input" data-light-angle value="${Number(lt.spotAngle ?? 45)}" />
        </div>
        <div class="glb-ide-field-inline" data-light-shadows-row ${lt.lightType !== "ambient" ? "" : "hidden"}>
          <label>Cast Shadows</label>
          <input type="checkbox" class="glb-ide-switch" data-light-shadows ${lt.castShadows !== false ? "checked" : ""} />
        </div>
      `;

      lightSec.querySelector("[data-light-type]").addEventListener("change", (e) => {
        lt.lightType = e.target.value;
        lightSec.querySelector("[data-light-range-row]").hidden = lt.lightType !== "point" && lt.lightType !== "spot";
        lightSec.querySelector("[data-light-angle-row]").hidden = lt.lightType !== "spot";
        lightSec.querySelector("[data-light-shadows-row]").hidden = lt.lightType === "ambient";
        this.callbacks.onObjectMutated?.(obj);
      });
      bindColorControl(
        lightSec,
        "light",
        () => lt.color,
        (color) => {
          lt.color = color;
        },
        () => this.callbacks.onObjectMutated?.(obj)
      );
      lightSec.querySelector("[data-light-intensity]").addEventListener("input", (e) => {
        lt.intensity = Math.max(0, Number(e.target.value) || 0);
        this.callbacks.onObjectMutated?.(obj);
      });
      lightSec.querySelector("[data-light-range]")?.addEventListener("input", (e) => {
        lt.range = Math.max(0.1, Number(e.target.value) || 1);
        this.callbacks.onObjectMutated?.(obj);
      });
      lightSec.querySelector("[data-light-angle]")?.addEventListener("input", (e) => {
        lt.spotAngle = Math.min(175, Math.max(1, Number(e.target.value) || 45));
        this.callbacks.onObjectMutated?.(obj);
      });
      lightSec.querySelector("[data-light-shadows]")?.addEventListener("change", (e) => {
        lt.castShadows = e.target.checked;
        this.callbacks.onObjectMutated?.(obj);
      });
      body.appendChild(lightSec);
    }

    // Appearance (for meshes / sprites)
    if (!isLight) {
      const appSec = this._createSection("Appearance");
      appSec.innerHTML += `
        ${colorControlMarkup("Color", "object", obj.appearance?.color || "#2563eb")}
      `;
      bindColorControl(
        appSec,
        "object",
        () => obj.appearance?.color || "#2563eb",
        (color) => {
          if (!obj.appearance) obj.appearance = {};
          obj.appearance.color = color;
        },
        () => this.callbacks.onObjectMutated?.(obj)
      );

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

      // Physics (Full Configurable RigidBody & Material Properties)
      const phys = ensurePhysicsDefaults(obj, is2D);
      const physSec = this._createSection("Physics");
      physSec.innerHTML += `
        <div class="glb-ide-field-inline">
          <label>Enable RigidBody</label>
          <input type="checkbox" class="glb-ide-switch" data-phys-en ${phys.enabled ? "checked" : ""} />
        </div>
        <div class="glb-ide-field">
          <label>Body Type</label>
          <select class="glb-ide-select glb-ide-select-full" data-phys-type>
            <option value="dynamic" ${phys.bodyType === "dynamic" ? "selected" : ""}>Dynamic (Simulated)</option>
            <option value="static" ${phys.bodyType === "static" ? "selected" : ""}>Static (Immovable)</option>
            <option value="kinematic" ${phys.bodyType === "kinematic" ? "selected" : ""}>Kinematic (Script Driven)</option>
          </select>
        </div>
        <div class="glb-ide-field">
          <label>Collider Shape</label>
          <select class="glb-ide-select glb-ide-select-full" data-phys-collider>
            ${COLLIDER_SHAPES.map(
              (c) =>
                `<option value="${c.value}" ${phys.colliderShape === c.value ? "selected" : ""}>${c.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="glb-ide-vec-row" style="margin-bottom:8px;">
          <label title="Mass (kg)">Mass <input type="number" step="0.1" min="0.01" data-phys-mass value="${phys.mass}" /></label>
          <label title="Gravity Multiplier">Grav <input type="number" step="0.1" data-phys-grav value="${phys.gravityScale}" /></label>
        </div>
        <div class="glb-ide-vec-row" style="margin-bottom:8px;">
          <label title="Bounciness (0..1)">Bounce <input type="number" step="0.05" min="0" max="1" data-phys-rest value="${phys.restitution}" /></label>
          <label title="Surface Friction (0..1)">Fric <input type="number" step="0.05" min="0" max="1" data-phys-fric value="${phys.friction}" /></label>
        </div>
        <div class="glb-ide-vec-row" style="margin-bottom:8px;">
          <label title="Linear Damping">LinDamp <input type="number" step="0.01" min="0" max="10" data-phys-ldamp value="${phys.linearDamping}" /></label>
          <label title="Angular Damping">AngDamp <input type="number" step="0.01" min="0" max="10" data-phys-adamp value="${phys.angularDamping}" /></label>
        </div>
        <div class="glb-ide-field-inline">
          <label>Is Trigger (Overlap Only)</label>
          <input type="checkbox" class="glb-ide-switch" data-phys-trigger ${phys.isTrigger ? "checked" : ""} />
        </div>
        <div class="glb-ide-field">
          <label>Lock Rotation</label>
          <div class="glb-ide-vec-row">
            ${
              is2D
                ? `<label class="glb-ide-check-label"><input type="checkbox" data-lock-axis="z" ${phys.lockRotation.z ? "checked" : ""} /><span>Z</span></label>`
                : `
                <label class="glb-ide-check-label"><input type="checkbox" data-lock-axis="x" ${phys.lockRotation.x ? "checked" : ""} /><span>X</span></label>
                <label class="glb-ide-check-label"><input type="checkbox" data-lock-axis="y" ${phys.lockRotation.y ? "checked" : ""} /><span>Y</span></label>
                <label class="glb-ide-check-label"><input type="checkbox" data-lock-axis="z" ${phys.lockRotation.z ? "checked" : ""} /><span>Z</span></label>
              `
            }
          </div>
        </div>
      `;

      physSec.appendChild(
        is2D
          ? this._createVec2Row("Initial Velocity", phys.initialVelocity, () =>
              this.callbacks.onObjectMutated?.(obj)
            )
          : this._createVec3Row("Initial Velocity", phys.initialVelocity, () =>
              this.callbacks.onObjectMutated?.(obj)
            )
      );

      physSec.querySelector("[data-phys-en]").addEventListener("change", (e) => {
        phys.enabled = e.target.checked;
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-type]").addEventListener("change", (e) => {
        phys.bodyType = e.target.value;
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-collider]").addEventListener("change", (e) => {
        phys.colliderShape = e.target.value;
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-mass]").addEventListener("input", (e) => {
        phys.mass = Math.max(0.01, Number(e.target.value) || 1);
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-grav]").addEventListener("input", (e) => {
        phys.gravityScale = Number(e.target.value) ?? 1;
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-rest]").addEventListener("input", (e) => {
        phys.restitution = Math.min(1, Math.max(0, Number(e.target.value) || 0));
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-fric]").addEventListener("input", (e) => {
        phys.friction = Math.min(1, Math.max(0, Number(e.target.value) || 0));
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-ldamp]").addEventListener("input", (e) => {
        phys.linearDamping = Math.max(0, Number(e.target.value) || 0);
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-adamp]").addEventListener("input", (e) => {
        phys.angularDamping = Math.max(0, Number(e.target.value) || 0);
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelector("[data-phys-trigger]").addEventListener("change", (e) => {
        phys.isTrigger = e.target.checked;
        this.callbacks.onObjectMutated?.(obj);
      });
      physSec.querySelectorAll("[data-lock-axis]").forEach((chk) => {
        chk.addEventListener("change", () => {
          phys.lockRotation[chk.dataset.lockAxis] = chk.checked;
          this.callbacks.onObjectMutated?.(obj);
        });
      });

      body.appendChild(physSec);
    }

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
   * 3. Scene & World Physics Settings Inspector
   * ========================================================================= */

  _renderSceneSettingsInspector(state, scene) {
    const { project } = state;
    const is2D = project.engineType === "2d";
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

    const physCfg = project.config.physics;
    if (!physCfg.gravity) {
      physCfg.gravity = is2D ? { x: 0, y: 9.81 } : { x: 0, y: -9.81, z: 0 };
    }
    if (typeof physCfg.fixedTimeStep !== "number") physCfg.fixedTimeStep = 1 / 60;
    if (typeof physCfg.solverIterations !== "number") physCfg.solverIterations = 8;

    const worldSec = this._createSection("World & Physics");
    worldSec.innerHTML += `
      ${colorControlMarkup("Clear Color", "background", project.config.viewport.backgroundColor)}
      <div class="glb-ide-field-inline">
        <label>Physics Enabled</label>
        <input type="checkbox" class="glb-ide-switch" data-world-phys ${physCfg.enabled ? "checked" : ""} />
      </div>
    `;
    worldSec.appendChild(
      is2D
        ? this._createVec2Row("Gravity", physCfg.gravity, () => this.callbacks.onSceneMutated?.())
        : this._createVec3Row("Gravity", physCfg.gravity, () => this.callbacks.onSceneMutated?.())
    );
    worldSec.innerHTML += `
      <div class="glb-ide-vec-row">
        <label>Step <input type="number" step="0.001" min="0.001" data-phys-step value="${Number(physCfg.fixedTimeStep.toFixed(4))}" /></label>
        <label>Iter <input type="number" step="1" min="1" max="64" data-phys-iter value="${physCfg.solverIterations}" /></label>
      </div>
    `;

    bindColorControl(
      worldSec,
      "background",
      () => project.config.viewport.backgroundColor,
      (color) => {
        project.config.viewport.backgroundColor = color;
      },
      () => this.callbacks.onSceneMutated?.()
    );
    worldSec.querySelector("[data-world-phys]").addEventListener("change", (e) => {
      physCfg.enabled = e.target.checked;
      this.callbacks.onSceneMutated?.();
    });
    worldSec.querySelector("[data-phys-step]").addEventListener("input", (e) => {
      physCfg.fixedTimeStep = Math.max(0.001, Number(e.target.value) || 1 / 60);
      this.callbacks.onSceneMutated?.();
    });
    worldSec.querySelector("[data-phys-iter]").addEventListener("input", (e) => {
      physCfg.solverIterations = Math.max(1, Math.round(Number(e.target.value) || 8));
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
