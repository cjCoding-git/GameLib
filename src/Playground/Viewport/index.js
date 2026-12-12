import { BlockTypes } from "../Blocks/BlockTypes/index.js";
import { GraphCompiler } from "../Blocks/GraphCompiler.js";

const ICONS = {
  resetCam: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  grid: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`
};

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

    // Active GameLib runtime instance & canvas
    this.runtimeCanvas = null;
    this.gameInstance = null;
    this._rafId = null;
    this._lastTime = 0;
    this._compiledScripts = [];
    this._telemetryLastSent = new Map();

    this._boundResize = this.resize.bind(this);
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
        <!-- Edit-mode HUD (automatically hidden while game is playing) -->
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

        <!-- Clean Game Runtime Host (shown during Play / Pause) -->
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
      this.runtimeCanvas.style.width = `${Math.floor(targetW * scale)}px`;
      this.runtimeCanvas.style.height = `${Math.floor(targetH * scale)}px`;
    }

    if (!this.isPlaying) {
      this.renderEditPreview();
    }
  }

  /* =========================================================================
   * Scene Sync (Edit Mode)
   * ========================================================================= */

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
   * Play / Pause / Stop — Hands Canvas Directly to GameLib
   * ========================================================================= */

  async play() {
    if (!this.project || !this.dom.gameStage) return;

    if (this.isPlaying && this.isPaused) {
      this.isPaused = false;
      this.gameInstance?.resume?.();
      this._startLoop();
      return;
    }

    this.stop();
    this.isPlaying = true;
    this.isPaused = false;

    // Hide edit HUD & edit preview, reveal clean game viewport canvas
    this.dom.editHud.hidden = true;
    this.editCanvas.hidden = true;
    this.dom.gameStage.hidden = false;
    this.dom.gameStage.innerHTML = "";

    const vpCfg = this.project.config.viewport || {};
    const canvas = document.createElement("canvas");
    canvas.className = "glb-vp-runtime-canvas";
    canvas.width = vpCfg.width || 1280;
    canvas.height = vpCfg.height || 720;
    canvas.tabIndex = 0;
    this.dom.gameStage.appendChild(canvas);
    this.runtimeCanvas = canvas;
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
  }

  stop() {
    cancelAnimationFrame(this._rafId);
    this.isPlaying = false;
    this.isPaused = false;
    this._compiledScripts = [];

    if (this.gameInstance) {
      this.gameInstance.stop?.();
      this.gameInstance.destroy?.();
      this.gameInstance = null;
    }

    if (this.dom.gameStage) {
      this.dom.gameStage.innerHTML = "";
      this.dom.gameStage.hidden = true;
    }
    this.runtimeCanvas = null;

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
      ...BlockTypes.normalizeBlocks(is2D ? BlockTypes.GameLib2DBlocks : BlockTypes.GameLib3DBlocks)
    ];
    const defMap = new Map(defs.map((d) => [d.typeId, d]));

    for (const ws of this.project.codeBlocks) {
      const graph = ws.state?.graph || { nodes: ws.blocks || [], links: [] };
      try {
        const res = GraphCompiler.compileJS(graph, defMap, { instrumentTelemetry: true });
        if (res.code && res.code.trim()) {
          this._compiledScripts.push({
            id: ws.id,
            name: ws.name,
            targetObjectId: ws.targetObjectId || null,
            code: res.code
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
          code: sc.source
        });
      }
    }
  }

  async _bootGameLibRuntime(canvas) {
    const is2D = this.project.engineType === "2d";
    const scene = this.project.getActiveScene();
    const EngineNS = is2D ? globalThis.GameLib2D : globalThis.GameLib3D;

    // Instantiate GameLib engine on the runtime canvas if exposed by GameLib.min.js
    if (EngineNS) {
      const EngineCtor = EngineNS.Engine || EngineNS.Game || EngineNS.Renderer || EngineNS.Scene;
      if (typeof EngineCtor === "function") {
        try {
          this.gameInstance = new EngineCtor({
            canvas,
            project: this.project.toJSON(),
            scene,
            config: this.project.config
          });
          await this.gameInstance.init?.();
          this.gameInstance.start?.();
        } catch (err) {
          this.onLog?.(`GameLib runtime init error: ${err.message}`, "error");
        }
      }
    }

    // Bind compiled visual blocks & JS scripts to the game context
    const ctx = canvas.getContext(is2D ? "2d" : "webgl2") || canvas.getContext("webgl") || canvas.getContext("2d");
    this._runtimeContext = {
      canvas,
      ctx,
      engine: this.gameInstance,
      project: this.project,
      scene: structuredClone(scene),
      log: (msg) => this.onLog?.(String(msg), "info")
    };

    for (const script of this._compiledScripts) {
      const emitTelemetry = (nodeId, pinId, val) => {
        const key = `${script.id}:${nodeId}:${pinId}`;
        const now = performance.now();
        if (now - (this._telemetryLastSent.get(key) || 0) < 50) return;
        this._telemetryLastSent.set(key, now);
        this.onTelemetry?.(script.id, nodeId, pinId, val);
      };

      try {
        const fn = new Function(
          "game",
          "canvas",
          "ctx",
          "scene",
          "__telemetry",
          `"use strict";\n${script.code}`
        );
        script.fn = fn;
        fn(this.gameInstance, canvas, ctx, this._runtimeContext.scene, emitTelemetry);
      } catch (err) {
        this.onLog?.(`Runtime error in "${script.name}": ${err.message}`, "error");
      }
    }
  }

  _startLoop() {
    this._lastTime = performance.now();
    const step = (now) => {
      if (!this.isPlaying || this.isPaused) return;
      const dt = Math.min(0.05, (now - this._lastTime) / 1000);
      this._lastTime = now;

      if (this.gameInstance?.update) {
        this.gameInstance.update(dt);
      }
      if (this.gameInstance?.render) {
        this.gameInstance.render();
      }

      this._rafId = requestAnimationFrame(step);
    };
    cancelAnimationFrame(this._rafId);
    this._rafId = requestAnimationFrame(step);
  }

  /* =========================================================================
   * Edit-Mode Scene Preview Canvas
   * ========================================================================= */

  renderEditPreview() {
    if (!this.editCanvas || !this.editCtx || !this.project) return;
    const width = this.editCanvas.width;
    const height = this.editCanvas.height;
    const ctx = this.editCtx;
    const scene = this.project.getActiveScene();

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this.project.config.viewport?.backgroundColor || "#f8fafc";
    ctx.fillRect(0, 0, width, height);

    const { x: camX, y: camY, zoom } = this.cam2D;
    ctx.save();
    ctx.translate(width / 2 - camX * zoom, height / 2 - camY * zoom);
    ctx.scale(zoom, zoom);

    if (this.showGrid) {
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

    this._screenHitBoxes = [];
    const is2D = this.project.engineType === "2d";

    for (const obj of scene?.objects || []) {
      if (obj.visible === false) continue;
      const pos = obj.transform?.position || { x: 0, y: 0, z: 0 };
      const scl = obj.transform?.scale || { x: 1, y: 1, z: 1 };
      const px = is2D ? pos.x || 0 : (pos.x || 0) * 44;
      const py = is2D ? pos.y || 0 : (pos.z || 0) * 44 - (pos.y || 0) * 18;
      const w = is2D ? (obj.appearance?.width || 64) * (scl.x ?? 1) : (scl.x || 1) * 44;
      const h = is2D
        ? (obj.appearance?.height || 64) * (scl.y ?? 1)
        : (obj.primitive === "plane" ? scl.y || 1 : scl.z || scl.y || 1) * 44;

      const color = obj.appearance?.color || "#2563eb";
      const isSelected = obj.id === this.selectedObjectId;
      const shape = is2D ? "box" : obj.primitive || "box";

      this._drawPreviewShape(ctx, shape, px, py, w, h, color, isSelected, zoom);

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

      // Specular & equator detail so sphere reads clearly as 3D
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
      const hw = Math.abs(w) / 2;
      const hh = Math.abs(h) / 2;
      ctx.beginPath();
      ctx.roundRect(px - hw, py - hh, Math.abs(w), Math.abs(h), r);
      ctx.fill();
      ctx.stroke();
    } else if (shape === "plane") {
      ctx.globalAlpha = 0.72;
      ctx.fillRect(px - w / 2, py - h / 2, w, h);
      ctx.globalAlpha = 1;
      ctx.strokeRect(px - w / 2, py - h / 2, w, h);
    } else {
      // Cube / Box / 2D Sprite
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
