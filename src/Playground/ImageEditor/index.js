import { CustomSelect } from "../MainUI/CustomSelect.js";

const ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  upload: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  download: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  undo: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`,
  redo: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>`,
  pencil: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>`,
  brush: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg>`,
  eraser: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20H7L3 16c-.8-.8-.8-2 0-2.8L13.4 2.8c.8-.8 2-.8 2.8 0L21 7.6c.8.8.8 2 0 2.8L11.4 20"/></svg>`,
  fill: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 11l-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11z"/><path d="M5 2l5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4z"/></svg>`,
  eyedropper: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22l1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="M15 6l3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4z"/></svg>`,
  line: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="5" y1="19" x2="19" y2="5"/></svg>`,
  rect: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>`,
  circle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>`,
  flipH: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  rotate: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  grid: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="1"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`
};

const PALETTE_SWATCHES = [
  "#000000", "#ffffff", "#64748b", "#cbd5e1",
  "#dc2626", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#2563eb", "#7c3aed", "#ec4899"
];

const SIZE_PRESETS = [
  { label: "16 × 16", w: 16, h: 16 },
  { label: "32 × 32", w: 32, h: 32 },
  { label: "64 × 64", w: 64, h: 64 },
  { label: "128 × 128", w: 128, h: 128 },
  { label: "256 × 256", w: 256, h: 256 },
  { label: "512 × 512", w: 512, h: 512 }
];

const TOOLS = [
  { id: "pencil", label: "Pixel Pencil (P)", key: "p", icon: ICONS.pencil },
  { id: "brush", label: "Smooth Brush (B)", key: "b", icon: ICONS.brush },
  { id: "eraser", label: "Eraser (E)", key: "e", icon: ICONS.eraser },
  { id: "fill", label: "Bucket Fill (G)", key: "g", icon: ICONS.fill },
  { id: "eyedropper", label: "Eyedropper (I)", key: "i", icon: ICONS.eyedropper },
  { id: "line", label: "Line (L)", key: "l", icon: ICONS.line },
  { id: "rect", label: "Rectangle (R)", key: "r", icon: ICONS.rect },
  { id: "circle", label: "Ellipse (O)", key: "o", icon: ICONS.circle }
];

function canvasToBlobSync(canvas, mimeType = "image/png") {
  const dataUrl = canvas.toDataURL(mimeType);
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)?.[1] || mimeType;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function hexToRgba(hex, alpha = 1) {
  const clean = String(hex || "#000000").replace("#", "");
  const full = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean.padEnd(6, "0");
  const num = parseInt(full.slice(0, 6), 16) || 0;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
    a: Math.round(Math.max(0, Math.min(1, alpha)) * 255)
  };
}

function rgbaToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function isImageAsset(asset) {
  if (!asset) return false;
  if (asset.category === "texture" || asset.category === "image") return true;
  if (typeof asset.mimeType === "string" && asset.mimeType.startsWith("image/")) return true;
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(asset.name || "");
}

class ImageEditor {
  static async init() {
    return true;
  }

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-image-editor-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-image-editor-styles";
    style.textContent = ImageEditor.STYLES;
    document.head.appendChild(style);
  }

  static createBlankPngBlob(width = 64, height = 64) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(width));
    c.height = Math.max(1, Math.round(height));
    return canvasToBlobSync(c, "image/png");
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.activeAssetId =
      options.resource && ["asset", "texture", "image"].includes(options.resource.kind)
        ? options.resource.id
        : null;
    this.onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.onSave = typeof options.onSave === "function" ? options.onSave : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;

    // Tool & brush state
    this.tool = "pencil";
    this.primaryColor = "#2563eb";
    this.secondaryColor = "#ffffff";
    this.opacity = 1;
    this.brushSize = 2;
    this.fillShapes = false;
    this.tolerance = 16;
    this.showPixelGrid = true;

    // Viewport camera state
    this.zoom = 6;
    this.pan = { x: 0, y: 0 };
    this.spacePressed = false;
    this.panDrag = null;
    this.drawState = null;

    // Offscreen backing canvas & undo/redo history
    this.canvas = document.createElement("canvas");
    this.canvas.width = 64;
    this.canvas.height = 64;
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });

    this.previewCanvas = document.createElement("canvas");
    this.previewCanvas.width = 64;
    this.previewCanvas.height = 64;
    this.previewCtx = this.previewCanvas.getContext("2d");

    this.undoStack = [];
    this.redoStack = [];
    this._hasLoadedAsset = false;
    this._dirtyCanvas = false;
    this._loadToken = 0;

    this.container = null;
    this.dom = {};
    this._resizeObserver = null;

    this._boundWindowMouseMove = this._onWindowMouseMove.bind(this);
    this._boundWindowMouseUp = this._onWindowMouseUp.bind(this);
    this._boundWindowKeyDown = this._onWindowKeyDown.bind(this);
    this._boundWindowKeyUp = this._onWindowKeyUp.bind(this);
  }

  async mount(container) {
    if (!container) return this;
    ImageEditor.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-img-root">
        <div class="glb-img-bar">
          <div class="glb-img-bar-group">
            <label class="glb-img-label">Asset</label>
            <select class="glb-img-select" data-ref="assetSelect" aria-label="Image Resource"></select>
            <input type="text" class="glb-img-input" data-ref="assetName" aria-label="Asset File Name" spellcheck="false" />
            <select class="glb-img-select" data-ref="newSizeSelect" aria-label="New Canvas Size">
              ${SIZE_PRESETS.map((p) => `<option value="${p.w}x${p.h}" ${p.w === 64 ? "selected" : ""}>${p.label}</option>`).join("")}
            </select>
            <button type="button" class="glb-img-btn" data-ref="btnNewAsset" title="Create New Image Resource">
              ${ICONS.plus}
              <span>New</span>
            </button>
            <button type="button" class="glb-img-btn" data-ref="btnImport" title="Import Image File">
              ${ICONS.upload}
              <span>Import</span>
            </button>
            <input type="file" accept="image/*" data-ref="fileInput" hidden />
            <button type="button" class="glb-img-btn" data-ref="btnExport" title="Download PNG">
              ${ICONS.download}
            </button>
            <button type="button" class="glb-img-btn glb-img-btn-danger" data-ref="btnDeleteAsset" title="Delete Image Resource">
              ${ICONS.trash}
            </button>
          </div>

          <div class="glb-img-bar-group">
            <button type="button" class="glb-img-btn" data-ref="btnUndo" title="Undo (Ctrl+Z)">${ICONS.undo}</button>
            <button type="button" class="glb-img-btn" data-ref="btnRedo" title="Redo (Ctrl+Y)">${ICONS.redo}</button>
            <span class="glb-img-sep"></span>
            <button type="button" class="glb-img-btn" data-ref="btnFlipH" title="Flip Horizontal">${ICONS.flipH}</button>
            <button type="button" class="glb-img-btn" data-ref="btnRotate" title="Rotate 90° CW">${ICONS.rotate}</button>
            <button type="button" class="glb-img-btn" data-ref="btnClear" title="Clear Canvas">Clear</button>
          </div>
        </div>

        <div class="glb-img-subbar">
          <div class="glb-img-bar-group">
            <label class="glb-img-label">Size</label>
            <input type="range" min="1" max="32" value="2" data-ref="brushSizeRange" />
            <span class="glb-img-val" data-ref="brushSizeLabel">2px</span>

            <span class="glb-img-sep"></span>
            <label class="glb-img-label">Opacity</label>
            <input type="range" min="5" max="100" value="100" data-ref="opacityRange" />
            <span class="glb-img-val" data-ref="opacityLabel">100%</span>

            <span class="glb-img-sep"></span>
            <label class="glb-img-check">
              <input type="checkbox" data-ref="fillShapeCheck" />
              <span>Fill Shapes</span>
            </label>
          </div>

          <div class="glb-img-bar-group">
            <label class="glb-img-label">Canvas</label>
            <input type="number" min="1" max="2048" class="glb-img-num" data-ref="resizeW" aria-label="Canvas Width" />
            <span class="glb-img-label">×</span>
            <input type="number" min="1" max="2048" class="glb-img-num" data-ref="resizeH" aria-label="Canvas Height" />
            <button type="button" class="glb-img-btn" data-ref="btnApplyResize">Resize</button>
            <span class="glb-img-sep"></span>
            <button type="button" class="glb-img-btn active" data-ref="btnToggleGrid" title="Toggle Pixel Grid">
              ${ICONS.grid}
            </button>
          </div>
        </div>

        <div class="glb-img-body">
          <aside class="glb-img-toolbox">
            <div class="glb-img-tools" data-ref="toolButtons">
              ${TOOLS.map(
                (t) => `
                <button type="button" class="glb-img-tool-btn ${t.id === this.tool ? "active" : ""}" data-tool="${t.id}" title="${t.label}">
                  ${t.icon}
                </button>
              `
              ).join("")}
            </div>

            <div class="glb-img-colors">
              <div class="glb-img-color-stack" title="Click swap button to switch Primary/Secondary colors">
                <input type="color" class="glb-img-swatch-sec" data-ref="secColorInput" value="${this.secondaryColor}" aria-label="Secondary Color" />
                <input type="color" class="glb-img-swatch-pri" data-ref="priColorInput" value="${this.primaryColor}" aria-label="Primary Color" />
              </div>
              <button type="button" class="glb-img-swap-btn" data-ref="btnSwapColors" title="Swap Colors (X)">⇄</button>
              <input type="text" class="glb-img-hex" data-ref="hexInput" value="${this.primaryColor}" maxlength="7" aria-label="Hex Color" />

              <div class="glb-img-palette" data-ref="paletteGrid">
                ${PALETTE_SWATCHES.map(
                  (c) => `<button type="button" class="glb-img-pal-dot" data-color="${c}" style="background:${c}" title="${c}"></button>`
                ).join("")}
              </div>
            </div>
          </aside>

          <div class="glb-img-stage" data-ref="stage">
            <div class="glb-img-canvas-frame" data-ref="canvasFrame">
              <div class="glb-img-checker" data-ref="checker"></div>
              <canvas class="glb-img-display" data-ref="displayCanvas"></canvas>
              <canvas class="glb-img-overlay" data-ref="overlayCanvas"></canvas>
            </div>

            <div class="glb-img-hud">
              <span data-ref="hudCoords">0, 0</span>
              <span class="glb-img-sep"></span>
              <span data-ref="hudDims">64 × 64 px</span>
              <span class="glb-img-sep"></span>
              <button type="button" class="glb-img-hud-btn" data-ref="btnZoomOut">−</button>
              <span data-ref="hudZoom">600%</span>
              <button type="button" class="glb-img-hud-btn" data-ref="btnZoomIn">+</button>
              <button type="button" class="glb-img-hud-btn" data-ref="btnZoomFit">Fit</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    CustomSelect.enhanceAll(this.container);
    this._bindEvents();

    if (typeof ResizeObserver === "function") {
      this._resizeObserver = new ResizeObserver(() => this._renderViewport());
      this._resizeObserver.observe(this.dom.stage);
    }

    await this._ensureAssetSelected();
    await this._loadActiveAsset();
    this._renderToolbar();
    return this;
  }

  destroy() {
    this.flush();
    this._hasLoadedAsset = false;
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;

    window.removeEventListener("mousemove", this._boundWindowMouseMove);
    window.removeEventListener("mouseup", this._boundWindowMouseUp);
    window.removeEventListener("keydown", this._boundWindowKeyDown);
    window.removeEventListener("keyup", this._boundWindowKeyUp);

    this.dom.assetSelect?._customSelect?.destroy();
    this.dom.newSizeSelect?._customSelect?.destroy();

    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  async setResource(resource) {
    if (!resource || !["asset", "texture", "image"].includes(resource.kind)) return;
    if (this.activeAssetId === resource.id) return;
    this.flush();
    this.activeAssetId = resource.id;
    await this._loadActiveAsset();
    this._renderToolbar();
  }

  refresh() {
    this._renderToolbar();
    this._renderViewport();
  }

  setRunning(running) {
    if (running) {
      this.flush();
    }
  }

  flush() {
    if (!this._hasLoadedAsset || !this._dirtyCanvas) return;
    const asset = this._getActiveAsset();
    if (!asset || !this.project) return;

    const blob = canvasToBlobSync(this.canvas, "image/png");
    this.project.addAsset({
      id: asset.id,
      name: asset.name,
      blob,
      category: asset.category || "texture",
      mimeType: "image/png",
      meta: {
        ...(asset.meta || {}),
        width: this.canvas.width,
        height: this.canvas.height
      }
    });
    this._dirtyCanvas = false;
  }

  /* =========================================================================
   * Project Asset Management
   * ========================================================================= */

  _getImageAssets() {
    if (!this.project || !Array.isArray(this.project.assets)) return [];
    return this.project.assets.filter(isImageAsset);
  }

  _getActiveAsset() {
    if (!this.project || !this.activeAssetId) return null;
    return this._getImageAssets().find((a) => a.id === this.activeAssetId) || null;
  }

  async _ensureAssetSelected() {
    if (!this.project) return;
    const images = this._getImageAssets();
    if (images.length === 0) {
      const blob = ImageEditor.createBlankPngBlob(64, 64);
      const created = this.project.addAsset({
        name: "texture_1.png",
        blob,
        category: "texture",
        mimeType: "image/png",
        meta: { width: 64, height: 64 }
      });
      this.activeAssetId = created.id;
      this.onChange?.();
      return;
    }
    if (!images.some((a) => a.id === this.activeAssetId)) {
      this.activeAssetId = images[0].id;
    }
  }

  async _loadActiveAsset() {
    const asset = this._getActiveAsset();
    if (!asset || !this.project) return;

    const token = ++this._loadToken;
    this._hasLoadedAsset = false;
    this._dirtyCanvas = false;
    this.undoStack = [];
    this.redoStack = [];

    const blob = await this.project.getAssetBlob(asset.id);
    if (token !== this._loadToken || !this.container) return;

    if (blob instanceof Blob && blob.size > 0) {
      await new Promise((resolve) => {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          if (token === this._loadToken) {
            const w = img.naturalWidth || asset.meta?.width || 64;
            const h = img.naturalHeight || asset.meta?.height || 64;
            this._setCanvasSize(w, h, false);
            this.ctx.clearRect(0, 0, w, h);
            this.ctx.drawImage(img, 0, 0);
          }
          resolve();
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          const w = asset.meta?.width || 64;
          const h = asset.meta?.height || 64;
          this._setCanvasSize(w, h, false);
          this.ctx.clearRect(0, 0, w, h);
          resolve();
        };
        img.src = url;
      });
    } else {
      const w = asset.meta?.width || 64;
      const h = asset.meta?.height || 64;
      this._setCanvasSize(w, h, false);
      this.ctx.clearRect(0, 0, w, h);
    }

    if (token !== this._loadToken || !this.container) return;
    this._pushUndoSnapshot(true);
    this._hasLoadedAsset = true;
    this._fitToStage();
    this._renderViewport();
  }

  _setCanvasSize(width, height, preserveContent = true) {
    const w = Math.max(1, Math.min(2048, Math.round(width)));
    const h = Math.max(1, Math.min(2048, Math.round(height)));

    let prev = null;
    if (preserveContent && this.canvas.width > 0 && this.canvas.height > 0) {
      prev = document.createElement("canvas");
      prev.width = this.canvas.width;
      prev.height = this.canvas.height;
      prev.getContext("2d").drawImage(this.canvas, 0, 0);
    }

    this.canvas.width = w;
    this.canvas.height = h;
    this.previewCanvas.width = w;
    this.previewCanvas.height = h;
    this.ctx.imageSmoothingEnabled = false;
    this.previewCtx.imageSmoothingEnabled = false;

    if (prev) {
      this.ctx.clearRect(0, 0, w, h);
      this.ctx.drawImage(prev, 0, 0);
    }

    if (this.dom.resizeW) this.dom.resizeW.value = String(w);
    if (this.dom.resizeH) this.dom.resizeH.value = String(h);
    if (this.dom.hudDims) this.dom.hudDims.textContent = `${w} × ${h} px`;
  }

  _markCanvasEdited() {
    this._dirtyCanvas = true;
    this.flush();
    this.onChange?.();
    this._renderToolbar();
  }

  /* =========================================================================
   * History (Undo / Redo)
   * ========================================================================= */

  _pushUndoSnapshot(clearHistory = false) {
    if (clearHistory) {
      this.undoStack = [];
      this.redoStack = [];
    }
    const snap = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    this.undoStack.push(snap);
    if (this.undoStack.length > 30) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  undo() {
    if (this.undoStack.length <= 1) return;
    const current = this.undoStack.pop();
    this.redoStack.push(current);
    const prev = this.undoStack[this.undoStack.length - 1];
    this._setCanvasSize(prev.width, prev.height, false);
    this.ctx.putImageData(prev, 0, 0);
    this._markCanvasEdited();
    this._renderViewport();
  }

  redo() {
    if (this.redoStack.length === 0) return;
    const next = this.redoStack.pop();
    this.undoStack.push(next);
    this._setCanvasSize(next.width, next.height, false);
    this.ctx.putImageData(next, 0, 0);
    this._markCanvasEdited();
    this._renderViewport();
  }

  /* =========================================================================
   * Drawing Operations
   * ========================================================================= */

  _screenToPixel(clientX, clientY) {
    const rect = this.dom.displayCanvas.getBoundingClientRect();
    const px = Math.floor(((clientX - rect.left) / rect.width) * this.canvas.width);
    const py = Math.floor(((clientY - rect.top) / rect.height) * this.canvas.height);
    return {
      x: Math.max(0, Math.min(this.canvas.width - 1, px)),
      y: Math.max(0, Math.min(this.canvas.height - 1, py)),
      rawX: px,
      rawY: py
    };
  }

  _drawPixelStamp(targetCtx, x, y, erase = false) {
    const size = Math.max(1, this.brushSize);
    const offset = Math.floor(size / 2);
    const rx = Math.round(x) - offset;
    const ry = Math.round(y) - offset;

    if (erase) {
      targetCtx.clearRect(rx, ry, size, size);
      return;
    }

    targetCtx.save();
    targetCtx.globalAlpha = this.opacity;
    targetCtx.fillStyle = this.primaryColor;
    targetCtx.fillRect(rx, ry, size, size);
    targetCtx.restore();
  }

  _drawPixelLine(targetCtx, x0, y0, x1, y1, erase = false) {
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const dx = Math.abs(tx - cx);
    const dy = Math.abs(ty - cy);
    const sx = cx < tx ? 1 : -1;
    const sy = cy < ty ? 1 : -1;
    let err = dx - dy;

    while (true) {
      this._drawPixelStamp(targetCtx, cx, cy, erase);
      if (cx === tx && cy === ty) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
  }

  _drawSmoothStroke(targetCtx, x0, y0, x1, y1, erase = false) {
    targetCtx.save();
    targetCtx.lineCap = "round";
    targetCtx.lineJoin = "round";
    targetCtx.lineWidth = this.brushSize;
    if (erase) {
      targetCtx.globalCompositeOperation = "destination-out";
      targetCtx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      targetCtx.globalAlpha = this.opacity;
      targetCtx.strokeStyle = this.primaryColor;
    }
    targetCtx.beginPath();
    targetCtx.moveTo(x0 + 0.5, y0 + 0.5);
    targetCtx.lineTo(x1 + 0.5, y1 + 0.5);
    targetCtx.stroke();
    targetCtx.restore();
  }

  _renderShapeToContext(targetCtx, tool, x0, y0, x1, y1, constrain = false) {
    let ex = x1;
    let ey = y1;
    if (constrain) {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const side = Math.max(Math.abs(dx), Math.abs(dy));
      ex = x0 + Math.sign(dx || 1) * side;
      ey = y0 + Math.sign(dy || 1) * side;
    }

    targetCtx.save();
    targetCtx.globalAlpha = this.opacity;
    targetCtx.fillStyle = this.primaryColor;
    targetCtx.strokeStyle = this.primaryColor;
    targetCtx.lineWidth = Math.max(1, this.brushSize);

    if (tool === "line") {
      this._drawPixelLine(targetCtx, x0, y0, ex, ey, false);
    } else if (tool === "rect") {
      const left = Math.min(x0, ex);
      const top = Math.min(y0, ey);
      const w = Math.abs(ex - x0) + 1;
      const h = Math.abs(ey - y0) + 1;
      if (this.fillShapes) {
        targetCtx.fillRect(left, top, w, h);
      } else {
        targetCtx.strokeRect(left + 0.5, top + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));
      }
    } else if (tool === "circle") {
      const cx = (x0 + ex) / 2 + 0.5;
      const cy = (y0 + ey) / 2 + 0.5;
      const rx = Math.abs(ex - x0) / 2;
      const ry = Math.abs(ey - y0) / 2;
      targetCtx.beginPath();
      targetCtx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
      if (this.fillShapes) {
        targetCtx.fill();
      } else {
        targetCtx.stroke();
      }
    }
    targetCtx.restore();
  }

  _floodFill(startX, startY) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (startX < 0 || startY < 0 || startX >= w || startY >= h) return;

    const imgData = this.ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const idx0 = (startY * w + startX) * 4;
    const sr = data[idx0];
    const sg = data[idx0 + 1];
    const sb = data[idx0 + 2];
    const sa = data[idx0 + 3];

    const fill = hexToRgba(this.primaryColor, this.opacity);
    if (sr === fill.r && sg === fill.g && sb === fill.b && sa === fill.a) return;

    const tol = this.tolerance;
    const matches = (idx) =>
      Math.abs(data[idx] - sr) <= tol &&
      Math.abs(data[idx + 1] - sg) <= tol &&
      Math.abs(data[idx + 2] - sb) <= tol &&
      Math.abs(data[idx + 3] - sa) <= tol;

    const visited = new Uint8Array(w * h);
    const stack = [[startX, startY]];

    while (stack.length > 0) {
      const [x, y] = stack.pop();
      const pos = y * w + x;
      if (visited[pos]) continue;
      const idx = pos * 4;
      if (!matches(idx)) continue;

      visited[pos] = 1;
      data[idx] = fill.r;
      data[idx + 1] = fill.g;
      data[idx + 2] = fill.b;
      data[idx + 3] = fill.a;

      if (x > 0) stack.push([x - 1, y]);
      if (x < w - 1) stack.push([x + 1, y]);
      if (y > 0) stack.push([x, y - 1]);
      if (y < h - 1) stack.push([x, y + 1]);
    }

    this.ctx.putImageData(imgData, 0, 0);
  }

  _sampleColorAt(x, y) {
    const pixel = this.ctx.getImageData(x, y, 1, 1).data;
    if (pixel[3] === 0) return;
    this.primaryColor = rgbaToHex(pixel[0], pixel[1], pixel[2]);
    this.opacity = Math.max(0.05, Number((pixel[3] / 255).toFixed(2)));
    this._syncColorControls();
  }

  _transformCanvas(mode) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const temp = document.createElement("canvas");
    temp.width = w;
    temp.height = h;
    temp.getContext("2d").drawImage(this.canvas, 0, 0);

    if (mode === "flipH") {
      this.ctx.save();
      this.ctx.clearRect(0, 0, w, h);
      this.ctx.translate(w, 0);
      this.ctx.scale(-1, 1);
      this.ctx.drawImage(temp, 0, 0);
      this.ctx.restore();
    } else if (mode === "rotate90") {
      this._setCanvasSize(h, w, false);
      this.ctx.save();
      this.ctx.clearRect(0, 0, h, w);
      this.ctx.translate(h, 0);
      this.ctx.rotate(Math.PI / 2);
      this.ctx.drawImage(temp, 0, 0);
      this.ctx.restore();
    } else if (mode === "clear") {
      this.ctx.clearRect(0, 0, w, h);
    }

    this._pushUndoSnapshot();
    this._markCanvasEdited();
    this._renderViewport();
  }

  /* =========================================================================
   * Viewport Rendering & Zoom/Pan
   * ========================================================================= */

  _fitToStage() {
    if (!this.dom.stage) return;
    const rect = this.dom.stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const pad = 64;
    const scaleX = (rect.width - pad) / this.canvas.width;
    const scaleY = (rect.height - pad) / this.canvas.height;
    this.zoom = Math.max(0.5, Math.min(24, Math.floor(Math.min(scaleX, scaleY)) || Math.min(scaleX, scaleY)));
    this.pan = { x: 0, y: 0 };
  }

  _renderViewport() {
    if (!this.dom.canvasFrame || !this.dom.displayCanvas || !this.dom.overlayCanvas) return;

    const dispW = Math.max(1, Math.round(this.canvas.width * this.zoom));
    const dispH = Math.max(1, Math.round(this.canvas.height * this.zoom));

    this.dom.canvasFrame.style.width = `${dispW}px`;
    this.dom.canvasFrame.style.height = `${dispH}px`;
    this.dom.canvasFrame.style.transform = `translate(${this.pan.x}px, ${this.pan.y}px)`;

    // Blit backing image
    const dCanvas = this.dom.displayCanvas;
    if (dCanvas.width !== this.canvas.width || dCanvas.height !== this.canvas.height) {
      dCanvas.width = this.canvas.width;
      dCanvas.height = this.canvas.height;
    }
    const dCtx = dCanvas.getContext("2d");
    dCtx.imageSmoothingEnabled = false;
    dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);
    dCtx.drawImage(this.canvas, 0, 0);
    dCtx.drawImage(this.previewCanvas, 0, 0);

    // Render crisp pixel grid overlay when zoomed in
    const oCanvas = this.dom.overlayCanvas;
    if (oCanvas.width !== dispW || oCanvas.height !== dispH) {
      oCanvas.width = dispW;
      oCanvas.height = dispH;
    }
    const oCtx = oCanvas.getContext("2d");
    oCtx.clearRect(0, 0, dispW, dispH);

    if (this.showPixelGrid && this.zoom >= 6) {
      oCtx.strokeStyle = "rgba(15, 23, 42, 0.12)";
      oCtx.lineWidth = 1;
      oCtx.beginPath();
      for (let x = 1; x < this.canvas.width; x++) {
        const px = Math.round(x * this.zoom) + 0.5;
        oCtx.moveTo(px, 0);
        oCtx.lineTo(px, dispH);
      }
      for (let y = 1; y < this.canvas.height; y++) {
        const py = Math.round(y * this.zoom) + 0.5;
        oCtx.moveTo(0, py);
        oCtx.lineTo(dispW, py);
      }
      oCtx.stroke();
    }

    if (this.dom.hudZoom) {
      this.dom.hudZoom.textContent = `${Math.round(this.zoom * 100)}%`;
    }
  }

  _renderToolbar() {
    if (!this.container || !this.project) return;
    const assets = this._getImageAssets();
    const active = this._getActiveAsset();

    this.dom.assetSelect.innerHTML = "";
    assets.forEach((a) => {
      const opt = document.createElement("option");
      opt.value = a.id;
      opt.textContent = a.name;
      opt.selected = a.id === this.activeAssetId;
      this.dom.assetSelect.appendChild(opt);
    });
    this.dom.assetSelect._customSelect?.sync();

    if (active && document.activeElement !== this.dom.assetName) {
      this.dom.assetName.value = active.name;
    }

    this.dom.btnDeleteAsset.disabled = assets.length <= 1;
    this.dom.btnUndo.disabled = this.undoStack.length <= 1;
    this.dom.btnRedo.disabled = this.redoStack.length === 0;
  }

  _syncColorControls() {
    if (this.dom.priColorInput) this.dom.priColorInput.value = this.primaryColor;
    if (this.dom.secColorInput) this.dom.secColorInput.value = this.secondaryColor;
    if (this.dom.hexInput) this.dom.hexInput.value = this.primaryColor;
    if (this.dom.opacityRange) this.dom.opacityRange.value = String(Math.round(this.opacity * 100));
    if (this.dom.opacityLabel) this.dom.opacityLabel.textContent = `${Math.round(this.opacity * 100)}%`;
  }

  _setActiveTool(toolId) {
    this.tool = toolId;
    this.container?.querySelectorAll(".glb-img-tool-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tool === toolId);
    });
  }

  /* =========================================================================
   * Event Wiring
   * ========================================================================= */

  _bindEvents() {
    window.addEventListener("mousemove", this._boundWindowMouseMove);
    window.addEventListener("mouseup", this._boundWindowMouseUp);
    window.addEventListener("keydown", this._boundWindowKeyDown);
    window.addEventListener("keyup", this._boundWindowKeyUp);

    // Asset selector & renaming
    this.dom.assetSelect.addEventListener("change", async () => {
      this.flush();
      this.activeAssetId = this.dom.assetSelect.value;
      await this._loadActiveAsset();
      this._renderToolbar();
    });

    this.dom.assetName.addEventListener("input", () => {
      const asset = this._getActiveAsset();
      if (!asset) return;
      let nextName = this.dom.assetName.value.trim() || "texture.png";
      if (!/\.(png|jpe?g|webp|gif)$/i.test(nextName)) {
        nextName += ".png";
      }
      asset.name = nextName;
      this._dirtyCanvas = true;
      this.flush();
      this._renderToolbar();
      this.onChange?.();
    });

    // New image resource
    this.dom.btnNewAsset.addEventListener("click", async () => {
      if (!this.project) return;
      this.flush();
      const [wStr, hStr] = String(this.dom.newSizeSelect.value || "64x64").split("x");
      const w = Number(wStr) || 64;
      const h = Number(hStr) || 64;
      const idx = this._getImageAssets().length + 1;
      const blob = ImageEditor.createBlankPngBlob(w, h);
      const created = this.project.addAsset({
        name: `texture_${idx}.png`,
        blob,
        category: "texture",
        mimeType: "image/png",
        meta: { width: w, height: h }
      });
      this.activeAssetId = created.id;
      await this._loadActiveAsset();
      this._renderToolbar();
      this.onChange?.();
      this.onLog?.(`Created image resource "${created.name}" (${w}×${h}).`);
    });

    // Import local image file into project resources
    this.dom.btnImport.addEventListener("click", () => this.dom.fileInput.click());
    this.dom.fileInput.addEventListener("change", async () => {
      const file = this.dom.fileInput.files?.[0];
      this.dom.fileInput.value = "";
      if (!file || !this.project) return;

      this.flush();
      const created = this.project.addAsset({
        name: file.name,
        blob: file,
        category: "texture",
        mimeType: file.type || "image/png"
      });
      this.activeAssetId = created.id;
      await this._loadActiveAsset();
      this._dirtyCanvas = true;
      this.flush();
      this._renderToolbar();
      this.onChange?.();
      this.onLog?.(`Imported "${created.name}" into project resources.`);
    });

    // Export PNG download
    this.dom.btnExport.addEventListener("click", () => {
      const asset = this._getActiveAsset();
      const link = document.createElement("a");
      link.download = asset?.name || "texture.png";
      link.href = this.canvas.toDataURL("image/png");
      link.click();
    });

    // Delete asset
    this.dom.btnDeleteAsset.addEventListener("click", async () => {
      const assets = this._getImageAssets();
      if (!this.project || assets.length <= 1) return;
      const target = this._getActiveAsset();
      if (!target) return;

      this.project.removeAsset(target.id);
      const remaining = this._getImageAssets();
      this.activeAssetId = remaining[0]?.id || null;
      await this._loadActiveAsset();
      this._renderToolbar();
      this.onChange?.();
      this.onLog?.(`Deleted image resource "${target.name}".`);
    });

    // Undo / Redo & Transforms
    this.dom.btnUndo.addEventListener("click", () => this.undo());
    this.dom.btnRedo.addEventListener("click", () => this.redo());
    this.dom.btnFlipH.addEventListener("click", () => this._transformCanvas("flipH"));
    this.dom.btnRotate.addEventListener("click", () => this._transformCanvas("rotate90"));
    this.dom.btnClear.addEventListener("click", () => this._transformCanvas("clear"));

    // Brush size, opacity, shape fill, grid & resize
    this.dom.brushSizeRange.addEventListener("input", () => {
      this.brushSize = Number(this.dom.brushSizeRange.value) || 1;
      this.dom.brushSizeLabel.textContent = `${this.brushSize}px`;
    });

    this.dom.opacityRange.addEventListener("input", () => {
      this.opacity = (Number(this.dom.opacityRange.value) || 100) / 100;
      this.dom.opacityLabel.textContent = `${Math.round(this.opacity * 100)}%`;
    });

    this.dom.fillShapeCheck.addEventListener("change", () => {
      this.fillShapes = this.dom.fillShapeCheck.checked;
    });

    this.dom.btnToggleGrid.addEventListener("click", () => {
      this.showPixelGrid = !this.showPixelGrid;
      this.dom.btnToggleGrid.classList.toggle("active", this.showPixelGrid);
      this._renderViewport();
    });

    this.dom.btnApplyResize.addEventListener("click", () => {
      const w = Number(this.dom.resizeW.value) || this.canvas.width;
      const h = Number(this.dom.resizeH.value) || this.canvas.height;
      this._setCanvasSize(w, h, true);
      this._pushUndoSnapshot();
      this._markCanvasEdited();
      this._fitToStage();
      this._renderViewport();
    });

    // Tool buttons & color controls
    this.dom.toolButtons.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tool]");
      if (btn) this._setActiveTool(btn.dataset.tool);
    });

    this.dom.priColorInput.addEventListener("input", () => {
      this.primaryColor = this.dom.priColorInput.value;
      this.dom.hexInput.value = this.primaryColor;
    });

    this.dom.secColorInput.addEventListener("input", () => {
      this.secondaryColor = this.dom.secColorInput.value;
    });

    this.dom.btnSwapColors.addEventListener("click", () => {
      [this.primaryColor, this.secondaryColor] = [this.secondaryColor, this.primaryColor];
      this._syncColorControls();
    });

    this.dom.hexInput.addEventListener("change", () => {
      const val = this.dom.hexInput.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(val)) {
        this.primaryColor = val;
        this._syncColorControls();
      }
    });

    this.dom.paletteGrid.addEventListener("click", (e) => {
      const swatch = e.target.closest("[data-color]");
      if (!swatch) return;
      this.primaryColor = swatch.dataset.color;
      this._syncColorControls();
    });

    // Zoom controls & wheel zoom
    this.dom.btnZoomIn.addEventListener("click", () => {
      this.zoom = Math.min(32, this.zoom < 1 ? this.zoom * 2 : this.zoom + 1);
      this._renderViewport();
    });

    this.dom.btnZoomOut.addEventListener("click", () => {
      this.zoom = Math.max(0.25, this.zoom <= 1 ? this.zoom / 2 : this.zoom - 1);
      this._renderViewport();
    });

    this.dom.btnZoomFit.addEventListener("click", () => {
      this._fitToStage();
      this._renderViewport();
    });

    this.dom.stage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.25 : 0.8;
        this.zoom = Math.max(0.25, Math.min(32, Number((this.zoom * factor).toFixed(2))));
        this._renderViewport();
      },
      { passive: false }
    );

    // Stage panning & canvas drawing
    this.dom.stage.addEventListener("mousedown", (e) => {
      if (e.button === 1 || (e.button === 0 && this.spacePressed)) {
        e.preventDefault();
        this.panDrag = {
          startX: e.clientX,
          startY: e.clientY,
          origPanX: this.pan.x,
          origPanY: this.pan.y
        };
        return;
      }

      if (e.button !== 0 || !e.target.closest(".glb-img-canvas-frame")) return;
      const pt = this._screenToPixel(e.clientX, e.clientY);

      if (this.tool === "eyedropper" || e.altKey) {
        this._sampleColorAt(pt.x, pt.y);
        return;
      }

      if (this.tool === "fill") {
        this._floodFill(pt.x, pt.y);
        this._pushUndoSnapshot();
        this._markCanvasEdited();
        this._renderViewport();
        return;
      }

      this.drawState = {
        tool: this.tool,
        startX: pt.x,
        startY: pt.y,
        lastX: pt.x,
        lastY: pt.y
      };

      if (this.tool === "pencil") {
        this._drawPixelStamp(this.ctx, pt.x, pt.y, false);
        this._renderViewport();
      } else if (this.tool === "brush") {
        this._drawSmoothStroke(this.ctx, pt.x, pt.y, pt.x, pt.y, false);
        this._renderViewport();
      } else if (this.tool === "eraser") {
        this._drawPixelStamp(this.ctx, pt.x, pt.y, true);
        this._renderViewport();
      }
    });
  }

  _onWindowMouseMove(e) {
    if (this.panDrag) {
      this.pan.x = this.panDrag.origPanX + (e.clientX - this.panDrag.startX);
      this.pan.y = this.panDrag.origPanY + (e.clientY - this.panDrag.startY);
      this._renderViewport();
      return;
    }

    if (this.dom.displayCanvas && this.dom.hudCoords) {
      const pt = this._screenToPixel(e.clientX, e.clientY);
      this.dom.hudCoords.textContent = `${pt.rawX}, ${pt.rawY}`;
    }

    if (!this.drawState) return;
    const pt = this._screenToPixel(e.clientX, e.clientY);
    const { tool, startX, startY, lastX, lastY } = this.drawState;

    if (tool === "pencil") {
      this._drawPixelLine(this.ctx, lastX, lastY, pt.x, pt.y, false);
    } else if (tool === "brush") {
      this._drawSmoothStroke(this.ctx, lastX, lastY, pt.x, pt.y, false);
    } else if (tool === "eraser") {
      this._drawPixelLine(this.ctx, lastX, lastY, pt.x, pt.y, true);
    } else if (tool === "line" || tool === "rect" || tool === "circle") {
      this.previewCtx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
      this._renderShapeToContext(this.previewCtx, tool, startX, startY, pt.x, pt.y, e.shiftKey);
    }

    this.drawState.lastX = pt.x;
    this.drawState.lastY = pt.y;
    this._renderViewport();
  }

  _onWindowMouseUp(e) {
    if (this.panDrag) {
      this.panDrag = null;
    }

    if (!this.drawState) return;
    const { tool, startX, startY, lastX, lastY } = this.drawState;
    this.drawState = null;

    if (tool === "line" || tool === "rect" || tool === "circle") {
      this.previewCtx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
      this._renderShapeToContext(this.ctx, tool, startX, startY, lastX, lastY, Boolean(e?.shiftKey));
    }

    this._pushUndoSnapshot();
    this._markCanvasEdited();
    this._renderViewport();
  }

  _onWindowKeyDown(e) {
    if (!this.container) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.code === "Space") {
      this.spacePressed = true;
      return;
    }

    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (mod && e.key.toLowerCase() === "y") {
      e.preventDefault();
      this.redo();
      return;
    }

    const key = e.key.toLowerCase();
    if (key === "x") {
      [this.primaryColor, this.secondaryColor] = [this.secondaryColor, this.primaryColor];
      this._syncColorControls();
      return;
    }

    const matched = TOOLS.find((t) => t.key === key);
    if (matched) {
      this._setActiveTool(matched.id);
    }
  }

  _onWindowKeyUp(e) {
    if (e.code === "Space") {
      this.spacePressed = false;
    }
  }
}

ImageEditor.STYLES = `
.glb-img-root {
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

.glb-img-bar,
.glb-img-subbar {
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

.glb-img-subbar {
  background: #f8fafc;
  min-height: 34px;
}

.glb-img-bar-group {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.glb-img-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}

.glb-img-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #334155;
  min-width: 34px;
}

.glb-img-sep {
  width: 1px;
  height: 16px;
  background: #e2e8f0;
  margin: 0 2px;
}

.glb-img-input {
  height: 27px;
  width: 140px;
  padding: 0 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
}

.glb-img-num {
  height: 25px;
  width: 54px;
  padding: 0 6px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  background: #ffffff;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
}

.glb-img-input:focus,
.glb-img-num:focus,
.glb-img-hex:focus {
  outline: none;
  border-color: #2563eb;
}

.glb-img-btn {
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

.glb-img-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-img-btn.active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

.glb-img-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.glb-img-btn-danger:hover:not(:disabled) {
  border-color: #dc2626;
  color: #dc2626;
  background: #fef2f2;
}

.glb-img-check {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: #334155;
  cursor: pointer;
}

.glb-img-body {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
}

.glb-img-toolbox {
  width: 68px;
  padding: 8px 6px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  overflow-y: auto;
  flex-shrink: 0;
}

.glb-img-tools {
  display: grid;
  grid-template-columns: repeat(2, 26px);
  gap: 4px;
}

.glb-img-tool-btn {
  width: 26px;
  height: 26px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.glb-img-tool-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.glb-img-tool-btn.active {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #2563eb;
}

.glb-img-colors {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid #e2e8f0;
  width: 100%;
}

.glb-img-color-stack {
  position: relative;
  width: 38px;
  height: 36px;
}

.glb-img-swatch-pri,
.glb-img-swatch-sec {
  position: absolute;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1.5px solid #cbd5e1;
  border-radius: 5px;
  background: #ffffff;
  cursor: pointer;
}

.glb-img-swatch-pri {
  top: 0;
  left: 0;
  z-index: 2;
}

.glb-img-swatch-sec {
  bottom: 0;
  right: 0;
  z-index: 1;
}

.glb-img-swap-btn {
  width: 52px;
  height: 20px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #f8fafc;
  color: #475569;
  font-size: 11px;
  cursor: pointer;
}

.glb-img-swap-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-img-hex {
  width: 56px;
  height: 22px;
  padding: 0 4px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10px;
  text-align: center;
  text-transform: uppercase;
}

.glb-img-palette {
  display: grid;
  grid-template-columns: repeat(2, 20px);
  gap: 4px;
  margin-top: 2px;
}

.glb-img-pal-dot {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(15, 23, 42, 0.2);
  cursor: pointer;
}

.glb-img-pal-dot:hover {
  transform: scale(1.12);
}

.glb-img-stage {
  flex: 1;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e2e8f0;
}

.glb-img-canvas-frame {
  position: relative;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
  outline: 1px solid #94a3b8;
  cursor: crosshair;
}

.glb-img-checker {
  position: absolute;
  inset: 0;
  background-color: #ffffff;
  background-image:
    linear-gradient(45deg, #e2e8f0 25%, transparent 25%),
    linear-gradient(-45deg, #e2e8f0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e2e8f0 75%),
    linear-gradient(-45deg, transparent 75%, #e2e8f0 75%);
  background-size: 16px 16px;
  background-position: 0 0, 0 8px, 8px -8px, -8px 0;
}

.glb-img-display,
.glb-img-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  display: block;
}

.glb-img-overlay {
  pointer-events: none;
}

.glb-img-hud {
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

.glb-img-hud-btn {
  height: 20px;
  padding: 0 6px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #f8fafc;
  color: #0f172a;
  font-size: 11px;
  cursor: pointer;
}

.glb-img-hud-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}
`;

export { ImageEditor };
