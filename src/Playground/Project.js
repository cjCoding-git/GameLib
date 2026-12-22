import { Storage } from "./Storage.js";

const LAST_PROJECT_KEY = "gamelib.playground.lastProjectId";

function generateId(prefix = "id") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function cloneData(value) {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

const DEFAULT_LOADING_SCREEN = Object.freeze({
  background: "#10131c",
  backgroundImageAssetId: null,
  backgroundImageOpacity: 1,
  logoAssetId: null,
  logoWidth: 96,
  logoHeight: 96,
  title: "LOADING",
  titleFont: "bold 36px sans-serif",
  status: "Loading…",
  font: "16px sans-serif",
  textColor: "#ffffff",
  mutedTextColor: "#aab3c5",
  progressTrackColor: "#343b4d",
  progressColor: "#78e0a3",
  progressWidth: 280,
  progressHeight: 12,
  padding: 24
});

function toFinite(val, fallback, min = -Infinity, max = Infinity) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeLoadingScreenConfig(raw = {}) {
  const src = raw && typeof raw === "object" ? raw : {};
  const str = (key) => (typeof src[key] === "string" ? src[key] : DEFAULT_LOADING_SCREEN[key]);
  const assetId = (key) => (typeof src[key] === "string" && src[key].trim() ? src[key].trim() : null);

  // Whitelists JSON-only fields (strips any legacy URL or HTMLImageElement keys)
  return {
    background: str("background"),
    backgroundImageAssetId: assetId("backgroundImageAssetId"),
    backgroundImageOpacity: toFinite(src.backgroundImageOpacity, DEFAULT_LOADING_SCREEN.backgroundImageOpacity, 0, 1),
    logoAssetId: assetId("logoAssetId"),
    logoWidth: Math.round(toFinite(src.logoWidth, DEFAULT_LOADING_SCREEN.logoWidth, 1, 2048)),
    logoHeight: Math.round(toFinite(src.logoHeight, DEFAULT_LOADING_SCREEN.logoHeight, 1, 2048)),
    title: str("title"),
    titleFont: str("titleFont"),
    status: str("status"),
    font: str("font"),
    textColor: str("textColor"),
    mutedTextColor: str("mutedTextColor"),
    progressTrackColor: str("progressTrackColor"),
    progressColor: str("progressColor"),
    progressWidth: Math.round(toFinite(src.progressWidth, DEFAULT_LOADING_SCREEN.progressWidth, 16, 2048)),
    progressHeight: Math.round(toFinite(src.progressHeight, DEFAULT_LOADING_SCREEN.progressHeight, 2, 256)),
    padding: Math.round(toFinite(src.padding, DEFAULT_LOADING_SCREEN.padding, 0, 512))
  };
}

function createDefaultPureScript(engineType) {
  if (engineType === "2d") {
    return [
      "// Pure 2D entry script",
      "// Available: canvas, EMBEDDED_ASSETS, PROJECT_RESOURCES, ProjectAssets",
      "",
      "const renderCanvas = document.createElement('canvas');",
      "renderCanvas.width = canvas.width;",
      "renderCanvas.height = canvas.height;",
      "const renderCtx = GameLib2D.GameLib.getContext(renderCanvas);",
      "const viewportCtx = GameLib2D.GameLib.getContext(canvas);",
      "",
      "const game = new GameLib2D.GameLib(renderCanvas, renderCtx, canvas, viewportCtx, {",
      "  canvas,",
      "  width: canvas.width,",
      "  height: canvas.height",
      "});",
      "globalThis.game = game;",
      "",
      "game.setScene?.('init');",
      "game.setClearColor?.('#0f172a');",
      "game.setActive?.(true);",
      "game.setRendering?.(true);",
      "game.inputManager?.setActive?.(true);"
    ].join("\n");
  }

  return [
    "// Pure 3D entry script",
    "// Available: canvas, EMBEDDED_ASSETS, PROJECT_RESOURCES, ProjectAssets",
    "",
    "let gl = GameLib3D.GameLib.getContext(canvas, true);",
    "let webGL2 = true;",
    "if (!gl) {",
    "  gl = GameLib3D.GameLib.getContext(canvas, false);",
    "  webGL2 = false;",
    "}",
    "",
    "const game = new GameLib3D.GameLib(canvas, gl, {",
    "  canvas,",
    "  width: canvas.width,",
    "  height: canvas.height,",
    "  webGL2",
    "});",
    "globalThis.game = game;",
    "",
    "const bg = [0.06, 0.09, 0.16, 1];",
    "if (typeof game.setClearColor === 'function') {",
    "  if (game.setClearColor.length >= 3) game.setClearColor(...bg);",
    "  else game.setClearColor(bg);",
    "}",
    "game.setActive?.(true);",
    "game.setRendering?.(true);",
    "game.inputManager?.setActive?.(true);"
  ].join("\n");
}

function createDefaultConfig(engineType, overrides = {}) {
  const is2D = engineType === "2d";
  const baseConfig = {
    loadingScreen: { ...DEFAULT_LOADING_SCREEN },
    viewport: {
      width: 1280,
      height: 720,
      backgroundColor: "#000000",
      pixelRatio: 1,
      antialias: true,
      preserveDrawingBuffer: false,
      webgl2: true,
      targetFps: 60,
      autoPauseOnBlur: true
    },
    physics: {
      enabled: true,
      gravity: is2D ? { x: 0, y: 9.81, z: 0 } : { x: 0, y: -9.81, z: 0 }
    },
    engine: {
      mode2d: {
        cameraPosition: { x: 0, y: 0 },
        cameraZoom: 1,
        gridSize: 32,
        showGrid: true,
        layers: ["Background", "Main", "Foreground", "UI"]
      },
      mode3d: {
        cameraPosition: { x: 0, y: 4, z: 10 },
        cameraTarget: { x: 0, y: 0, z: 0 },
        fov: 60,
        near: 0.1,
        far: 1000,
        ambientLight: {
          color: "#ffffff",
          intensity: 0.65
        },
        directionalLight: {
          color: "#ffffff",
          intensity: 0.9,
          position: { x: 10, y: 20, z: 10 },
          castShadows: true
        },
        fog: {
          enabled: false,
          color: "#f1f5f9",
          near: 25,
          far: 140
        }
      }
    },
    activeSceneId: null
  };

  return {
    ...baseConfig,
    loadingScreen: normalizeLoadingScreenConfig(overrides.loadingScreen),
    ...overrides,
    viewport: {
      ...baseConfig.viewport,
      ...(overrides.viewport || {}),
      webgl2: overrides.viewport?.webgl2 !== false
    },
    physics: {
      ...baseConfig.physics,
      ...(overrides.physics || {}),
      gravity: {
        ...baseConfig.physics.gravity,
        ...(overrides.physics?.gravity || {})
      }
    },
    engine: {
      mode2d: {
        ...baseConfig.engine.mode2d,
        ...(overrides.engine?.mode2d || {})
      },
      mode3d: {
        ...baseConfig.engine.mode3d,
        ...(overrides.engine?.mode3d || {})
      }
    }
  };
}

function createDefaultScene(engineType, name = "Main Scene") {
  const sceneId = generateId("scene");
  const is2D = engineType === "2d";

  const starterObjects = is2D
    ? [
        {
          id: generateId("obj"),
          name: "Player Sprite",
          type: "sprite2d",
          layer: "Main",
          visible: true,
          transform: {
            position: { x: 0, y: 0 },
            rotation: 0,
            scale: { x: 1, y: 1 }
          },
          appearance: {
            width: 64,
            height: 64,
            color: "#2563eb",
            textureAssetId: null,
            shaderId: null
          },
          physics: {
            enabled: false,
            bodyType: "dynamic"
          },
          scriptIds: [],
          codeBlockIds: []
        }
      ]
    : [
        {
          id: generateId("obj"),
          name: "Ground Plane",
          type: "mesh3d",
          primitive: "plane",
          visible: true,
          transform: {
            position: { x: 0, y: 0, z: 0 },
            rotation: { x: -90, y: 0, z: 0 },
            scale: { x: 16, y: 16, z: 1 }
          },
          appearance: {
            color: "#cbd5e1",
            materialId: null,
            modelId: null,
            shaderId: null
          },
          physics: {
            enabled: true,
            bodyType: "static"
          },
          scriptIds: [],
          codeBlockIds: []
        },
        {
          id: generateId("obj"),
          name: "Starter Cube",
          type: "mesh3d",
          primitive: "box",
          visible: true,
          transform: {
            position: { x: 0, y: 1, z: 0 },
            rotation: { x: 0, y: 0, z: 0 },
            scale: { x: 1, y: 1, z: 1 }
          },
          appearance: {
            color: "#2563eb",
            materialId: null,
            modelId: null,
            shaderId: null
          },
          physics: {
            enabled: false,
            bodyType: "dynamic"
          },
          scriptIds: [],
          codeBlockIds: []
        }
      ];

  return {
    id: sceneId,
    name,
    objects: starterObjects,
    environment: {}
  };
}

class Project {
  static current = null;
  static lastProjectId = null;

  #dirtyAssetIds = new Set();
  #deletedAssetIds = new Set();

  constructor(data = {}, blobs = null) {
    const now = Date.now();

    this.id = data.id || generateId("proj");
    this.engineType = data.engineType === "2d" ? "2d" : "3d";
    const isPure = data.projectType === "pure" || data.config?.projectType === "pure";
    this.scriptingMode = isPure ? "text" : data.scriptingMode === "text" ? "text" : "visual";

    this.metadata = {
      name: data.metadata?.name || data.name || "Untitled Project",
      description: data.metadata?.description || data.description || "",
      author: data.metadata?.author || data.author || "",
      version: data.metadata?.version || "0.1.0",
      tags: Array.isArray(data.metadata?.tags) ? [...data.metadata.tags] : [],
      createdAt: data.metadata?.createdAt || now,
      updatedAt: data.metadata?.updatedAt || now,
      thumbnailAssetId: data.metadata?.thumbnailAssetId || null
    };

    this.config = createDefaultConfig(this.engineType, {
      ...(data.config || {}),
      projectType: isPure ? "pure" : "standard"
    });

    this.scenes = Array.isArray(data.scenes) && data.scenes.length > 0
      ? cloneData(data.scenes)
      : isPure
        ? [{ id: generateId("scene"), name: "Main Scene", objects: [], environment: {} }]
        : [createDefaultScene(this.engineType)];

    if (!this.config.activeSceneId || !this.scenes.some((s) => s.id === this.config.activeSceneId)) {
      this.config.activeSceneId = this.scenes[0]?.id || null;
    }

    this.codeBlocks = Array.isArray(data.codeBlocks) ? cloneData(data.codeBlocks) : [];
    this.scripts = Array.isArray(data.scripts) ? cloneData(data.scripts) : [];
    if (isPure && this.scripts.length === 0) {
      this.addScript({
        name: "main.js",
        source: createDefaultPureScript(this.engineType)
      });
    }
    this.shaders = Array.isArray(data.shaders) ? cloneData(data.shaders) : [];
    this.models = Array.isArray(data.models) ? cloneData(data.models) : [];
    this.terrains = Array.isArray(data.terrains) ? cloneData(data.terrains) : [];
    this.materials = Array.isArray(data.materials) ? cloneData(data.materials) : [];
    this.assets = Array.isArray(data.assets) ? cloneData(data.assets) : [];

    this.blobs = new Map();
    if (blobs instanceof Map) {
      for (const [assetId, blob] of blobs.entries()) {
        if (blob instanceof Blob) {
          this.blobs.set(assetId, blob);
        }
      }
    } else if (blobs && typeof blobs === "object") {
      for (const [assetId, blob] of Object.entries(blobs)) {
        if (blob instanceof Blob) {
          this.blobs.set(assetId, blob);
        }
      }
    }
  }

  static async init() {
    await Storage.init();
    this.lastProjectId = await Storage.getItem(LAST_PROJECT_KEY, null);
    return this.lastProjectId;
  }

  static create(options = {}) {
    const project = new Project(options);
    this.current = project;
    return project;
  }

  static fromJSON(rawData, blobs = null) {
    return new Project(rawData, blobs);
  }

  static fromBundle(bundle, { preserveId = false } = {}) {
    const { projectData, assetBlobsById } = bundle || {};
    if (!projectData || typeof projectData !== "object") {
      throw new Error("Invalid .glproj bundle: missing projectData.");
    }

    const safeData = cloneData(projectData);
    if (!preserveId) {
      safeData.id = generateId("proj");
    }

    const incomingAssets = Array.isArray(safeData.assets) ? safeData.assets : [];
    const cleanedAssets = incomingAssets
      .filter((asset) => asset && typeof asset === "object")
      .map(({ bundlePath, ...rest }) => rest);
    safeData.assets = cleanedAssets;

    const project = new Project(safeData);
    for (const asset of cleanedAssets) {
      if (!asset.id) continue;
      const blob = assetBlobsById?.get(asset.id);
      if (!(blob instanceof Blob)) continue;

      // Routes through addAsset() so every imported blob enters #dirtyAssetIds
      project.addAsset({
        id: asset.id,
        name: asset.name,
        blob,
        category: asset.category || "other",
        mimeType: asset.mimeType || blob.type || "application/octet-stream",
        meta: asset.meta || {}
      });

      if (asset.createdAt) {
        const record = project.assets.find((item) => item.id === asset.id);
        if (record) record.createdAt = asset.createdAt;
      }
    }

    return project;
  }

  static async open(projectId) {
    const loaded = await Storage.loadProject(projectId);
    if (!loaded) {
      return null;
    }

    const project = Project.fromJSON(loaded.project, loaded.blobs);
    this.current = project;
    this.lastProjectId = project.id;
    await Storage.setItem(LAST_PROJECT_KEY, project.id);
    return project;
  }

  static async list() {
    return Storage.listProjects();
  }

  static async delete(projectId) {
    await Storage.deleteProject(projectId);
    if (this.current && this.current.id === projectId) {
      this.current = null;
    }
    if (this.lastProjectId === projectId) {
      this.lastProjectId = null;
      await Storage.removeItem(LAST_PROJECT_KEY);
    }
  }

  isPure() {
    return this.config?.projectType === "pure";
  }

  getActiveScene() {
    return (
      this.scenes.find((scene) => scene.id === this.config.activeSceneId) ||
      this.scenes[0] ||
      null
    );
  }

  setActiveScene(sceneId) {
    const found = this.scenes.find((scene) => scene.id === sceneId);
    if (!found) {
      return null;
    }
    this.config.activeSceneId = found.id;
    return found;
  }

  addScene(name = `Scene ${this.scenes.length + 1}`) {
    const scene = createDefaultScene(this.engineType, name);
    this.scenes.push(scene);
    this.config.activeSceneId = scene.id;
    return scene;
  }

  removeScene(sceneId) {
    if (this.scenes.length <= 1) {
      return false;
    }
    const index = this.scenes.findIndex((scene) => scene.id === sceneId);
    if (index === -1) {
      return false;
    }
    this.scenes.splice(index, 1);
    if (this.config.activeSceneId === sceneId) {
      this.config.activeSceneId = this.scenes[0].id;
    }
    return true;
  }

  addCodeBlockWorkspace(workspace = {}) {
    const entry = {
      id: workspace.id || generateId("blocks"),
      name: workspace.name || `Block Script ${this.codeBlocks.length + 1}`,
      targetObjectId: workspace.targetObjectId || null,
      blocks: Array.isArray(workspace.blocks) ? cloneData(workspace.blocks) : [],
      state: workspace.state ? cloneData(workspace.state) : {},
      compiledJs: workspace.compiledJs || "",
      updatedAt: Date.now()
    };
    this.codeBlocks.push(entry);
    return entry;
  }

  addScript(script = {}) {
    const entry = {
      id: script.id || generateId("script"),
      name: script.name || `Script ${this.scripts.length + 1}.js`,
      targetObjectId: script.targetObjectId || null,
      language: "javascript",
      source: script.source || "",
      updatedAt: Date.now()
    };
    this.scripts.push(entry);
    return entry;
  }

  addShader(shader = {}) {
    const entry = {
      id: shader.id || generateId("shader"),
      name: shader.name || `Shader ${this.shaders.length + 1}`,
      mode: shader.mode === "text" ? "text" : "visual",
      blockGraph: shader.blockGraph ? cloneData(shader.blockGraph) : { nodes: [], connections: [] },
      vertexSource: shader.vertexSource || "",
      fragmentSource: shader.fragmentSource || "",
      uniforms: shader.uniforms ? cloneData(shader.uniforms) : {},
      updatedAt: Date.now()
    };
    this.shaders.push(entry);
    return entry;
  }

  addModel(model = {}) {
    const entry = {
      id: model.id || generateId("model"),
      name: model.name || `Model ${this.models.length + 1}`,
      primitiveType: model.primitiveType || "custom",
      geometryData: model.geometryData ? cloneData(model.geometryData) : null,
      materialId: model.materialId || null,
      assetId: model.assetId || null,
      updatedAt: Date.now()
    };
    this.models.push(entry);
    return entry;
  }

  addTerrain(terrain = {}) {
    const entry = {
      id: terrain.id || generateId("terrain"),
      name: terrain.name || `Terrain ${this.terrains.length + 1}`,
      width: terrain.width || 64,
      depth: terrain.depth || 64,
      resolution: terrain.resolution || 64,
      heightScale: terrain.heightScale || 12,
      heightData: Array.isArray(terrain.heightData) ? [...terrain.heightData] : [],
      layers: Array.isArray(terrain.layers) ? cloneData(terrain.layers) : [],
      materialId: terrain.materialId || null,
      updatedAt: Date.now()
    };
    this.terrains.push(entry);
    return entry;
  }

  addMaterial(material = {}) {
    const entry = {
      id: material.id || generateId("mat"),
      name: material.name || `Material ${this.materials.length + 1}`,
      color: material.color || "#ffffff",
      opacity: typeof material.opacity === "number" ? material.opacity : 1,
      roughness: typeof material.roughness === "number" ? material.roughness : 0.6,
      metalness: typeof material.metalness === "number" ? material.metalness : 0.1,
      textureAssetId: material.textureAssetId || null,
      shaderId: material.shaderId || null,
      updatedAt: Date.now()
    };
    this.materials.push(entry);
    return entry;
  }

  addAsset({ id, name, blob, category = "other", mimeType = "", meta = {} }) {
    if (!(blob instanceof Blob)) {
      throw new Error("Project.addAsset requires a valid Blob instance.");
    }

    const assetId = id || generateId("asset");
    const record = {
      id: assetId,
      name: name || assetId,
      category,
      mimeType: mimeType || blob.type || "application/octet-stream",
      size: blob.size,
      meta: cloneData(meta),
      createdAt: Date.now()
    };

    const existingIndex = this.assets.findIndex((item) => item.id === assetId);
    if (existingIndex >= 0) {
      this.assets[existingIndex] = record;
    } else {
      this.assets.push(record);
    }

    this.blobs.set(assetId, blob);
    this.#deletedAssetIds.delete(assetId);
    this.#dirtyAssetIds.add(assetId);

    return record;
  }

  async getAssetBlob(assetId) {
    if (this.blobs.has(assetId)) {
      return this.blobs.get(assetId);
    }

    const blob = await Storage.getAsset(this.id, assetId);
    if (blob instanceof Blob) {
      this.blobs.set(assetId, blob);
      return blob;
    }

    return null;
  }

  removeAsset(assetId) {
    const index = this.assets.findIndex((item) => item.id === assetId);
    if (index === -1 && !this.blobs.has(assetId)) {
      return false;
    }

    if (index >= 0) {
      this.assets.splice(index, 1);
    }
    this.blobs.delete(assetId);
    this.#dirtyAssetIds.delete(assetId);
    this.#deletedAssetIds.add(assetId);

    if (this.metadata.thumbnailAssetId === assetId) {
      this.metadata.thumbnailAssetId = null;
    }

    if (this.config?.loadingScreen) {
      if (this.config.loadingScreen.logoAssetId === assetId) {
        this.config.loadingScreen.logoAssetId = null;
      }
      if (this.config.loadingScreen.backgroundImageAssetId === assetId) {
        this.config.loadingScreen.backgroundImageAssetId = null;
      }
    }

    return true;
  }

  getLoadingScreenConfig() {
    this.config.loadingScreen = normalizeLoadingScreenConfig(this.config.loadingScreen);
    return this.config.loadingScreen;
  }
  
  updateLoadingScreenConfig(patch = {}) {
    this.config.loadingScreen = normalizeLoadingScreenConfig({
      ...(this.config.loadingScreen || {}),
      ...(patch || {})
    });
    return this.config.loadingScreen;
  }

  toJSON() {
    return {
      id: this.id,
      engineType: this.engineType,
      scriptingMode: this.scriptingMode,
      metadata: cloneData(this.metadata),
      config: cloneData(this.config),
      scenes: cloneData(this.scenes),
      codeBlocks: cloneData(this.codeBlocks),
      scripts: cloneData(this.scripts),
      shaders: cloneData(this.shaders),
      models: cloneData(this.models),
      terrains: cloneData(this.terrains),
      materials: cloneData(this.materials),
      assets: cloneData(this.assets)
    };
  }

  async save() {
    this.metadata.updatedAt = Date.now();

    const dirtyBlobs = new Map();
    for (const assetId of this.#dirtyAssetIds) {
      const blob = this.blobs.get(assetId);
      if (blob instanceof Blob) {
        dirtyBlobs.set(assetId, blob);
      }
    }

    const deletedIds = Array.from(this.#deletedAssetIds);
    await Storage.saveProject(this.toJSON(), dirtyBlobs, deletedIds);

    this.#dirtyAssetIds.clear();
    this.#deletedAssetIds.clear();

    Project.current = this;
    Project.lastProjectId = this.id;
    await Storage.setItem(LAST_PROJECT_KEY, this.id);

    return this;
  }
}

export { Project, DEFAULT_LOADING_SCREEN, normalizeLoadingScreenConfig };
