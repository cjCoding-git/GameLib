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

    this.runtimeCanvas = null;
    this.gameInstance = null;
    this.gameRuntime = null;
    this._rafId = null;
    this._lastTime = 0;
    this._elapsedTime = 0;
    this._compiledScripts = [];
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
      this.runtimeCanvas.style.width = `${Math.floor(targetW * scale)}px`;
      this.runtimeCanvas.style.height = `${Math.floor(targetH * scale)}px`;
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
    this._inputState.keysDown.clear();
    this._inputState.keysPressed.clear();

    if (this.gameInstance) {
      this.gameInstance.stop?.();
      this.gameInstance.destroy?.();
      this.gameInstance = null;
    }
    this.gameRuntime = null;
    delete globalThis.game;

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
            code: res.code,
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

  async _bootGameLibRuntime(canvas) {
    const is2D = this.project.engineType === "2d";
    const rawScene = this.project.getActiveScene();
    const runtimeScene = structuredClone(rawScene);

    // Initialize runtime physics state from configured initialVelocity
    for (const obj of runtimeScene.objects || []) {
      const iv = obj.physics?.initialVelocity || { x: 0, y: 0, z: 0 };
      obj._vel = { x: Number(iv.x) || 0, y: Number(iv.y) || 0, z: Number(iv.z) || 0 };
    }

    // Resolve native GameLib namespace if available
    const GL = globalThis.GameLib || (is2D ? globalThis.GameLib2D : globalThis.GameLib3D) || null;
    if (GL) {
      const EngineCtor = GL.Engine || GL.Game || GL.Game2D || GL.Game3D || GL.Renderer || GL.Scene;
      if (typeof EngineCtor === "function") {
        try {
          this.gameInstance = new EngineCtor({
            canvas,
            project: this.project.toJSON(),
            scene: runtimeScene,
            config: this.project.config
          });
          await this.gameInstance.init?.();
          this.gameInstance.start?.();
        } catch (err) {
          this.onLog?.(`GameLib init notice: ${err.message}`, "warn");
        }
      }
    }

    // Unified, non-null game runtime facade (prevents null.stopLoading() and exposes tick hooks)
    const listeners = new Map();
    const native = this.gameInstance;
    const gameRuntime = {
      native,
      canvas,
      scene: runtimeScene,
      objects: runtimeScene.objects,
      input: this._inputState,
      isLoading: false,
      dt: 0,
      time: 0,
      stopLoading: () => {
        gameRuntime.isLoading = false;
        native?.stopLoading?.();
        native?.loader?.stopLoading?.();
        GL?.stopLoading?.();
      },
      startLoading: () => {
        gameRuntime.isLoading = true;
        native?.startLoading?.();
        native?.loader?.startLoading?.();
      },
      on: (eventName, handler) => {
        if (typeof handler !== "function") return;
        if (!listeners.has(eventName)) listeners.set(eventName, []);
        listeners.get(eventName).push(handler);
      },
      onUpdate: (handler) => gameRuntime.on("tick", handler),
      onTick: (handler) => gameRuntime.on("tick", handler),
      off: (eventName, handler) => {
        const arr = listeners.get(eventName);
        if (!arr) return;
        listeners.set(
          eventName,
          arr.filter((fn) => fn !== handler)
        );
      },
      emit: (eventName, ...args) => {
        for (const fn of listeners.get(eventName) || []) {
          fn(...args);
        }
      },
      getObject: (idOrName) =>
        runtimeScene.objects.find((o) => o.id === idOrName || o.name === idOrName) || null,
      log: (msg) => this.onLog?.(String(msg), "info")
    };

    runtimeScene.game = gameRuntime;
    runtimeScene.stopLoading = gameRuntime.stopLoading;
    this.gameRuntime = gameRuntime;
    globalThis.game = gameRuntime;

    const ctx = canvas.getContext("2d");
    this._runtimeCtx = ctx;

    for (const script of this._compiledScripts) {
      const targetObj = script.targetObjectId
        ? runtimeScene.objects.find((o) => o.id === script.targetObjectId) || null
        : null;

      const emitTelemetry = (nodeId, pinId, val) => {
        const key = `${script.id}:${nodeId}:${pinId}`;
        const now = performance.now();
        if (now - (this._telemetryLastSent.get(key) || 0) < 50) return;
        this._telemetryLastSent.set(key, now);
        this.onTelemetry?.(script.id, nodeId, pinId, val);
      };

      try {
        // Wrap compiled code so optional `onTick` / `onUpdate` functions are captured cleanly
        const factory = new Function(
          "game",
          "self",
          "canvas",
          "ctx",
          "scene",
          "input",
          "__telemetry",
          `"use strict";\n${script.code}\nreturn { onTick: typeof onTick === "function" ? onTick : (typeof onUpdate === "function" ? onUpdate : null) };`
        );
        const exportsObj = factory(
          gameRuntime,
          targetObj,
          canvas,
          ctx,
          runtimeScene,
          this._inputState,
          emitTelemetry
        );
        if (typeof exportsObj?.onTick === "function") {
          script.tickFn = exportsObj.onTick;
        }
      } catch (err) {
        this.onLog?.(`Runtime error in "${script.name}": ${err.message}`, "error");
      }
    }

    gameRuntime.emit("start", gameRuntime);
  }

  _startLoop() {
    this._lastTime = performance.now();
    const step = (now) => {
      if (!this.isPlaying || this.isPaused) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this._elapsedTime += dt;

      if (this.gameRuntime) {
        this.gameRuntime.dt = dt;
        this.gameRuntime.time = this._elapsedTime;
      }

      // 1. Step physics simulation using configured per-object & world physics properties
      this._stepRuntimePhysics(dt);

      // 2. Run per-tick logic graph callbacks & script onTick hooks
      try {
        this.gameRuntime?.emit("tick", dt, this._elapsedTime);
        for (const script of this._compiledScripts) {
          if (script.tickFn) {
            script.tickFn(dt, this._elapsedTime, this.gameRuntime);
          }
        }
      } catch (err) {
        this.onLog?.(`Tick runtime error: ${err.message}`, "error");
        this.pause();
        return;
      }

      // 3. Render frame (delegate to native GameLib if it renders, else render runtime scene)
      if (this.gameInstance?.update) this.gameInstance.update(dt);
      if (this.gameInstance?.render) {
        this.gameInstance.render();
      } else if (this.runtimeCanvas && this._runtimeCtx && this.gameRuntime) {
        this._renderSceneToCanvas(
          this._runtimeCtx,
          this.runtimeCanvas.width,
          this.runtimeCanvas.height,
          this.gameRuntime.scene,
          false
        );
      }

      this._inputState.keysPressed.clear();
      this._rafId = requestAnimationFrame(step);
    };

    cancelAnimationFrame(this._rafId);
    this._rafId = requestAnimationFrame(step);
  }

  _stepRuntimePhysics(dt) {
    if (!this.project?.config?.physics?.enabled || !this.gameRuntime?.scene) return;
    const is2D = this.project.engineType === "2d";
    const physCfg = this.project.config.physics;
    const grav = physCfg.gravity || { x: 0, y: is2D ? 9.81 : -9.81, z: 0 };

    for (const obj of this.gameRuntime.scene.objects || []) {
      const p = obj.physics;
      if (!p?.enabled || p.bodyType !== "dynamic") continue;
      if (!obj._vel) obj._vel = { x: 0, y: 0, z: 0 };

      const gScale = Number(p.gravityScale ?? 1);
      const damp = Math.max(0, 1 - (Number(p.linearDamping ?? 0.05) * dt));
      const rest = Math.min(1, Math.max(0, Number(p.restitution ?? 0.2)));

      obj._vel.x = (obj._vel.x + (grav.x || 0) * gScale * dt * (is2D ? 30 : 1)) * damp;
      obj._vel.y = (obj._vel.y + (grav.y || 0) * gScale * dt * (is2D ? 30 : 1)) * damp;
      obj.transform.position.x += obj._vel.x * dt;
      obj.transform.position.y += obj._vel.y * dt;

      if (!is2D) {
        obj._vel.z = (obj._vel.z + (grav.z || 0) * gScale * dt) * damp;
        obj.transform.position.z += obj._vel.z * dt;

        // Ground plane bounce/friction at y = 0.5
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

  /* =========================================================================
   * Scene Canvas Renderer (Edit Preview + Runtime Fallback)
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

    // Apply ambient/point light glow pass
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

    // Render scene objects & light gizmos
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
      const shape = is2D ? "box" : obj.primitive || "box";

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

    // Sun rays around bulb icon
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
