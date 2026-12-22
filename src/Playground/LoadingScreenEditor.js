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

function normalizeHex(raw) {
  const s = String(raw || "").trim();
  const short = s.match(/^#?([0-9a-fA-F]{3})$/);
  if (short) {
    const [r, g, b] = short[1];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const full = s.match(/^#?([0-9a-fA-F]{6})$/);
  return full ? `#${full[1].toUpperCase()}` : null;
}

function normalizeConfig(raw = {}) {
  const src = raw && typeof raw === "object" ? raw : {};
  const str = (key) => (typeof src[key] === "string" ? src[key] : DEFAULT_LOADING_SCREEN[key]);
  const assetId = (key) => (typeof src[key] === "string" && src[key].trim() ? src[key].trim() : null);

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

function parseFontSize(fontStr, fallback = 16) {
  const m = String(fontStr || "").match(/(\d+(?:\.\d+)?)\s*px/i);
  const n = m ? Number(m[1]) : fallback;
  return Number.isFinite(n) ? Math.max(8, Math.min(200, n)) : fallback;
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCoverImage(ctx, img, w, h) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function renderColorField(label, key) {
  return `
    <div class="glb-ide-field glb-ide-color-field">
      <label>${label}</label>
      <div class="glb-ide-color-row">
        <input type="color" data-cfg="${key}" aria-label="${label}" />
        <input type="text" class="glb-ide-input glb-ide-color-hex" data-hex="${key}" maxlength="7" spellcheck="false" aria-label="${label} Hex" />
      </div>
    </div>
  `;
}

class LoadingScreenEditor {
  static ensureStyles() {
    if (typeof document === "undefined") return;
    const existing = document.getElementById("glb-loading-editor-styles");
    if (existing) {
      existing.textContent = LoadingScreenEditor.STYLES;
      return;
    }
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

    this._previewIndeterminate = false;
    this._previewProgress = 0.42;
    this._rafId = null;
    this._resizeObserver = null;
    this._rendererWarningLogged = false;

    this._imageCache = new Map();
    this._loadTokens = { logo: 0, backgroundImage: 0 };
    this._pendingFileSlot = null;
    this._mounted = false;
  }

  mount(container) {
    if (!container) return this;
    LoadingScreenEditor.ensureStyles();
    this.destroy();
    this.container = container;
    this._mounted = true;

    try {
      const dims = getPreviewDimensions(this.project);

      container.innerHTML = `
        <div class="glb-lse-root">
          <div class="glb-lse-stage">
            <div class="glb-lse-toolbar">
              <div class="glb-lse-toolbar-group">
                <span class="glb-lse-badge" data-ref="dimBadge">${dims.width}×${dims.height}</span>
                <span class="glb-lse-badge glb-lse-badge-mode" data-ref="rendererBadge">Built-in preview</span>
                <span class="glb-lse-note">Preview state is not saved</span>
              </div>
              <div class="glb-lse-toolbar-group">
                <div class="glb-lse-seg" role="group" aria-label="Preview mode">
                  <button type="button" class="glb-lse-seg-btn active" data-ref="btnDeterminate">Determinate</button>
                  <button type="button" class="glb-lse-seg-btn" data-ref="btnIndeterminate">Indeterminate</button>
                </div>
                <label class="glb-lse-slider-label" data-ref="progressWrap">
                  <input type="range" class="glb-lse-range" min="0" max="100" step="1" value="42" data-ref="previewProgress" />
                  <span class="glb-lse-pct" data-ref="progressPct">42%</span>
                </label>
              </div>
            </div>

            <div class="glb-lse-banner" data-ref="statusBanner" hidden></div>

            <div class="glb-lse-canvas-wrap" data-ref="canvasWrap">
              <canvas class="glb-lse-canvas" data-ref="previewCanvas" width="${dims.width}" height="${dims.height}"></canvas>
            </div>
          </div>

          <aside class="glb-lse-panel">
            <div class="glb-ide-right-head">
              <span>Loading Screen</span>
              <button type="button" class="glb-ide-btn glb-lse-btn-sm" data-ref="btnReset">Reset Defaults</button>
            </div>

            <div class="glb-lse-panel-body">
              <section class="glb-ide-insp-section">
                <div class="glb-ide-insp-head">Copy &amp; Typography</div>
                <div class="glb-ide-field">
                  <label>Title</label>
                  <input type="text" class="glb-ide-input" data-cfg="title" />
                </div>
                <div class="glb-ide-field">
                  <label>Title Font (CSS)</label>
                  <input type="text" class="glb-ide-input" data-cfg="titleFont" placeholder="bold 36px sans-serif" />
                </div>
                <div class="glb-ide-field">
                  <label>Default Status</label>
                  <input type="text" class="glb-ide-input" data-cfg="status" />
                </div>
                <div class="glb-ide-field">
                  <label>Status Font (CSS)</label>
                  <input type="text" class="glb-ide-input" data-cfg="font" placeholder="16px sans-serif" />
                </div>
                ${renderColorField("Text Color", "textColor")}
                ${renderColorField("Muted Text Color", "mutedTextColor")}
              </section>

              <section class="glb-ide-insp-section">
                <div class="glb-ide-insp-head">Background</div>
                ${renderColorField("Background Color", "background")}
                <div class="glb-ide-field">
                  <label>Background Image Asset</label>
                  <select class="glb-ide-input glb-ide-select-full" data-cfg="backgroundImageAssetId" data-ref="bgSelect"></select>
                </div>
                <div class="glb-ide-btn-row glb-lse-btn-row">
                  <button type="button" class="glb-ide-btn" data-ref="btnUploadBg">Upload Image</button>
                  <button type="button" class="glb-ide-btn" data-ref="btnClearBg">Clear</button>
                </div>
                <div class="glb-lse-warn" data-ref="bgWarn" hidden></div>
                <div class="glb-ide-field">
                  <div class="glb-lse-slider-head">
                    <label>Image Opacity</label>
                    <span class="glb-lse-val" data-ref="bgOpacityVal">1.00</span>
                  </div>
                  <input type="range" class="glb-lse-range" min="0" max="1" step="0.05" data-cfg="backgroundImageOpacity" data-ref="bgOpacityRange" />
                </div>
              </section>

              <section class="glb-ide-insp-section">
                <div class="glb-ide-insp-head">Logo</div>
                <div class="glb-ide-field">
                  <label>Logo Asset</label>
                  <select class="glb-ide-input glb-ide-select-full" data-cfg="logoAssetId" data-ref="logoSelect"></select>
                </div>
                <div class="glb-ide-btn-row glb-lse-btn-row">
                  <button type="button" class="glb-ide-btn" data-ref="btnUploadLogo">Upload Image</button>
                  <button type="button" class="glb-ide-btn" data-ref="btnClearLogo">Clear</button>
                </div>
                <div class="glb-lse-warn" data-ref="logoWarn" hidden></div>
                <div class="glb-lse-row2">
                  <div class="glb-ide-field">
                    <label>Width (px)</label>
                    <input type="number" class="glb-ide-input" min="1" max="2048" step="1" data-cfg="logoWidth" />
                  </div>
                  <div class="glb-ide-field">
                    <label>Height (px)</label>
                    <input type="number" class="glb-ide-input" min="1" max="2048" step="1" data-cfg="logoHeight" />
                  </div>
                </div>
              </section>

              <section class="glb-ide-insp-section">
                <div class="glb-ide-insp-head">Progress Bar &amp; Layout</div>
                ${renderColorField("Fill Color", "progressColor")}
                ${renderColorField("Track Color", "progressTrackColor")}
                <div class="glb-lse-row2">
                  <div class="glb-ide-field">
                    <label>Width (px)</label>
                    <input type="number" class="glb-ide-input" min="16" max="2048" step="1" data-cfg="progressWidth" />
                  </div>
                  <div class="glb-ide-field">
                    <label>Height (px)</label>
                    <input type="number" class="glb-ide-input" min="2" max="256" step="1" data-cfg="progressHeight" />
                  </div>
                </div>
                <div class="glb-ide-field">
                  <label>Padding (px)</label>
                  <input type="number" class="glb-ide-input" min="0" max="512" step="1" data-cfg="padding" />
                </div>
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
      this._syncRangeFill(this.dom.previewProgress);
      this.refresh();

      if (typeof ResizeObserver !== "undefined" && this.dom.canvasWrap) {
        this._resizeObserver = new ResizeObserver(() => this._renderPreviewFrame());
        this._resizeObserver.observe(this.dom.canvasWrap);
      }
    } catch (err) {
      this._renderFatalError(container, err);
    }

    return this;
  }

  setResource(resource) {
    this.resource = resource || null;
    if (resource?.project) this.project = resource.project;
    this.refresh();
  }

  setRunning() {}

  flush() {
    if (!this.container || !this.project) return;
    this._writeConfig(this._readAllControls());
  }

  refresh() {
    if (!this._mounted || !this.container || !this.previewCanvas) return;

    try {
      if (!this.project) {
        this._setBanner("No active project was passed to LoadingScreenEditor. Showing default preview.");
        this._writeAllControls({ ...DEFAULT_LOADING_SCREEN });
        this._renderPreviewFrame();
        return;
      }

      this._setBanner("");
      const cfg = this._getConfig();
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
    } catch (err) {
      this._setBanner(`Loading screen refresh error: ${err?.message || String(err)}`);
      this.onLog?.(`LoadingScreenEditor refresh error: ${err?.message || String(err)}`, "error");
    }
  }

  destroy() {
    this._mounted = false;
    this._loadTokens.logo += 1;
    this._loadTokens.backgroundImage += 1;

    this.dom.bgSelect?._customSelect?.destroy();
    this.dom.logoSelect?._customSelect?.destroy();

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

  _syncRangeFill(inputEl) {
    if (!inputEl) return;
    const min = Number(inputEl.min || 0);
    const max = Number(inputEl.max || 100);
    const val = Number(inputEl.value || 0);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    inputEl.style.setProperty("--lse-pct", `${Math.max(0, Math.min(100, pct))}%`);
  }

  _setBanner(message) {
    const el = this.dom.statusBanner;
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
    } else {
      el.hidden = false;
      el.textContent = message;
    }
  }

  _renderFatalError(container, err) {
    const msg = err?.stack || err?.message || String(err);
    this.onLog?.(`LoadingScreenEditor mount failed: ${err?.message || String(err)}`, "error");
    container.innerHTML = "";
    const pre = document.createElement("pre");
    pre.style.cssText =
      "margin:0;padding:16px;min-height:200px;background:#fef2f2;color:#991b1b;font:12px/1.5 monospace;white-space:pre-wrap;overflow:auto;";
    pre.textContent = `LoadingScreenEditor error:\n${msg}`;
    container.appendChild(pre);
  }

  _getConfig() {
    if (typeof this.project?.getLoadingScreenConfig === "function") {
      return normalizeConfig(this.project.getLoadingScreenConfig());
    }
    return normalizeConfig(this.project?.config?.loadingScreen);
  }

  _writeConfig(patch = {}) {
    if (!this.project) return normalizeConfig(patch);
    if (typeof this.project.updateLoadingScreenConfig === "function") {
      return normalizeConfig(this.project.updateLoadingScreenConfig(patch));
    }
    if (!this.project.config) this.project.config = {};
    this.project.config.loadingScreen = normalizeConfig({
      ...(this.project.config.loadingScreen || {}),
      ...patch
    });
    return this.project.config.loadingScreen;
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
    selectEl._customSelect?.sync();
  }

  _writeAllControls(cfg) {
    if (!this.container) return;
    this.container.querySelectorAll("[data-cfg]").forEach((el) => {
      const key = el.dataset.cfg;
      const val = cfg[key];
      if (el.type === "color") {
        const hex = normalizeHex(val) || "#10131C";
        el.value = hex.toLowerCase();
        const hexInput = this.container.querySelector(`[data-hex="${key}"]`);
        if (hexInput && document.activeElement !== hexInput) {
          hexInput.value = hex;
        }
      } else {
        el.value = val ?? "";
      }
      if (el.type === "range") this._syncRangeFill(el);
    });
    if (this.dom.bgOpacityVal) {
      this.dom.bgOpacityVal.textContent = Number(cfg.backgroundImageOpacity ?? 1).toFixed(2);
    }
    this.dom.bgSelect?._customSelect?.sync();
    this.dom.logoSelect?._customSelect?.sync();
  }

  _readAllControls() {
    const patch = {};
    if (!this.container) return patch;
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

        if (el.type === "color") {
          const hexInput = this.container.querySelector(`[data-hex="${key}"]`);
          const upper = String(value).toUpperCase();
          if (hexInput) hexInput.value = upper;
          value = upper;
        }
        if (el.type === "range") this._syncRangeFill(el);

        const next = this._writeConfig({ [key]: value });
        if (key === "backgroundImageOpacity" && this.dom.bgOpacityVal) {
          this.dom.bgOpacityVal.textContent = Number(next.backgroundImageOpacity).toFixed(2);
        }
        if (key === "backgroundImageAssetId") {
          void this._syncSlotImage("backgroundImage", next.backgroundImageAssetId, this.dom.bgWarn);
        } else if (key === "logoAssetId") {
          void this._syncSlotImage("logo", next.logoAssetId, this.dom.logoWarn);
        }

        this.onChange?.(next);
        this._renderPreviewFrame();
      });
    });

    this.container.querySelectorAll("[data-hex]").forEach((hexEl) => {
      const key = hexEl.dataset.hex;
      const swatch = this.container.querySelector(`input[type="color"][data-cfg="${key}"]`);

      hexEl.addEventListener("input", () => {
        if (!this.project) return;
        const valid = normalizeHex(hexEl.value);
        if (!valid) return;
        if (swatch) swatch.value = valid.toLowerCase();
        const next = this._writeConfig({ [key]: valid });
        this.onChange?.(next);
        this._renderPreviewFrame();
      });

      hexEl.addEventListener("blur", () => {
        const current = normalizeHex(this._getConfig()[key]) || "#10131C";
        hexEl.value = current;
        if (swatch) swatch.value = current.toLowerCase();
      });
    });

    this.dom.btnDeterminate.addEventListener("click", () => this._setPreviewMode(false));
    this.dom.btnIndeterminate.addEventListener("click", () => this._setPreviewMode(true));

    this.dom.previewProgress.addEventListener("input", () => {
      const pct = Number(this.dom.previewProgress.value);
      this._previewProgress = Math.max(0, Math.min(1, pct / 100));
      this.dom.progressPct.textContent = `${Math.round(pct)}%`;
      this._syncRangeFill(this.dom.previewProgress);
      if (!this._previewIndeterminate) this._renderPreviewFrame();
    });

    this.dom.btnReset.addEventListener("click", () => {
      if (!this.project) return;
      const next = this._writeConfig({ ...DEFAULT_LOADING_SCREEN });
      this.onChange?.(next);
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
      const next = this._writeConfig({ backgroundImageAssetId: null });
      this.onChange?.(next);
      this.refresh();
    });

    this.dom.btnClearLogo.addEventListener("click", () => {
      if (!this.project) return;
      const next = this._writeConfig({ logoAssetId: null });
      this.onChange?.(next);
      this.refresh();
    });

    this.dom.fileInput.addEventListener("change", async () => {
      const file = this.dom.fileInput.files?.[0];
      const slot = this._pendingFileSlot;
      this._pendingFileSlot = null;
      if (!file || !slot || !this.project) return;

      try {
        if (typeof this.project.addAsset !== "function") {
          throw new Error("project.addAsset is unavailable.");
        }
        const asset = await this.project.addAsset({
          name: file.name,
          blob: file,
          category: "image",
          mimeType: file.type || "image/png"
        });
        if (!asset?.id) throw new Error("addAsset did not return an asset ID.");
        const next = this._writeConfig({ [slot]: asset.id });
        this.onChange?.(next);
        this.onLog?.(`Added image asset "${asset.name || asset.id}" to loading screen.`, "info");
        this.refresh();
      } catch (err) {
        this._setBanner(`Image import failed: ${err?.message || String(err)}`);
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
        if (!this._mounted || !this._previewIndeterminate || !this.previewCanvas) return;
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
    if (!this._mounted || token !== this._loadTokens[slot]) return;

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
      if (!this._mounted || token !== this._loadTokens[slot]) {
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
      if (!this._mounted || token !== this._loadTokens[slot]) return;
      if (warnEl) {
        warnEl.textContent = "Image could not be decoded.";
        warnEl.hidden = false;
      }
      this._renderPreviewFrame();
    };
    img.src = url;
  }

  _setRendererBadge(label, isCore) {
    const el = this.dom.rendererBadge;
    if (!el) return;
    el.textContent = label;
    el.classList.toggle("is-core", Boolean(isCore));
  }

  _isDrawableImage(img) {
    return Boolean(img && img.complete !== false && (img.naturalWidth || img.width || 0) > 0);
  }

  _describeContext(canvas, ctx, loading) {
    const fn = loading?.render;
    return [
      `canvas=${canvas ? `${canvas.tagName || typeof canvas}(${canvas.width}x${canvas.height})` : String(canvas)}`,
      `ctx=${ctx ? `${ctx.constructor?.name || typeof ctx}` : String(ctx)}`,
      `save=${typeof ctx?.save}`,
      `roundRect=${typeof ctx?.roundRect}`,
      `arity=${typeof fn === "function" ? fn.length : "none"}`
    ].join(" | ");
  }

  _renderPreviewFrame() {
    const canvas = this.previewCanvas;
    if (!canvas) return;

    let ctx = this.previewCtx;
    if (!ctx || typeof ctx.save !== "function" || (ctx.canvas && ctx.canvas !== canvas)) {
      ctx = canvas.getContext("2d");
      this.previewCtx = ctx;
    }
    if (!ctx || typeof ctx.save !== "function") {
      const msg = `Canvas 2D context unavailable (${this._describeContext(canvas, ctx, null)}).`;
      this._setBanner(msg);
      this.onLog?.(msg, "error");
      return;
    }

    const cfg = this._getConfig();
    const logoImg = this._imageCache.get("logo")?.image || null;
    const bgImg = this._imageCache.get("backgroundImage")?.image || null;
    const renderOptions = {
      ...cfg,
      logo: this._isDrawableImage(logoImg) ? logoImg : null,
      backgroundImage: this._isDrawableImage(bgImg) ? bgImg : null,
      progress: this._previewIndeterminate ? null : this._previewProgress
    };

    const loading = globalThis.GameLibCore?.Loading;
    if (typeof loading?.render === "function") {
      ctx.save();
      try {
        loading.render(canvas, ctx, renderOptions);
        ctx.restore();
        this._setRendererBadge("Core renderer", true);
        if (this.dom.statusBanner?.textContent?.startsWith("Core renderer error")) {
          this._setBanner("");
        }
        return;
      } catch (err) {
        // Clear outer guard plus any nested saves leaked by a mid-frame throw
        for (let i = 0; i < 4; i += 1) ctx.restore();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        if (!this._rendererWarningLogged) {
          this._rendererWarningLogged = true;
          const sig = Function.prototype.toString.call(loading.render).slice(0, 220);
          const msg = `Core renderer error (${err?.message || err}) | ${this._describeContext(canvas, ctx, loading)} | fn=${sig}`;
          this.onLog?.(msg, "warn");
          this._setBanner(msg);
        }
      }
    }

    this._setRendererBadge("Built-in preview", false);
    this._drawFallbackPreview(ctx, canvas.width, canvas.height, renderOptions);
  }

  _drawFallbackPreview(ctx, w, h, opts) {
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = opts.background || "#10131c";
    ctx.fillRect(0, 0, w, h);

    if (opts.backgroundImage) {
      ctx.save();
      ctx.globalAlpha = toFinite(opts.backgroundImageOpacity, 1, 0, 1);
      drawCoverImage(ctx, opts.backgroundImage, w, h);
      ctx.restore();
    }

    const pad = toFinite(opts.padding, 24, 0, 512);
    const maxW = Math.max(16, w - pad * 2);
    const barW = Math.min(maxW, toFinite(opts.progressWidth, 280, 16, 2048));
    const barH = Math.min(Math.max(2, h - pad * 2), toFinite(opts.progressHeight, 12, 2, 256));

    const hasLogo = Boolean(opts.logo);
    const lw = hasLogo ? Math.min(maxW, toFinite(opts.logoWidth, 96, 1, 2048)) : 0;
    const lh = hasLogo ? toFinite(opts.logoHeight, 96, 1, 2048) : 0;

    const titleText = typeof opts.title === "string" ? opts.title : "";
    const statusText = typeof opts.status === "string" ? opts.status : "";
    const titleSize = titleText ? parseFontSize(opts.titleFont, 36) : 0;
    const statusSize = statusText ? parseFontSize(opts.font, 16) : 0;

    const gapLogoTitle = hasLogo && titleText ? 18 : 0;
    const gapBeforeBar = hasLogo || titleText ? 20 : 0;
    const gapAfterBar = statusText ? 14 : 0;

    const contentH =
      (hasLogo ? lh : 0) +
      gapLogoTitle +
      titleSize +
      gapBeforeBar +
      barH +
      gapAfterBar +
      statusSize;

    const cx = w / 2;
    let y = Math.max(pad, (h - contentH) / 2);

    if (hasLogo) {
      ctx.drawImage(opts.logo, cx - lw / 2, y, lw, lh);
      y += lh + gapLogoTitle;
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    if (titleText) {
      ctx.fillStyle = opts.textColor || "#ffffff";
      ctx.font = opts.titleFont || "bold 36px sans-serif";
      ctx.fillText(titleText, cx, y, maxW);
      y += titleSize + gapBeforeBar;
    } else if (hasLogo) {
      y += gapBeforeBar;
    }

    const bx = cx - barW / 2;
    const by = y;
    const radius = Math.min(barH / 2, barW / 2);

    ctx.fillStyle = opts.progressTrackColor || "#343b4d";
    traceRoundedRect(ctx, bx, by, barW, barH, radius);
    ctx.fill();

    ctx.save();
    traceRoundedRect(ctx, bx, by, barW, barH, radius);
    ctx.clip();
    ctx.fillStyle = opts.progressColor || "#78e0a3";
    if (opts.progress === null) {
      const segW = Math.max(24, barW * 0.28);
      const travel = Math.max(0, barW - segW);
      const t = (Math.sin(performance.now() * 0.004) + 1) * 0.5;
      traceRoundedRect(ctx, bx + t * travel, by, segW, barH, radius);
      ctx.fill();
    } else {
      const p = toFinite(opts.progress, 0, 0, 1);
      if (p > 0) {
        ctx.fillRect(bx, by, barW * p, barH);
      }
    }
    ctx.restore();

    if (statusText) {
      ctx.fillStyle = opts.mutedTextColor || "#aab3c5";
      ctx.font = opts.font || "16px sans-serif";
      ctx.fillText(statusText, cx, by + barH + gapAfterBar, maxW);
    }

    ctx.restore();
  }
}

LoadingScreenEditor.STYLES = `
.glb-lse-root,
.glb-lse-root * {
  box-sizing: border-box;
}

.glb-lse-root {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 292px;
  width: 100%;
  height: 100%;
  min-height: 360px;
  background: #0f172a;
  overflow: hidden;
  font-family: inherit;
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
  gap: 8px;
}

.glb-lse-badge {
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.glb-lse-badge-mode {
  background: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

.glb-lse-badge-mode.is-core {
  background: rgba(16, 185, 129, 0.18);
  color: #6ee7b7;
}

.glb-lse-note {
  font-size: 11px;
  color: #94a3b8;
  white-space: nowrap;
}

.glb-lse-seg {
  display: inline-flex;
  padding: 2px;
  border-radius: 7px;
  background: #1e293b;
  border: 1px solid #334155;
}

.glb-lse-seg-btn {
  height: 24px;
  padding: 0 9px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #cbd5e1;
  font: 500 11.5px/1 inherit;
  cursor: pointer;
}

.glb-lse-seg-btn:hover {
  color: #ffffff;
}

.glb-lse-seg-btn.active {
  background: #2563eb;
  color: #ffffff;
}

.glb-lse-slider-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #e2e8f0;
  font-size: 11.5px;
}

.glb-lse-pct {
  min-width: 34px;
  text-align: right;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
}

.glb-lse-banner {
  padding: 7px 10px;
  border-radius: 6px;
  background: #fef3c7;
  color: #92400e;
  font-size: 11.5px;
  border: 1px solid #fde68a;
}

.glb-lse-canvas-wrap {
  flex: 1 1 auto;
  min-height: 220px;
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
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  min-height: 0;
  overflow: hidden;
}

.glb-lse-btn-sm {
  height: 22px;
  padding: 0 8px;
  font-size: 11px;
}

.glb-lse-panel-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 10px 12px;
}

.glb-lse-root .glb-ide-input {
  width: 100%;
  min-width: 0;
}

.glb-lse-root .glb-ide-input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.glb-lse-root .glb-ide-color-row input[type="color"] {
  flex-shrink: 0;
}

.glb-lse-root .glb-ide-color-row input[type="color"]::-webkit-color-swatch-wrapper {
  padding: 0;
}

.glb-lse-root .glb-ide-color-row input[type="color"]::-webkit-color-swatch {
  border: none;
  border-radius: 3px;
}

.glb-lse-row2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.glb-lse-btn-row {
  margin-bottom: 8px;
}

.glb-lse-slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.glb-lse-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #64748b;
}

.glb-lse-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    #2563eb 0%,
    #2563eb var(--lse-pct, 42%),
    #cbd5e1 var(--lse-pct, 42%),
    #cbd5e1 100%
  );
  outline: none;
  cursor: pointer;
}

.glb-lse-slider-label .glb-lse-range {
  width: 120px;
  background: linear-gradient(
    to right,
    #2563eb 0%,
    #2563eb var(--lse-pct, 42%),
    #334155 var(--lse-pct, 42%),
    #334155 100%
  );
}

.glb-lse-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.3);
  cursor: pointer;
}

.glb-lse-range::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.3);
  cursor: pointer;
}

.glb-lse-warn {
  margin-bottom: 8px;
  padding: 5px 7px;
  border-radius: 5px;
  background: #fef3c7;
  color: #92400e;
  font-size: 11px;
}
`;

export { LoadingScreenEditor };
