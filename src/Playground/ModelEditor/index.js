import { CustomSelect } from "../MainUI/CustomSelect.js";
import { CustomSlider } from "../MainUI/CustomSlider.js";
import {
  parseGML1,
  encodeGML1,
  convertGltfBlobsToMeshes,
  toGeometryData,
  normalizeMeshData,
  computeBounds,
  recomputeNormals,
  buildAdjacency,
  centerOrigin,
  floorSnap,
  normalizeUnitScale,
  subdivideMesh,
  createPrimitive
} from "./GML1.js";
import { WebGLViewport } from "./WebGLViewport.js";

const ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  upload: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  download: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  undo: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`,
  redo: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>`,
  sculpt: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c4.5 0 8 3.2 8 7.5 0 3.2-2 5.5-4.5 7.2-.8.6-1.5 1.5-1.5 2.5V21h-4v-.8c0-1-.7-1.9-1.5-2.5C6 16 4 13.7 4 10.5 4 6.2 7.5 3 12 3z"/></svg>`,
  subdivide: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 3 21 19 3 19"/><line x1="7.5" y1="11" x2="16.5" y2="11"/><line x1="12" y1="11" x2="7.5" y2="19"/><line x1="12" y1="11" x2="16.5" y2="19"/></svg>`
};

const PRIMITIVES = [
  { id: "icosphere", label: "Icosphere (Sculpt Ready)" },
  { id: "uvSphere", label: "UV Sphere" },
  { id: "box", label: "Subdivided Box" },
  { id: "cylinder", label: "Cylinder" },
  { id: "cone", label: "Cone" },
  { id: "torus", label: "Torus" },
  { id: "plane", label: "Sculpt Plane" },
  { id: "wedge", label: "Wedge / Ramp" }
];

const SCULPT_BRUSHES = [
  { id: "draw", label: "Draw / Clay", hint: "Displace along average surface normal (Ctrl: Carve, Shift: Smooth)" },
  { id: "smooth", label: "Smooth", hint: "Relax vertex positions toward connected neighbors" },
  { id: "inflate", label: "Inflate", hint: "Expand or deflate vertices along individual normals" },
  { id: "grab", label: "Grab", hint: "Pull vertices in screen space to shape silhouettes" },
  { id: "pinch", label: "Pinch / Crease", hint: "Pull vertices toward brush center and carve sharp folds" },
  { id: "flatten", label: "Flatten", hint: "Level vertices onto the sampled surface plane" }
];

class ModelEditor {
  static async init() {
    return true;
  }

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-model-editor-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-model-editor-styles";
    style.textContent = ModelEditor.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.activeModelId =
      options.resource && options.resource.kind === "model" ? options.resource.id : null;
    this.onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.onSave = typeof options.onSave === "function" ? options.onSave : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;

    this.mesh = null;
    this.adjacency = [];
    this.undoStack = [];
    this.redoStack = [];
    this._hasLoadedModel = false;
    this._dirtyMesh = false;
    this._loadToken = 0;

    this.mode = "sculpt"; // "sculpt" | "object"
    this.brush = "draw";
    this.brushRadius = 0.28;
    this.brushStrength = 0.35;
    this.invertBrush = false;
    this.symmetry = { x: true, y: false, z: false };

    this.orbitDrag = null;
    this.sculptStroke = null;
    this.brushAdjustGesture = null;
    this.shiftHeld = false;
    this.ctrlHeld = false;
    this.lastHit = null;

    this.container = null;
    this.dom = {};
    this.viewport = null;
    this._resizeObserver = null;

    this._boundWindowMouseMove = this._onWindowMouseMove.bind(this);
    this._boundWindowMouseUp = this._onWindowMouseUp.bind(this);
    this._boundWindowKeyDown = this._onWindowKeyDown.bind(this);
    this._boundWindowKeyUp = this._onWindowKeyUp.bind(this);
  }

  async mount(container) {
    if (!container) return this;
    ModelEditor.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-mdl-root">
        <div class="glb-mdl-bar">
          <div class="glb-mdl-group">
            <label class="glb-mdl-label">Model</label>
            <select class="glb-mdl-select" data-ref="modelSelect" aria-label="3D Model Resource"></select>
            <input type="text" class="glb-mdl-input" data-ref="modelName" aria-label="Model Name" spellcheck="false" />
            <button type="button" class="glb-mdl-btn" data-ref="btnNewModel" title="Create Blank Model">
              ${ICONS.plus}
              <span>New</span>
            </button>
            <button type="button" class="glb-mdl-btn glb-mdl-btn-primary" data-ref="btnImportGltf" title="Convert .gltf / .glb to .gml via GameLib3D">
              ${ICONS.upload}
              <span>glTF → GML</span>
            </button>
            <input type="file" accept=".gltf,.glb,.bin,image/*" multiple data-ref="gltfFileInput" hidden />
            <button type="button" class="glb-mdl-btn" data-ref="btnExportGml" title="Export Native GML1 Binary File">
              ${ICONS.download}
              <span>Export .gml</span>
            </button>
            <button type="button" class="glb-mdl-btn glb-mdl-btn-danger" data-ref="btnDeleteModel" title="Delete Model">
              ${ICONS.trash}
            </button>
          </div>

          <div class="glb-mdl-group">
            <label class="glb-mdl-label">Material</label>
            <select class="glb-mdl-select" data-ref="materialSelect" aria-label="Assigned Material"></select>
            <span class="glb-mdl-sep"></span>
            <button type="button" class="glb-mdl-btn" data-ref="btnUndo" title="Undo Sculpt (Ctrl+Z)">${ICONS.undo}</button>
            <button type="button" class="glb-mdl-btn" data-ref="btnRedo" title="Redo Sculpt (Ctrl+Y)">${ICONS.redo}</button>
          </div>
        </div>

        <div class="glb-mdl-subbar">
          <div class="glb-mdl-group">
            <div class="glb-mdl-seg" data-ref="modeToggle">
              <button type="button" class="glb-mdl-seg-btn active" data-mode="sculpt">
                ${ICONS.sculpt}
                <span>Sculpt</span>
              </button>
              <button type="button" class="glb-mdl-seg-btn" data-mode="object">Orbit / Mesh</button>
            </div>

            <span class="glb-mdl-sep"></span>
            <label class="glb-mdl-label">Primitive</label>
            <select class="glb-mdl-select" data-ref="primitiveSelect" aria-label="Primitive Shape">
              ${PRIMITIVES.map((p) => `<option value="${p.id}">${p.label}</option>`).join("")}
            </select>
            <button type="button" class="glb-mdl-btn" data-ref="btnApplyPrimitive">Replace Mesh</button>
            <button type="button" class="glb-mdl-btn" data-ref="btnSubdivide" title="Subdivide Triangles (1→4)">
              ${ICONS.subdivide}
              <span>Subdivide</span>
            </button>
          </div>

          <div class="glb-mdl-group">
            <label class="glb-mdl-label">Shading</label>
            <select class="glb-mdl-select" data-ref="shadingSelect" aria-label="Viewport Shading">
              <option value="clay" selected>Sculpt Clay</option>
              <option value="lit">Material Lit</option>
              <option value="uv">UV Checker</option>
            </select>
            <button type="button" class="glb-mdl-btn" data-ref="btnWireframe" title="Toggle Wireframe Overlay">Wire</button>
            <span class="glb-mdl-sep"></span>
            <button type="button" class="glb-mdl-btn" data-ref="btnCenter" title="Center Origin">Center</button>
            <button type="button" class="glb-mdl-btn" data-ref="btnFloor" title="Snap Pivot to Floor (Y=0)">Floor</button>
            <button type="button" class="glb-mdl-btn" data-ref="btnNormalize" title="Fit to 1×1×1 Unit Bounds">Unitize</button>
          </div>
        </div>

        <div class="glb-mdl-body">
          <aside class="glb-mdl-panel" data-ref="sculptPanel">
            <div class="glb-mdl-section-title">Sculpt Brushes</div>
            <div class="glb-mdl-brushes" data-ref="brushList">
              ${SCULPT_BRUSHES.map(
                (b) => `
                <button type="button" class="glb-mdl-brush-btn ${b.id === this.brush ? "active" : ""}" data-brush="${b.id}" title="${b.hint}">
                  <span>${b.label}</span>
                </button>
              `
              ).join("")}
            </div>

            <div class="glb-mdl-section-title">Brush Settings</div>
            <div class="glb-mdl-field">
              <div class="glb-mdl-field-row">
                <span>Radius <kbd>F</kbd></span>
                <span class="glb-mdl-mono" data-ref="radiusVal">0.28</span>
              </div>
              <input type="range" min="0.04" max="1.5" step="0.01" value="0.28" data-ref="radiusRange" />
            </div>

            <div class="glb-mdl-field">
              <div class="glb-mdl-field-row">
                <span>Strength <kbd>⇧F</kbd></span>
                <span class="glb-mdl-mono" data-ref="strengthVal">0.35</span>
              </div>
              <input type="range" min="0.02" max="1.0" step="0.01" value="0.35" data-ref="strengthRange" />
            </div>

            <label class="glb-mdl-check">
              <input type="checkbox" data-ref="invertCheck" />
              <span>Invert Direction (<kbd>Ctrl</kbd>)</span>
            </label>

            <div class="glb-mdl-section-title">Mirror Symmetry</div>
            <div class="glb-mdl-sym-row">
              <button type="button" class="glb-mdl-sym-btn active" data-axis="x">X</button>
              <button type="button" class="glb-mdl-sym-btn" data-axis="y">Y</button>
              <button type="button" class="glb-mdl-sym-btn" data-axis="z">Z</button>
            </div>

            <div class="glb-mdl-section-title">glTF Import Options</div>
            <label class="glb-mdl-check">
              <input type="checkbox" data-ref="optZUp" />
              <span>Convert Z-Up → Y-Up</span>
            </label>
            <label class="glb-mdl-check">
              <input type="checkbox" data-ref="optFlipUv" />
              <span>Flip UV Vertical (1−V)</span>
            </label>
            <label class="glb-mdl-check">
              <input type="checkbox" data-ref="optUnitizeImport" checked />
              <span>Auto-Center & Fit 1×1×1</span>
            </label>

            <div class="glb-mdl-hint">
              <strong>Controls:</strong><br/>
              • Drag on mesh: Sculpt stroke<br/>
              • Hold <kbd>Shift</kbd>: Smooth brush<br/>
              • Hold <kbd>Ctrl</kbd>: Carve / Invert<br/>
              • Drag empty space / Right-drag: Orbit & Pan
            </div>
          </aside>

          <div class="glb-mdl-stage" data-ref="stage">
            <canvas class="glb-mdl-canvas" data-ref="glCanvas"></canvas>

            <div class="glb-mdl-hud">
              <span data-ref="hudStats">0 verts · 0 tris</span>
              <span class="glb-mdl-sep"></span>
              <span data-ref="hudBounds">1.0 × 1.0 × 1.0</span>
              <span class="glb-mdl-sep"></span>
              <button type="button" class="glb-mdl-hud-btn" data-ref="btnResetCam">Frame</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });
    
    CustomSelect?.enhanceAll?.(this.container);
    CustomSlider?.enhanceAll?.(this.container);
    this.viewport = new WebGLViewport(this.dom.glCanvas);
    this._bindEvents();

    if (typeof ResizeObserver === "function") {
      this._resizeObserver = new ResizeObserver(() => this.viewport?.render());
      this._resizeObserver.observe(this.dom.stage);
    }

    await this._ensureModelSelected();
    await this._loadActiveModel();
    this._renderToolbar();
    return this;
  }

  destroy() {
    this.flush();
    this._hasLoadedModel = false;
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;

    window.removeEventListener("mousemove", this._boundWindowMouseMove);
    window.removeEventListener("mouseup", this._boundWindowMouseUp);
    window.removeEventListener("keydown", this._boundWindowKeyDown);
    window.removeEventListener("keyup", this._boundWindowKeyUp);

    this.dom.radiusRange?._customSlider?.destroy();
    this.dom.strengthRange?._customSlider?.destroy();
    this.dom.modelSelect?._customSelect?.destroy();
    this.dom.materialSelect?._customSelect?.destroy();
    this.dom.primitiveSelect?._customSelect?.destroy();
    this.dom.shadingSelect?._customSelect?.destroy();

    this.viewport?.destroy();
    this.viewport = null;

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  async setResource(resource) {
    if (!resource || resource.kind !== "model") return;
    if (this.activeModelId === resource.id) return;
    this.flush();
    this.activeModelId = resource.id;
    await this._loadActiveModel();
    this._renderToolbar();
  }

  refresh() {
    this._renderToolbar();
    this.viewport?.render();
  }

  setRunning(running) {
    if (running) {
      this.flush();
    }
  }

  flush() {
    if (!this._hasLoadedModel || !this._dirtyMesh || !this.mesh) return;
    const model = this._getActiveModel();
    if (!model || !this.project) return;

    this.mesh.name = model.name;
    model.geometryData = toGeometryData(this.mesh);
    model.updatedAt = Date.now();

    const gmlBlob = encodeGML1(this.mesh);
    const assetRecord = this.project.addAsset({
      id: model.assetId || undefined,
      name: `${model.name.replace(/\.gml$/i, "")}.gml`,
      blob: gmlBlob,
      category: "model",
      mimeType: "application/octet-stream",
      meta: {
        modelId: model.id,
        vertexCount: Math.floor(this.mesh.positions.length / 3),
        triangleCount: Math.floor(this.mesh.indices.length / 3)
      }
    });
    model.assetId = assetRecord.id;
    this._dirtyMesh = false;
  }

  /* =========================================================================
   * Project Model Hydration & Persistence
   * ========================================================================= */

  _getActiveModel() {
    if (!this.project || !this.activeModelId) return null;
    return this.project.models.find((m) => m.id === this.activeModelId) || null;
  }

  async _ensureModelSelected() {
    if (!this.project) return;
    if (this.project.models.length === 0) {
      const initialMesh = createPrimitive("icosphere", { subdivisions: 3 });
      initialMesh.name = "SculptMesh_1";
      const created = this.project.addModel({
        name: "SculptMesh_1",
        primitiveType: "icosphere",
        geometryData: toGeometryData(initialMesh)
      });
      const gmlBlob = encodeGML1(initialMesh);
      const asset = this.project.addAsset({
        name: `${created.name}.gml`,
        blob: gmlBlob,
        category: "model",
        mimeType: "application/octet-stream",
        meta: { modelId: created.id }
      });
      created.assetId = asset.id;
      this.activeModelId = created.id;
      this.onChange?.();
      return;
    }

    if (!this.project.models.some((m) => m.id === this.activeModelId)) {
      this.activeModelId = this.project.models[0].id;
    }
  }

  async _loadActiveModel() {
    const model = this._getActiveModel();
    if (!model || !this.project) return;

    const token = ++this._loadToken;
    this._hasLoadedModel = false;
    this._dirtyMesh = false;
    this.undoStack = [];
    this.redoStack = [];

    let loadedMesh = null;
    if (model.assetId) {
      const blob = await this.project.getAssetBlob(model.assetId);
      if (blob instanceof Blob) {
        try {
          const meshes = await parseGML1(blob);
          loadedMesh = meshes[0] || null;
        } catch {
          loadedMesh = null;
        }
      }
    }

    if (!loadedMesh && model.geometryData && Array.isArray(model.geometryData.positions) && model.geometryData.positions.length > 0) {
      loadedMesh = normalizeMeshData({ ...model.geometryData, name: model.name });
      this._dirtyMesh = true;
    }

    if (!loadedMesh) {
      loadedMesh = createPrimitive(model.primitiveType || "icosphere");
      loadedMesh.name = model.name;
      this._dirtyMesh = true;
    }

    if (token !== this._loadToken || !this.viewport) return;

    this._setActiveMesh(loadedMesh, true);
    const mat = this.project.materials.find((m) => m.id === model.materialId) || null;
    await this.viewport.setMaterial(mat, this.project);
    if (token !== this._loadToken || !this.viewport) return;

    this.viewport.frameBounds(this.mesh.bounds);
    this._hasLoadedModel = true;
    if (this._dirtyMesh) this.flush();
    this.viewport.render();
    this._updateHud();
  }

  _setActiveMesh(mesh, resetUndo = false) {
    this.mesh = mesh;
    this.adjacency = buildAdjacency(Math.floor(mesh.positions.length / 3), mesh.indices);
    this.viewport?.uploadMesh(mesh);
    if (resetUndo) {
      this.undoStack = [];
      this.redoStack = [];
    }
    this._pushUndoSnapshot();
    this._updateHud();
  }

  _markMeshModified() {
    this._dirtyMesh = true;
    this.flush();
    this.onChange?.();
    this._updateHud();
    this._renderToolbar();
  }

  _pushUndoSnapshot() {
    if (!this.mesh) return;
    this.undoStack.push({
      positions: new Float32Array(this.mesh.positions),
      normals: new Float32Array(this.mesh.normals),
      uvs: new Float32Array(this.mesh.uvs),
      indices: new Uint32Array(this.mesh.indices)
    });
    if (this.undoStack.length > 25) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  undo() {
    if (this.undoStack.length <= 1 || !this.mesh) return;
    const current = this.undoStack.pop();
    this.redoStack.push(current);
    const prev = this.undoStack[this.undoStack.length - 1];
    this._restoreSnapshot(prev);
  }

  redo() {
    if (this.redoStack.length === 0 || !this.mesh) return;
    const next = this.redoStack.pop();
    this.undoStack.push(next);
    this._restoreSnapshot(next);
  }

  _restoreSnapshot(snap) {
    const topologyChanged =
      snap.positions.length !== this.mesh.positions.length ||
      snap.indices.length !== this.mesh.indices.length;

    this.mesh = {
      name: this.mesh.name,
      color: this.mesh.color || [1, 1, 1, 1],
      positions: new Float32Array(snap.positions),
      normals: new Float32Array(snap.normals),
      uvs: new Float32Array(snap.uvs),
      indices: new Uint32Array(snap.indices),
      bounds: computeBounds(snap.positions)
    };

    if (topologyChanged) {
      this.adjacency = buildAdjacency(Math.floor(this.mesh.positions.length / 3), this.mesh.indices);
      this.viewport?.uploadMesh(this.mesh);
    } else {
      this.viewport?.updateDeformedBuffers(this.mesh);
    }

    this._markMeshModified();
    this.viewport?.render();
  }

  /* =========================================================================
   * Blender-Style 3D Sculpting Engine
   * ========================================================================= */

  _getSymmetryAxes() {
    const axes = [[1, 1, 1]];
    if (this.symmetry.x) axes.push([-1, 1, 1]);
    if (this.symmetry.y) axes.push([1, -1, 1]);
    if (this.symmetry.z) axes.push([1, 1, -1]);
    if (this.symmetry.x && this.symmetry.y) axes.push([-1, -1, 1]);
    if (this.symmetry.x && this.symmetry.z) axes.push([-1, 1, -1]);
    if (this.symmetry.y && this.symmetry.z) axes.push([1, -1, -1]);
    if (this.symmetry.x && this.symmetry.y && this.symmetry.z) axes.push([-1, -1, -1]);
    return axes;
  }

  _beginSculptStroke(hit, clientX, clientY) {
    if (!this.mesh || !hit) return;
    const activeBrush = this.shiftHeld ? "smooth" : this.brush;
    const sign = this.invertBrush !== this.ctrlHeld ? -1 : 1;

    const stroke = {
      brush: activeBrush,
      sign,
      startHit: [...hit.point],
      startNormal: [...hit.normal],
      lastClientX: clientX,
      lastClientY: clientY,
      grabItems: null
    };

    if (activeBrush === "grab") {
      const rSq = this.brushRadius * this.brushRadius;
      const pos = this.mesh.positions;
      const vertCount = Math.floor(pos.length / 3);
      const mirrors = this._getSymmetryAxes();
      const captured = new Map();

      for (const [mx, my, mz] of mirrors) {
        const cx = hit.point[0] * mx;
        const cy = hit.point[1] * my;
        const cz = hit.point[2] * mz;

        for (let v = 0; v < vertCount; v++) {
          const dx = pos[v * 3] - cx;
          const dy = pos[v * 3 + 1] - cy;
          const dz = pos[v * 3 + 2] - cz;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq >= rSq) continue;

          const t = 1 - dSq / rSq;
          const weight = t * t;
          const prev = captured.get(v);
          if (!prev || weight > prev.weight) {
            captured.set(v, { v, weight, mx, my, mz });
          }
        }
      }

      stroke.grabItems = Array.from(captured.values());
    }

    this.sculptStroke = stroke;
    this._applySculptStep(hit, clientX, clientY);
  }

  _applySculptStep(hit, clientX, clientY) {
    if (!this.mesh || !this.sculptStroke) return;
    const stroke = this.sculptStroke;
    const pos = this.mesh.positions;
    const norm = this.mesh.normals;
    const vertCount = Math.floor(pos.length / 3);
    const radius = this.brushRadius;
    const rSq = radius * radius;
    const strength = this.brushStrength;

    if (stroke.brush === "grab") {
      if (!stroke.grabItems || stroke.grabItems.length === 0) return;
      const dxPx = clientX - stroke.lastClientX;
      const dyPx = clientY - stroke.lastClientY;
      stroke.lastClientX = clientX;
      stroke.lastClientY = clientY;
      if (dxPx === 0 && dyPx === 0) return;

      const { right, up } = this.viewport.getCameraBasis();
      const worldPerPx = (this.viewport.camera.distance * 0.85) / Math.max(200, this.dom.glCanvas.clientHeight);
      const vx = (right[0] * dxPx - up[0] * dyPx) * worldPerPx * (0.4 + strength);
      const vy = (right[1] * dxPx - up[1] * dyPx) * worldPerPx * (0.4 + strength);
      const vz = (right[2] * dxPx - up[2] * dyPx) * worldPerPx * (0.4 + strength);

      for (const item of stroke.grabItems) {
        const i = item.v * 3;
        pos[i] += vx * item.mx * item.weight;
        pos[i + 1] += vy * item.my * item.weight;
        pos[i + 2] += vz * item.mz * item.weight;
      }

      this.mesh.normals = recomputeNormals(pos, this.mesh.indices, false);
      this.viewport.updateDeformedBuffers(this.mesh);
      return;
    }

    if (!hit) return;
    const mirrors = this._getSymmetryAxes();
    let anyMoved = false;

    for (const [mx, my, mz] of mirrors) {
      const cx = hit.point[0] * mx;
      const cy = hit.point[1] * my;
      const cz = hit.point[2] * mz;

      const affected = [];
      let avgNx = 0, avgNy = 0, avgNz = 0;
      let avgPx = 0, avgPy = 0, avgPz = 0;
      let weightSum = 0;

      for (let v = 0; v < vertCount; v++) {
        const vx = pos[v * 3];
        const vy = pos[v * 3 + 1];
        const vz = pos[v * 3 + 2];
        const dx = vx - cx;
        const dy = vy - cy;
        const dz = vz - cz;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq >= rSq) continue;

        const t = 1 - dSq / rSq;
        const falloff = t * t;
        affected.push({ v, falloff, dx, dy, dz });

        avgNx += norm[v * 3] * falloff;
        avgNy += norm[v * 3 + 1] * falloff;
        avgNz += norm[v * 3 + 2] * falloff;

        avgPx += vx * falloff;
        avgPy += vy * falloff;
        avgPz += vz * falloff;
        weightSum += falloff;
      }

      if (affected.length === 0 || weightSum <= 1e-8) continue;
      anyMoved = true;

      const nLen = Math.hypot(avgNx, avgNy, avgNz) || 1;
      avgNx /= nLen; avgNy /= nLen; avgNz /= nLen;
      avgPx /= weightSum; avgPy /= weightSum; avgPz /= weightSum;

      const dispScale = radius * 0.14 * strength * stroke.sign;

      if (stroke.brush === "draw") {
        for (const { v, falloff } of affected) {
          const d = dispScale * falloff;
          pos[v * 3] += avgNx * d;
          pos[v * 3 + 1] += avgNy * d;
          pos[v * 3 + 2] += avgNz * d;
        }
      } else if (stroke.brush === "inflate") {
        for (const { v, falloff } of affected) {
          const d = dispScale * falloff;
          pos[v * 3] += norm[v * 3] * d;
          pos[v * 3 + 1] += norm[v * 3 + 1] * d;
          pos[v * 3 + 2] += norm[v * 3 + 2] * d;
        }
      } else if (stroke.brush === "smooth") {
        const snapshot = new Float32Array(pos);
        const factor = Math.min(0.85, strength * 0.65);
        for (const { v, falloff } of affected) {
          const neighbors = this.adjacency[v];
          if (!neighbors || neighbors.length === 0) continue;
          let sx = 0, sy = 0, sz = 0;
          for (let k = 0; k < neighbors.length; k++) {
            const nb = neighbors[k] * 3;
            sx += snapshot[nb];
            sy += snapshot[nb + 1];
            sz += snapshot[nb + 2];
          }
          const inv = 1 / neighbors.length;
          const w = factor * falloff;
          pos[v * 3] += (sx * inv - snapshot[v * 3]) * w;
          pos[v * 3 + 1] += (sy * inv - snapshot[v * 3 + 1]) * w;
          pos[v * 3 + 2] += (sz * inv - snapshot[v * 3 + 2]) * w;
        }
      } else if (stroke.brush === "pinch") {
        const pull = Math.min(0.45, strength * 0.25) * stroke.sign;
        const creaseDepth = dispScale * 0.65;
        for (const { v, falloff, dx, dy, dz } of affected) {
          pos[v * 3] -= dx * pull * falloff - avgNx * creaseDepth * falloff;
          pos[v * 3 + 1] -= dy * pull * falloff - avgNy * creaseDepth * falloff;
          pos[v * 3 + 2] -= dz * pull * falloff - avgNz * creaseDepth * falloff;
        }
      } else if (stroke.brush === "flatten") {
        const flatFactor = Math.min(0.85, strength * 0.55);
        for (const { v, falloff } of affected) {
          const rx = pos[v * 3] - avgPx;
          const ry = pos[v * 3 + 1] - avgPy;
          const rz = pos[v * 3 + 2] - avgPz;
          const distToPlane = rx * avgNx + ry * avgNy + rz * avgNz;
          const corr = distToPlane * flatFactor * falloff;
          pos[v * 3] -= avgNx * corr;
          pos[v * 3 + 1] -= avgNy * corr;
          pos[v * 3 + 2] -= avgNz * corr;
        }
      }
    }

    if (anyMoved) {
      this.mesh.normals = recomputeNormals(pos, this.mesh.indices, false);
      this.viewport.updateDeformedBuffers(this.mesh);
    }
  }

  /* =========================================================================
   * UI Rendering & Events
   * ========================================================================= */

  _renderToolbar() {
    if (!this.container || !this.project) return;

    this.dom.modelSelect.innerHTML = "";
    this.project.models.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.name;
      opt.selected = m.id === this.activeModelId;
      this.dom.modelSelect.appendChild(opt);
    });
    this.dom.modelSelect._customSelect?.sync();

    const active = this._getActiveModel();
    if (active && document.activeElement !== this.dom.modelName) {
      this.dom.modelName.value = active.name;
    }

    this.dom.materialSelect.innerHTML = `<option value="">Default Clay / Unassigned</option>`;
    this.project.materials.forEach((mat) => {
      const opt = document.createElement("option");
      opt.value = mat.id;
      opt.textContent = mat.name;
      opt.selected = active?.materialId === mat.id;
      this.dom.materialSelect.appendChild(opt);
    });
    this.dom.materialSelect._customSelect?.sync();

    this.dom.btnDeleteModel.disabled = this.project.models.length <= 1;
    this.dom.btnUndo.disabled = this.undoStack.length <= 1;
    this.dom.btnRedo.disabled = this.redoStack.length === 0;
  }

  _updateHud() {
    if (!this.mesh) return;
    const verts = Math.floor(this.mesh.positions.length / 3);
    const tris = Math.floor(this.mesh.indices.length / 3);
    this.mesh.bounds = computeBounds(this.mesh.positions);
    const [sx, sy, sz] = this.mesh.bounds.size;

    if (this.dom.hudStats) {
      this.dom.hudStats.textContent = `${verts.toLocaleString()} verts · ${tris.toLocaleString()} tris`;
    }
    if (this.dom.hudBounds) {
      this.dom.hudBounds.textContent = `${sx.toFixed(2)} × ${sy.toFixed(2)} × ${sz.toFixed(2)}`;
    }
  }

  _setMode(nextMode) {
    this.mode = nextMode === "object" ? "object" : "sculpt";
    this.dom.modeToggle?.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === this.mode);
    });
    if (this.mode === "object") {
      this.viewport?.setBrushCursor(null);
      this.viewport?.render();
    }
  }

  _setBrush(nextBrush) {
    this.brush = nextBrush;
    this.dom.brushList?.querySelectorAll("[data-brush]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.brush === nextBrush);
    });
  }

  _bindEvents() {
    window.addEventListener("mousemove", this._boundWindowMouseMove);
    window.addEventListener("mouseup", this._boundWindowMouseUp);
    window.addEventListener("keydown", this._boundWindowKeyDown);
    window.addEventListener("keyup", this._boundWindowKeyUp);

    this.dom.modelSelect.addEventListener("change", async () => {
      this.flush();
      this.activeModelId = this.dom.modelSelect.value;
      await this._loadActiveModel();
      this._renderToolbar();
    });

    this.dom.modelName.addEventListener("input", () => {
      const model = this._getActiveModel();
      if (!model) return;
      model.name = this.dom.modelName.value.trim() || "Model";
      this._dirtyMesh = true;
      this.flush();
      this._renderToolbar();
      this.onChange?.();
    });

    this.dom.btnNewModel.addEventListener("click", async () => {
      if (!this.project) return;
      this.flush();
      const prim = this.dom.primitiveSelect.value || "icosphere";
      const mesh = createPrimitive(prim);
      const name = `Model_${this.project.models.length + 1}`;
      mesh.name = name;
      const created = this.project.addModel({
        name,
        primitiveType: prim,
        geometryData: toGeometryData(mesh)
      });
      this.activeModelId = created.id;
      await this._loadActiveModel();
      this._dirtyMesh = true;
      this.flush();
      this._renderToolbar();
      this.onChange?.();
      this.onLog?.(`Created 3D model "${created.name}".`);
    });

    this.dom.btnImportGltf.addEventListener("click", () => this.dom.gltfFileInput.click());
    this.dom.gltfFileInput.addEventListener("change", async () => {
      const files = Array.from(this.dom.gltfFileInput.files || []);
      this.dom.gltfFileInput.value = "";
      if (files.length === 0 || !this.project) return;

      try {
        this.flush();
        const convertedList = await convertGltfBlobsToMeshes(files, {
          zUpToYUp: this.dom.optZUp.checked,
          flipUvY: this.dom.optFlipUv.checked,
          centerAndUnitize: this.dom.optUnitizeImport.checked
        });

        let lastCreated = null;
        for (const item of convertedList) {
          const entry = this.project.addModel({
            name: item.name,
            primitiveType: "gltf",
            geometryData: toGeometryData(item.mesh)
          });
          const asset = this.project.addAsset({
            name: `${item.name}.gml`,
            blob: item.gmlBlob,
            category: "model",
            mimeType: "application/octet-stream",
            meta: { modelId: entry.id }
          });
          entry.assetId = asset.id;
          lastCreated = entry;
        }

        if (lastCreated) {
          this.activeModelId = lastCreated.id;
          await this._loadActiveModel();
          this._renderToolbar();
          this.onChange?.();
          this.onLog?.(
            `Converted ${convertedList.length} mesh(es) to GML1 via GameLib3D.Utils.ModelConverters.gltf2gml.`
          );
        }
      } catch (err) {
        this.onLog?.(`glTF → GML conversion failed: ${err.message}`, "error");
      }
    });

    this.dom.btnExportGml.addEventListener("click", () => {
      if (!this.mesh) return;
      const model = this._getActiveModel();
      this.mesh.name = model?.name || "model";
      const blob = encodeGML1(this.mesh);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${this.mesh.name.replace(/\.gml$/i, "")}.gml`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    this.dom.btnDeleteModel.addEventListener("click", async () => {
      if (!this.project || this.project.models.length <= 1) return;
      const idx = this.project.models.findIndex((m) => m.id === this.activeModelId);
      if (idx === -1) return;
      const [removed] = this.project.models.splice(idx, 1);
      if (removed.assetId) this.project.removeAsset(removed.assetId);
      this.activeModelId = this.project.models[0].id;
      await this._loadActiveModel();
      this._renderToolbar();
      this.onChange?.();
      this.onLog?.(`Deleted model "${removed.name}".`);
    });

    this.dom.materialSelect.addEventListener("change", async () => {
      const model = this._getActiveModel();
      if (!model || !this.project) return;
      model.materialId = this.dom.materialSelect.value || null;
      const mat = this.project.materials.find((m) => m.id === model.materialId) || null;
      await this.viewport.setMaterial(mat, this.project);
      if (mat && this.viewport.shadingMode === "clay") {
        this.viewport.shadingMode = "lit";
        this.dom.shadingSelect.value = "lit";
        this.dom.shadingSelect._customSelect?.sync();
      }
      this.viewport.render();
      this._dirtyMesh = true;
      this.flush();
      this.onChange?.();
    });

    this.dom.btnUndo.addEventListener("click", () => this.undo());
    this.dom.btnRedo.addEventListener("click", () => this.redo());

    this.dom.btnApplyPrimitive.addEventListener("click", () => {
      const prim = this.dom.primitiveSelect.value || "icosphere";
      const next = createPrimitive(prim);
      const model = this._getActiveModel();
      if (model) {
        model.primitiveType = prim;
        next.name = model.name;
      }
      this._setActiveMesh(next, false);
      this.viewport.frameBounds(next.bounds);
      this._markMeshModified();
      this.viewport.render();
    });

    this.dom.btnSubdivide.addEventListener("click", () => {
      if (!this.mesh) return;
      const triCount = Math.floor(this.mesh.indices.length / 3);
      if (triCount > 45000) {
        this.onLog?.(`Mesh already has ${triCount.toLocaleString()} triangles (subdivision capped for real-time sculpting).`, "warn");
        return;
      }
      const next = subdivideMesh(this.mesh);
      this._setActiveMesh(next, false);
      this._markMeshModified();
      this.viewport.render();
    });

    this.dom.btnCenter.addEventListener("click", () => {
      if (!this.mesh) return;
      centerOrigin(this.mesh);
      this.viewport.updateDeformedBuffers(this.mesh);
      this.viewport.frameBounds(this.mesh.bounds);
      this._pushUndoSnapshot();
      this._markMeshModified();
      this.viewport.render();
    });

    this.dom.btnFloor.addEventListener("click", () => {
      if (!this.mesh) return;
      floorSnap(this.mesh);
      this.viewport.updateDeformedBuffers(this.mesh);
      this.viewport.frameBounds(this.mesh.bounds);
      this._pushUndoSnapshot();
      this._markMeshModified();
      this.viewport.render();
    });

    this.dom.btnNormalize.addEventListener("click", () => {
      if (!this.mesh) return;
      normalizeUnitScale(this.mesh);
      this.viewport.updateDeformedBuffers(this.mesh);
      this.viewport.frameBounds(this.mesh.bounds);
      this._pushUndoSnapshot();
      this._markMeshModified();
      this.viewport.render();
    });

    this.dom.shadingSelect.addEventListener("change", () => {
      this.viewport.shadingMode = this.dom.shadingSelect.value;
      this.viewport.render();
    });

    this.dom.btnWireframe.addEventListener("click", () => {
      this.viewport.showWireframe = !this.viewport.showWireframe;
      this.dom.btnWireframe.classList.toggle("active", this.viewport.showWireframe);
      this.viewport.render();
    });

    this.dom.btnResetCam.addEventListener("click", () => {
      if (!this.mesh) return;
      this.viewport.frameBounds(this.mesh.bounds);
      this.viewport.render();
    });

    this.dom.modeToggle.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (btn) this._setMode(btn.dataset.mode);
    });

    this.dom.brushList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-brush]");
      if (btn) this._setBrush(btn.dataset.brush);
    });

    this.dom.radiusRange.addEventListener("input", () => {
      this.brushRadius = Number(this.dom.radiusRange.value) || 0.28;
      this.dom.radiusVal.textContent = this.brushRadius.toFixed(2);
      if (this.lastHit && this.mode === "sculpt") {
        this.viewport.setBrushCursor(this.lastHit, this.brushRadius, this.symmetry, this.shiftHeld);
        this.viewport.render();
      }
    });

    this.dom.strengthRange.addEventListener("input", () => {
      this.brushStrength = Number(this.dom.strengthRange.value) || 0.35;
      this.dom.strengthVal.textContent = this.brushStrength.toFixed(2);
    });

    this.dom.invertCheck.addEventListener("change", () => {
      this.invertBrush = this.dom.invertCheck.checked;
    });

    this.dom.sculptPanel.querySelectorAll("[data-axis]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const axis = btn.dataset.axis;
        this.symmetry[axis] = !this.symmetry[axis];
        btn.classList.toggle("active", this.symmetry[axis]);
        if (this.lastHit && this.mode === "sculpt") {
          this.viewport.setBrushCursor(this.lastHit, this.brushRadius, this.symmetry, this.shiftHeld);
          this.viewport.render();
        }
      });
    });

    this.dom.glCanvas.addEventListener("contextmenu", (e) => e.preventDefault());

    this.dom.glCanvas.addEventListener("mousedown", (e) => {
      if (this.brushAdjustGesture) {
        this.brushAdjustGesture = null;
        return;
      }

      if (e.button === 0 && this.mode === "sculpt" && !e.altKey) {
        const hit = this.viewport.raycastMesh(e.clientX, e.clientY, this.mesh);
        if (hit) {
          this.lastHit = hit;
          this._beginSculptStroke(hit, e.clientX, e.clientY);
          this.viewport.setBrushCursor(hit, this.brushRadius, this.symmetry, this.shiftHeld);
          this.viewport.render();
          return;
        }
      }

      const isPan = e.button === 2 || e.button === 1 || e.shiftKey;
      this.orbitDrag = {
        isPan,
        startX: e.clientX,
        startY: e.clientY,
        origYaw: this.viewport.camera.yaw,
        origPitch: this.viewport.camera.pitch,
        origTarget: [...this.viewport.camera.target]
      };
    });

    this.dom.glCanvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 1.12 : 0.89;
        this.viewport.camera.distance = Math.max(
          0.3,
          Math.min(60, this.viewport.camera.distance * factor)
        );
        this.viewport.render();
      },
      { passive: false }
    );
  }

  _onWindowMouseMove(e) {
    if (!this.viewport) return;

    if (this.brushAdjustGesture) {
      const dx = e.clientX - this.brushAdjustGesture.startX;
      if (this.brushAdjustGesture.type === "radius") {
        this.brushRadius = Math.max(0.04, Math.min(1.5, this.brushAdjustGesture.startVal + dx * 0.004));
        this.dom.radiusRange.value = String(this.brushRadius);
        this.dom.radiusVal.textContent = this.brushRadius.toFixed(2);
      } else {
        this.brushStrength = Math.max(0.02, Math.min(1.0, this.brushAdjustGesture.startVal + dx * 0.003));
        this.dom.strengthRange.value = String(this.brushStrength);
        this.dom.strengthVal.textContent = this.brushStrength.toFixed(2);
      }
      if (this.lastHit) {
        this.viewport.setBrushCursor(this.lastHit, this.brushRadius, this.symmetry, this.shiftHeld);
      }
      this.viewport.render();
      return;
    }

    if (this.orbitDrag) {
      const dx = e.clientX - this.orbitDrag.startX;
      const dy = e.clientY - this.orbitDrag.startY;
      if (this.orbitDrag.isPan) {
        const { right, up } = this.viewport.getCameraBasis();
        const scale = (this.viewport.camera.distance * 0.9) / Math.max(200, this.dom.glCanvas.clientHeight);
        this.viewport.camera.target = [
          this.orbitDrag.origTarget[0] - right[0] * dx * scale + up[0] * dy * scale,
          this.orbitDrag.origTarget[1] - right[1] * dx * scale + up[1] * dy * scale,
          this.orbitDrag.origTarget[2] - right[2] * dx * scale + up[2] * dy * scale
        ];
      } else {
        this.viewport.camera.yaw = this.orbitDrag.origYaw - dx * 0.0075;
        this.viewport.camera.pitch = Math.max(
          -1.48,
          Math.min(1.48, this.orbitDrag.origPitch + dy * 0.0075)
        );
      }
      this.viewport.render();
      return;
    }

    if (this.mode === "sculpt" && (this.sculptStroke || e.target === this.dom.glCanvas)) {
      const hit = this.viewport.raycastMesh(e.clientX, e.clientY, this.mesh);
      this.lastHit = hit;
      if (this.sculptStroke) {
        this._applySculptStep(hit, e.clientX, e.clientY);
      }
      this.viewport.setBrushCursor(hit, this.brushRadius, this.symmetry, this.shiftHeld);
      this.viewport.render();
    }
  }

  _onWindowMouseUp() {
    if (this.orbitDrag) {
      this.orbitDrag = null;
    }
    if (this.sculptStroke) {
      this.sculptStroke = null;
      this._pushUndoSnapshot();
      this._markMeshModified();
      this.viewport?.render();
    }
  }

  _onWindowKeyDown(e) {
    if (!this.container) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    this.shiftHeld = e.shiftKey;
    this.ctrlHeld = e.ctrlKey || e.metaKey;

    if (this.ctrlHeld && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (this.ctrlHeld && e.key.toLowerCase() === "y") {
      e.preventDefault();
      this.redo();
      return;
    }

    const key = e.key.toLowerCase();
    if (key === "f" && this.mode === "sculpt") {
      e.preventDefault();
      if (this.brushAdjustGesture) {
        this.brushAdjustGesture = null;
      } else {
        this.brushAdjustGesture = {
          type: e.shiftKey ? "strength" : "radius",
          startX: 0,
          startVal: e.shiftKey ? this.brushStrength : this.brushRadius
        };
        const captureStart = (ev) => {
          if (this.brushAdjustGesture) this.brushAdjustGesture.startX = ev.clientX;
          window.removeEventListener("mousemove", captureStart);
        };
        window.addEventListener("mousemove", captureStart);
      }
    } else if (key === "[") {
      this.brushRadius = Math.max(0.04, this.brushRadius - 0.04);
      this.dom.radiusRange.value = String(this.brushRadius);
      this.dom.radiusVal.textContent = this.brushRadius.toFixed(2);
      this.viewport?.render();
    } else if (key === "]") {
      this.brushRadius = Math.min(1.5, this.brushRadius + 0.04);
      this.dom.radiusRange.value = String(this.brushRadius);
      this.dom.radiusVal.textContent = this.brushRadius.toFixed(2);
      this.viewport?.render();
    }
  }

  _onWindowKeyUp(e) {
    this.shiftHeld = e.shiftKey;
    this.ctrlHeld = e.ctrlKey || e.metaKey;
    if (this.lastHit && this.mode === "sculpt") {
      this.viewport?.setBrushCursor(this.lastHit, this.brushRadius, this.symmetry, this.shiftHeld);
      this.viewport?.render();
    }
  }
}

ModelEditor.STYLES = `
.glb-mdl-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f8fafc;
  color: #0f172a;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 12px;
  user-select: none;
}

.glb-mdl-bar,
.glb-mdl-subbar {
  min-height: 36px;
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

.glb-mdl-subbar {
  background: #f8fafc;
  min-height: 34px;
}

.glb-mdl-group {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.glb-mdl-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}

.glb-mdl-sep {
  width: 1px;
  height: 16px;
  background: #e2e8f0;
  margin: 0 2px;
}

.glb-mdl-input {
  height: 27px;
  width: 135px;
  padding: 0 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
}

.glb-mdl-input:focus {
  outline: none;
  border-color: #2563eb;
}

.glb-mdl-btn {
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

.glb-mdl-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-mdl-btn.active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

.glb-mdl-btn-primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.glb-mdl-btn-primary:hover:not(:disabled) {
  background: #1d4ed8;
  color: #ffffff;
}

.glb-mdl-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.glb-mdl-btn-danger:hover:not(:disabled) {
  border-color: #dc2626;
  color: #dc2626;
  background: #fef2f2;
}

.glb-mdl-seg {
  display: inline-flex;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  overflow: hidden;
  background: #ffffff;
}

.glb-mdl-seg-btn {
  height: 25px;
  padding: 0 9px;
  border: none;
  background: transparent;
  color: #475569;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.glb-mdl-seg-btn.active {
  background: #2563eb;
  color: #ffffff;
}

.glb-mdl-body {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
}

.glb-mdl-panel {
  width: 210px;
  padding: 10px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  flex-shrink: 0;
}

.glb-mdl-section-title {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  margin-top: 4px;
}

.glb-mdl-brushes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
}

.glb-mdl-brush-btn {
  height: 28px;
  padding: 0 7px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #f8fafc;
  color: #334155;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}

.glb-mdl-brush-btn:hover {
  border-color: #93c5fd;
  background: #eff6ff;
}

.glb-mdl-brush-btn.active {
  border-color: #2563eb;
  background: #2563eb;
  color: #ffffff;
}

.glb-mdl-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.glb-mdl-field-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #334155;
}

.glb-mdl-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #0f172a;
}

.glb-mdl-check {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #334155;
  cursor: pointer;
}

.glb-mdl-sym-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
}

.glb-mdl-sym-btn {
  height: 25px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  background: #f8fafc;
  color: #475569;
  font-weight: 700;
  font-size: 11px;
  cursor: pointer;
}

.glb-mdl-sym-btn.active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

.glb-mdl-hint {
  margin-top: auto;
  padding: 8px;
  border-radius: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  font-size: 10.5px;
  line-height: 1.45;
  color: #64748b;
}

.glb-mdl-root kbd {
  padding: 0 4px;
  border: 1px solid #cbd5e1;
  border-radius: 3px;
  background: #ffffff;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10px;
  color: #334155;
}

.glb-mdl-stage {
  flex: 1;
  position: relative;
  overflow: hidden;
  background: #f1f5f9;
}

.glb-mdl-canvas {
  width: 100%;
  height: 100%;
  display: block;
  cursor: crosshair;
}

.glb-mdl-hud {
  position: absolute;
  bottom: 10px;
  right: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid #cbd5e1;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #334155;
}

.glb-mdl-hud-btn {
  height: 20px;
  padding: 0 7px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #f8fafc;
  color: #0f172a;
  font-size: 11px;
  cursor: pointer;
}

.glb-mdl-hud-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}
`;

export { ModelEditor };
