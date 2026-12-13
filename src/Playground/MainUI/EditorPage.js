import { Header } from "./Header.js";
import { LeftSidebar } from "./LeftSidebar.js";
import { RightSidebar } from "./RightSidebar.js";
import { ConsoleDrawer } from "./ConsoleDrawer.js";
import { CustomSelect } from "./CustomSelect.js";

function resolveProjectCodeMode(project) {
  if (!project) return "both";
  const raw =
    project.scriptingMode ??
    project.codeMode ??
    project.programmingMode ??
    project.logicMode ??
    project.metadata?.scriptingMode ??
    project.metadata?.codeMode ??
    project.config?.scriptingMode ??
    project.config?.codeMode ??
    null;

  if (raw) {
    const norm = String(raw).toLowerCase();
    if (norm.includes("block") || norm.includes("visual") || norm.includes("node")) return "blocks";
    if (norm.includes("text") || norm.includes("script") || norm.includes("code") || norm === "js") {
      return "script";
    }
  }
  return "both";
}

function createBuiltinImageEditor(options) {
  const { project, resource, onChange, onLog } = options;
  let container = null;
  let canvas = null;
  let ctx = null;
  let brushColor = "#2563eb";
  let brushSize = 4;
  let drawing = false;

  const getAsset = () =>
    project?.assets?.find((a) => a.id === resource?.id) || project?.assets?.[0] || null;

  return {
    async mount(el) {
      container = el;
      const asset = getAsset();
      el.innerHTML = `
        <div class="glb-slot-editor">
          <div class="glb-slot-bar">
            <div class="glb-slot-bar-group">
              <strong>Image / Sprite Editor</strong>
              <span class="glb-ide-tag">${asset ? asset.name : "New Texture"}</span>
            </div>
            <div class="glb-slot-bar-group">
              <label>Color <input type="color" data-img-color value="${brushColor}" /></label>
              <label>Brush <input type="number" min="1" max="32" value="${brushSize}" data-img-size class="glb-ide-input" style="width:54px;" /></label>
              <button type="button" class="glb-ide-btn" data-img-clear>Clear</button>
              <label class="glb-ide-btn" style="cursor:pointer;">
                Import PNG/JPG
                <input type="file" accept="image/*" data-img-file hidden />
              </label>
            </div>
          </div>
          <div class="glb-slot-canvas-wrap">
            <canvas width="256" height="256" data-img-canvas class="glb-slot-pixel-canvas"></canvas>
          </div>
        </div>
      `;

      canvas = el.querySelector("[data-img-canvas]");
      ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (asset?.dataUrl) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        img.src = asset.dataUrl;
      }

      const paintAt = (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
        ctx.fillStyle = brushColor;
        ctx.fillRect(Math.floor(x - brushSize / 2), Math.floor(y - brushSize / 2), brushSize, brushSize);
      };

      canvas.addEventListener("mousedown", (e) => {
        drawing = true;
        paintAt(e);
      });
      window.addEventListener("mousemove", (e) => {
        if (drawing) paintAt(e);
      });
      window.addEventListener("mouseup", () => {
        if (!drawing) return;
        drawing = false;
        const target = getAsset();
        if (target) target.dataUrl = canvas.toDataURL("image/png");
        onChange?.();
      });

      el.querySelector("[data-img-color]").addEventListener("input", (e) => {
        brushColor = e.target.value;
      });
      el.querySelector("[data-img-size]").addEventListener("input", (e) => {
        brushSize = Math.max(1, Number(e.target.value) || 1);
      });
      el.querySelector("[data-img-clear]").addEventListener("click", () => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const target = getAsset();
        if (target) target.dataUrl = canvas.toDataURL("image/png");
        onChange?.();
      });
      el.querySelector("[data-img-file]").addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            canvas.width = img.width || 256;
            canvas.height = img.height || 256;
            ctx.drawImage(img, 0, 0);
            const target = getAsset();
            if (target) {
              target.name = file.name;
              target.dataUrl = String(reader.result);
            }
            onLog?.(`Imported image "${file.name}".`);
            onChange?.();
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
    },
    setResource() {},
    refresh() {},
    flush() {},
    destroy() {
      if (container) container.innerHTML = "";
    }
  };
}

function createBuiltinModelEditor(options) {
  const { project, resource, onChange, onLog } = options;
  let container = null;

  const getModel = () =>
    project?.models?.find((m) => m.id === resource?.id) || project?.models?.[0] || null;

  return {
    async mount(el) {
      container = el;
      const model = getModel();
      if (model && !model.data) {
        model.data = { basePrimitive: "box", subdivisions: 1, vertices: 24, triangles: 12 };
      }
      el.innerHTML = `
        <div class="glb-slot-editor">
          <div class="glb-slot-bar">
            <div class="glb-slot-bar-group">
              <strong>3D Model Editor Slot</strong>
              <span class="glb-ide-tag">${model ? model.name : "No Model"}</span>
            </div>
            <div class="glb-slot-bar-group">
              <label class="glb-ide-btn" style="cursor:pointer;">
                Import .OBJ / .GLTF / .GML
                <input type="file" accept=".obj,.gltf,.glb,.gml,.json" data-model-file hidden />
              </label>
            </div>
          </div>
          <div class="glb-slot-body">
            ${
              model
                ? `
              <div class="glb-slot-card">
                <div class="glb-ide-field">
                  <label>Model Resource Name</label>
                  <input type="text" class="glb-ide-input" data-model-name value="${model.name}" />
                </div>
                <div class="glb-ide-field">
                  <label>Base Mesh Topology</label>
                  <select class="glb-ide-select glb-ide-select-full" data-model-prim>
                    <option value="box" ${model.data.basePrimitive === "box" ? "selected" : ""}>Cube / Box</option>
                    <option value="sphere" ${model.data.basePrimitive === "sphere" ? "selected" : ""}>UV Sphere</option>
                    <option value="cylinder" ${model.data.basePrimitive === "cylinder" ? "selected" : ""}>Cylinder</option>
                    <option value="cone" ${model.data.basePrimitive === "cone" ? "selected" : ""}>Cone</option>
                    <option value="torus" ${model.data.basePrimitive === "torus" ? "selected" : ""}>Torus</option>
                    <option value="capsule" ${model.data.basePrimitive === "capsule" ? "selected" : ""}>Capsule</option>
                  </select>
                </div>
                <div class="glb-ide-field">
                  <label>Subdivisions</label>
                  <input type="number" min="1" max="6" class="glb-ide-input" data-model-subdiv value="${model.data.subdivisions || 1}" />
                </div>
              </div>
            `
                : `<div class="glb-ide-empty">Create or select a 3D Model in Resources to edit.</div>`
            }
          </div>
        </div>
      `;

      CustomSelect.enhanceAll(el);
      el.querySelector("[data-model-name]")?.addEventListener("input", (e) => {
        if (model) model.name = e.target.value.trim() || "Model";
        onChange?.();
      });
      el.querySelector("[data-model-prim]")?.addEventListener("change", (e) => {
        if (model) model.data.basePrimitive = e.target.value;
        onChange?.();
      });
      el.querySelector("[data-model-subdiv]")?.addEventListener("input", (e) => {
        if (model) model.data.subdivisions = Math.max(1, Number(e.target.value) || 1);
        onChange?.();
      });
      el.querySelector("[data-model-file]")?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file || !model) return;
        const reader = new FileReader();
        reader.onload = () => {
          model.name = file.name;
          model.source = String(reader.result);
          onLog?.(`Imported 3D model "${file.name}".`);
          onChange?.();
        };
        reader.readAsText(file);
      });
    },
    setResource() {},
    refresh() {},
    flush() {},
    destroy() {
      if (container) container.innerHTML = "";
    }
  };
}

class EditorPage {
  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-ide-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-ide-styles";
    style.textContent = EditorPage.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.onExitToStart = typeof options.onExitToStart === "function" ? options.onExitToStart : null;

    this.activeWorkspace = "scene"; // "scene" | "logic" | "text" | "image" | "model" | "shader" | "terrain" | "material"
    this.splitView = false;
    this.transportMode = "stopped";
    this.dirty = false;
    this.isSaving = false;
    this._prePlayWorkspace = null;

    const firstScene = this.project?.getActiveScene?.();
    this.selectedObjectId = firstScene?.objects?.[0]?.id || null;
    this.activeResource = null;
    this.selectedNode = null;
    this.activeBlockDef = null;

    this.leftWidth = 248;
    this.rightWidth = 286;
    this.bottomHeight = 176;

    this.header = new Header({
      onBackToStart: () => this.onExitToStart?.(),
      onRenameProject: (name) => {
        if (!this.project) return;
        this.project.metadata.name = name.trim() || "Untitled Project";
        this._markDirty();
      },
      onSelectScene: (sceneId) => {
        if (!this.project) return;
        const scene = this.project.setActiveScene(sceneId);
        this.selectedObjectId = scene?.objects?.[0]?.id || null;
        this.selectedNode = null;
        this.viewportInstance?.loadScene?.(scene);
        this.render();
      },
      onRenameScene: (sceneId, newName) => {
        if (!this.project) return;
        const scene = this.project.scenes.find((s) => s.id === sceneId);
        if (!scene) return;
        scene.name = newName;
        this._markDirty();
        this.consoleDrawer.log(`Renamed scene to "${scene.name}".`);
      },
      onAddScene: () => {
        if (!this.project) return;
        const scene = this.project.addScene();
        this.selectedObjectId = scene.objects[0]?.id || null;
        this._markDirty();
        this.consoleDrawer.log(`Created scene "${scene.name}".`);
      },
      onDeleteScene: (sceneId) => {
        if (!this.project) return;
        const target = this.project.scenes.find((s) => s.id === sceneId);
        if (!this.project.removeScene(sceneId)) return;
        const activeScene = this.project.getActiveScene();
        this.selectedObjectId = activeScene?.objects?.[0]?.id || null;
        this.selectedNode = null;
        this.viewportInstance?.loadScene?.(activeScene);
        this._markDirty();
        this.consoleDrawer.log(`Deleted scene "${target?.name || sceneId}".`);
      },
      onSelectWorkspace: (ws) => this.setWorkspace(ws),
      onToggleSplit: () => {
        const codeMode = resolveProjectCodeMode(this.project);
        this.splitView = !this.splitView;
        if (this.splitView && this.activeWorkspace === "scene") {
          this.activeWorkspace = codeMode === "script" ? "text" : "logic";
        }
        this._syncCenterEditors();
        this.render();
      },
      onTransport: (mode) => this.setTransportMode(mode),
      onSave: () => this.saveProject()
    });

    this.leftSidebar = new LeftSidebar({
      onSelectObject: (objectId) => {
        this.selectedObjectId = objectId;
        this.selectedNode = null;
        this.viewportInstance?.selectObject?.(objectId);
        this.render();
      },
      onAddObject: (kindOrPrimitive) => this._handleAddObject(kindOrPrimitive),
      onAddLight: (lightType) => this._handleAddLight(lightType),
      onDeleteObject: (objectId) => this._handleDeleteObject(objectId),
      onToggleObjectVisibility: (objectId) => this._handleToggleVisibility(objectId),
      onCreateResource: (kind) => this._handleCreateResource(kind),
      onOpenResource: (kind, id) => this._handleOpenResource(kind, id)
    });

    this.rightSidebar = new RightSidebar({
      onObjectMutated: (obj) => {
        this.viewportInstance?.syncObject?.(obj);
        this._markDirty();
      },
      onSceneMutated: () => {
        this.viewportInstance?.syncSceneSettings?.();
        this._markDirty();
      },
      onGraphMutated: () => {
        this.activeEditorInstance?.refresh?.();
        this._markDirty();
      }
    });

    this.consoleDrawer = new ConsoleDrawer({
      onToggleCollapse: () => this._applyGridLayout()
    });

    this.container = null;
    this.dom = {};
    this.viewportInstance = null;
    this.activeEditorInstance = null;
    this.mountedEditorKind = null;
    this.resizeDrag = null;

    this._boundWindowMouseMove = this._onWindowMouseMove.bind(this);
    this._boundWindowMouseUp = this._onWindowMouseUp.bind(this);
  }

  async mount(container, options = {}) {
    if (!container) return this;
    if (options.project) this.project = options.project;
    if (options.onExitToStart) this.onExitToStart = options.onExitToStart;

    EditorPage.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-ide-root">
        <div data-ref="headerSlot"></div>

        <div class="glb-ide-body" data-ref="ideBody">
          <div class="glb-ide-left-slot" data-ref="leftSlot"></div>
          <div class="glb-ide-resizer-v" data-resize="left" data-ref="leftResizer"></div>

          <main class="glb-ide-center">
            <div class="glb-ide-stage" data-ref="centerStage">
              <div class="glb-ide-pane glb-ide-scene-pane" data-ref="sceneHost"></div>
              <div class="glb-ide-pane glb-ide-editor-pane" data-ref="editorHost" hidden></div>
            </div>

            <div class="glb-ide-resizer-h" data-resize="bottom" data-ref="bottomResizer"></div>
            <div data-ref="bottomSlot"></div>
          </main>

          <div class="glb-ide-resizer-v" data-resize="right"></div>
          <div class="glb-ide-right-slot" data-ref="rightSlot"></div>
        </div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    this.header.mount(this.dom.headerSlot);
    this.leftSidebar.mount(this.dom.leftSlot);
    this.rightSidebar.mount(this.dom.rightSlot);
    this.consoleDrawer.mount(this.dom.bottomSlot);

    this._bindResizeEvents();
    await this._mountViewport();
    await this._syncCenterEditors();
    this.render();

    const codeMode = resolveProjectCodeMode(this.project);
    this.consoleDrawer.log(
      `Loaded ${this.project.engineType.toUpperCase()} (${codeMode}) project "${this.project.metadata.name}".`
    );
    return this;
  }

  destroy() {
    CustomSelect.closeActive();
    window.removeEventListener("mousemove", this._boundWindowMouseMove);
    window.removeEventListener("mouseup", this._boundWindowMouseUp);

    this.viewportInstance?.destroy?.();
    this.viewportInstance = null;

    this.activeEditorInstance?.destroy?.();
    this.activeEditorInstance = null;
    this.mountedEditorKind = null;

    this.header.destroy();
    this.leftSidebar.destroy();
    this.rightSidebar.destroy();
    this.consoleDrawer.destroy();

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  /* =========================================================================
   * Workspace & Sub-Editor Mounting
   * ========================================================================= */

  async setWorkspace(workspace) {
    const codeMode = resolveProjectCodeMode(this.project);
    if (codeMode === "blocks" && workspace === "text") return;
    if (codeMode === "script" && workspace === "logic") return;
    if (
      ["model", "shader", "terrain", "material"].includes(workspace) &&
      this.project?.engineType === "2d"
    ) {
      return;
    }

    this.activeWorkspace = workspace;
    this.selectedNode = null;
    await this._syncCenterEditors();
    this.render();
  }

  async _mountViewport() {
    const ViewportClass = globalThis.Playground?.Viewport;
    if (typeof ViewportClass === "function") {
      this.viewportInstance = new ViewportClass({
        project: this.project,
        onSelectObject: (objectId) => {
          this.selectedObjectId = objectId;
          this.selectedNode = null;
          this.render();
        },
        onObjectChanged: () => this._markDirty(),
        onLog: (msg, level) => this.consoleDrawer.log(msg, level),
        onTelemetry: (workspaceId, nodeId, pinId, val) => {
          if (this.mountedEditorKind === "logic") {
            this.activeEditorInstance?.pushTelemetry?.(workspaceId, nodeId, pinId, val);
          }
        }
      });
      await this.viewportInstance.mount(this.dom.sceneHost);
    }
  }

  async _syncCenterEditors() {
    const codeMode = resolveProjectCodeMode(this.project);
    if (codeMode === "blocks" && this.activeWorkspace === "text") this.activeWorkspace = "logic";
    if (codeMode === "script" && this.activeWorkspace === "logic") this.activeWorkspace = "text";

    const showScene = this.activeWorkspace === "scene" || this.splitView;
    const showEditor = this.activeWorkspace !== "scene" || this.splitView;

    this.dom.sceneHost.hidden = !showScene;
    this.dom.editorHost.hidden = !showEditor;
    this.dom.centerStage.classList.toggle("is-split", showScene && showEditor);

    if (showScene) {
      this.viewportInstance?.resize?.();
    }

    if (!showEditor) return;

    const defaultSecondary = codeMode === "script" ? "text" : "logic";
    const targetKind = this.activeWorkspace === "scene" ? defaultSecondary : this.activeWorkspace;
    this._ensureDefaultResourceFor(targetKind);

    if (this.mountedEditorKind === targetKind && this.activeEditorInstance) {
      this.activeEditorInstance.setResource?.(this.activeResource);
      this.activeEditorInstance.refresh?.();
      return;
    }

    this.activeEditorInstance?.destroy?.();
    this.activeEditorInstance = null;
    this.mountedEditorKind = targetKind;
    this.dom.editorHost.innerHTML = "";

    const EditorMap = {
      logic: globalThis.Playground?.LogicEditor,
      text: globalThis.Playground?.TextEditor,
      shader: globalThis.Playground?.ShaderEditor,
      terrain: globalThis.Playground?.TerrainEditor,
      image: globalThis.Playground?.ImageEditor,
      model: globalThis.Playground?.ModelEditor,
      material: globalThis.Playground?.MaterialEditor
    };

    const editorOpts = {
      project: this.project,
      resource: this.activeResource,
      onChange: (compiledText) => {
        if (typeof compiledText === "string") {
          this.consoleDrawer.setCompiledOutput(compiledText);
        }
        this._markDirty();
      },
      onSelectNode: (node, blockDef) => {
        this.selectedNode = node;
        this.activeBlockDef = blockDef || null;
        this.render();
      },
      onLog: (msg, level) => this.consoleDrawer.log(msg, level)
    };

    const EditorClass = EditorMap[targetKind];
    if (typeof EditorClass === "function") {
      this.activeEditorInstance = new EditorClass(editorOpts);
      await this.activeEditorInstance.mount(this.dom.editorHost);
    } else if (targetKind === "image") {
      this.activeEditorInstance = createBuiltinImageEditor(editorOpts);
      await this.activeEditorInstance.mount(this.dom.editorHost);
    } else if (targetKind === "model") {
      this.activeEditorInstance = createBuiltinModelEditor(editorOpts);
      await this.activeEditorInstance.mount(this.dom.editorHost);
    } else {
      this.dom.editorHost.innerHTML = `
        <div class="glb-ide-placeholder">
          <div class="glb-ide-placeholder-badge">${targetKind.toUpperCase()} Editor Slot</div>
          <p>Register <code>Playground.${targetKind[0].toUpperCase() + targetKind.slice(1)}Editor</code> to mount here.</p>
        </div>
      `;
    }
  }

  _ensureDefaultResourceFor(kind) {
    if (!this.project) return;
    if (kind === "logic") {
      if (this.activeResource?.kind === "codeBlock") return;
      const entry = this.project.codeBlocks[0] || this.project.addCodeBlockWorkspace({ name: "Main Logic" });
      this.activeResource = { kind: "codeBlock", id: entry.id };
    } else if (kind === "text") {
      if (this.activeResource?.kind === "script") return;
      const entry = this.project.scripts[0] || this.project.addScript({ name: "main.js" });
      this.activeResource = { kind: "script", id: entry.id };
    } else if (kind === "image") {
      if (this.activeResource?.kind === "asset") return;
      if (!Array.isArray(this.project.assets)) this.project.assets = [];
      let entry = this.project.assets.find((a) => a.category === "image" || a.type === "image");
      if (!entry) {
        entry = {
          id: `img_${Date.now().toString(36)}`,
          name: "Sprite_1.png",
          category: "image",
          type: "image",
          dataUrl: null
        };
        this.project.assets.push(entry);
      }
      this.activeResource = { kind: "asset", id: entry.id };
    } else if (kind === "model" && this.project.engineType === "3d") {
      if (this.activeResource?.kind === "model") return;
      if (!Array.isArray(this.project.models)) this.project.models = [];
      let entry = this.project.models[0];
      if (!entry) {
        entry = {
          id: `mdl_${Date.now().toString(36)}`,
          name: "Mesh_1.gml",
          data: { basePrimitive: "box", subdivisions: 1 }
        };
        this.project.models.push(entry);
      }
      this.activeResource = { kind: "model", id: entry.id };
    } else if (kind === "shader" && this.project.engineType === "3d") {
      if (this.activeResource?.kind === "shader") return;
      const entry = this.project.shaders[0] || this.project.addShader({ name: "DefaultShader" });
      this.activeResource = { kind: "shader", id: entry.id };
    } else if (kind === "terrain" && this.project.engineType === "3d") {
      if (this.activeResource?.kind === "terrain") return;
      const entry = this.project.terrains[0] || this.project.addTerrain({ name: "Terrain_1" });
      this.activeResource = { kind: "terrain", id: entry.id };
    } else if (kind === "material" && this.project.engineType === "3d") {
      if (this.activeResource?.kind === "material") return;
      const entry = this.project.materials[0] || this.project.addMaterial({ name: "DefaultMaterial" });
      this.activeResource = { kind: "material", id: entry.id };
    }
  }

  /* =========================================================================
   * Project Mutations & Playback
   * ========================================================================= */

  _handleAddObject(kindOrPrimitive) {
    const scene = this.project?.getActiveScene();
    if (!scene) return;
    const is2D = this.project.engineType === "2d";
    const count = scene.objects.length + 1;
    const labelMap = {
      box: "Cube",
      sphere: "Sphere",
      plane: "Plane",
      cylinder: "Cylinder",
      cone: "Cone",
      torus: "Torus",
      capsule: "Capsule"
    };

    const newObj = is2D
      ? {
          id: `obj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: `Sprite ${count}`,
          type: "sprite2d",
          layer: "Main",
          visible: true,
          transform: { position: { x: 0, y: 0 }, rotation: 0, scale: { x: 1, y: 1 } },
          appearance: { width: 64, height: 64, color: "#2563eb", textureAssetId: null, shaderId: null },
          physics: {
            enabled: false,
            bodyType: "dynamic",
            colliderShape: "auto",
            mass: 1,
            gravityScale: 1,
            restitution: 0.2,
            friction: 0.5,
            linearDamping: 0.05,
            angularDamping: 0.05,
            isTrigger: false,
            lockRotation: { z: false },
            initialVelocity: { x: 0, y: 0 }
          },
          scriptIds: [],
          codeBlockIds: []
        }
      : {
          id: `obj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: `${labelMap[kindOrPrimitive] || "Mesh"} ${count}`,
          type: "mesh3d",
          primitive: kindOrPrimitive || "box",
          visible: true,
          transform: {
            position: { x: 0, y: kindOrPrimitive === "plane" ? 0 : 1, z: 0 },
            rotation: { x: kindOrPrimitive === "plane" ? -90 : 0, y: 0, z: 0 },
            scale:
              kindOrPrimitive === "plane"
                ? { x: 10, y: 10, z: 1 }
                : kindOrPrimitive === "capsule"
                  ? { x: 1, y: 1.5, z: 1 }
                  : { x: 1, y: 1, z: 1 }
          },
          appearance: { color: "#2563eb", materialId: null, modelId: null, shaderId: null },
          physics: {
            enabled: false,
            bodyType: "dynamic",
            colliderShape: "auto",
            mass: 1,
            gravityScale: 1,
            restitution: 0.2,
            friction: 0.5,
            linearDamping: 0.05,
            angularDamping: 0.05,
            isTrigger: false,
            lockRotation: { x: false, y: false, z: false },
            initialVelocity: { x: 0, y: 0, z: 0 }
          },
          scriptIds: [],
          codeBlockIds: []
        };

    scene.objects.push(newObj);
    this.selectedObjectId = newObj.id;
    this.selectedNode = null;
    this.viewportInstance?.addObject?.(newObj);
    this._markDirty();
    this.consoleDrawer.log(`Added "${newObj.name}" to ${scene.name}.`);
  }

  _handleAddLight(lightType = "point") {
    const scene = this.project?.getActiveScene();
    if (!scene) return;
    const is2D = this.project.engineType === "2d";
    const count = scene.objects.filter((o) => o.type === "light").length + 1;
    const labelMap = {
      directional: "Directional Light",
      point: "Point Light",
      spot: "Spot Light",
      ambient: "Ambient Light"
    };

    const newLight = {
      id: `light_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: `${labelMap[lightType] || "Light"} ${count}`,
      type: "light",
      visible: true,
      transform: is2D
        ? { position: { x: 0, y: 0 }, rotation: 0, scale: { x: 1, y: 1 } }
        : {
            position: { x: 2, y: 5, z: 2 },
            rotation: { x: -45, y: 30, z: 0 },
            scale: { x: 1, y: 1, z: 1 }
          },
      light: {
        lightType,
        color: "#fffbeb",
        intensity: lightType === "ambient" ? 0.45 : 1.5,
        range: 18,
        spotAngle: 45,
        castShadows: lightType !== "ambient"
      },
      scriptIds: [],
      codeBlockIds: []
    };

    scene.objects.push(newLight);
    this.selectedObjectId = newLight.id;
    this.selectedNode = null;
    this.viewportInstance?.addObject?.(newLight);
    this._markDirty();
    this.consoleDrawer.log(`Added "${newLight.name}" to ${scene.name}.`);
  }

  _handleDeleteObject(objectId) {
    const scene = this.project?.getActiveScene();
    if (!scene) return;
    scene.objects = scene.objects.filter((o) => o.id !== objectId);
    if (this.selectedObjectId === objectId) {
      this.selectedObjectId = scene.objects[0]?.id || null;
    }
    this.viewportInstance?.removeObject?.(objectId);
    this._markDirty();
  }

  _handleToggleVisibility(objectId) {
    const scene = this.project?.getActiveScene();
    const obj = scene?.objects.find((o) => o.id === objectId);
    if (!obj) return;
    obj.visible = obj.visible === false;
    this.viewportInstance?.syncObject?.(obj);
    this._markDirty();
  }

  async _handleCreateResource(kind) {
    if (!this.project) return;
    const codeMode = resolveProjectCodeMode(this.project);
    if (codeMode === "blocks" && kind === "script") return;
    if (codeMode === "script" && kind === "codeBlock") return;

    let created = null;
    if (kind === "codeBlock") created = this.project.addCodeBlockWorkspace();
    else if (kind === "script") created = this.project.addScript();
    else if (kind === "shader") created = this.project.addShader();
    else if (kind === "terrain") created = this.project.addTerrain();
    else if (kind === "material") created = this.project.addMaterial();
    else if (kind === "image" || kind === "asset") {
      if (!Array.isArray(this.project.assets)) this.project.assets = [];
      created = {
        id: `img_${Date.now().toString(36)}`,
        name: `Image_${this.project.assets.length + 1}.png`,
        category: "image",
        type: "image",
        dataUrl: null
      };
      this.project.assets.push(created);
      kind = "asset";
    } else if (kind === "model") {
      if (!Array.isArray(this.project.models)) this.project.models = [];
      created = {
        id: `mdl_${Date.now().toString(36)}`,
        name: `Model_${this.project.models.length + 1}.gml`,
        data: { basePrimitive: "box", subdivisions: 1 }
      };
      this.project.models.push(created);
    }

    if (created) {
      this._markDirty();
      await this._handleOpenResource(kind, created.id);
    }
  }

  async _handleOpenResource(kind, id) {
    const codeMode = resolveProjectCodeMode(this.project);
    if (codeMode === "blocks" && kind === "script") return;
    if (codeMode === "script" && kind === "codeBlock") return;

    this.activeResource = { kind, id };
    const wsMap = {
      codeBlock: "logic",
      script: "text",
      shader: "shader",
      terrain: "terrain",
      material: "material",
      model: "model",
      asset: "image",
      image: "image"
    };
    if (wsMap[kind]) {
      await this.setWorkspace(wsMap[kind]);
    } else {
      this.render();
    }
  }

  async setTransportMode(mode) {
    const prevMode = this.transportMode;
    this.transportMode = mode;

    if (mode === "running") {
      this.activeEditorInstance?.flush?.();

      if (prevMode === "stopped" && !this.splitView && this.activeWorkspace !== "scene") {
        this._prePlayWorkspace = this.activeWorkspace;
        this.activeWorkspace = "scene";
        await this._syncCenterEditors();
      }

      this.activeEditorInstance?.setRunning?.(true);
      this.consoleDrawer.log("Running game...");
      await this.viewportInstance?.play?.();
    } else if (mode === "paused") {
      this.activeEditorInstance?.setRunning?.(false);
      this.consoleDrawer.log("Game paused.");
      this.viewportInstance?.pause?.();
    } else {
      this.activeEditorInstance?.setRunning?.(false);
      this.consoleDrawer.log("Game stopped.");
      this.viewportInstance?.stop?.();

      if (this._prePlayWorkspace && !this.splitView) {
        this.activeWorkspace = this._prePlayWorkspace;
        this._prePlayWorkspace = null;
        await this._syncCenterEditors();
      }
    }

    this.render();
  }

  async saveProject() {
    if (!this.project || this.isSaving) return;
    this.isSaving = true;
    this.render();

    try {
      this.activeEditorInstance?.flush?.();
      await this.project.save();
      this.dirty = false;
      this.consoleDrawer.log(`Saved "${this.project.metadata.name}".`);
    } catch (err) {
      this.consoleDrawer.log(`Save failed: ${err.message}`, "error");
    } finally {
      this.isSaving = false;
      this.render();
    }
  }

  _markDirty() {
    this.dirty = true;
    this.render();
  }

  /* =========================================================================
   * Rendering & Dock Resizing
   * ========================================================================= */

  render() {
    if (!this.container || !this.project) return;
    this._applyGridLayout();

    const state = {
      project: this.project,
      codeMode: resolveProjectCodeMode(this.project),
      activeWorkspace: this.activeWorkspace,
      splitView: this.splitView,
      transportMode: this.transportMode,
      dirty: this.dirty,
      isSaving: this.isSaving,
      selectedObjectId: this.selectedObjectId,
      activeResource: this.activeResource,
      selectedNode: this.selectedNode,
      activeBlockDef: this.activeBlockDef
    };

    this.header.update(state);
    this.leftSidebar.update(state);
    this.rightSidebar.update(state);
    this.consoleDrawer.render();
  }

  _applyGridLayout() {
    if (!this.dom.ideBody) return;
    const isFullWorkspace =
      !this.splitView &&
      ["logic", "shader", "terrain", "image", "model", "material"].includes(this.activeWorkspace);

    this.dom.leftSlot.hidden = isFullWorkspace;
    this.dom.leftResizer.hidden = isFullWorkspace;

    this.dom.ideBody.style.gridTemplateColumns = isFullWorkspace
      ? `1fr 4px ${this.rightWidth}px`
      : `${this.leftWidth}px 4px 1fr 4px ${this.rightWidth}px`;

    const bottomH = this.consoleDrawer.collapsed ? 32 : this.bottomHeight;
    this.dom.bottomSlot.style.height = `${bottomH}px`;
  }

  _bindResizeEvents() {
    window.addEventListener("mousemove", this._boundWindowMouseMove);
    window.addEventListener("mouseup", this._boundWindowMouseUp);

    this.container.querySelectorAll("[data-resize]").forEach((handle) => {
      handle.addEventListener("mousedown", (e) => {
        e.preventDefault();
        this.resizeDrag = {
          side: handle.dataset.resize,
          startX: e.clientX,
          startY: e.clientY,
          startLeft: this.leftWidth,
          startRight: this.rightWidth,
          startBottom: this.bottomHeight
        };
      });
    });
  }

  _onWindowMouseMove(e) {
    if (!this.resizeDrag) return;
    const { side, startX, startY, startLeft, startRight, startBottom } = this.resizeDrag;

    if (side === "left") {
      this.leftWidth = Math.min(380, Math.max(190, startLeft + (e.clientX - startX)));
    } else if (side === "right") {
      this.rightWidth = Math.min(420, Math.max(220, startRight - (e.clientX - startX)));
    } else if (side === "bottom") {
      this.consoleDrawer.collapsed = false;
      this.bottomHeight = Math.min(360, Math.max(96, startBottom - (e.clientY - startY)));
    }
    this._applyGridLayout();
  }

  _onWindowMouseUp() {
    this.resizeDrag = null;
  }
}

/* Append these styles to EditorPage.STYLES for the Image/Model editor slots */
EditorPage.SLOT_STYLES = `
.glb-slot-editor {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #f8fafc;
}
.glb-slot-bar {
  height: 38px;
  padding: 0 12px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.glb-slot-bar-group {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}
.glb-slot-canvas-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: repeating-conic-gradient(#e2e8f0 0% 25%, #f8fafc 0% 50%) 50% / 20px 20px;
}
.glb-slot-pixel-canvas {
  width: 320px;
  height: 320px;
  image-rendering: pixelated;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
  cursor: crosshair;
}
.glb-slot-body {
  flex: 1;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}
.glb-slot-card {
  width: 100%;
  max-width: 420px;
  padding: 16px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}
`;

export { EditorPage, resolveProjectCodeMode };
