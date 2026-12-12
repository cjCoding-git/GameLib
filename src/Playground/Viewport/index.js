import { BlockTypes } from "../Blocks/BlockTypes/index.js";
import { GraphCompiler } from "../Blocks/GraphCompiler.js";

const ICONS = {
  resetCam: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  grid: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`
};

function degToRad(deg) {
  return (Number(deg) || 0) * (Math.PI / 180);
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
    this.onObjectChanged = typeof options.onObjectChanged === "function" ? options.onObjectChanged : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;
    this.onTelemetry = typeof options.onTelemetry === "function" ? options.onTelemetry : null;

    this.container = null;
    this.canvas = null;
    this.ctx = null;
    this.dom = {};

    this.selectedObjectId = null;
    this.showGrid = true;
    this.isPlaying = false;
    this.isPaused = false;

    // Camera state
    this.cam2D = { x: 0, y: 0, zoom: 1 };
    this.cam3D = { yaw: 0.65, pitch: 0.45, distance: 14, target: { x: 0, y: 0.5, z: 0 } };
    this.pointerState = null;

    // Playback state
    this._rafId = null;
    this._lastFrameTime = 0;
    this._elapsedTime = 0;
    this._initialSnapshot = null;
    this._compiledRunners = [];
    this._screenHitBoxes = [];
    this._telemetryLastSent = new Map();
    this._inputState = {
      keysDown: new Set(),
      keysPressed: new Set(),
      mouse: { x: 0, y: 0, down: false }
    };

    this._boundResize = this._resizeCanvas.bind(this);
    this._boundKeyDown = (e) => {
      if (!this._inputState.keysDown.has(e.code)) {
        this._inputState.keysPressed.add(e.code);
      }
      this._inputState.keysDown.add(e.code);
    };
    this._boundKeyUp = (e) => {
      this._inputState.keysDown.delete(e.code);
    };
    this._boundWindowMouseMove = this._onWindowMouseMove.bind(this);
    this._boundWindowMouseUp = this._onWindowMouseUp.bind(this);
  }

  async mount(container) {
    if (!container) return this;
    Viewport.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-vp-root">
        <div class="glb-vp-hud-top">
          <div class="glb-vp-pill" data-ref="modeBadge">3D Edit</div>
          <div class="glb-vp-hud-actions">
            <button type="button" class="glb-vp-btn active" data-ref="btnGrid" title="Toggle Grid">
              ${ICONS.grid}
              <span>Grid</span>
            </button>
            <button type="button" class="glb-vp-btn" data-ref="btnResetCam" title="Reset Camera">
              ${ICONS.resetCam}
              <span>Reset View</span>
            </button>
          </div>
        </div>

        <canvas class="glb-vp-canvas" data-ref="canvas"></canvas>

        <div class="glb-vp-hud-bottom" data-ref="camReadout">
          Drag to orbit/pan, scroll to zoom, click object to select
        </div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    this.canvas = this.dom.canvas;
    this.ctx = this.canvas.getContext("2d");

    const scene = this.project?.getActiveScene();
    this.selectedObjectId = scene?.objects?.[0]?.id || null;

    this._resetCamera();
    this._bindEvents();
    this._resizeCanvas();
    this.renderFrame();
    return this;
  }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this._boundResize);
    window.removeEventListener("keydown", this._boundKeyDown);
    window.removeEventListener("keyup", this._boundKeyUp);
    window.removeEventListener("mousemove", this._boundWindowMouseMove);
    window.removeEventListener("mouseup", this._boundWindowMouseUp);

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.canvas = null;
    this.ctx = null;
    this.dom = {};
  }

  /* =========================================================================
   * Scene Synchronization API (Called by EditorPage & RightSidebar)
   * ========================================================================= */

  loadScene(scene) {
    this.selectedObjectId = scene?.objects?.[0]?.id || null;
    this.renderFrame();
  }

  selectObject(objectId) {
    this.selectedObjectId = objectId;
    this.renderFrame();
  }

  syncObject() {
    this.renderFrame();
  }

  syncSceneSettings() {
    this.renderFrame();
  }

  addObject(obj) {
    this.selectedObjectId = obj?.id || this.selectedObjectId;
    this.renderFrame();
  }

  removeObject(objectId) {
    if (this.selectedObjectId === objectId) {
      this.selectedObjectId = null;
    }
    this.renderFrame();
  }

  /* =========================================================================
   * Playback Control (Play / Pause / Stop)
   * ========================================================================= */

  play() {
    if (!this.project) return;
    if (!this.isPlaying) {
      const scene = this.project.getActiveScene();
      this._initialSnapshot = JSON.stringify(scene?.objects || []);
      this._elapsedTime = 0;
      this._telemetryLastSent.clear();
      this._compileProjectRunners();
    }

    this.isPlaying = true;
    this.isPaused = false;
    this._updateHudStatus();
    this._lastFrameTime = performance.now();

    const tick = (now) => {
      if (!this.isPlaying || this.isPaused) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastFrameTime) / 1000));
      this._lastFrameTime = now;
      this._stepSimulation(dt);
      this.renderFrame();
      this._rafId = requestAnimationFrame(tick);
    };

    cancelAnimationFrame(this._rafId);
    this._rafId = requestAnimationFrame(tick);
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPaused = true;
    cancelAnimationFrame(this._rafId);
    this._updateHudStatus();
    this.renderFrame();
  }

  stop() {
    cancelAnimationFrame(this._rafId);
    const wasActive = this.isPlaying;
    this.isPlaying = false;
    this.isPaused = false;
    this._compiledRunners = [];
    this._inputState.keysDown.clear();
    this._inputState.keysPressed.clear();

    if (wasActive && this._initialSnapshot && this.project) {
      const scene = this.project.getActiveScene();
      if (scene) {
        scene.objects = JSON.parse(this._initialSnapshot);
      }
      this._initialSnapshot = null;
    }

    this._updateHudStatus();
    this.renderFrame();
  }

  _compileProjectRunners() {
    this._compiledRunners = [];
    if (!this.project) return;

    const is2D = this.project.engineType === "2d";
    const defs = [
      ...BlockTypes.normalizeBlocks(BlockTypes.LogicBlocks),
      ...BlockTypes.normalizeBlocks(BlockTypes.GameLibCoreBlocks),
      ...BlockTypes.normalizeBlocks(is2D ? BlockTypes.GameLib2DBlocks : BlockTypes.GameLib3DBlocks)
    ];
    const defMap = new Map(defs.map((d) => [d.typeId, d]));

    const scene = this.project.getActiveScene();
    const objects = scene?.objects || [];

    // Initialize runtime state on each object
    for (const obj of objects) {
      obj._runtime = { vx: 0, vy: 0, vz: 0 };
    }

    // Compile visual block workspaces
    for (const ws of this.project.codeBlocks) {
      const graph = ws.state?.graph || { nodes: ws.blocks || [], links: [] };
      try {
        const compiled = GraphCompiler.compileJS(graph, defMap, { instrumentTelemetry: true });
        if (!compiled.code.trim()) continue;

        const targetObjects = ws.targetObjectId
          ? objects.filter((o) => o.id === ws.targetObjectId)
          : objects.filter((o) => Array.isArray(o.codeBlockIds) && o.codeBlockIds.includes(ws.id));

        const boundTargets = targetObjects.length > 0 ? targetObjects : [null];

        for (const targetObj of boundTargets) {
          const runnerFn = new Function(
            "self",
            "scene",
            "objects",
            "input",
            "dt",
            "time",
            "log",
            "__telemetry",
            `"use strict";\n${compiled.code}`
          );
          this._compiledRunners.push({
            id: ws.id,
            name: ws.name,
            targetObj,
            fn: runnerFn,
            started: false
          });
        }
      } catch (err) {
        this.onLog?.(`Failed to compile "${ws.name}": ${err.message}`, "error");
      }
    }

    // Compile text JS scripts
    for (const sc of this.project.scripts) {
      if (!sc.source?.trim()) continue;
      try {
        const targetObjects = sc.targetObjectId
          ? objects.filter((o) => o.id === sc.targetObjectId)
          : objects.filter((o) => Array.isArray(o.scriptIds) && o.scriptIds.includes(sc.id));

        const boundTargets = targetObjects.length > 0 ? targetObjects : [null];
        for (const targetObj of boundTargets) {
          const fn = new Function(
            "self",
            "scene",
            "objects",
            "input",
            "dt",
            "time",
            "log",
            `"use strict";\n${sc.source}`
          );
          this._compiledRunners.push({
            id: sc.id,
            name: sc.name,
            targetObj,
            fn,
            started: false
          });
        }
      } catch (err) {
        this.onLog?.(`Script syntax error in "${sc.name}": ${err.message}`, "error");
      }
    }
  }

  _stepSimulation(dt) {
    if (!this.project) return;
    this._elapsedTime += dt;
    const scene = this.project.getActiveScene();
    const objects = scene?.objects || [];
    const is2D = this.project.engineType === "2d";

    // Basic gravity step for dynamic physics bodies
    if (this.project.config.physics?.enabled) {
      const g = this.project.config.physics.gravity || { x: 0, y: is2D ? 9.81 : -9.81, z: 0 };
      for (const obj of objects) {
        if (!obj.physics?.enabled || obj.physics.bodyType !== "dynamic") continue;
        if (!obj._runtime) obj._runtime = { vx: 0, vy: 0, vz: 0 };
        obj._runtime.vx += (g.x || 0) * dt * 10;
        obj._runtime.vy += (g.y || 0) * dt * 10;
        obj.transform.position.x += obj._runtime.vx * dt;
        obj.transform.position.y += obj._runtime.vy * dt;
        if (!is2D) {
          obj._runtime.vz += (g.z || 0) * dt * 10;
          obj.transform.position.z += obj._runtime.vz * dt;
          if (obj.transform.position.y < 0.5) {
            obj.transform.position.y = 0.5;
            obj._runtime.vy = 0;
          }
        }
      }
    }

    const logFn = (msg) => this.onLog?.(String(msg), "info");

    for (const runner of this._compiledRunners) {
      const emitTelemetry = (nodeId, pinId, val) => {
        const key = `${runner.id}:${nodeId}:${pinId}`;
        const now = performance.now();
        if (now - (this._telemetryLastSent.get(key) || 0) < 50) return;
        this._telemetryLastSent.set(key, now);
        this.onTelemetry?.(runner.id, nodeId, pinId, val);
      };

      try {
        runner.fn(
          runner.targetObj,
          scene,
          objects,
          this._inputState,
          dt,
          this._elapsedTime,
          logFn,
          emitTelemetry
        );
      } catch (err) {
        this.onLog?.(`Runtime error in "${runner.name}": ${err.message}`, "error");
        this.pause();
        break;
      }
    }

    this._inputState.keysPressed.clear();
  }

  /* =========================================================================
   * Rendering (2D & 3D Software/Canvas Renderer)
   * ========================================================================= */

  renderFrame() {
    if (!this.canvas || !this.ctx || !this.project) return;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const ctx = this.ctx;
    const scene = this.project.getActiveScene();

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this.project.config.viewport?.backgroundColor || "#f8fafc";
    ctx.fillRect(0, 0, width, height);

    this._screenHitBoxes = [];

    if (this.project.engineType === "2d") {
      this._render2D(ctx, width, height, scene);
    } else {
      this._render3D(ctx, width, height, scene);
    }
  }

  _render2D(ctx, width, height, scene) {
    const { x: camX, y: camY, zoom } = this.cam2D;
    ctx.save();
    ctx.translate(width / 2 - camX * zoom, height / 2 - camY * zoom);
    ctx.scale(zoom, zoom);

    if (this.showGrid) {
      const step = this.project.config.engine?.mode2d?.gridSize || 32;
      const halfW = width / (2 * zoom) + step;
      const halfH = height / (2 * zoom) + step;
      const startX = Math.floor((camX - halfW) / step) * step;
      const endX = Math.ceil((camX + halfW) / step) * step;
      const startY = Math.floor((camY - halfH) / step) * step;
      const endY = Math.ceil((camY + halfH) / step) * step;

      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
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

      // Origin axes
      ctx.strokeStyle = "rgba(37, 99, 235, 0.35)";
      ctx.lineWidth = 1.5 / zoom;
      ctx.beginPath();
      ctx.moveTo(-halfW + camX, 0);
      ctx.lineTo(halfW + camX, 0);
      ctx.moveTo(0, -halfH + camY);
      ctx.lineTo(0, halfH + camY);
      ctx.stroke();
    }

    for (const obj of scene?.objects || []) {
      if (obj.visible === false) continue;
      const pos = obj.transform?.position || { x: 0, y: 0 };
      const scl = obj.transform?.scale || { x: 1, y: 1 };
      const rot = degToRad(obj.transform?.rotation || 0);
      const w = (obj.appearance?.width || 64) * (scl.x ?? 1);
      const h = (obj.appearance?.height || 64) * (scl.y ?? 1);

      ctx.save();
      ctx.translate(pos.x || 0, pos.y || 0);
      ctx.rotate(rot);

      ctx.fillStyle = obj.appearance?.color || "#2563eb";
      ctx.fillRect(-w / 2, -h / 2, w, h);

      if (obj.id === this.selectedObjectId && !this.isPlaying) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.5 / zoom;
        ctx.strokeRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
      }
      ctx.restore();

      // Screen-space bounding box for click picking
      const sx = width / 2 + ((pos.x || 0) - camX) * zoom;
      const sy = height / 2 + ((pos.y || 0) - camY) * zoom;
      this._screenHitBoxes.push({
        id: obj.id,
        minX: sx - (w * zoom) / 2,
        maxX: sx + (w * zoom) / 2,
        minY: sy - (h * zoom) / 2,
        maxY: sy + (h * zoom) / 2
      });
    }

    ctx.restore();
  }

  _render3D(ctx, width, height, scene) {
    const { yaw, pitch, distance, target } = this.cam3D;
    const cosP = Math.cos(pitch);
    const eye = {
      x: target.x + distance * cosP * Math.sin(yaw),
      y: target.y + distance * Math.sin(pitch),
      z: target.z + distance * cosP * Math.cos(yaw)
    };

    // Camera basis vectors
    const fwd = this._normalize({
      x: target.x - eye.x,
      y: target.y - eye.y,
      z: target.z - eye.z
    });
    const right = this._normalize(this._cross(fwd, { x: 0, y: 1, z: 0 }));
    const up = this._cross(right, fwd);
    const fovScale = height / (2 * Math.tan(degToRad(55) / 2));

    const project = (pt) => {
      const dx = pt.x - eye.x;
      const dy = pt.y - eye.y;
      const dz = pt.z - eye.z;
      const cz = dx * fwd.x + dy * fwd.y + dz * fwd.z;
      if (cz <= 0.1) return null;
      const cx = dx * right.x + dy * right.y + dz * right.z;
      const cy = dx * up.x + dy * up.y + dz * up.z;
      return {
        x: width / 2 + (cx / cz) * fovScale,
        y: height / 2 - (cy / cz) * fovScale,
        depth: cz
      };
    };

    // Ground grid
    if (this.showGrid) {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = -10; i <= 10; i += 2) {
        const a = project({ x: i, y: 0, z: -10 });
        const b = project({ x: i, y: 0, z: 10 });
        if (a && b) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        const c = project({ x: -10, y: 0, z: i });
        const d = project({ x: 10, y: 0, z: i });
        if (c && d) {
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(d.x, d.y);
        }
      }
      ctx.stroke();
    }

    // Sort objects back-to-front by camera depth
    const renderList = (scene?.objects || [])
      .filter((o) => o.visible !== false)
      .map((obj) => {
        const p = obj.transform?.position || { x: 0, y: 0, z: 0 };
        const centerProj = project(p);
        return { obj, depth: centerProj ? centerProj.depth : 9999 };
      })
      .sort((a, b) => b.depth - a.depth);

    for (const { obj } of renderList) {
      this._draw3DMesh(ctx, obj, project);
    }
  }

  _draw3DMesh(ctx, obj, project) {
    const pos = obj.transform?.position || { x: 0, y: 0, z: 0 };
    const rot = obj.transform?.rotation || { x: 0, y: 0, z: 0 };
    const scl = obj.transform?.scale || { x: 1, y: 1, z: 1 };
    const isPlane = obj.primitive === "plane";
    const hx = (scl.x ?? 1) * 0.5;
    const hy = isPlane ? 0.02 : (scl.y ?? 1) * 0.5;
    const hz = isPlane ? (scl.y ?? 1) * 0.5 : (scl.z ?? 1) * 0.5;

    const rx = degToRad(rot.x || 0);
    const ry = degToRad(rot.y || 0);
    const rz = degToRad(rot.z || 0);

    const localVerts = [
      { x: -hx, y: -hy, z: -hz },
      { x: hx, y: -hy, z: -hz },
      { x: hx, y: hy, z: -hz },
      { x: -hx, y: hy, z: -hz },
      { x: -hx, y: -hy, z: hz },
      { x: hx, y: -hy, z: hz },
      { x: hx, y: hy, z: hz },
      { x: -hx, y: hy, z: hz }
    ];

    const screenVerts = localVerts.map((v) => {
      const rv = this._rotateEuler(v, rx, ry, rz);
      return project({ x: rv.x + pos.x, y: rv.y + pos.y, z: rv.z + pos.z });
    });

    if (screenVerts.some((v) => !v)) return;

    const faces = [
      { idx: [0, 1, 2, 3], shade: 0.82 },
      { idx: [5, 4, 7, 6], shade: 0.92 },
      { idx: [4, 0, 3, 7], shade: 0.74 },
      { idx: [1, 5, 6, 2], shade: 0.88 },
      { idx: [3, 2, 6, 7], shade: 1.0 },
      { idx: [4, 5, 1, 0], shade: 0.62 }
    ];

    const baseColor = obj.appearance?.color || "#2563eb";
    const sortedFaces = faces
      .map((f) => ({
        ...f,
        avgDepth: f.idx.reduce((acc, i) => acc + screenVerts[i].depth, 0) / 4
      }))
      .sort((a, b) => b.avgDepth - a.avgDepth);

    for (const f of sortedFaces) {
      ctx.beginPath();
      f.idx.forEach((vi, i) => {
        const pt = screenVerts[vi];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle = this._shadeHex(baseColor, f.shade);
      ctx.fill();

      if (obj.id === this.selectedObjectId && !this.isPlaying) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    const xs = screenVerts.map((v) => v.x);
    const ys = screenVerts.map((v) => v.y);
    this._screenHitBoxes.push({
      id: obj.id,
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys)
    });
  }

  /* =========================================================================
   * Camera & Pointer Interaction
   * ========================================================================= */

  _resetCamera() {
    if (!this.project) return;
    if (this.project.engineType === "2d") {
      const m2 = this.project.config.engine?.mode2d;
      this.cam2D = {
        x: m2?.cameraPosition?.x || 0,
        y: m2?.cameraPosition?.y || 0,
        zoom: m2?.cameraZoom || 1
      };
    } else {
      this.cam3D = { yaw: 0.65, pitch: 0.45, distance: 14, target: { x: 0, y: 0.5, z: 0 } };
    }
  }

  _updateHudStatus() {
    if (!this.dom.modeBadge) return;
    const dim = this.project?.engineType?.toUpperCase() || "3D";
    if (this.isPlaying && !this.isPaused) {
      this.dom.modeBadge.textContent = `${dim} Playing`;
      this.dom.modeBadge.classList.add("is-playing");
    } else if (this.isPaused) {
      this.dom.modeBadge.textContent = `${dim} Paused`;
      this.dom.modeBadge.classList.remove("is-playing");
    } else {
      this.dom.modeBadge.textContent = `${dim} Edit`;
      this.dom.modeBadge.classList.remove("is-playing");
    }
  }

  _resizeCanvas() {
    if (!this.canvas || !this.container) return;
    const rect = this.container.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.floor(rect.width));
    this.canvas.height = Math.max(1, Math.floor(rect.height));
    this.renderFrame();
  }

  _bindEvents() {
    window.addEventListener("resize", this._boundResize);
    window.addEventListener("keydown", this._boundKeyDown);
    window.addEventListener("keyup", this._boundKeyUp);
    window.addEventListener("mousemove", this._boundWindowMouseMove);
    window.addEventListener("mouseup", this._boundWindowMouseUp);

    this.dom.btnGrid.addEventListener("click", () => {
      this.showGrid = !this.showGrid;
      this.dom.btnGrid.classList.toggle("active", this.showGrid);
      this.renderFrame();
    });

    this.dom.btnResetCam.addEventListener("click", () => {
      this._resetCamera();
      this.renderFrame();
    });

    this.canvas.addEventListener("mousedown", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this._inputState.mouse.down = true;
      this._inputState.mouse.x = e.clientX - rect.left;
      this._inputState.mouse.y = e.clientY - rect.top;

      this.pointerState = {
        button: e.button,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false
      };
    });

    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (this.project?.engineType === "2d") {
          const factor = e.deltaY < 0 ? 1.1 : 0.9;
          this.cam2D.zoom = Math.min(5, Math.max(0.2, this.cam2D.zoom * factor));
        } else {
          this.cam3D.distance = Math.min(80, Math.max(2.5, this.cam3D.distance * (e.deltaY < 0 ? 0.9 : 1.1)));
        }
        this.renderFrame();
      },
      { passive: false }
    );
  }

  _onWindowMouseMove(e) {
    if (this.canvas) {
      const rect = this.canvas.getBoundingClientRect();
      this._inputState.mouse.x = e.clientX - rect.left;
      this._inputState.mouse.y = e.clientY - rect.top;
    }

    if (!this.pointerState) return;
    const dx = e.clientX - this.pointerState.lastX;
    const dy = e.clientY - this.pointerState.lastY;
    if (Math.hypot(e.clientX - this.pointerState.startX, e.clientY - this.pointerState.startY) > 4) {
      this.pointerState.moved = true;
    }
    this.pointerState.lastX = e.clientX;
    this.pointerState.lastY = e.clientY;

    if (this.project?.engineType === "2d") {
      this.cam2D.x -= dx / this.cam2D.zoom;
      this.cam2D.y -= dy / this.cam2D.zoom;
    } else {
      this.cam3D.yaw -= dx * 0.008;
      this.cam3D.pitch = Math.min(1.45, Math.max(-1.45, this.cam3D.pitch + dy * 0.008));
    }
    this.renderFrame();
  }

  _onWindowMouseUp(e) {
    this._inputState.mouse.down = false;
    if (!this.pointerState) return;

    if (!this.pointerState.moved && this.pointerState.button === 0 && !this.isPlaying && this.canvas) {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Hit test front-to-back
      for (let i = this._screenHitBoxes.length - 1; i >= 0; i--) {
        const box = this._screenHitBoxes[i];
        if (px >= box.minX && px <= box.maxX && py >= box.minY && py <= box.maxY) {
          this.selectedObjectId = box.id;
          this.onSelectObject?.(box.id);
          this.renderFrame();
          break;
        }
      }
    }

    this.pointerState = null;
  }

  /* =========================================================================
   * Vector & Color Math Helpers
   * ========================================================================= */

  _normalize(v) {
    const len = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  }

  _cross(a, b) {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }

  _rotateEuler(v, rx, ry, rz) {
    let { x, y, z } = v;
    // Rotate X
    let y1 = y * Math.cos(rx) - z * Math.sin(rx);
    let z1 = y * Math.sin(rx) + z * Math.cos(rx);
    y = y1;
    z = z1;
    // Rotate Y
    let x2 = x * Math.cos(ry) + z * Math.sin(ry);
    let z2 = -x * Math.sin(ry) + z * Math.cos(ry);
    x = x2;
    z = z2;
    // Rotate Z
    let x3 = x * Math.cos(rz) - y * Math.sin(rz);
    let y3 = x * Math.sin(rz) + y * Math.cos(rz);
    return { x: x3, y: y3, z };
  }

  _shadeHex(hex, factor) {
    const clean = String(hex || "#2563eb").replace("#", "");
    if (clean.length !== 6) return hex;
    const r = Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
    const g = Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
    const b = Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
    return `rgb(${r}, ${g}, ${b})`;
  }
}

Viewport.STYLES = `
.glb-vp-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  user-select: none;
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

.glb-vp-hud-top {
  position: absolute;
  top: 10px;
  left: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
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
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
}

.glb-vp-pill.is-playing {
  background: #ecfdf5;
  border-color: #6ee7b7;
  color: #047857;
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
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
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

.glb-vp-hud-bottom {
  position: absolute;
  left: 12px;
  bottom: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid #e2e8f0;
  font-size: 11px;
  color: #64748b;
  pointer-events: none;
}
`;

export { Viewport };
