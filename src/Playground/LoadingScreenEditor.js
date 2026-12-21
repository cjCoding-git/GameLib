import { DEFAULT_LOADING_SCREEN } from "./Project.js";

function isImageAsset(asset) {
  if (!asset) return false;
  if (asset.category === "image") return true;
  return String(asset.mimeType || "").toLowerCase().startsWith("image/");
}

function getPreviewDimensions(project) {
  const vp = project?.config?.viewport || {};
  return {
    width: Math.max(320, Math.round(Number(vp.width) || 1280)),
    height: Math.max(200, Math.round(Number(vp.height) || 720))
  };
}

class LoadingScreenEditor {
  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-loading-editor-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-loading-editor-styles";
    style.textContent = LoadingScreenEditor.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.resource = options.resource || null;
    this.onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;

    this.container = null;
    this.dom = {};
    this.previewCanvas = null;
    this.previewCtx = null;

    // Preview-only state (never written to project.config.loadingScreen)
    this._previewIndeterminate = false;
    this._previewProgress = 0.42;
    this._rafId = null;
    this._resizeObserver = null;

    // Decoded HTMLImageElement cache with object URL tracking for cleanup
    this._imageCache = new Map(); // slot -> { assetId, url, image }
    this._loadTokens = { logo: 0, backgroundImage: 0 };
    this._pendingFileSlot = null;
  }

  mount(container) {
    if (!container) return this;
    LoadingScreenEditor.ensureStyles();
    this.destroy();
    this.container = container;

    const dims = getPreviewDimensions(this.project);

    container.innerHTML = `
      <div class="glb-lse-root">
        <div class="glb-lse-stage">
          <div class="glb-lse-toolbar">
            <div class="glb-lse-toolbar-group">
              <span class="glb-lse-badge" data-ref="dimBadge">${dims.width}×${dims.height}</span>
              <span class="glb-lse-note">Preview state is not saved</span>
            </div>
            <div class="glb-lse-toolbar-group">
              <button type="button" class="glb-lse-btn active" data-ref="btnDeterminate">Determinate</button>
              <button type="button" class="glb-lse-btn" data-ref="btnIndeterminate">Indeterminate</button>
              <label class="glb-lse-slider-label" data-ref="progressWrap">
                <input type="range" min="0" max="100" step="1" value="42" data-ref="previewProgress" />
                <span data-ref="progressPct">42%</span>
              </label>
            </div>
          </div>

          <div class="glb-lse-canvas-wrap" data-ref="canvasWrap">
            <canvas class="glb-lse-canvas" data-ref="previewCanvas" width="${dims.width}" height="${dims.height}"></canvas>
          </div>
        </div>

        <aside class="glb-lse-panel">
          <div class="glb-lse-panel-head">
            <span>Loading Screen</span>
            <button type="button" class="glb-lse-btn" data-ref="btnReset">Reset Defaults</button>
          </div>

          <div class="glb-lse-panel-body">
            <section class="glb-ide-insp-section">
              <div class="glb-lse-sec-title">Copy &amp; Typography</div>
              <label class="glb-ide-field">
                <span>Title</span>
                <input type="text" data-cfg="title" />
              </label>
              <label class="glb-ide-field">
                <span>Title Font (CSS)</span>
                <input type="text" data-cfg="titleFont" placeholder="bold 36px sans-serif" />
              </label>
              <label class="glb-ide-field">
                <span>Default Status</span>
                <input type="text" data-cfg="status" />
              </label>
              <label class="glb-ide-field">
                <span>Status Font (CSS)</span>
                <input type="text" data-cfg="font" placeholder="16px sans-serif" />
              </label>
              <div class="glb-ide-color-row">
                <label class="glb-ide-color-field">
                  <span>Text</span>
                  <input type="color" data-cfg="textColor" />
                </label>
                <label class="glb-ide-color-field">
                  <span>Muted</span>
                  <input type="color" data-cfg="mutedTextColor" />
                </label>
              </div>
            </section>

            <section class="glb-ide-insp-section">
              <div class="glb-lse-sec-title">Background</div>
              <label class="glb-ide-color-field">
                <span>Background Color</span>
                <input type="color" data-cfg="background" />
              </label>
              <label class="glb-ide-field">
                <span>Background Image Asset</span>
                <select data-cfg="backgroundImageAssetId" data-ref="bgSelect"></select>
              </label>
              <div class="glb-lse-asset-actions">
                <button type="button" class="glb-lse-btn" data-ref="btnUploadBg">Upload Image</button>
                <button type="button" class="glb-lse-btn" data-ref="btnClearBg">Clear</button>
              </div>
              <div class="glb-lse-warn" data-ref="bgWarn" hidden></div>
              <label class="glb-ide-field">
                <span>Image Opacity (<span data-ref="bgOpacityVal">1.00</span>)</span>
                <input type="range" min="0" max="1" step="0.05" data-cfg="backgroundImageOpacity" />
              </label>
            </section>

            <section class="glb-ide-insp-section">
              <div class="glb-lse-sec-title">Logo</div>
              <label class="glb-ide-field">
                <span>Logo Asset</span>
                <select data-cfg="logoAssetId" data-ref="logoSelect"></select>
              </label>
              <div class="glb-lse-asset-actions">
                <button type="button" class="glb-lse-btn" data-ref="btnUploadLogo">Upload Image</button>
                <button type="button" class="glb-lse-btn" data-ref="btnClearLogo">Clear</button>
              </div>
              <div class="glb-lse-warn" data-ref="logoWarn" hidden></div>
              <div class="glb-lse-row2">
                <label class="glb-ide-field">
                  <span>Width (px)</span>
                  <input type="number" min="1" max="2048" step="1" data-cfg="logoWidth" />
                </label>
                <label class="glb-ide-field">
                  <span>Height (px)</span>
                  <input type="number" min="1" max="2048" step="1" data-cfg="logoHeight" />
                </label>
              </div>
            </section>

            <section class="glb-ide-insp-section">
              <div class="glb-lse-sec-title">Progress Bar &amp; Layout</div>
              <div class="glb-ide-color-row">
                <label class="glb-ide-color-field">
                  <span>Fill</span>
                  <input type="color" data-cfg="progressColor" />
                </label>
                <label class="glb-ide-color-field">
                  <span>Track</span>
                  <input type="color" data-cfg="progressTrackColor" />
                </label>
              </div>
              <div class="glb-lse-row2">
                <label class="glb-ide-field">
                  <span>Width (px)</span>
                  <input type="number" min="16" max="2048" step="1" data-cfg="progressWidth" />
                </label>
                <label class="glb-ide-field">
                  <span>Height (px)</span>
                  <input type="number" min="2" max="256" step="1" data-cfg="progressHeight" />
                </label>
              </div>
              <label class="glb-ide-field">
                <span>Padding (px)</span>
                <input type="number" min="0" max="512" step="1" data-cfg="padding" />
              </label>
            </section>
          </div>
        </aside>

        <input type="file" accept="image/*" hidden data-ref="fileInput" />
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });
    this.previewCanvas = this.dom.previewCanvas;
    this.previewCtx = this.previewCanvas.getContext("2d");

    this._bindEvents();
    this.refresh();

    if (typeof ResizeObserver !== "undefined" && this.dom.canvasWrap) {
      this._resizeObserver = new ResizeObserver(() => this._renderPreviewFrame());
      this._resizeObserver.observe(this.dom.canvasWrap);
    }

    return this;
  }

  setResource(resource) {
    this.resource = resource || null;
    this.refresh();
  }

  setRunning() {}

  flush() {
    if (!this.container || !this.project) return;
    const patch = this._readAllControls();
    this.project.updateLoadingScreenConfig(patch);
  }

  refresh() {
    if (!this.container || !this.project) return;
    const cfg = this.project.getLoadingScreenConfig();
    const dims = getPreviewDimensions(this.project);

    if (this.previewCanvas.width !== dims.width || this.previewCanvas.height !== dims.height) {
      this.previewCanvas.width = dims.width;
      this.previewCanvas.height = dims.height;
    }
    if (this.dom.dimBadge) {
      this.dom.dimBadge.textContent = `${dims.width}×${dims.height}`;
    }

    this._populateAssetSelect(this.dom.bgSelect, cfg.backgroundImageAssetId);
    this._populateAssetSelect(this.dom.logoSelect, cfg.logoAssetId);
    this._writeAllControls(cfg);

    void this._syncSlotImage("backgroundImage", cfg.backgroundImageAssetId, this.dom.bgWarn);
    void this._syncSlotImage("logo", cfg.logoAssetId, this.dom.logoWarn);
    this._renderPreviewFrame();
  }

  destroy() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    for (const entry of this._imageCache.values()) {
      if (entry?.url) URL.revokeObjectURL(entry.url);
    }
    this._imageCache.clear();
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.previewCanvas = null;
    this.previewCtx = null;
    this.dom = {};
  }

  _getConfig() {
    return this.project?.getLoadingScreenConfig?.() || { ...DEFAULT_LOADING_SCREEN };
  }

  _populateAssetSelect(selectEl, selectedId) {
    if (!selectEl) return;
    const images = (this.project?.assets || []).filter(isImageAsset);
    selectEl.innerHTML = "";

    const noneOpt = document.createElement("option");
    noneOpt.value = "";
    noneOpt.textContent = "None";
    selectEl.appendChild(noneOpt);

    let found = !selectedId;
    for (const asset of images) {
      const opt = document.createElement("option");
      opt.value = asset.id;
      opt.textContent = asset.name || asset.id;
      if (asset.id === selectedId) found = true;
      selectEl.appendChild(opt);
    }

    if (selectedId && !found) {
      const missingOpt = document.createElement("option");
      missingOpt.value = selectedId;
      missingOpt.textContent = `(Missing asset: ${selectedId})`;
      selectEl.appendChild(missingOpt);
    }

    selectEl.value = selectedId || "";
  }

  _writeAllControls(cfg) {
    this.container.querySelectorAll("[data-cfg]").forEach((el) => {
      const key = el.dataset.cfg;
      const val = cfg[key];
      if (el.type === "color") {
        el.value = /^#[0-9a-fA-F]{6}$/.test(String(val || "")) ? val : "#10131c";
      } else {
        el.value = val ?? "";
      }
    });
    if (this.dom.bgOpacityVal) {
      this.dom.bgOpacityVal.textContent = Number(cfg.backgroundImageOpacity ?? 1).toFixed(2);
    }
  }

  _readAllControls() {
    const patch = {};
    this.container.querySelectorAll("[data-cfg]").forEach((el) => {
      const key = el.dataset.cfg;
      if (el.type === "number" || el.type === "range") {
        patch[key] = Number(el.value);
      } else if (key === "logoAssetId" || key === "backgroundImageAssetId") {
        patch[key] = el.value || null;
      } else {
        patch[key] = el.value;
      }
    });
    return patch;
  }

  _bindEvents() {
    this.container.querySelectorAll("[data-cfg]").forEach((el) => {
      const evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, () => {
        if (!this.project) return;
        const key = el.dataset.cfg;
        let value = el.value;
        if (el.type === "number" || el.type === "range") value = Number(value);
        if (key === "logoAssetId" || key === "backgroundImageAssetId") value = value || null;

        const next = this.project.updateLoadingScreenConfig({ [key]: value });
        if (key === "backgroundImageOpacity" && this.dom.bgOpacityVal) {
          this.dom.bgOpacityVal.textContent = Number(next.backgroundImageOpacity).toFixed(2);
        }
        if (key === "backgroundImageAssetId") {
          void this._syncSlotImage("backgroundImage", next.backgroundImageAssetId, this.dom.bgWarn);
        } else if (key === "logoAssetId") {
          void this._syncSlotImage("logo", next.logoAssetId, this.dom.logoWarn);
        }

        this.onChange?.(this.project.config.loadingScreen);
        this._renderPreviewFrame();
      });
    });

    this.dom.btnDeterminate.addEventListener("click", () => this._setPreviewMode(false));
    this.dom.btnIndeterminate.addEventListener("click", () => this._setPreviewMode(true));

    this.dom.previewProgress.addEventListener("input", () => {
      const pct = Number(this.dom.previewProgress.value);
      this._previewProgress = Math.max(0, Math.min(1, pct / 100));
      this.dom.progressPct.textContent = `${Math.round(pct)}%`;
      if (!this._previewIndeterminate) this._renderPreviewFrame();
    });

    this.dom.btnReset.addEventListener("click", () => {
      if (!this.project) return;
      this.project.updateLoadingScreenConfig({ ...DEFAULT_LOADING_SCREEN });
      this.onChange?.(this.project.config.loadingScreen);
      this.refresh();
    });

    this.dom.btnUploadBg.addEventListener("click", () => {
      this._pendingFileSlot = "backgroundImageAssetId";
      this.dom.fileInput.value = "";
      this.dom.fileInput.click();
    });

    this.dom.btnUploadLogo.addEventListener("click", () => {
      this._pendingFileSlot = "logoAssetId";
      this.dom.fileInput.value = "";
      this.dom.fileInput.click();
    });

    this.dom.btnClearBg.addEventListener("click", () => {
      if (!this.project) return;
      this.project.updateLoadingScreenConfig({ backgroundImageAssetId: null });
      this.onChange?.(this.project.config.loadingScreen);
      this.refresh();
    });

    this.dom.btnClearLogo.addEventListener("click", () => {
      if (!this.project) return;
      this.project.updateLoadingScreenConfig({ logoAssetId: null });
      this.onChange?.(this.project.config.loadingScreen);
      this.refresh();
    });

    this.dom.fileInput.addEventListener("change", async () => {
      const file = this.dom.fileInput.files?.[0];
      const slot = this._pendingFileSlot;
      this._pendingFileSlot = null;
      if (!file || !slot || !this.project) return;

      try {
        const asset = this.project.addAsset({
          name: file.name,
          blob: file,
          category: "image",
          mimeType: file.type || "image/png"
        });
        this.project.updateLoadingScreenConfig({ [slot]: asset.id });
        this.onChange?.(this.project.config.loadingScreen);
        this.onLog?.(`Added image asset "${asset.name}" to loading screen.`, "info");
        this.refresh();
      } catch (err) {
        this.onLog?.(`Image import failed: ${err?.message || String(err)}`, "error");
      }
    });
  }

  _setPreviewMode(indeterminate) {
    this._previewIndeterminate = Boolean(indeterminate);
    this.dom.btnDeterminate?.classList.toggle("active", !this._previewIndeterminate);
    this.dom.btnIndeterminate?.classList.toggle("active", this._previewIndeterminate);
    if (this.dom.progressWrap) {
      this.dom.progressWrap.style.opacity = this._previewIndeterminate ? "0.4" : "1";
    }

    if (this._previewIndeterminate) {
      const tick = () => {
        if (!this._previewIndeterminate || !this.previewCanvas) return;
        this._renderPreviewFrame();
        this._rafId = requestAnimationFrame(tick);
      };
      if (this._rafId === null) this._rafId = requestAnimationFrame(tick);
    } else {
      if (this._rafId !== null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
      this._renderPreviewFrame();
    }
  }

  async _syncSlotImage(slot, assetId, warnEl) {
    const token = ++this._loadTokens[slot];
    const prev = this._imageCache.get(slot);

    if (!assetId) {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      this._imageCache.delete(slot);
      if (warnEl) warnEl.hidden = true;
      this._renderPreviewFrame();
      return;
    }

    if (prev && prev.assetId === assetId && prev.image) {
      if (warnEl) warnEl.hidden = true;
      return;
    }

    let blob = null;
    try {
      blob = await this.project?.getAssetBlob?.(assetId);
    } catch {
      blob = null;
    }
    if (token !== this._loadTokens[slot]) return;

    if (!(blob instanceof Blob)) {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      this._imageCache.delete(slot);
      if (warnEl) {
        warnEl.textContent = "Referenced asset was deleted or is missing; preview ignores it.";
        warnEl.hidden = false;
      }
      this._renderPreviewFrame();
      return;
    }

    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      if (token !== this._loadTokens[slot]) {
        URL.revokeObjectURL(url);
        return;
      }
      const old = this._imageCache.get(slot);
      if (old?.url) URL.revokeObjectURL(old.url);
      this._imageCache.set(slot, { assetId, url, image: img });
      if (warnEl) warnEl.hidden = true;
      this._renderPreviewFrame();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (token !== this._loadTokens[slot]) return;
      if (warnEl) {
        warnEl.textContent = "Image could not be decoded.";
        warnEl.hidden = false;
      }
      this._renderPreviewFrame();
    };
    img.src = url;
  }

  _renderPreviewFrame() {
    const ctx = this.previewCtx;
    const canvas = this.previewCanvas;
    if (!ctx || !canvas) return;

    const cfg = this._getConfig();
    const renderOptions = {
      ...cfg,
      logo: this._imageCache.get("logo")?.image || null,
      backgroundImage: this._imageCache.get("backgroundImage")?.image || null,
      progress: this._previewIndeterminate ? null : this._previewProgress
    };

    const renderer = globalThis.GameLibCore?.Loading?.render;
    if (typeof renderer === "function") {
      // Verify exact argument order against your UILoading.js (e.g., (ctx, w, h, options))
      renderer(ctx, canvas.width, canvas.height, renderOptions);
      return;
    }

    // Minimal fallback if GameLibCore is not loaded yet
    ctx.fillStyle = renderOptions.background || "#10131c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = renderOptions.textColor || "#ffffff";
    ctx.font = renderOptions.titleFont || "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(renderOptions.title || "LOADING", canvas.width / 2, canvas.height / 2);
  }
}

LoadingScreenEditor.STYLES = `
.glb-lse-root {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 310px;
  width: 100%;
  height: 100%;
  background: #0f172a;
  overflow: hidden;
}

.glb-lse-stage {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 12px;
  gap: 10px;
}

.glb-lse-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.glb-lse-toolbar-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.glb-lse-badge {
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
  font-size: 11px;
  font-weight: 600;
}

.glb-lse-note {
  font-size: 11px;
  color: #94a3b8;
}

.glb-lse-slider-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #e2e8f0;
  font-size: 11.5px;
}

.glb-lse-canvas-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%) 50% / 18px 18px;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 12px;
  overflow: hidden;
}

.glb-lse-canvas {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  display: block;
  border-radius: 4px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}

.glb-lse-panel {
  display: flex;
  flex-direction: column;
  background: #f8fafc;
  border-left: 1px solid #cbd5e1;
  min-height: 0;
  overflow: hidden;
}

.glb-lse-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
}

.glb-lse-panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.glb-lse-sec-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  margin-bottom: 6px;
}

.glb-lse-row2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.glb-lse-asset-actions {
  display: flex;
  gap: 6px;
  margin-top: 4px;
}

.glb-lse-warn {
  margin-top: 4px;
  padding: 5px 7px;
  border-radius: 5px;
  background: #fef3c7;
  color: #92400e;
  font-size: 11px;
}

.glb-lse-btn {
  height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font: 500 11.5px/1 inherit;
  cursor: pointer;
}

.glb-lse-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-lse-btn.active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #1d4ed8;
}
`;

export { LoadingScreenEditor };
