import { Header } from "./Header.js";
import { LeftSidebar } from "./LeftSidebar.js";
import { RightSidebar } from "./RightSidebar.js";
import { ConsoleDrawer } from "./ConsoleDrawer.js";
import { CustomSelect } from "./CustomSelect.js";
import { CustomSlider } from "./CustomSlider.js";
import { ProjectSettings } from "./ProjectSettings.js";
import { ScriptEditor } from "../ScriptEditor/index.js";
import { ImageEditor } from "../ImageEditor/index.js";
import { ModelEditor } from "../ModelEditor/index.js";
import { LoadingScreenEditor } from "../LoadingScreenEditor.js";
import { downloadProjectBundle, importProjectBundle } from "../ProjectBundle.js";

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

    // Workspace & selection state
    this.activeWorkspace = "scene"; // "scene" | "logic" | "shader" | "terrain" | "text" | "loading" | "settings"
    this._lastWorkspace = "scene";
    this.splitView = false;
    this.transportMode = "stopped"; // "stopped" | "running" | "paused"
    this._projectDirty = false;
    this._settingsDirty = false;
    this.dirty = false;
    this.isExporting = false;
    this.isSaving = false;
    this._prePlayWorkspace = null;

    const firstScene = this.project?.getActiveScene?.();
    this.selectedObjectId = firstScene?.objects?.[0]?.id || null;
    this.activeResource = null;
    this.selectedNode = null;
    this.activeBlockDef = null;

    // Dock dimensions
    this.leftWidth = 248;
    this.rightWidth = 286;
    this.bottomHeight = 176;

    this.header = new Header({
      onBackToStart: () => this.onExitToStart?.(),
      onRenameProject: (name) => {
        if (!this.project) return;
        this.project.metadata.name = name.trim() || "Untitled Project";
        if (this.mountedEditorKind === "settings") {
          this.activeEditorInstance?.syncExternalName?.(this.project.metadata.name);
        }
        this._markDirty(false);
      },
      onSelectScene: (sceneId) => {
        if (!this.project) return;
        const scene = this.project.setActiveScene(sceneId);
        this.selectedObjectId = scene?.objects?.[0]?.id || null;
        this.selectedNode = null;
        this.viewportInstance?.loadScene?.(scene);
        this.render();
      },
      onAddScene: () => {
        if (!this.project) return;
        const scene = this.project.addScene();
        this.selectedObjectId = scene.objects[0]?.id || null;
        this._markDirty();
        this.consoleDrawer.log(`Created scene "${scene.name}".`);
      },
      onRenameScene: (sceneId, newName) => {
        if (!this.project) return;
        const scene = this.project.scenes.find((s) => s.id === sceneId);
        if (!scene) return;
        scene.name = newName;
        this._markDirty();
        this.consoleDrawer.log(`Renamed scene to "${scene.name}".`);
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
        if (this.activeWorkspace === "settings") return;
        this.splitView = !this.splitView;
        if (this.splitView && this.activeWorkspace === "scene") {
          this.activeWorkspace = this.project?.scriptingMode === "text" ? "text" : "logic";
        }
        this._syncCenterEditors();
        this.render();
      },
      onTransport: (mode) => this.setTransportMode(mode),
      onSave: () => this.saveProject(),
      onExportBundle: () => this.exportProjectBundle()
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
        this.rightSidebar.updateObjectSummary(obj);
        this._markDirty(false);
      },
      onSceneMutated: () => {
        this.viewportInstance?.syncSceneSettings?.();
        this._markDirty(false);
      },
      onGraphMutated: () => {
        this.activeEditorInstance?.refresh?.();
        this._markDirty(false);
      },
      onInspectorBlur: () => this.render()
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
    if (options.onExitToStart) this.onExitToStart = options.onExitToStart;

    if (options.project && options.project !== this.project) {
     this.project = options.project;
     const firstScene = this.project.getActiveScene?.();
     this.activeWorkspace = "scene";
     this.splitView = false;
     this.transportMode = "stopped";
     this._prePlayWorkspace = null;
     this.dirty = false;
     this.selectedObjectId = firstScene?.objects?.[0]?.id || null;
     this.activeResource = null;
     this.selectedNode = null;
     this.activeBlockDef = null;
   } else if(options.project) {
      this.project = options.project;
    }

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

          <div class="glb-ide-resizer-v" data-resize="right" data-ref="rightResizer"></div>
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

    CustomSlider.enhanceAll(this.container);

    this.consoleDrawer.log(
      `Loaded ${this.project.engineType.toUpperCase()} project "${this.project.metadata.name}".`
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
    if ((workspace === "shader" || workspace === "terrain") && this.project?.engineType === "2d") {
      return;
    }
    if ((workspace === "settings" || workspace === "loading") && this._isPureProject()) {
      return;
    }

    if (this.mountedEditorKind === "settings" && workspace !== "settings") {
      const res = this.activeEditorInstance?.flush?.();
      if (res && res.ok === false) {
        this.consoleDrawer.log(res.error || "Fix invalid project settings before leaving.", "warn");
        return;
      }
      if (res?.changed) {
        this._projectDirty = true;
        this._settingsDirty = false;
        this._syncDirty();
        this._syncViewportToConfig();
      }
    }

    if (workspace === "settings" && this.activeWorkspace !== "settings") {
      this._lastWorkspace = this.activeWorkspace;
    }

    this.activeWorkspace = workspace;
    this.selectedNode = null;
    await this._syncCenterEditors();
    this.render();
  }

  _syncViewportToConfig() {
    this.viewportInstance?.applyViewportSettings?.();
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
        onCompiledCode: (code) => this.consoleDrawer.setCompiledOutput(code),
        onStop: () => {
          if (this.transportMode !== "stopped") {
            this.setTransportMode("stopped");
          }
        },
        onTelemetry: (workspaceId, nodeId, pinId, val) => {
          if (this.mountedEditorKind === "logic") {
            this.activeEditorInstance?.pushTelemetry?.(workspaceId, nodeId, pinId, val);
          }
        }
      });
      await this.viewportInstance.mount(this.dom.sceneHost);
    } else {
      this.dom.sceneHost.innerHTML = `
        <div class="glb-ide-placeholder">
          <div class="glb-ide-placeholder-badge">${this.project.engineType.toUpperCase()} Viewport</div>
          <p>Viewport module is not initialized.</p>
        </div>
      `;
    }
  }

  async _syncCenterEditors() {
    const isSettings = this.activeWorkspace === "settings";
    const showScene = !isSettings && (this.activeWorkspace === "scene" || this.splitView);
    const showEditor = isSettings || this.activeWorkspace !== "scene" || this.splitView;

    this.dom.sceneHost.hidden = !showScene;
    this.dom.editorHost.hidden = !showEditor;
    this.dom.centerStage.classList.toggle("is-split", showScene && showEditor);

    if (showScene) {
      this.viewportInstance?.resize?.();
    }

    if (!showEditor) return;

    const defaultScriptingKind = this.project?.scriptingMode === "text" ? "text" : "logic";
    const targetKind = this.activeWorkspace === "scene" ? defaultScriptingKind : this.activeWorkspace;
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
      text: ScriptEditor,
      image: ImageEditor,
      model: ModelEditor,
      shader: globalThis.Playground?.ShaderEditor,
      terrain: globalThis.Playground?.TerrainEditor,
      loading: LoadingScreenEditor,
      settings: ProjectSettings
    };

    const EditorClass = EditorMap[targetKind];
    if (typeof EditorClass === "function") {
      const editorOptions =
        targetKind === "settings"
          ? {
              project: this.project,
              autoSave: false,
              onChange: (_draft, meta) => {
                this._settingsDirty = Boolean(meta?.dirty);
                this._syncDirty();
              },
              onSave: () => this.saveProject(),
              onBack: () => this.setWorkspace(this._lastWorkspace || "scene"),
              onLog: (msg, level) => this.consoleDrawer.log(msg, level)
            }
          : {
              project: this.project,
              resource: this.activeResource,
              onChange: (compiledText) => {
                if (typeof compiledText === "string") {
                  this.consoleDrawer.setCompiledOutput(compiledText);
                }
                this._markDirty();
              },
              onRun: () => {
                if (this.transportMode !== "running") {
                  this.setTransportMode("running");
                }
              },
              onSave: () => {
                this.saveProject();
              },
              onSelectNode: (node, blockDef) => {
                this.selectedNode = node;
                this.activeBlockDef = blockDef || null;
                this.render();
              },
              onLog: (msg, level) => this.consoleDrawer.log(msg, level)
            };

      this.activeEditorInstance = new EditorClass(editorOptions);
      await this.activeEditorInstance.mount(this.dom.editorHost);
      if (targetKind === "loading") {
        CustomSelect.enhanceAll(this.dom.editorHost);
      }
    }
  }

  _isPureProject(project = this.project) {
    return project?.config?.projectType === "pure";
  }

  _getAllowedPureWorkspaces(project = this.project) {
    return project?.engineType === "2d" ? ["text", "image"] : ["text", "image", "model"];
  }

  _ensureDefaultResourceFor(kind) {
    if (!this.project) return;
    if (kind === "logic") {
      if (this.activeResource?.kind === "codeBlock") return;
      const entry = this.project.codeBlocks[0] || this.project.addCodeBlockWorkspace({ name: "Main Logic" });
      this.activeResource = { kind: "codeBlock", id: entry.id };
    } else if (kind === "text") {
      if (this.activeResource?.kind === "script") return;
      const entry =
        this.project.scripts[0] ||
        this.project.addScript({
          name: "main.js",
          source: "// Write your game code here"
        });
      this.activeResource = { kind: "script", id: entry.id };
    } else if (kind === "image") {
      if (this.activeResource && ["asset", "texture", "image"].includes(this.activeResource.kind)) return;
      const existing = this.project.assets.find(
        (a) => a.category === "texture" || a.category === "image" || a.mimeType?.startsWith("image/")
      );
      const entry =
        existing ||
        this.project.addAsset({
          name: "texture_1.png",
          blob: ImageEditor.createBlankPngBlob(64, 64),
          category: "texture",
          mimeType: "image/png",
          meta: { width: 64, height: 64 }
        });
      this.activeResource = { kind: "asset", id: entry.id };
    } else if (kind === "model") {
      if (this.activeResource && this.activeResource.kind === "model") return;
      const entry = this.project.models[0] || this.project.addModel();
      this.activeResource = { kind: "model", id: entry.id };
    } else if (kind === "shader" && this.project.engineType === "3d") {
      if (this.activeResource?.kind === "shader") return;
      const entry = this.project.shaders[0] || this.project.addShader({ name: "DefaultShader" });
      this.activeResource = { kind: "shader", id: entry.id };
    } else if (kind === "terrain" && this.project.engineType === "3d") {
      if (this.activeResource?.kind === "terrain") return;
      const entry = this.project.terrains[0] || this.project.addTerrain({ name: "Terrain_1" });
      this.activeResource = { kind: "terrain", id: entry.id };
    } else if (kind === "loading") {
      this.activeResource = { kind: "loading", id: "loading_screen", name: "Loading Screen" };
    } else if (kind === "settings") {
      this.activeResource = { kind: "settings", id: "project_settings", name: "Project Settings" };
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
          physics: { enabled: false, bodyType: "dynamic" },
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
          physics: { enabled: false, bodyType: "dynamic" },
          scriptIds: [],
          codeBlockIds: []
        };

    scene.objects.push(newObj);
    this.selectedObjectId = newObj.id;
    this.selectedNode = null;
    this.viewportInstance?.addObject?.(newObj);
    this._markDirty();
    this.consoleDrawer.log(`Added "${newObj.name}" (${newObj.primitive || newObj.type}) to ${scene.name}.`);
  }

  _handleAddLight(lightType = "point") {
    const scene = this.project?.getActiveScene();
    if (!scene) return;

    const supportedTypes = ["directional", "point", "spot", "ambient"];
    const type = supportedTypes.includes(lightType) ? lightType : "point";
    const names = {
      directional: "Directional Light",
      point: "Point Light",
      spot: "Spot Light",
      ambient: "Ambient Light"
    };
    const count = scene.objects.length + 1;
    const position = type === "ambient" ? { x: 0, y: 0, z: 0 } : { x: 0, y: 3, z: 0 };
    const light = {
      id: `obj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: `${names[type]} ${count}`,
      type: "light",
      visible: true,
      transform: {
        position,
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 }
      },
      light: {
        lightType: type,
        color: "#fffbeb",
        intensity: 1.5,
        range: 18,
        spotAngle: 45,
        castShadows: true
      },
      scriptIds: [],
      codeBlockIds: []
    };

    scene.objects.push(light);
    this.selectedObjectId = light.id;
    this.selectedNode = null;
    this.viewportInstance?.addObject?.(light);
    this._markDirty();
    this.consoleDrawer.log(`Added "${light.name}" to ${scene.name}.`);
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

  deleteResource(kind, id) {
    if (!this.project || !id) return;
  
    const detachObjectLinks = (key) => {
      for (const scene of this.project.scenes || []) {
        for (const obj of scene.objects || []) {
          if (Array.isArray(obj[key])) {
            obj[key] = obj[key].filter((itemId) => itemId !== id);
          }
        }
      }
    };
  
    if (kind === "script") {
      this.project.scripts = (this.project.scripts || []).filter((s) => s.id !== id);
      detachObjectLinks("scriptIds");
    } else if (kind === "codeBlock") {
      this.project.codeBlocks = (this.project.codeBlocks || []).filter((cb) => cb.id !== id);
      detachObjectLinks("codeBlockIds");
      if (this.project.codeBlocks.length === 0) {
        this.project.addCodeBlockWorkspace({ name: "Main Logic" });
      }
    } else if (kind === "scene") {
      if ((this.project.scenes || []).length <= 1) {
        this.log?.("Cannot delete the last remaining scene.", "warn");
        return;
      }
      this.project.scenes = this.project.scenes.filter((sc) => sc.id !== id);
      if (this.project.activeSceneId === id) {
        this.project.activeSceneId = this.project.scenes[0].id;
        this.viewport?.loadScene(this.project.getActiveScene());
      }
    } else {
      // Generic project assets (models, textures, audio, materials, sprites, etc.)
      const collections = ["assets", "models", "textures", "audio", "materials", "sprites", "resources"];
      for (const key of collections) {
        if (Array.isArray(this.project[key])) {
          this.project[key] = this.project[key].filter((r) => r.id !== id);
        }
      }
      for (const scene of this.project.scenes || []) {
        for (const obj of scene.objects || []) {
          if (obj.assetId === id) obj.assetId = null;
          if (obj.modelId === id) obj.modelId = null;
          if (obj.materialId === id) obj.materialId = null;
          if (obj.appearance?.textureId === id) obj.appearance.textureId = null;
        }
      }
    }

    const ls = this.project?.config?.loadingScreen;
    if (ls) {
      if (ls.logoAssetId === id) ls.logoAssetId = null;
      if (ls.backgroundImageAssetId === id) ls.backgroundImageAssetId = null;
    }
    if (this.mountedEditorKind === "loading") {
      this.activeEditorInstance?.refresh?.();
    }
  
    // Fallback active resource if the deleted item was currently open
    if (this.activeResource?.id === id) {
      const nextResource =
        this.project.scripts?.[0] ||
        this.project.codeBlocks?.[0] ||
        this.project.assets?.[0] ||
        null;
      this.selectResource?.(nextResource);
    }

    
    this.viewport?.renderEditPreview?.();
    this.saveProject?.();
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
    let created = null;
    if (kind === "codeBlock") created = this.project.addCodeBlockWorkspace();
    else if (kind === "script") created = this.project.addScript();
    else if (kind === "model") created = this.project.addModel();
    else if (kind === "asset" || kind === "texture" || kind === "image") {
      created = this.project.addAsset({
        name: `texture_${this.project.assets.length + 1}.png`,
        blob: ImageEditor.createBlankPngBlob(64, 64),
        category: "texture",
        mimeType: "image/png",
        meta: { width: 64, height: 64 }
      });
    } else if (kind === "shader") created = this.project.addShader();
    else if (kind === "terrain") created = this.project.addTerrain();
    else if (kind === "material") created = this.project.addMaterial();

    if (created) {
      this._markDirty();
      await this._handleOpenResource(kind, created.id);
    }
  }

  async _handleOpenResource(kind, id) {
    this.activeResource = { kind, id };
    const wsMap = {
      codeBlock: "logic",
      script: "text",
      asset: "image",
      model: "model",
      texture: "image",
      image: "image",
      shader: "shader",
      terrain: "terrain"
    };
    if (wsMap[kind]) {
      await this.setWorkspace(wsMap[kind]);
    } else {
      this.render();
    }
  }

  async setTransportMode(mode) {
    if (this.transportMode === mode) return;
    this.transportMode = mode;

    if (mode === "running") {
      const flushRes = this.activeEditorInstance?.flush?.();
      if (this.mountedEditorKind === "settings" && flushRes && flushRes.ok === false) {
        this.transportMode = "stopped";
        this.consoleDrawer.log(flushRes.error || "Fix invalid project settings before running.", "warn");
        this.render();
        return;
      }
      if (this.mountedEditorKind === "settings" && flushRes?.changed) {
        this._markDirty(false);
        this._syncViewportToConfig();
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
    }

    this.render();
  }

  async saveProject() {
    if (!this.project || this.isSaving) return false;
  
    const isSettings = this.mountedEditorKind === "settings";
    if (isSettings) {
      const flushRes = this.activeEditorInstance?.flush?.({ commitSnapshot: false });
      if (flushRes && flushRes.ok === false) {
        this.consoleDrawer.log(flushRes.error || "Fix invalid project settings before saving.", "warn");
        return false;
      }
      if (flushRes?.changed) {
        this._settingsDirty = true;
      }
    }
  
    if (!this.dirty) return true;
  
    this.isSaving = true;
    this.render();
  
    try {
      await this.project.save();
      this._projectDirty = false;
      this._settingsDirty = false;
      this.dirty = false;
      if (isSettings) {
        this.activeEditorInstance?.markSaved?.();
        this._syncViewportToConfig();
      }
      this.consoleDrawer.log(`Saved "${this.project.metadata.name}".`);
      return true;
    } catch (err) {
      this.consoleDrawer.log(`Save failed: ${err.message}`, "error");
      return false;
    } finally {
      this.isSaving = false;
      this.render();
    }
  }

  async exportProjectBundle() {
    if (!this.project || this.isExporting) return;
    this.isExporting = true;
    if (this.header.container && this.header.lastState) {
      this.header.update({ ...this.header.lastState, isExporting: true });
    }
    try {
      const result = await downloadProjectBundle(this.project);
      result.warnings.forEach((w) => this.consoleDrawer.log(w, "warn"));
      this.consoleDrawer.log(
        `Exported "${result.filename}" (${result.manifest.assetCount} assets).`
      );
    } catch (err) {
      this.consoleDrawer.log(
        `Export failed: ${err?.message || String(err)}`,
        "error"
      );
    } finally {
      this.isExporting = false;
      if (this.header.container && this.header.lastState) {
        this.header.update({ ...this.header.lastState, isExporting: false });
      }
    }
  }

  _syncDirty() {
    this.dirty = this._projectDirty || this._settingsDirty;
    this.render();
  }
  
  _markDirty(needsRecompile = true) {
    this._projectDirty = true;
    this._syncDirty();
    if (needsRecompile) {
      // Keep your existing recompile trigger here
    }
  }

  /* =========================================================================
   * Rendering & Dock Resizing
   * ========================================================================= */

  render() {
    if (!this.container || !this.project) return;
    this._applyGridLayout();

    const state = {
      project: this.project,
      activeWorkspace: this.activeWorkspace,
      splitView: this.splitView,
      transportMode: this.transportMode,
      dirty: this.dirty,
      isExporting: this.isExporting,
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
    const isFullWidth = this.activeWorkspace === "settings";
    const isGraphOnly =
      !this.splitView && ["logic", "shader", "terrain", "loading"].includes(this.activeWorkspace);

    this.dom.leftSlot.hidden = isGraphOnly || isFullWidth;
    this.dom.leftResizer.hidden = isGraphOnly || isFullWidth;
    this.dom.rightSlot.hidden = isFullWidth;
    if (this.dom.rightResizer) this.dom.rightResizer.hidden = isFullWidth;

    if (isFullWidth) {
      this.dom.ideBody.style.gridTemplateColumns = "1fr";
    } else if (isGraphOnly) {
      this.dom.ideBody.style.gridTemplateColumns = `1fr 4px ${this.rightWidth}px`;
    } else {
      this.dom.ideBody.style.gridTemplateColumns = `${this.leftWidth}px 4px 1fr 4px ${this.rightWidth}px`;
    }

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

EditorPage.STYLES = `
.glb-ide-root [hidden] {
  display: none !important;
}

.glb-ide-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  background: #f8fafc;
  color: #0f172a;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 13px;
  overflow: hidden;
}

.glb-ide-header {
  height: 44px;
  padding: 0 12px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}

.glb-ide-header-left,
.glb-ide-header-right,
.glb-ide-scene-picker,
.glb-ide-transport {
  display: flex;
  align-items: center;
  gap: 6px;
}

.glb-ide-engine-badge {
  padding: 2px 7px;
  border-radius: 5px;
  font-size: 10.5px;
  font-weight: 700;
  background: #eef2ff;
  color: #4338ca;
  border: 1px solid #c7d2fe;
}

.glb-ide-engine-badge.is-2d {
  background: #ecfdf5;
  color: #047857;
  border-color: #a7f3d0;
}

.glb-ide-project-title {
  width: 150px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 5px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  background: transparent;
}

.glb-ide-project-title:hover,
.glb-ide-project-title:focus {
  border-color: #cbd5e1;
  background: #f8fafc;
  outline: none;
}

.glb-ide-dirty-dot {
  display: inline-block;
  margin-left: 7px;
  margin-right: 12px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #f59e0b;
}

.glb-ide-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 7px;
  border: 1px solid #e2e8f0;
}

.glb-ide-tab {
  height: 26px;
  padding: 0 12px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #475569;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.glb-ide-tab:hover {
  color: #0f172a;
}

.glb-ide-tab.active {
  background: #ffffff;
  color: #2563eb;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.glb-ide-btn {
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
}

.glb-ide-btn:hover:not(:disabled) {
  border-color: #2563eb;
  background: #f8fafc;
}

.glb-ide-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.glb-ide-btn.active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

.glb-ide-btn-ghost {
  border-color: transparent;
  background: transparent;
  color: #475569;
}

.glb-ide-btn-primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.glb-ide-btn-primary:hover:not(:disabled) {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

.glb-ide-btn-play:not(:disabled) {
  color: #047857;
  border-color: #a7f3d0;
  background: #ecfdf5;
}

.glb-ide-btn-full {
  width: 100%;
}

.glb-ide-btn-row {
  display: flex;
  gap: 5px;
}

.glb-ide-btn-row > * {
  flex: 1;
}

.glb-ide-icon-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.glb-ide-icon-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-ide-body {
  flex: 1;
  display: grid;
  overflow: hidden;
}

.glb-ide-left-slot,
.glb-ide-right-slot {
  overflow: hidden;
  display: flex;
}

.glb-ide-left,
.glb-ide-right {
  width: 100%;
  height: 100%;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.glb-ide-left {
  border-right: 1px solid #e2e8f0;
}

.glb-ide-right {
  border-left: 1px solid #e2e8f0;
}

.glb-ide-resizer-v {
  background: #e2e8f0;
  cursor: col-resize;
  transition: background-color 0.12s ease;
}

.glb-ide-resizer-v:hover {
  background: #2563eb;
}

.glb-ide-resizer-h {
  height: 4px;
  background: #e2e8f0;
  cursor: row-resize;
  flex-shrink: 0;
}

.glb-ide-resizer-h:hover {
  background: #2563eb;
}

.glb-ide-dock-tabs {
  display: flex;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.glb-ide-dock-tab {
  height: 32px;
  padding: 0 12px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #64748b;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.glb-ide-dock-tab.active {
  color: #2563eb;
  border-bottom-color: #2563eb;
  background: #ffffff;
}

.glb-ide-dock-toolbar {
  padding: 8px 10px;
  border-bottom: 1px solid #e2e8f0;
}

.glb-ide-dock-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 8px 10px;
}

.glb-ide-right-head {
  height: 32px;
  padding: 0 12px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  font-weight: 700;
  color: #334155;
}

.glb-ide-tree-item {
  padding: 6px 8px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  cursor: pointer;
  font-size: 12px;
}

.glb-ide-tree-item:hover {
  background: #f1f5f9;
}

.glb-ide-tree-item.selected {
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
}

.glb-ide-tree-main {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.glb-ide-tree-icon {
  display: inline-flex;
  color: #64748b;
  flex-shrink: 0;
}

.glb-ide-tree-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glb-ide-tree-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.glb-ide-mini-icon {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.glb-ide-mini-icon:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.glb-ide-mini-icon.danger:hover {
  background: #fee2e2;
  color: #dc2626;
}

.glb-ide-mini-icon.is-muted {
  opacity: 0.45;
}

.glb-ide-res-group {
  margin-bottom: 12px;
}

.glb-ide-res-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  padding: 2px 4px 4px;
}

.glb-ide-res-empty,
.glb-ide-empty {
  padding: 8px;
  font-size: 11.5px;
  color: #94a3b8;
  font-style: italic;
}

.glb-ide-tag {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #64748b;
}

.glb-ide-insp-section {
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f1f5f9;
}

.glb-ide-insp-head {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  margin-bottom: 8px;
}

.glb-ide-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}

.glb-ide-field label {
  font-size: 11px;
  font-weight: 500;
  color: #475569;
}

.glb-ide-field-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 11.5px;
  color: #334155;
}

.glb-ide-color-field {
  margin-bottom: 8px;
}

.glb-ide-color-row {
  display: flex;
  align-items: center;
  gap: 7px;
}

.glb-ide-color-row input[type="color"] {
  width: 34px;
  height: 27px;
  padding: 2px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  background: #ffffff;
  cursor: pointer;
}

.glb-ide-color-hex {
  min-width: 0;
  flex: 1;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  text-transform: uppercase;
}

.glb-ide-input {
  height: 27px;
  padding: 0 7px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
}

.glb-ide-vec-row {
  display: flex;
  gap: 5px;
}

.glb-ide-vec-row label {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: #64748b;
}

.glb-ide-vec-row input {
  width: 100%;
  min-width: 0;
  height: 25px;
  padding: 0 5px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
}

.glb-ide-center {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.glb-ide-stage {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

.glb-ide-pane {
  flex: 1;
  overflow: hidden;
  position: relative;
  min-width: 0;
}

.glb-ide-stage.is-split .glb-ide-scene-pane {
  border-right: 2px solid #cbd5e1;
}

.glb-ide-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #64748b;
  background: #f8fafc;
}

.glb-ide-placeholder-badge {
  padding: 4px 10px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #334155;
  font-size: 11px;
  font-weight: 700;
}

.glb-ide-bottom {
  height: 100%;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.glb-ide-bottom-bar {
  height: 32px;
  padding: 0 8px 0 0;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.glb-ide-bottom-tabs,
.glb-ide-bottom-actions {
  display: flex;
  align-items: center;
}

.glb-ide-bottom-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
}

.glb-ide-log-line {
  padding: 2px 0;
  color: #334155;
}

.glb-ide-log-line.is-error {
  color: #dc2626;
}

.glb-ide-log-line.is-warn {
  color: #d97706;
}

.glb-ide-log-time {
  color: #94a3b8;
}

.glb-ide-code-pre {
  margin: 0;
  white-space: pre-wrap;
  color: #0f172a;
}

/* Custom Checkboxes & Toggle Switches */
.glb-ide-root input[type="checkbox"]:not(.glb-ide-switch),
.glb-logic-root input[type="checkbox"]:not(.glb-ide-switch) {
  -webkit-appearance: none;
  appearance: none;
  width: 15px;
  height: 15px;
  margin: 0;
  border-radius: 4px;
  border: 1.5px solid #cbd5e1;
  background-color: #ffffff;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 11px 11px;
  display: inline-block;
  vertical-align: middle;
  cursor: pointer;
  flex-shrink: 0;
}

.glb-ide-root input[type="checkbox"]:not(.glb-ide-switch):checked,
.glb-logic-root input[type="checkbox"]:not(.glb-ide-switch):checked {
  background-color: #2563eb;
  border-color: #2563eb;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'/%3E%3C/svg%3E");
}

.glb-ide-root input[type="checkbox"].glb-ide-switch {
  -webkit-appearance: none;
  appearance: none;
  width: 32px;
  height: 18px;
  margin: 0;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background-color: #e2e8f0;
  position: relative;
  display: inline-block;
  vertical-align: middle;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.glb-ide-root input[type="checkbox"].glb-ide-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.22);
  transition: transform 0.16s ease;
}

.glb-ide-root input[type="checkbox"].glb-ide-switch:checked {
  background-color: #2563eb;
  border-color: #2563eb;
}

.glb-ide-root input[type="checkbox"].glb-ide-switch:checked::after {
  transform: translateX(14px);
}

.glb-ide-check-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  user-select: none;
  min-width: 0;
}

.glb-ide-check-label span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Custom Select Dropdowns */
.glb-cselect {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

.glb-cselect.is-full {
  width: 100%;
}

.glb-cselect-native {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
  pointer-events: none !important;
}

.glb-cselect-trigger {
  width: 100%;
  height: 27px;
  padding: 0 8px 0 9px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background-color: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  text-align: left;
}

.glb-cselect-trigger:hover:not(:disabled) {
  border-color: #94a3b8;
  background-color: #f8fafc;
}

.glb-cselect.is-open .glb-cselect-trigger,
.glb-cselect-trigger:focus-visible {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
}

.glb-cselect-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glb-cselect-chevron {
  display: inline-flex;
  align-items: center;
  color: #64748b;
  flex-shrink: 0;
  transition: transform 0.16s ease, color 0.14s ease;
}

.glb-cselect.is-open .glb-cselect-chevron {
  transform: rotate(180deg);
  color: #2563eb;
}

.glb-cselect-menu {
  position: fixed;
  z-index: 9999;
  padding: 4px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background-color: #ffffff;
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 4px 10px -3px rgba(15, 23, 42, 0.06);
  overflow-y: auto;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 12px;
}

.glb-cselect-option {
  padding: 6px 8px;
  border-radius: 5px;
  color: #334155;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.glb-cselect-option.is-focused {
  background-color: #f1f5f9;
  color: #0f172a;
}

.glb-cselect-option.is-selected {
  background-color: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
}

.glb-cselect-opt-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glb-cselect-opt-check {
  display: inline-flex;
  align-items: center;
  color: #2563eb;
  flex-shrink: 0;
  width: 14px;
  height: 14px;
}
.glb-ide-scene-select-wrap {
  min-width: 130px;
}

.glb-ide-scene-rename-input {
  width: 130px;
  height: 27px;
  padding: 0 8px;
  border: 1px solid #2563eb;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  outline: none;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
}

.glb-ide-icon-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.glb-ide-icon-btn-danger:hover:not(:disabled) {
  border-color: #dc2626;
  color: #dc2626;
  background: #fef2f2;
}

.glb-ide-add-shape-bar {
  display: flex;
  align-items: center;
  gap: 6px;
}

.glb-ide-add-shape-bar .glb-cselect {
  flex: 1;
}
`;

export { EditorPage };
