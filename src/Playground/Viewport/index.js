import { BlockTypes } from "../Blocks/BlockTypes/index.js";
import { GraphCompiler } from "../Blocks/GraphCompiler.js";

const ICONS = {
  resetCam: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  grid: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`
};

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

const PRIMITIVE_NAMES = new Set([
  "box",
  "cube",
  "sphere",
  "cylinder",
  "cone",
  "pyramid",
  "torus",
  "capsule",
  "plane"
]);

function resolvePrimitive(obj) {
  const raw = obj?.primitive ?? obj?.shape ?? obj?.geometry ?? obj?.type;
  const norm = typeof raw === "string" ? raw.trim().toLowerCase() : "box";
  if (norm === "cube") return "box";
  return PRIMITIVE_NAMES.has(norm) ? norm : "box";
}

function generatePrimitiveBuffers(prim) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const pushVert = (x, y, z, nx, ny, nz, u, v) => {
    positions.push(x, y, z);
    normals.push(nx, ny, nz);
    uvs.push(u, v);
    return positions.length / 3 - 1;
  };

  if (prim === "plane") {
    const a = pushVert(-0.5, 0, -0.5, 0, 1, 0, 0, 0);
    const b = pushVert(0.5, 0, -0.5, 0, 1, 0, 1, 0);
    const c = pushVert(0.5, 0, 0.5, 0, 1, 0, 1, 1);
    const d = pushVert(-0.5, 0, 0.5, 0, 1, 0, 0, 1);
    indices.push(a, c, b, a, d, c);
  } else if (prim === "sphere") {
    const r = 0.5;
    const rings = 20;
    const sectors = 28;
    for (let y = 0; y <= rings; y++) {
      const v = y / rings;
      const phi = v * Math.PI;
      for (let x = 0; x <= sectors; x++) {
        const u = x / sectors;
        const theta = u * Math.PI * 2;
        const nx = Math.cos(theta) * Math.sin(phi);
        const ny = Math.cos(phi);
        const nz = Math.sin(theta) * Math.sin(phi);
        pushVert(nx * r, ny * r, nz * r, nx, ny, nz, u, 1 - v);
      }
    }
    const row = sectors + 1;
    for (let y = 0; y < rings; y++) {
      for (let x = 0; x < sectors; x++) {
        const i0 = y * row + x;
        const i1 = i0 + 1;
        const i2 = i0 + row;
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
  } else if (prim === "cylinder" || prim === "cone" || prim === "pyramid") {
    const radialSegs = prim === "pyramid" ? 4 : 28;
    const rTop = prim === "cylinder" ? 0.5 : 0.0001;
    const rBot = 0.5;
    const halfH = 0.5;
    const slope = rBot - rTop;
    const slopeLen = Math.hypot(1, slope) || 1;

    for (let i = 0; i <= radialSegs; i++) {
      const u = i / radialSegs;
      const theta = u * Math.PI * 2 + (prim === "pyramid" ? Math.PI / 4 : 0);
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      const nx = cos / slopeLen;
      const ny = slope / slopeLen;
      const nz = sin / slopeLen;

      pushVert(cos * rTop, halfH, sin * rTop, nx, ny, nz, u, 1);
      pushVert(cos * rBot, -halfH, sin * rBot, nx, ny, nz, u, 0);
    }

    for (let i = 0; i < radialSegs; i++) {
      const t0 = i * 2;
      const b0 = t0 + 1;
      const t1 = t0 + 2;
      const b1 = t0 + 3;
      indices.push(t0, b0, t1, t1, b0, b1);
    }

    if (rTop > 0.001) {
      const topCenter = pushVert(0, halfH, 0, 0, 1, 0, 0.5, 0.5);
      const topStart = positions.length / 3;
      for (let i = 0; i <= radialSegs; i++) {
        const theta = (i / radialSegs) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        pushVert(cos * rTop, halfH, sin * rTop, 0, 1, 0, cos * 0.5 + 0.5, sin * 0.5 + 0.5);
      }
      for (let i = 0; i < radialSegs; i++) {
        indices.push(topCenter, topStart + i, topStart + i + 1);
      }
    }

    const botCenter = pushVert(0, -halfH, 0, 0, -1, 0, 0.5, 0.5);
    const botStart = positions.length / 3;
    for (let i = 0; i <= radialSegs; i++) {
      const theta = (i / radialSegs) * Math.PI * 2 + (prim === "pyramid" ? Math.PI / 4 : 0);
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      pushVert(cos * rBot, -halfH, sin * rBot, 0, -1, 0, cos * 0.5 + 0.5, sin * 0.5 + 0.5);
    }
    for (let i = 0; i < radialSegs; i++) {
      indices.push(botCenter, botStart + i + 1, botStart + i);
    }
  } else if (prim === "torus") {
    const R = 0.36;
    const r = 0.14;
    const majorSegs = 28;
    const minorSegs = 16;
    for (let j = 0; j <= majorSegs; j++) {
      const u = j / majorSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      for (let i = 0; i <= minorSegs; i++) {
        const v = i / minorSegs;
        const phi = v * Math.PI * 2;
        const cosP = Math.cos(phi);
        const sinP = Math.sin(phi);
        const px = (R + r * cosP) * cosT;
        const py = r * sinP;
        const pz = (R + r * cosP) * sinT;
        pushVert(px, py, pz, cosP * cosT, sinP, cosP * sinT, u, v);
      }
    }
    const row = minorSegs + 1;
    for (let j = 0; j < majorSegs; j++) {
      for (let i = 0; i < minorSegs; i++) {
        const a = j * row + i;
        const b = a + row;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d, b, c, d);
      }
    }
  } else if (prim === "capsule") {
    const r = 0.32;
    const cylHalfH = 0.25;
    const hemiRings = 8;
    const sectors = 24;
    const totalRings = hemiRings * 2 + 1;
    for (let y = 0; y <= totalRings; y++) {
      const isTop = y <= hemiRings;
      const ringIdx = isTop ? y : y - 1;
      const phi = (ringIdx / (hemiRings * 2)) * Math.PI;
      const yOffset = isTop ? cylHalfH : -cylHalfH;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      for (let x = 0; x <= sectors; x++) {
        const u = x / sectors;
        const theta = u * Math.PI * 2;
        const nx = Math.cos(theta) * sinP;
        const ny = cosP;
        const nz = Math.sin(theta) * sinP;
        pushVert(nx * r, ny * r + yOffset, nz * r, nx, ny, nz, u, 1 - y / totalRings);
      }
    }
    const row = sectors + 1;
    for (let y = 0; y < totalRings; y++) {
      for (let x = 0; x < sectors; x++) {
        const i0 = y * row + x;
        const i1 = i0 + 1;
        const i2 = i0 + row;
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
  }

  return { positions, normals, uvs, indices };
}

const MIGRATED_EXEC_OUT_PINS = {
  "logic.flow.delay": "after",
  "3d.lifecycle.onUpdate": "body",
  "gamelib.event.onStart": "body",
  "gamelib.event.onTick": "body",
  "gamelib.event.onKeyDown": "body"
};

function migrateGraphLinks(graph) {
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.links)) return graph;
  const nodeTypeById = new Map(graph.nodes.map((n) => [n.id, n.typeId]));
  const links = graph.links.map((link) => {
    const srcId = link.fromNode ?? link.sourceNode ?? link.from;
    const srcPin = link.fromPin ?? link.sourcePin ?? link.output;
    const mapped = MIGRATED_EXEC_OUT_PINS[nodeTypeById.get(srcId)];
    if (mapped && srcPin === "exec") {
      const next = { ...link };
      if ("fromPin" in next) next.fromPin = mapped;
      if ("sourcePin" in next) next.sourcePin = mapped;
      if ("output" in next) next.output = mapped;
      return next;
    }
    return link;
  });
  return { ...graph, links };
}

function buildExtraLogicBlockDefs() {
  const PT = BlockTypes.PinTypes || {};
  const EXEC = PT.EXEC || "exec";
  const NUMBER = PT.NUMBER || "number";
  const STRING = PT.STRING || "string";
  const BOOLEAN = PT.BOOLEAN || "boolean";
  const ANY = PT.ANY || "any";
  const OBJECT_3D = PT.OBJECT_3D || "object";
  const VEC2 = PT.VEC2 || "vec2";
  const VEC3 = PT.VEC3 || "vec3";

  const resolveTarget = (expr) =>
    !expr || expr === '""' || expr === "null" || expr === "undefined"
      ? "self"
      : `((_t) => (typeof _t === "string" ? (game.getObject(_t) || self) : (_t || self)))(${expr})`;

  return BlockTypes.normalizeBlocks({
    getAll: () => [
      { id: "logic.const.number", inputs: [{ id: "val", defaultValue: 1 }], outputs: [{ id: "value", type: NUMBER }], expr: (_n, inp) => `Number(${inp.val})` },
      { id: "logic.const.int", inputs: [{ id: "val", defaultValue: 0 }], outputs: [{ id: "value", type: NUMBER }], expr: (_n, inp) => `Math.round(Number(${inp.val}))` },
      { id: "logic.const.string", inputs: [{ id: "val", defaultValue: "Hello" }], outputs: [{ id: "value", type: STRING }], expr: (_n, inp) => `String(${inp.val})` },
      { id: "logic.const.boolean", inputs: [{ id: "val", defaultValue: true }], outputs: [{ id: "value", type: BOOLEAN }], expr: (_n, inp) => `Boolean(${inp.val})` },
      { id: "logic.const.color", inputs: [{ id: "val", defaultValue: "#2563eb" }], outputs: [{ id: "value", type: STRING }], expr: (_n, inp) => `String(${inp.val})` },
      { id: "logic.const.vec2", inputs: [{ id: "x", defaultValue: 0 }, { id: "y", defaultValue: 0 }], outputs: [{ id: "vec", type: VEC2 }], expr: (_n, inp) => `[${inp.x}, ${inp.y}]` },
      { id: "logic.const.vec3", inputs: [{ id: "x", defaultValue: 0 }, { id: "y", defaultValue: 0 }, { id: "z", defaultValue: 0 }], outputs: [{ id: "vec", type: VEC3 }], expr: (_n, inp) => `[${inp.x}, ${inp.y}, ${inp.z}]` },
      { id: "logic.const.object", inputs: [{ id: "objId", defaultValue: "" }], outputs: [{ id: "obj", type: OBJECT_3D }], expr: (_n, inp) => `(game.getObject(${inp.objId}) || self)` },
      { id: "logic.const.key", inputs: [{ id: "key", defaultValue: "Space" }], outputs: [{ id: "key", type: STRING }], expr: (_n, inp) => `String(${inp.key})` },
      { id: "3d.lifecycle.onStart", isEvent: true, inputs: [], outputs: [{ id: "exec", type: EXEC }], compile: () => "" },
      { id: "3d.lifecycle.onUpdate", isEvent: true, inputs: [{ id: "phase", defaultValue: "pre-update" }], outputs: [{ id: "body", type: EXEC }], compile: (_n, inp, { body }) => `game.addHook(${inp.phase}, () => {\n${body("body")}\n});` },
      { id: "gamelib.event.onStart", isEvent: true, inputs: [], outputs: [{ id: "body", type: EXEC }], compile: (_n, _inp, { body }) => `game.onStart(() => {\n${body("body")}\n});` },
      { id: "gamelib.event.onTick", isEvent: true, inputs: [], outputs: [{ id: "body", type: EXEC }, { id: "dt", type: NUMBER }, { id: "time", type: NUMBER }], compile: (_n, _inp, { body }) => `game.onTick((dt, time) => {\n${body("body")}\n});` },
      { id: "gamelib.event.onKeyDown", isEvent: true, inputs: [{ id: "key", defaultValue: "Space" }], outputs: [{ id: "body", type: EXEC }], compile: (_n, inp, { body }) => `game.onKeyDown(${inp.key}, () => {\n${body("body")}\n});` },
      { id: "logic.var.set", inputs: [{ id: "exec", type: EXEC }, { id: "name", defaultValue: "score" }, { id: "value", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }, { id: "value", type: ANY }], compile: (_n, inp, { vars }) => `const ${vars.value} = ((game.vars = game.vars || {})[${inp.name}] = ${inp.value});` },
      { id: "logic.var.get", inputs: [{ id: "name", defaultValue: "score" }], outputs: [{ id: "value", type: ANY }], expr: (_n, inp) => `(game.vars?.[${inp.name}])` },
      { id: "logic.flow.delay", inputs: [{ id: "exec", type: EXEC }, { id: "seconds", defaultValue: 1 }], outputs: [{ id: "after", type: EXEC }], compile: (_n, inp, { body }) => `setTimeout(() => {\n${body("after")}\n}, Math.max(0, Number(${inp.seconds}) * 1000));` },
      { id: "gamelib.input.isKeyDown", inputs: [{ id: "key", defaultValue: "KeyW" }], outputs: [{ id: "pressed", type: BOOLEAN }], expr: (_n, inp) => `Boolean(game.isKeyDown(${inp.key}))` },
      { id: "gamelib.object.move", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "dx", defaultValue: 0 }, { id: "dy", defaultValue: 0 }, { id: "dz", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.move(${resolveTarget(inp.target)}, ${inp.dx}, ${inp.dy}, ${inp.dz});` },
      { id: "gamelib.object.setPosition", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "x", defaultValue: 0 }, { id: "y", defaultValue: 0 }, { id: "z", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.setPosition(${resolveTarget(inp.target)}, ${inp.x}, ${inp.y}, ${inp.z});` },
      { id: "gamelib.object.rotate", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "rx", defaultValue: 0 }, { id: "ry", defaultValue: 45 }, { id: "rz", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.rotate(${resolveTarget(inp.target)}, ${inp.rx}, ${inp.ry}, ${inp.rz});` },
      { id: "gamelib.physics.setVelocity", inputs: [{ id: "exec", type: EXEC }, { id: "target", defaultValue: "self" }, { id: "vx", defaultValue: 0 }, { id: "vy", defaultValue: 5 }, { id: "vz", defaultValue: 0 }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.setVelocity(${resolveTarget(inp.target)}, ${inp.vx}, ${inp.vy}, ${inp.vz});` },
      { id: "gamelib.scene.load", inputs: [{ id: "exec", type: EXEC }, { id: "sceneId", defaultValue: "init" }], outputs: [{ id: "exec", type: EXEC }], compile: (_n, inp) => `game.loadScene(${inp.sceneId});` }
    ]
  });
}

class Viewport {
  static async init() {
    return true;
  }

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-viewport-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-viewport-styles";
    style.textContent = Viewport.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.onSelectObject = typeof options.onSelectObject === "function" ? options.onSelectObject : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;
    this.onTelemetry = typeof options.onTelemetry === "function" ? options.onTelemetry : null;

    this.container = null;
    this.dom = {};
    this.editCanvas = null;
    this.editCtx = null;

    this.selectedObjectId = null;
    this.showGrid = true;
    this.isPlaying = false;
    this.isPaused = false;

    this.cam2D = { x: 0, y: 0, zoom: 1 };
    this.pointerState = null;
    this._screenHitBoxes = [];

    this.runtimeCanvas = null;
    this._nativeEngine = false;
    this._nativeEngineType = null;
    this.gameInstance = null;
    this.usingFallbackRenderer = false;
    this._runtimeScene = null;
    this._runtimeCtx = null;
    this._rafId = null;
    this._lastTime = 0;
    this._elapsedTime = 0;
    this._compiledScripts = [];
    this._startHandlers = [];
    this._tickHandlers = [];
    this._runtimeKeyListeners = [];
    this._telemetryLastSent = new Map();
    this._inputState = {
      keysDown: new Set(),
      keysPressed: new Set(),
      mouse: { x: 0, y: 0, down: false }
    };

    this._boundResize = this.resize.bind(this);
    this._boundWindowMouseMove = this._onWindowMouseMove.bind(this);
    this._boundWindowMouseUp = this._onWindowMouseUp.bind(this);
    this._boundKeyDown = (e) => {
      if (!this._inputState.keysDown.has(e.code)) {
        this._inputState.keysPressed.add(e.code);
      }
      this._inputState.keysDown.add(e.code);
    };
    this._boundKeyUp = (e) => {
      this._inputState.keysDown.delete(e.code);
    };
  }

  async mount(container) {
    if (!container) return this;
    Viewport.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-vp-root">
        <div class="glb-vp-hud-top" data-ref="editHud">
          <div class="glb-vp-pill" data-ref="modeBadge">Scene Preview</div>
          <div class="glb-vp-hud-actions">
            <button type="button" class="glb-vp-btn active" data-ref="btnGrid" title="Toggle Grid">
              ${ICONS.grid}
              <span>Grid</span>
            </button>
            <button type="button" class="glb-vp-btn" data-ref="btnResetCam" title="Reset View">
              ${ICONS.resetCam}
              <span>Reset</span>
            </button>
          </div>
        </div>

        <canvas class="glb-vp-canvas" data-ref="editCanvas"></canvas>
        <aside class="glb-vp-playtest-sidebar" data-ref="playtestInfo" aria-label="Playtest information" hidden>
          <div class="glb-vp-playtest-heading">Playtest</div>
          <div class="glb-vp-playtest-row">
            <span>Scene</span>
            <strong data-ref="playtestScene"></strong>
          </div>
          <div class="glb-vp-playtest-row">
            <span>Engine</span>
            <strong data-ref="playtestEngine"></strong>
          </div>
        </aside>
        <div class="glb-vp-game-stage" data-ref="gameStage" hidden></div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    this.editCanvas = this.dom.editCanvas;
    this.editCtx = this.editCanvas.getContext("2d");

    const scene = this.project?.getActiveScene();
    this.selectedObjectId = scene?.objects?.[0]?.id || null;
    this._resetCamera();
    this._bindEvents();
    this.resize();
    return this;
  }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this._boundResize);
    window.removeEventListener("mousemove", this._boundWindowMouseMove);
    window.removeEventListener("mouseup", this._boundWindowMouseUp);
    window.removeEventListener("keydown", this._boundKeyDown);
    window.removeEventListener("keyup", this._boundKeyUp);

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.editCanvas = null;
    this.editCtx = null;
    this.dom = {};
  }

  resize() {
    if (!this.container) return;
    const rect = this.container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (this.editCanvas) {
      this.editCanvas.width = Math.floor(rect.width);
      this.editCanvas.height = Math.floor(rect.height);
    }

    if (this.runtimeCanvas && this.project) {
      const targetW = this.project.config.viewport?.width || Math.floor(rect.width);
      const targetH = this.project.config.viewport?.height || Math.floor(rect.height);
      const scale = Math.min(rect.width / targetW, rect.height / targetH, 1);
      const cssW = Math.floor(targetW * scale);
      const cssH = Math.floor(targetH * scale);
      this.runtimeCanvas.style.width = `${cssW}px`;
      this.runtimeCanvas.style.height = `${cssH}px`;
      this.gameInstance?.resize?.(targetW, targetH);
    }

    if (!this.isPlaying) {
      this.renderEditPreview();
    }
  }

  loadScene(scene) {
    this.selectedObjectId = scene?.objects?.[0]?.id || null;
    if (!this.isPlaying) this.renderEditPreview();
  }

  selectObject(objectId) {
    this.selectedObjectId = objectId;
    if (!this.isPlaying) this.renderEditPreview();
  }

  syncObject() {
    if (!this.isPlaying) this.renderEditPreview();
  }

  syncSceneSettings() {
    if (!this.isPlaying) this.renderEditPreview();
  }

  addObject(obj) {
    this.selectedObjectId = obj?.id || this.selectedObjectId;
    if (!this.isPlaying) this.renderEditPreview();
  }

  removeObject(objectId) {
    if (this.selectedObjectId === objectId) {
      this.selectedObjectId = null;
    }
    if (!this.isPlaying) this.renderEditPreview();
  }

  /* =========================================================================
   * Play / Pause / Stop
   * ========================================================================= */

  async play() {
    if (!this.project || !this.dom.gameStage) return;

    if (this.isPlaying && this.isPaused) {
      this.isPaused = false;
      this.gameInstance?.resume?.();
      this.gameInstance?.setActive?.(true);
      this.gameInstance?.setRendering?.(true);
      this.gameInstance?.inputManager?.setActive?.(true);
      this._startLoop();
      return;
    }

    this.stop();
    this.isPlaying = true;
    this.isPaused = false;
    this._elapsedTime = 0;

    this.dom.editHud.hidden = true;
    this.editCanvas.hidden = true;
    this.dom.gameStage.hidden = false;
    this.dom.gameStage.innerHTML = "";
    const activeScene = this.project.getActiveScene();
    this.dom.playtestScene.textContent = activeScene?.name || "Untitled Scene";
    this.dom.playtestEngine.textContent = this.project.engineType.toUpperCase();
    this.dom.playtestInfo.hidden = false;

    const vpCfg = this.project.config.viewport || {};
    const is2D = this.project.engineType === "2d";
    const EngineCtor = this._resolveEngineConstructor(is2D);
    const sharedEngine = EngineCtor?._instance;
    if (!this.runtimeCanvas && sharedEngine) {
      this.runtimeCanvas = is2D ? sharedEngine._viewportCanvas : sharedEngine._canvas;
      if (this.runtimeCanvas) {
        this.gameInstance = sharedEngine;
        this._nativeEngine = true;
        this._nativeEngineType = this.project.engineType;
      }
    }

    let canvas = this.runtimeCanvas;
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "glb-runtime-canvas";
      canvas.className = "glb-vp-runtime-canvas";
      canvas.width = vpCfg.width || 1280;
      canvas.height = vpCfg.height || 720;
      canvas.tabIndex = 0;
      this.runtimeCanvas = canvas;
    }
    this.dom.gameStage.appendChild(canvas);
    this.resize();
    canvas.focus();

    this._compileProjectCode();
    await this._bootGameLibRuntime(canvas);
    this._startLoop();
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPaused = true;
    cancelAnimationFrame(this._rafId);
    this.gameInstance?.pause?.();
    this.gameInstance?.setActive?.(false);
    this.gameInstance?.setRendering?.(false);
    this.gameInstance?.inputManager?.setActive?.(false);
  }

  stop() {
    cancelAnimationFrame(this._rafId);
    this.isPlaying = false;
    this.isPaused = false;
    this._compiledScripts = [];
    this._startHandlers = [];
    this._tickHandlers = [];
    for (const fn of this._runtimeKeyListeners) {
      window.removeEventListener("keydown", fn);
    }
    this._runtimeKeyListeners = [];
    this._inputState.keysDown.clear();
    this._inputState.keysPressed.clear();

    if (this.gameInstance && this._nativeEngine) {
      this.gameInstance.setActive?.(false);
      this.gameInstance.setRendering?.(false);
      this.gameInstance.inputManager?.setActive?.(false);
    } else if (this.gameInstance) {
      try {
        this.gameInstance.stop?.();
        this.gameInstance.destroy?.();
      } catch {
        // Ignore cleanup errors from user engine instance
      }
      this.gameInstance = null;
    }
    this.usingFallbackRenderer = false;
    this._runtimeScene = null;
    this._runtimeCtx = null;
    delete globalThis.game;

    if (this.dom.gameStage) {
      this.dom.gameStage.innerHTML = "";
      this.dom.gameStage.hidden = true;
    }
    if (this.dom.playtestInfo) this.dom.playtestInfo.hidden = true;
    if (this.dom.editHud) this.dom.editHud.hidden = false;
    if (this.editCanvas) {
      this.editCanvas.hidden = false;
      this.resize();
    }
  }

  _compileProjectCode() {
    this._compiledScripts = [];
    const is2D = this.project.engineType === "2d";
    const defs = [
      ...BlockTypes.normalizeBlocks(BlockTypes.LogicBlocks),
      ...BlockTypes.normalizeBlocks(BlockTypes.GameLibCoreBlocks),
      ...BlockTypes.normalizeBlocks(is2D ? BlockTypes.GameLib2DBlocks : BlockTypes.GameLib3DBlocks),
      ...buildExtraLogicBlockDefs()
    ];
    const defMap = new Map(defs.map((d) => [d.typeId, d]));

    for (const ws of this.project.codeBlocks) {
      const graph = migrateGraphLinks(ws.state?.graph || { nodes: ws.blocks || [], links: [] });
      try {
        const res = GraphCompiler.compileJS(graph, defMap, { instrumentTelemetry: true });
        const code =
          res.code && res.code.trim()
            ? res.code
            : ws.compiledJs && !ws.compiledJs.startsWith("// Connect an Event block")
              ? ws.compiledJs
              : "";
        if (code && code.trim()) {
          this._compiledScripts.push({
            id: ws.id,
            name: ws.name,
            targetObjectId: ws.targetObjectId || null,
            code,
            tickFn: null
          });
        }
      } catch (err) {
        this.onLog?.(`Compile error in "${ws.name}": ${err.message}`, "error");
      }
    }

    for (const sc of this.project.scripts) {
      if (sc.source && sc.source.trim()) {
        this._compiledScripts.push({
          id: sc.id,
          name: sc.name,
          targetObjectId: sc.targetObjectId || null,
          code: sc.source,
          tickFn: null
        });
      }
    }
  }

  _resolveEngineConstructor(is2D) {
    const primaryNS = is2D ? globalThis.GameLib2D : globalThis.GameLib3D;
    return primaryNS?.GameLib || null;
  }

  _instantiateEngine(EngineCtor, canvas, engineOptions, is2D) {
    if (is2D) {
      const renderCanvas = document.createElement("canvas");
      renderCanvas.width = engineOptions.width;
      renderCanvas.height = engineOptions.height;
      const renderCtx = EngineCtor.getContext(renderCanvas);
      const viewportCtx = EngineCtor.getContext(canvas);
      if (!renderCtx || !viewportCtx) {
        throw new Error("Unable to create the 2D engine canvas contexts.");
      }
      return new EngineCtor(renderCanvas, renderCtx, canvas, viewportCtx, engineOptions);
    }

    let gl = EngineCtor.getContext(canvas, engineOptions.webGL2 !== false);
    let webGL2 = engineOptions.webGL2 !== false;
    if (!gl && webGL2) {
      gl = EngineCtor.getContext(canvas, false);
      webGL2 = false;
    }
    if (!gl) throw new Error("Unable to create a WebGL context.");
    return new EngineCtor(canvas, gl, { ...engineOptions, webGL2 });
  }

  async _bootGameLibRuntime(canvas) {
    const is2D = this.project.engineType === "2d";
    const rawScene = this.project.getActiveScene();
    const runtimeScene = structuredClone(rawScene);
    this._runtimeScene = runtimeScene;
    this._tickHandlers = [];

    const EngineCtor = this._resolveEngineConstructor(is2D);
    let game = null;

    if (EngineCtor) {
      try {
        const engineOptions = {
          canvas,
          width: canvas.width,
          height: canvas.height,
          project: this.project.toJSON(),
          scene: runtimeScene,
          config: this.project.config
        };
        const canReuseEngine =
          this._nativeEngine &&
          this.gameInstance &&
          this._nativeEngineType === this.project.engineType;
        game = canReuseEngine
          ? this.gameInstance
          : this._instantiateEngine(EngineCtor, canvas, engineOptions, is2D);
        if (!canReuseEngine) {
          this._nativeEngine = true;
          this._nativeEngineType = this.project.engineType;
        } else {
          this._resetNativeEngine(game, is2D);
        }
        game.setActive?.(true);
        game.setRendering?.(true);
        game.inputManager?.setActive?.(true);
        this.gameInstance = game;
        this.usingFallbackRenderer = false;
      } catch (err) {
        this.onLog?.(
          `Failed to initialize ${is2D ? "GameLib2D" : "GameLib3D"} engine: ${err.message}`,
          "error"
        );
      }
    } else {
      this.onLog?.(
        `${is2D ? "GameLib2D" : "GameLib3D"} global class not found; falling back to preview renderer.`,
        "warn"
      );
    }

    const hydratedById = new Map();
    const hydratedByName = new Map();

    if (game) {
      // Ensure standard engine hooks exist on the real engine instance
      if (typeof game.stopLoading !== "function") game.stopLoading = () => {};
      if (typeof game.startLoading !== "function") game.startLoading = () => {};

      // Bridge per-frame tick/update registration onto the real engine
      const registerTick = (fn) => {
        if (typeof fn === "function") this._tickHandlers.push(fn);
      };
      if (typeof game.onUpdate !== "function") game.onUpdate = registerTick;
      if (typeof game.onTick !== "function") game.onTick = registerTick;

      if (typeof game.update === "function") {
        const origUpdate = game.update.bind(game);
        game.update = (dt, ...rest) => {
          this._runTickHandlers(dt ?? 0.016);
          return origUpdate(dt, ...rest);
        };
      }

      // Hydrate the editor scene's objects, lights, camera, and clear color into the real engine
      if (is2D) {
        this._hydrate2DScene(game, runtimeScene, hydratedById, hydratedByName);
      } else {
        this._hydrate3DScene(game, runtimeScene, hydratedById, hydratedByName);
      }

      if (typeof game.getObject !== "function") {
        game.getObject = (idOrName) =>
          hydratedById.get(idOrName) || hydratedByName.get(idOrName) || null;
      }
    } else {
      // Only touch 2D context when native engine is unavailable
      this.usingFallbackRenderer = true;
      for (const obj of runtimeScene.objects || []) {
        const iv = obj.physics?.initialVelocity || { x: 0, y: 0, z: 0 };
        obj._vel = { x: Number(iv.x) || 0, y: Number(iv.y) || 0, z: Number(iv.z) || 0 };
      }
      this._runtimeCtx = canvas.getContext("2d");
      game = this._createFallbackRuntime(canvas, runtimeScene);
    }

    if (game) {
      if (!game.vars) game.vars = {};
      if (typeof game.onStart !== "function") {
        game.onStart = (fn) => { if (typeof fn === "function") this._startHandlers.push(fn); };
      }
    }

    globalThis.game = game;

    const gl = is2D
      ? null
      : game?.webgl || game?.gl || game?.context || game?.renderer?.gl;
    let audioManager = globalThis.GameLibCore?.AudioManager?._instance || null;
    if (
      !audioManager &&
      this._compiledScripts.some((script) => /\baudioManager\b/.test(script.code))
    ) {
      try {
        audioManager = new globalThis.GameLibCore.AudioManager();
      } catch (err) {
        this.onLog?.(`Audio manager initialization failed: ${err.message}`, "error");
      }
    }

    // Execute user logic graphs & scripts against the real game engine instance
    for (const script of this._compiledScripts) {
      const targetObj = script.targetObjectId
        ? hydratedById.get(script.targetObjectId) ||
          runtimeScene.objects.find((o) => o.id === script.targetObjectId) ||
          null
        : null;

      const emitTelemetry = (nodeId, pinId, val) => {
        const key = `${script.id}:${nodeId}:${pinId}`;
        const now = performance.now();
        if (now - (this._telemetryLastSent.get(key) || 0) < 50) return;
        this._telemetryLastSent.set(key, now);
        this.onTelemetry?.(script.id, nodeId, pinId, val);
      };

      try {
        const factory = new AsyncFunction(
          "game",
          "gl",
          "self",
          "canvas",
          "scene",
          "input",
          "inputManager",
          "fullscreenManager",
          "audioManager",
          "__telemetry",
          `"use strict";\n${script.code}\nreturn { onTick: typeof onTick === "function" ? onTick : (typeof onUpdate === "function" ? onUpdate : null) };`
        );
        const exportsObj = factory(
          game,
          gl,
          targetObj,
          canvas,
          runtimeScene,
          this._inputState,
          game?.inputManager,
          game?.fullscreenManager,
          audioManager,
          emitTelemetry
        );
        if (typeof exportsObj?.onTick === "function") {
          script.tickFn = exportsObj.onTick;
        }
      } catch (err) {
        this.onLog?.(`Runtime error in "${script.name}": ${err.message}`, "error");
      }
    }

    for (const startFn of this._startHandlers) {
      try {
        await startFn(game);
      } catch (err) {
        this.onLog?.(`Start hook error: ${err.message}`, "error");
      }
    }

    if (this.gameInstance) {
      this.gameInstance.setActive?.(true);
      this.gameInstance.setRendering?.(true);
      this.gameInstance.inputManager?.setActive?.(true);
    }
  }

  _resetNativeEngine(game, is2D) {
    game.setScene?.("loading");
    if (is2D) {
      if (Array.isArray(game._sprites)) game._sprites.length = 0;
      if (Array.isArray(game._renderables)) game._renderables.length = 0;
    } else {
      if (Array.isArray(game._objects)) game._objects.length = 0;
      const uiObjects = game.getUIObjects?.() || [];
      for (const object of uiObjects) game.removeUIObject?.(object.id);
    }
    if (Array.isArray(game.physics?.bodies)) game.physics.bodies.length = 0;
    game._hooks = {};
    game.inputManager?.clearKeys?.();
    game.inputManager?._keyBinds && (game.inputManager._keyBinds = {});
    game.inputManager?._keyBindCallbacks && (game.inputManager._keyBindCallbacks = {});
  }

  _hydrate3DScene(game, runtimeScene, hydratedById, hydratedByName) {
    const GL3D = globalThis.GameLib3D;
    if (!GL3D) return;

    const bgHex = this.project.config.viewport?.backgroundColor || "#0f172a";
    const bgRgba = this._hexToRgba(bgHex);
    if (typeof game.setClearColor === "function") {
      if (game.setClearColor.length >= 3) {
        game.setClearColor(bgRgba[0], bgRgba[1], bgRgba[2], bgRgba[3]);
      } else {
        game.setClearColor(bgRgba);
      }
    }

    // Ensure a default 3D camera is active if the engine doesn't already have one
    if (typeof GL3D.Camera === "function" && !game.camera && !game.activeCamera) {
      try {
        const cam = new GL3D.Camera(game, 60, 0.1, 1000);
        const cameraPosition = this.project.config.engine?.mode3d?.cameraPosition || { x: 0, y: 6, z: 12 };
        cam.transform?.translate?.(cameraPosition.x, cameraPosition.y, cameraPosition.z);
        game.setCamera?.(cam);
      } catch {
        // Ignore if engine creates its own camera on start()
      }
    }

    const sceneKey = "init";
    const deg2rad = Math.PI / 180;
    let hasLight = false;

    for (const obj of runtimeScene.objects || []) {
      if (obj.visible === false) continue;

      if (obj.type === "light") {
        hasLight = true;
        const lt = obj.light || {};
        const rgba = this._hexToRgba(lt.color || "#ffffff");
        const intensity = Number(lt.intensity ?? 1);
        const pos = obj.transform?.position || { x: 0, y: 5, z: 0 };

        try {
          let lightObj = null;
          const getPosition = (defaultY) => {
            const position = {
              x: pos.x ?? 0,
              y: pos.y ?? defaultY,
              z: pos.z ?? 0
            };
            return GL3D.Position
              ? new GL3D.Position(position.x, position.y, position.z)
              : position;
          };
          const lightOptions = {
            color: rgba,
            intensity,
            range: Number(lt.range ?? 18)
          };
          if (lt.lightType === "ambient" && GL3D.Lighting?.AmbientLight) {
            lightObj = new GL3D.Lighting.AmbientLight(game, sceneKey, getPosition(0), lightOptions);
          } else if (lt.lightType === "directional" && GL3D.Lighting?.DirectionalLight) {
            lightObj = new GL3D.Lighting.DirectionalLight(game, sceneKey, getPosition(10), {
              ...lightOptions,
              direction: { x: -0.5, y: -1, z: -0.3 }
            });
          } else if (GL3D.Lighting?.PointLight) {
            lightObj = new GL3D.Lighting.PointLight(game, sceneKey, getPosition(3), lightOptions);
          }

          if (lightObj) {
            game.addObject?.(lightObj);
            hydratedById.set(obj.id, lightObj);
            hydratedByName.set(obj.name, lightObj);
          }
        } catch (err) {
          this.onLog?.(`Light hydration notice (${obj.name}): ${err.message}`, "warn");
        }
        continue;
      }

      const rawType = String(obj.type || "").toLowerCase();
      if ((rawType === "mesh3d" || PRIMITIVE_NAMES.has(rawType)) && GL3D.Geometry && GL3D.Material && GL3D.Mesh) {
        try {
          const prim = resolvePrimitive(obj);
          const G = GL3D.Geometry;
          let geom = null;

          if (prim === "sphere" && G.Sphere) {
            geom = new G.Sphere(0.5, 24, 24);
          } else if (prim === "cone" && G.Cone) {
            geom = new G.Cone(0.5, 1, 24);
          } else if (prim === "pyramid" && G.Pyramid) {
            geom = new G.Pyramid(1, 1, 1, 4);
          } else if (prim === "cylinder" && G.Cylinder) {
            geom = new G.Cylinder(0.5, 1, 24);
          } else if (prim === "torus" && G.Torus) {
            geom = new G.Torus(0.4, 0.15, 16, 24);
          } else if (prim === "capsule" && G.Capsule) {
            geom = new G.Capsule(0.35, 1, 16);
          } else if (prim === "plane" && (G.Plane || G.Quad)) {
            geom = new (G.Plane || G.Quad)(1, 1);
          } else {
            geom = new G.Box(1, 1, 1);
            if (prim !== "box" && geom) {
              const bufs = generatePrimitiveBuffers(prim);
              for (const key of Object.keys(geom)) {
                const cur = geom[key];
                if (!cur || typeof cur.length !== "number") continue;
                let src = null;
                if (/vert|pos/i.test(key)) src = bufs.positions;
                else if (/norm/i.test(key)) src = bufs.normals;
                else if (/uv|tex/i.test(key)) src = bufs.uvs;
                else if (/ind/i.test(key)) src = bufs.indices;
                if (src) {
                  geom[key] = Array.isArray(cur) ? src : new cur.constructor(src);
                }
              }
              if ("indexCount" in geom) geom.indexCount = bufs.indices.length;
              if ("numIndices" in geom) geom.numIndices = bufs.indices.length;
              if ("vertexCount" in geom) geom.vertexCount = bufs.positions.length / 3;
              if ("numVertices" in geom) geom.numVertices = bufs.positions.length / 3;
            }
          }

          game.addObject?.(mesh);
          hydratedById.set(obj.id, mesh);
          hydratedByName.set(obj.name, mesh);
        } catch (err) {
          this.onLog?.(`Mesh hydration notice (${obj.name}): ${err.message}`, "warn");
        }
      }
    }

    // Add default lighting if scene has no light objects so 3D meshes are lit
    if (!hasLight && GL3D.Lighting) {
      try {
        if (GL3D.Lighting.AmbientLight) {
          const ambientPosition = GL3D.Position
            ? new GL3D.Position(0, 0, 0)
            : { x: 0, y: 0, z: 0 };
          game.addObject?.(
            new GL3D.Lighting.AmbientLight(game, sceneKey, ambientPosition, {
              color: [1, 1, 1, 1],
              intensity: 0.45
            })
          );
        }
        if (GL3D.Lighting.DirectionalLight) {
          const sunPos = GL3D.Position ? new GL3D.Position(6, 12, 8) : { x: 6, y: 12, z: 8 };
          game.addObject?.(
            new GL3D.Lighting.DirectionalLight(game, sceneKey, sunPos, {
              color: [1, 1, 1, 1],
              intensity: 0.9,
              direction: { x: -0.5, y: -1, z: -0.4 }
            })
          );
        }
      } catch {
        // Ignore if engine manages default lights internally
      }
    }
  }

  _hydrate2DScene(game, runtimeScene, hydratedById, hydratedByName) {
    const GL2D = globalThis.GameLib2D;
    if (!GL2D) return;

    const bgHex = this.project.config.viewport?.backgroundColor || "#f8fafc";
    if (typeof game.setClearColor === "function") {
      game.setClearColor(bgHex);
    }

    for (const obj of runtimeScene.objects || []) {
      if (obj.visible === false || obj.type !== "sprite2d") continue;
      try {
        const w = (obj.appearance?.width || 64) * (obj.transform?.scale?.x ?? 1);
        const h = (obj.appearance?.height || 64) * (obj.transform?.scale?.y ?? 1);
        const x = obj.transform?.position?.x || 0;
        const y = obj.transform?.position?.y || 0;

        const sprite = new GL2D.Sprite(
          new GL2D.Coord(x, y),
          new GL2D.Size(w, h),
          "init"
        );
        sprite.fillColor = obj.appearance?.color || "#2563eb";
        if (sprite) {
          hydratedById.set(obj.id, sprite);
          hydratedByName.set(obj.name, sprite);
        }
      } catch {
        // Ignore if user scripts spawn 2D sprites procedurally
      }
    }
  }

  _createFallbackRuntime(canvas, runtimeScene) {
    const fallback = {
      canvas,
      scene: runtimeScene,
      objects: runtimeScene.objects,
      input: this._inputState,
      dt: 0,
      time: 0,
      stopLoading: () => {},
      startLoading: () => {},
      onUpdate: (fn) => {
        if (typeof fn === "function") this._tickHandlers.push(fn);
      },
      onTick: (fn) => {
        if (typeof fn === "function") this._tickHandlers.push(fn);
      },
      getObject: (idOrName) =>
        runtimeScene.objects.find((o) => o.id === idOrName || o.name === idOrName) || null,
      log: (msg) => this.onLog?.(String(msg), "info")
    };
    return fallback;
  }

  _runTickHandlers(dt) {
    for (const fn of this._tickHandlers) {
      fn(dt, this._elapsedTime, this.gameInstance);
    }
    for (const script of this._compiledScripts) {
      if (script.tickFn) {
        script.tickFn(dt, this._elapsedTime, this.gameInstance);
      }
    }
  }

  _startLoop() {
    this._lastTime = performance.now();
    // Check if native engine runs its own RAF loop via start()/run()
    const engineSelfDriven = this._nativeEngine;

    const step = (now) => {
      if (!this.isPlaying || this.isPaused) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this._elapsedTime += dt;

      try {
        if (this.gameInstance && !engineSelfDriven) {
          if (typeof this.gameInstance.update === "function") {
            this.gameInstance.update(dt);
          } else {
            this._runTickHandlers(dt);
          }
          this.gameInstance.render?.();
        } else if (this.usingFallbackRenderer && this._runtimeScene) {
          this._stepFallbackPhysics(dt);
          this._runTickHandlers(dt);
          if (this.runtimeCanvas && this._runtimeCtx) {
            this._renderSceneToCanvas(
              this._runtimeCtx,
              this.runtimeCanvas.width,
              this.runtimeCanvas.height,
              this._runtimeScene,
              false
            );
          }
        }
      } catch (err) {
        this.onLog?.(`Tick runtime error: ${err.message}`, "error");
        this.pause();
        return;
      }

      this._inputState.keysPressed.clear();
      if (!engineSelfDriven || this.usingFallbackRenderer) {
        this._rafId = requestAnimationFrame(step);
      }
    };

    cancelAnimationFrame(this._rafId);
    if (!engineSelfDriven || this.usingFallbackRenderer) {
      this._rafId = requestAnimationFrame(step);
    }
  }

  _stepFallbackPhysics(dt) {
    if (!this.project?.config?.physics?.enabled || !this._runtimeScene) return;
    const is2D = this.project.engineType === "2d";
    const physCfg = this.project.config.physics;
    const grav = physCfg.gravity || { x: 0, y: is2D ? 9.81 : -9.81, z: 0 };

    for (const obj of this._runtimeScene.objects || []) {
      const p = obj.physics;
      if (!p?.enabled || p.bodyType !== "dynamic") continue;
      if (!obj._vel) obj._vel = { x: 0, y: 0, z: 0 };

      const gScale = Number(p.gravityScale ?? 1);
      const damp = Math.max(0, 1 - Number(p.linearDamping ?? 0.05) * dt);
      const rest = Math.min(1, Math.max(0, Number(p.restitution ?? 0.2)));

      obj._vel.x = (obj._vel.x + (grav.x || 0) * gScale * dt * (is2D ? 30 : 1)) * damp;
      obj._vel.y = (obj._vel.y + (grav.y || 0) * gScale * dt * (is2D ? 30 : 1)) * damp;
      obj.transform.position.x += obj._vel.x * dt;
      obj.transform.position.y += obj._vel.y * dt;

      if (!is2D) {
        obj._vel.z = (obj._vel.z + (grav.z || 0) * gScale * dt) * damp;
        obj.transform.position.z += obj._vel.z * dt;

        if (!p.isTrigger && obj.transform.position.y < 0.5 && obj._vel.y < 0) {
          obj.transform.position.y = 0.5;
          obj._vel.y = -obj._vel.y * rest;
          const fric = Math.max(0, 1 - Number(p.friction ?? 0.5) * 0.2);
          obj._vel.x *= fric;
          obj._vel.z *= fric;
        }
      }
    }
  }

  _hexToRgba(hex) {
    if (Array.isArray(hex)) return hex;
    const clean = String(hex || "#ffffff").replace("#", "");
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((c) => c + c)
            .join("")
        : clean.padEnd(6, "0");
    const num = parseInt(full.slice(0, 6), 16);
    if (Number.isNaN(num)) return [1, 1, 1, 1];
    return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255, 1];
  }

  /* =========================================================================
   * Scene Canvas Renderer (Edit Preview + Fallback)
   * ========================================================================= */

  renderEditPreview() {
    if (!this.editCanvas || !this.editCtx || !this.project) return;
    const scene = this.project.getActiveScene();
    this._renderSceneToCanvas(
      this.editCtx,
      this.editCanvas.width,
      this.editCanvas.height,
      scene,
      true
    );
  }

  _renderSceneToCanvas(ctx, width, height, scene, isEditMode) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this.project.config.viewport?.backgroundColor || "#f8fafc";
    ctx.fillRect(0, 0, width, height);

    const { x: camX, y: camY, zoom } = isEditMode ? this.cam2D : { x: 0, y: 0, zoom: 1 };
    ctx.save();
    ctx.translate(width / 2 - camX * zoom, height / 2 - camY * zoom);
    ctx.scale(zoom, zoom);

    if (isEditMode && this.showGrid) {
      const step = 32;
      const halfW = width / (2 * zoom) + step;
      const halfH = height / (2 * zoom) + step;
      const startX = Math.floor((camX - halfW) / step) * step;
      const endX = Math.ceil((camX + halfW) / step) * step;
      const startY = Math.floor((camY - halfH) / step) * step;
      const endY = Math.ceil((camY + halfH) / step) * step;

      ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
      ctx.lineWidth = 1 / zoom;
      ctx.beginPath();
      for (let gx = startX; gx <= endX; gx += step) {
        ctx.moveTo(gx, startY);
        ctx.lineTo(gx, endY);
      }
      for (let gy = startY; gy <= endY; gy += step) {
        ctx.moveTo(startX, gy);
        ctx.lineTo(endX, gy);
      }
      ctx.stroke();
    }

    if (isEditMode) this._screenHitBoxes = [];
    const is2D = this.project.engineType === "2d";
    const objects = scene?.objects || [];

    for (const obj of objects) {
      if (obj.visible === false || obj.type !== "light") continue;
      const lt = obj.light || {};
      const pos = obj.transform?.position || { x: 0, y: 0, z: 0 };
      const px = is2D ? pos.x || 0 : (pos.x || 0) * 44;
      const py = is2D ? pos.y || 0 : (pos.z || 0) * 44 - (pos.y || 0) * 18;
      const radius = (Number(lt.range) || 18) * 14;
      const alpha = Math.min(0.45, (Number(lt.intensity) || 1) * 0.14);

      if (lt.lightType === "ambient") {
        ctx.save();
        ctx.fillStyle = lt.color || "#fffbeb";
        ctx.globalAlpha = alpha * 0.5;
        ctx.fillRect(camX - width / zoom, camY - height / zoom, (width * 2) / zoom, (height * 2) / zoom);
        ctx.restore();
      } else {
        const grad = ctx.createRadialGradient(px, py, 2, px, py, radius);
        grad.addColorStop(0, lt.color || "#fffbeb");
        grad.addColorStop(1, "rgba(255, 251, 235, 0)");
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (const obj of objects) {
      if (obj.visible === false) continue;
      const pos = obj.transform?.position || { x: 0, y: 0, z: 0 };
      const scl = obj.transform?.scale || { x: 1, y: 1, z: 1 };
      const px = is2D ? pos.x || 0 : (pos.x || 0) * 44;
      const py = is2D ? pos.y || 0 : (pos.z || 0) * 44 - (pos.y || 0) * 18;
      const isSelected = isEditMode && obj.id === this.selectedObjectId;

      if (obj.type === "light") {
        if (isEditMode) {
          this._drawLightGizmo(ctx, obj, px, py, isSelected, zoom);
          const sx = width / 2 + (px - camX) * zoom;
          const sy = height / 2 + (py - camY) * zoom;
          this._screenHitBoxes.push({
            id: obj.id,
            minX: sx - 16 * zoom,
            maxX: sx + 16 * zoom,
            minY: sy - 16 * zoom,
            maxY: sy + 16 * zoom
          });
        }
        continue;
      }

      const w = is2D ? (obj.appearance?.width || 64) * (scl.x ?? 1) : (scl.x || 1) * 44;
      const h = is2D
        ? (obj.appearance?.height || 64) * (scl.y ?? 1)
        : (obj.primitive === "plane" ? scl.y || 1 : scl.z || scl.y || 1) * 44;
      const color = obj.appearance?.color || "#2563eb";
      const shape = is2D ? "box" : resolvePrimitive(obj);

      this._drawPreviewShape(ctx, shape, px, py, w, h, color, isSelected, zoom);

      if (isEditMode) {
        const sx = width / 2 + (px - camX) * zoom;
        const sy = height / 2 + (py - camY) * zoom;
        this._screenHitBoxes.push({
          id: obj.id,
          minX: sx - (w * zoom) / 2,
          maxX: sx + (w * zoom) / 2,
          minY: sy - (h * zoom) / 2,
          maxY: sy + (h * zoom) / 2
        });
      }
    }

    ctx.restore();
  }

  _drawLightGizmo(ctx, obj, px, py, isSelected, zoom) {
    const lt = obj.light || {};
    const color = lt.color || "#f59e0b";
    ctx.save();

    if (isSelected && (lt.lightType === "point" || lt.lightType === "spot")) {
      const rangeR = (Number(lt.range) || 18) * 14;
      ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
      ctx.setLineDash([4 / zoom, 4 / zoom]);
      ctx.lineWidth = 1.2 / zoom;
      ctx.beginPath();
      ctx.arc(px, py, rangeR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = color;
    ctx.strokeStyle = isSelected ? "#f59e0b" : "#0f172a";
    ctx.lineWidth = (isSelected ? 2.2 : 1.3) / zoom;
    ctx.beginPath();
    ctx.arc(px, py, 8 / zoom, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(px + Math.cos(ang) * (11 / zoom), py + Math.sin(ang) * (11 / zoom));
      ctx.lineTo(px + Math.cos(ang) * (15 / zoom), py + Math.sin(ang) * (15 / zoom));
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawPreviewShape(ctx, shape, px, py, w, h, color, isSelected, zoom) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = isSelected ? "#f59e0b" : "rgba(15, 23, 42, 0.25)";
    ctx.lineWidth = (isSelected ? 2.5 : 1) / zoom;

    if (shape === "sphere") {
      const rx = Math.abs(w) / 2;
      const ry = Math.abs(h) / 2;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1 / zoom;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape === "cylinder") {
      const rx = Math.abs(w) / 2;
      const capRy = Math.min(Math.abs(h) * 0.22, rx * 0.45);
      const bodyH = Math.max(4, Math.abs(h) - capRy * 2);
      const topY = py - bodyH / 2;
      const botY = py + bodyH / 2;
      ctx.beginPath();
      ctx.ellipse(px, botY, rx, capRy, 0, 0, Math.PI);
      ctx.lineTo(px - rx, topY);
      ctx.ellipse(px, topY, rx, capRy, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(px, topY, rx, capRy, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape === "cone") {
      const rx = Math.abs(w) / 2;
      const baseRy = Math.min(Math.abs(h) * 0.2, rx * 0.42);
      const topY = py - Math.abs(h) / 2;
      const botY = py + Math.abs(h) / 2 - baseRy;
      ctx.beginPath();
      ctx.moveTo(px, topY);
      ctx.lineTo(px + rx, botY);
      ctx.ellipse(px, botY, rx, baseRy, 0, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (shape === "torus") {
      const outerRx = Math.abs(w) / 2;
      const outerRy = Math.abs(h) * 0.36;
      const innerRx = outerRx * 0.44;
      const innerRy = outerRy * 0.44;
      ctx.beginPath();
      ctx.ellipse(px, py, outerRx, outerRy, 0, 0, Math.PI * 2);
      ctx.ellipse(px, py, innerRx, innerRy, 0, Math.PI * 2, 0, true);
      ctx.fill();
      ctx.stroke();
    } else if (shape === "capsule") {
      const r = Math.min(Math.abs(w), Math.abs(h)) * 0.35;
      ctx.beginPath();
      ctx.roundRect(px - Math.abs(w) / 2, py - Math.abs(h) / 2, Math.abs(w), Math.abs(h), r);
      ctx.fill();
      ctx.stroke();
    } else if (shape === "plane") {
      ctx.globalAlpha = 0.72;
      ctx.fillRect(px - w / 2, py - h / 2, w, h);
      ctx.globalAlpha = 1;
      ctx.strokeRect(px - w / 2, py - h / 2, w, h);
    } else {
      ctx.fillRect(px - w / 2, py - h / 2, w, h);
      ctx.strokeRect(px - w / 2, py - h / 2, w, h);
    }

    ctx.restore();
  }

  _resetCamera() {
    this.cam2D = { x: 0, y: 0, zoom: 1 };
  }

  _bindEvents() {
    window.addEventListener("resize", this._boundResize);
    window.addEventListener("mousemove", this._boundWindowMouseMove);
    window.addEventListener("mouseup", this._boundWindowMouseUp);
    window.addEventListener("keydown", this._boundKeyDown);
    window.addEventListener("keyup", this._boundKeyUp);

    this.dom.btnGrid.addEventListener("click", () => {
      this.showGrid = !this.showGrid;
      this.dom.btnGrid.classList.toggle("active", this.showGrid);
      this.renderEditPreview();
    });

    this.dom.btnResetCam.addEventListener("click", () => {
      this._resetCamera();
      this.renderEditPreview();
    });

    this.editCanvas.addEventListener("mousedown", (e) => {
      this.pointerState = {
        button: e.button,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false
      };
    });

    this.editCanvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        this.cam2D.zoom = Math.min(5, Math.max(0.2, this.cam2D.zoom * factor));
        this.renderEditPreview();
      },
      { passive: false }
    );
  }

  _onWindowMouseMove(e) {
    if (this.runtimeCanvas) {
      const rect = this.runtimeCanvas.getBoundingClientRect();
      this._inputState.mouse.x = e.clientX - rect.left;
      this._inputState.mouse.y = e.clientY - rect.top;
    }

    if (!this.pointerState || this.isPlaying) return;
    const dx = e.clientX - this.pointerState.lastX;
    const dy = e.clientY - this.pointerState.lastY;
    if (Math.hypot(e.clientX - this.pointerState.startX, e.clientY - this.pointerState.startY) > 4) {
      this.pointerState.moved = true;
    }
    this.pointerState.lastX = e.clientX;
    this.pointerState.lastY = e.clientY;

    this.cam2D.x -= dx / this.cam2D.zoom;
    this.cam2D.y -= dy / this.cam2D.zoom;
    this.renderEditPreview();
  }

  _onWindowMouseUp(e) {
    if (!this.pointerState) return;
    if (!this.pointerState.moved && this.pointerState.button === 0 && !this.isPlaying && this.editCanvas) {
      const rect = this.editCanvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (px >= 0 && px <= rect.width && py >= 0 && py <= rect.height) {
        let hitId = null;
        for (let i = this._screenHitBoxes.length - 1; i >= 0; i--) {
          const box = this._screenHitBoxes[i];
          if (px >= box.minX && px <= box.maxX && py >= box.minY && py <= box.maxY) {
            hitId = box.id;
            break;
          }
        }
        this.selectedObjectId = hitId;
        this.onSelectObject?.(hitId);
        this.renderEditPreview();
      }
    }
    this.pointerState = null;
  }
}

Viewport.STYLES = `
.glb-vp-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #0f172a;
}

.glb-vp-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.glb-vp-canvas:active {
  cursor: grabbing;
}

.glb-vp-game-stage {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #090d16;
}

.glb-vp-runtime-canvas {
  display: block;
  background: #000000;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  outline: none;
}

.glb-vp-playtest-sidebar {
  position: absolute;
  top: 52px;
  right: 12px;
  z-index: 3;
  width: 184px;
  padding: 10px 12px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 9px;
  background: rgba(15, 23, 42, 0.88);
  color: #e2e8f0;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
  font-size: 11px;
  pointer-events: none;
}

.glb-vp-playtest-heading {
  margin-bottom: 8px;
  color: #93c5fd;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.glb-vp-playtest-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.glb-vp-playtest-row + .glb-vp-playtest-row {
  margin-top: 5px;
}

.glb-vp-playtest-row span {
  color: #94a3b8;
}

.glb-vp-playtest-row strong {
  overflow: hidden;
  color: #f8fafc;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glb-vp-hud-top {
  position: absolute;
  top: 10px;
  left: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
  z-index: 2;
}

.glb-vp-hud-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: auto;
}

.glb-vp-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #cbd5e1;
  font-size: 11px;
  font-weight: 700;
  color: #334155;
}

.glb-vp-btn {
  height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: rgba(255, 255, 255, 0.92);
  color: #334155;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.glb-vp-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-vp-btn.active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #1d4ed8;
}
`;

export { Viewport };
