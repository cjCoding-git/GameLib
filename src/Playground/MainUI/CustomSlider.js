function countDecimals(numStr) {
  const s = String(numStr ?? "");
  if (!s.includes(".")) return 0;
  return s.split(".")[1].length;
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

class CustomSlider {
  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-custom-slider-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-custom-slider-styles";
    style.textContent = CustomSlider.STYLES;
    document.head.appendChild(style);
  }

  static enhance(input, options = {}) {
    if (!input || input.tagName !== "INPUT" || input.type !== "range") return null;
    if (input._customSlider) {
      input._customSlider.sync();
      return input._customSlider;
    }
    return new CustomSlider(input, options);
  }

  static enhanceAll(root = document, options = {}) {
    if (!root) return [];
    CustomSlider.ensureStyles();
    const list = [];
    root.querySelectorAll('input[type="range"]:not([data-native-slider])').forEach((el) => {
      const inst = CustomSlider.enhance(el, options);
      if (inst) list.push(inst);
    });
    return list;
  }

  static syncAll(root = document) {
    if (!root) return;
    root.querySelectorAll('input[type="range"]').forEach((el) => {
      el._customSlider?.sync();
    });
  }

  constructor(input, options = {}) {
    CustomSlider.ensureStyles();
    this.input = input;
    this.options = options;
    this.isDragging = false;
    this._dragStartX = 0;
    this._dragStartVal = 0;
    this._destroyed = false;

    const initialAttr = input.getAttribute("value");
    this.defaultValue =
      options.defaultValue !== undefined
        ? Number(options.defaultValue)
        : input.dataset.default !== undefined
          ? Number(input.dataset.default)
          : initialAttr !== null
            ? Number(initialAttr)
            : Number(input.value || 0);

    this.showTooltip =
      options.showTooltip !== undefined
        ? Boolean(options.showTooltip)
        : input.dataset.tooltip !== "false";

    this._buildDom();
    this._installPropertyHooks();
    this._bindEvents();
    this.sync();
  }

  _buildDom() {
    const input = this.input;
    const wrapper = document.createElement("div");
    wrapper.className = "glb-slider";
    if (input.className) {
      wrapper.classList.add(...input.className.split(/\s+/).filter(Boolean));
    }

    const track = document.createElement("div");
    track.className = "glb-slider-track";

    const fill = document.createElement("div");
    fill.className = "glb-slider-fill";

    const zeroTick = document.createElement("div");
    zeroTick.className = "glb-slider-zero";

    const thumb = document.createElement("div");
    thumb.className = "glb-slider-thumb";

    const tooltip = document.createElement("div");
    tooltip.className = "glb-slider-tooltip";
    if (!this.showTooltip) tooltip.hidden = true;

    track.appendChild(fill);
    track.appendChild(zeroTick);
    wrapper.appendChild(track);
    wrapper.appendChild(thumb);
    wrapper.appendChild(tooltip);

    input.parentNode?.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    input.classList.add("glb-slider-native");
    input._customSlider = this;

    this.wrapper = wrapper;
    this.track = track;
    this.fill = fill;
    this.zeroTick = zeroTick;
    this.thumb = thumb;
    this.tooltip = tooltip;
  }

  _installPropertyHooks() {
    const input = this.input;
    const proto = HTMLInputElement.prototype;
    const props = ["value", "min", "max", "step", "disabled"];

    for (const prop of props) {
      const desc = Object.getOwnPropertyDescriptor(proto, prop);
      if (!desc || !desc.get || !desc.set) continue;
      Object.defineProperty(input, prop, {
        configurable: true,
        enumerable: desc.enumerable,
        get() {
          return desc.get.call(this);
        },
        set(v) {
          desc.set.call(this, v);
          this._customSlider?.sync();
        }
      });
    }
  }

  _restorePropertyHooks() {
    const input = this.input;
    for (const prop of ["value", "min", "max", "step", "disabled"]) {
      delete input[prop];
    }
  }

  _getMetrics() {
    const min = this.input.min !== "" ? Number(this.input.min) : 0;
    const max = this.input.max !== "" ? Number(this.input.max) : 100;
    const rawStep = this.input.step;
    const isAnyStep = rawStep === "any";
    const step = !isAnyStep && rawStep !== "" && Number(rawStep) > 0 ? Number(rawStep) : 1;
    const decimals = isAnyStep ? 3 : Math.max(countDecimals(step), countDecimals(min));
    const rawVal = this.input.value !== "" ? Number(this.input.value) : min;
    const value = clamp(Number.isFinite(rawVal) ? rawVal : min, min, max);
    return { min, max, step, isAnyStep, decimals, value };
  }

  _quantize(rawVal, metrics) {
    const { min, max, step, isAnyStep, decimals } = metrics;
    let next = clamp(rawVal, min, max);
    if (!isAnyStep && step > 0) {
      const steps = Math.round((next - min) / step);
      next = clamp(min + steps * step, min, max);
    }
    return Number(next.toFixed(decimals));
  }

  sync() {
    if (this._destroyed || !this.wrapper) return;
    const { min, max, decimals, value } = this._getMetrics();
    const span = max - min;
    const pct = span > 0 ? clamp(((value - min) / span) * 100, 0, 100) : 0;

    const bipolar =
      this.input.dataset.bipolar === "true" ||
      (this.input.dataset.bipolar !== "false" && min < 0 && max > 0);

    if (bipolar && span > 0) {
      const zeroPct = clamp(((0 - min) / span) * 100, 0, 100);
      const left = Math.min(zeroPct, pct);
      const width = Math.abs(pct - zeroPct);
      this.fill.style.left = `${left}%`;
      this.fill.style.width = `${width}%`;
      this.zeroTick.style.display = "block";
      this.zeroTick.style.left = `${zeroPct}%`;
    } else {
      this.fill.style.left = "0%";
      this.fill.style.width = `${pct}%`;
      this.zeroTick.style.display = "none";
    }

    this.thumb.style.left = `${pct}%`;
    this.tooltip.style.left = `${pct}%`;
    this.tooltip.textContent =
      typeof this.options.formatValue === "function"
        ? this.options.formatValue(value)
        : value.toFixed(decimals);

    const disabled = Boolean(this.input.disabled);
    this.wrapper.classList.toggle("is-disabled", disabled);
  }

  _valueFromClientX(clientX) {
    const rect = this.track.getBoundingClientRect();
    const metrics = this._getMetrics();
    if (rect.width <= 0) return metrics.value;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    const raw = metrics.min + ratio * (metrics.max - metrics.min);
    return this._quantize(raw, metrics);
  }

  _commitValue(nextVal, emitChange = false) {
    const prev = Number(this.input.value);
    if (nextVal !== prev) {
      this.input.value = String(nextVal);
      this.input.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      this.sync();
    }
    if (emitChange) {
      this.input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  _bindEvents() {
    this._onPointerDown = (e) => {
      if (this.input.disabled || e.button !== 0) return;
      e.preventDefault();
      this.input.focus({ preventScroll: true });

      this.isDragging = true;
      this.wrapper.classList.add("is-dragging");
      this.wrapper.setPointerCapture?.(e.pointerId);

      const clickedThumb = e.target === this.thumb;
      const startVal = clickedThumb ? this._getMetrics().value : this._valueFromClientX(e.clientX);
      this._dragStartX = e.clientX;
      this._dragStartVal = startVal;

      if (!clickedThumb) {
        this._commitValue(startVal, false);
      }
    };

    this._onPointerMove = (e) => {
      if (!this.isDragging || this.input.disabled) return;
      const metrics = this._getMetrics();
      if (e.shiftKey) {
        // Fine-grain precision mode (0.2x sensitivity) while holding Shift
        const rect = this.track.getBoundingClientRect();
        const deltaRatio = ((e.clientX - this._dragStartX) / Math.max(1, rect.width)) * 0.2;
        const raw = this._dragStartVal + deltaRatio * (metrics.max - metrics.min);
        this._commitValue(this._quantize(raw, metrics), false);
      } else {
        const nextVal = this._valueFromClientX(e.clientX);
        this._dragStartX = e.clientX;
        this._dragStartVal = nextVal;
        this._commitValue(nextVal, false);
      }
    };

    this._onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.wrapper.classList.remove("is-dragging");
      if (this.wrapper.hasPointerCapture?.(e.pointerId)) {
        this.wrapper.releasePointerCapture(e.pointerId);
      }
      this.input.dispatchEvent(new Event("change", { bubbles: true }));
    };

    this._onDblClick = () => {
      if (this.input.disabled || !Number.isFinite(this.defaultValue)) return;
      const metrics = this._getMetrics();
      this._commitValue(this._quantize(this.defaultValue, metrics), true);
    };

    this._onNativeInput = () => this.sync();
    this._onFocus = () => this.wrapper.classList.add("is-focused");
    this._onBlur = () => this.wrapper.classList.remove("is-focused");

    this.wrapper.addEventListener("pointerdown", this._onPointerDown);
    this.wrapper.addEventListener("pointermove", this._onPointerMove);
    this.wrapper.addEventListener("pointerup", this._onPointerUp);
    this.wrapper.addEventListener("pointercancel", this._onPointerUp);
    this.wrapper.addEventListener("dblclick", this._onDblClick);

    this.input.addEventListener("input", this._onNativeInput);
    this.input.addEventListener("change", this._onNativeInput);
    this.input.addEventListener("focus", this._onFocus);
    this.input.addEventListener("blur", this._onBlur);
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;

    this.wrapper.removeEventListener("pointerdown", this._onPointerDown);
    this.wrapper.removeEventListener("pointermove", this._onPointerMove);
    this.wrapper.removeEventListener("pointerup", this._onPointerUp);
    this.wrapper.removeEventListener("pointercancel", this._onPointerUp);
    this.wrapper.removeEventListener("dblclick", this._onDblClick);

    this.input.removeEventListener("input", this._onNativeInput);
    this.input.removeEventListener("change", this._onNativeInput);
    this.input.removeEventListener("focus", this._onFocus);
    this.input.removeEventListener("blur", this._onBlur);

    this._restorePropertyHooks();
    this.input.classList.remove("glb-slider-native");
    delete this.input._customSlider;

    if (this.wrapper.parentNode) {
      this.wrapper.parentNode.insertBefore(this.input, this.wrapper);
      this.wrapper.remove();
    }
  }
}

CustomSlider.STYLES = `
.glb-slider {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 20px;
  cursor: pointer;
  touch-action: none;
  user-select: none;
}

.glb-slider.is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.glb-slider-native {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

.glb-slider-track {
  position: relative;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: visible;
  transition: background-color 0.12s ease;
}

.glb-slider:hover:not(.is-disabled) .glb-slider-track {
  background: #cbd5e1;
}

.glb-slider-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 0%;
  border-radius: 999px;
  background: #2563eb;
}

.glb-slider-zero {
  position: absolute;
  top: -2px;
  bottom: -2px;
  width: 1.5px;
  background: #94a3b8;
  transform: translateX(-50%);
  display: none;
}

.glb-slider-thumb {
  position: absolute;
  top: 50%;
  left: 0%;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid #2563eb;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.22);
  transform: translate(-50%, -50%);
  transition: transform 0.1s ease, box-shadow 0.12s ease, background-color 0.12s ease;
}

.glb-slider:hover:not(.is-disabled) .glb-slider-thumb {
  transform: translate(-50%, -50%) scale(1.12);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15), 0 1px 3px rgba(15, 23, 42, 0.22);
}

.glb-slider.is-focused .glb-slider-thumb,
.glb-slider.is-dragging .glb-slider-thumb {
  transform: translate(-50%, -50%) scale(1.16);
  background: #eff6ff;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.22), 0 1px 4px rgba(15, 23, 42, 0.25);
}

.glb-slider-tooltip {
  position: absolute;
  bottom: calc(100% + 4px);
  left: 0%;
  transform: translateX(-50%) translateY(2px);
  padding: 1px 5px;
  border-radius: 4px;
  background: #0f172a;
  color: #ffffff;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10px;
  line-height: 1.4;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.1s ease, transform 0.1s ease;
  z-index: 20;
}

.glb-slider.is-dragging .glb-slider-tooltip {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}
`;

export { CustomSlider };
