const CHEVRON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
const CHECK_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

const CUSTOM_SELECT_CSS = `
  .glb-cselect {
    position: relative;
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    vertical-align: middle;
  }

  .glb-cselect.is-full {
    display: flex;
    width: 100%;
  }

  select.glb-cselect-native {
    position: absolute !important;
    width: 1px !important;
    height: 1px !important;
    padding: 0 !important;
    margin: -1px !important;
    overflow: hidden !important;
    clip: rect(0, 0, 0, 0) !important;
    clip-path: inset(50%) !important;
    white-space: nowrap !important;
    border: 0 !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }

  .glb-cselect-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-width: 0;
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--pg-border-strong, #cbd5e1);
    border-radius: var(--pg-radius-sm, 6px);
    background: var(--pg-bg-surface, #ffffff);
    color: var(--pg-text-primary, #0f172a);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    line-height: 1;
    cursor: pointer;
    white-space: nowrap;
  }

  .glb-cselect-trigger:hover:not(:disabled) {
    border-color: var(--pg-accent, #2563eb);
  }

  .glb-cselect-trigger:focus-visible,
  .glb-cselect.is-open .glb-cselect-trigger {
    outline: none;
    border-color: var(--pg-accent, #2563eb);
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
  }

  .glb-cselect.is-disabled .glb-cselect-trigger {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .glb-cselect-label {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: left;
  }

  .glb-cselect-chevron {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--pg-text-muted, #64748b);
    transition: transform 0.14s ease;
  }

  .glb-cselect.is-open .glb-cselect-chevron {
    transform: rotate(180deg);
  }

  .glb-cselect-menu {
    position: fixed;
    z-index: 10000;
    overflow-y: auto;
    padding: 4px;
    background: var(--pg-bg-surface, #ffffff);
    border: 1px solid var(--pg-border-strong, #cbd5e1);
    border-radius: var(--pg-radius-md, 8px);
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
    font-family: inherit;
    font-size: 12px;
  }

  .glb-cselect-menu[hidden] {
    display: none !important;
  }

  .glb-cselect-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 9px;
    border-radius: 5px;
    color: var(--pg-text-primary, #0f172a);
    cursor: pointer;
    user-select: none;
  }

  .glb-cselect-option.is-focused {
    background: var(--pg-bg-subtle, #f1f5f9);
  }

  .glb-cselect-option.is-selected {
    color: var(--pg-accent, #2563eb);
    font-weight: 600;
  }

  .glb-cselect-option.is-disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .glb-cselect-opt-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .glb-cselect-opt-check {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    width: 14px;
  }
`;

class CustomSelect {
  static activeInstance = null;
  static globalListenersBound = false;

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-cselect-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-cselect-styles";
    style.textContent = CUSTOM_SELECT_CSS;
    document.head.appendChild(style);
  }

  static enhance(selectEl, options = {}) {
    if (!selectEl) return null;
    CustomSelect.ensureStyles();
    if (selectEl._customSelect) {
      selectEl._customSelect.sync();
      return selectEl._customSelect;
    }
    return new CustomSelect(selectEl, options);
  }

  static enhanceAll(root = document) {
    if (!root) return [];
    CustomSelect.ensureStyles();
    const results = [];
    root.querySelectorAll("select").forEach((sel) => {
      results.push(CustomSelect.enhance(sel));
    });
    return results;
  }

  static closeActive() {
    if (CustomSelect.activeInstance) {
      CustomSelect.activeInstance.close();
    }
  }

  static _bindGlobalListeners() {
    if (CustomSelect.globalListenersBound || typeof window === "undefined") return;
    CustomSelect.globalListenersBound = true;

    window.addEventListener("mousedown", (e) => {
      const inst = CustomSelect.activeInstance;
      if (!inst) return;
      if (inst.wrapper.contains(e.target) || inst.menu.contains(e.target)) return;
      inst.close();
    });

    window.addEventListener("resize", () => CustomSelect.closeActive());
    window.addEventListener(
      "scroll",
      (e) => {
        const inst = CustomSelect.activeInstance;
        if (!inst) return;
        if (e.target instanceof Node && inst.menu.contains(e.target)) return;
        inst.close();
      },
      true
    );
  }

  constructor(selectEl, options = {}) {
    CustomSelect.ensureStyles();
    CustomSelect._bindGlobalListeners();
    this.select = selectEl;
    this.select._customSelect = this;
    this.options = options;
    this.isOpen = false;
    this.focusedIndex = -1;
    this._wasConnected = Boolean(selectEl.isConnected);
    this._destroyed = false;

    this.wrapper = document.createElement("div");
    this.wrapper.className = "glb-cselect";
    if (selectEl.classList.contains("glb-ide-select-full")) {
      this.wrapper.classList.add("is-full");
    }

    this.trigger = document.createElement("button");
    this.trigger.type = "button";
    this.trigger.className = "glb-cselect-trigger";
    this.trigger.setAttribute("aria-haspopup", "listbox");
    this.trigger.setAttribute("aria-expanded", "false");
    if (selectEl.getAttribute("aria-label")) {
      this.trigger.setAttribute("aria-label", selectEl.getAttribute("aria-label"));
    }

    this.labelSpan = document.createElement("span");
    this.labelSpan.className = "glb-cselect-label";

    this.iconSpan = document.createElement("span");
    this.iconSpan.className = "glb-cselect-chevron";
    this.iconSpan.innerHTML = CHEVRON_SVG;

    this.trigger.append(this.labelSpan, this.iconSpan);

    this.menu = document.createElement("div");
    this.menu.className = "glb-cselect-menu";
    this.menu.setAttribute("role", "listbox");
    this.menu.hidden = true;

    selectEl.classList.add("glb-cselect-native");
    selectEl.tabIndex = -1;
    selectEl.setAttribute("aria-hidden", "true");
    if (selectEl.parentNode) {
      selectEl.parentNode.insertBefore(this.wrapper, selectEl);
    }
    this.wrapper.append(selectEl, this.trigger);
    document.body.appendChild(this.menu);

    this._onSelectChange = () => this.sync();
    this._observer = new MutationObserver(() => this.sync());
    this._observer.observe(selectEl, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "selected", "value"]
    });

    this._bindEvents();
    this.sync();
  }

  _bindEvents() {
    this.trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.select.disabled) return;
      if (this.isOpen) this.close();
      else this.open();
    });

    this.trigger.addEventListener("keydown", (e) => {
      if (this.select.disabled) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          this._moveFocus(e.key === "ArrowDown" ? 1 : -1);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else if (this.focusedIndex >= 0) {
          this._chooseIndex(this.focusedIndex);
        }
      } else if (e.key === "Escape" && this.isOpen) {
        e.preventDefault();
        this.close();
      }
    });

    this.select.addEventListener("change", this._onSelectChange);
  }

  sync() {
    if (this._destroyed) return;

    if (this.select.isConnected) {
      this._wasConnected = true;
    } else if (this._wasConnected) {
      this.destroy();
      return;
    }

    const opts = Array.from(this.select.options);
    const selectedOpt = opts[this.select.selectedIndex] || opts[0] || null;

    this.trigger.disabled = Boolean(this.select.disabled);
    this.wrapper.classList.toggle("is-disabled", Boolean(this.select.disabled));
    this.labelSpan.textContent = selectedOpt ? selectedOpt.textContent : "Select...";

    this.menu.innerHTML = "";
    opts.forEach((opt, idx) => {
      const isSelected = idx === this.select.selectedIndex;
      const item = document.createElement("div");
      item.className = "glb-cselect-option" + (isSelected ? " is-selected" : "");
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(isSelected));
      if (opt.disabled) item.classList.add("is-disabled");

      const text = document.createElement("span");
      text.className = "glb-cselect-opt-text";
      text.textContent = opt.textContent;

      const check = document.createElement("span");
      check.className = "glb-cselect-opt-check";
      check.innerHTML = isSelected ? CHECK_SVG : "";

      item.append(text, check);
      item.addEventListener("mouseenter", () => this._setFocusedIndex(idx));
      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        if (opt.disabled) return;
        this._chooseIndex(idx);
      });

      this.menu.appendChild(item);
    });
  }

  open() {
    if (this._destroyed || this.isOpen || this.select.disabled) return;
    CustomSelect.closeActive();
    if (!this.menu.isConnected) document.body.appendChild(this.menu);
    this.sync();
    if (this._destroyed) return;

    this.isOpen = true;
    CustomSelect.activeInstance = this;
    this.wrapper.classList.add("is-open");
    this.trigger.setAttribute("aria-expanded", "true");
    this.menu.hidden = false;

    const rect = this.trigger.getBoundingClientRect();
    const minW = Math.max(rect.width, 130);
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const maxMenuH = 240;

    this.menu.style.minWidth = `${minW}px`;
    this.menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - minW - 8))}px`;

    if (spaceBelow < 160 && spaceAbove > spaceBelow) {
      this.menu.style.top = "auto";
      this.menu.style.bottom = `${window.innerHeight - rect.top + 4}px`;
      this.menu.style.maxHeight = `${Math.min(maxMenuH, spaceAbove - 12)}px`;
    } else {
      this.menu.style.bottom = "auto";
      this.menu.style.top = `${rect.bottom + 4}px`;
      this.menu.style.maxHeight = `${Math.min(maxMenuH, spaceBelow - 12)}px`;
    }

    this._setFocusedIndex(Math.max(0, this.select.selectedIndex));
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    if (CustomSelect.activeInstance === this) {
      CustomSelect.activeInstance = null;
    }
    this.wrapper.classList.remove("is-open");
    this.trigger.setAttribute("aria-expanded", "false");
    this.menu.hidden = true;
  }

  _moveFocus(delta) {
    const items = this.menu.querySelectorAll(".glb-cselect-option");
    if (items.length === 0) return;
    const next = (this.focusedIndex + delta + items.length) % items.length;
    this._setFocusedIndex(next);
    items[next]?.scrollIntoView({ block: "nearest" });
  }

  _setFocusedIndex(idx) {
    this.focusedIndex = idx;
    this.menu.querySelectorAll(".glb-cselect-option").forEach((el, i) => {
      el.classList.toggle("is-focused", i === idx);
    });
  }

  _chooseIndex(idx) {
    const opt = this.select.options[idx];
    if (!opt || opt.disabled) return;
    const changed = this.select.selectedIndex !== idx;
    this.select.selectedIndex = idx;
    this.select.value = opt.value;
    this.close();
    this.sync();
    if (changed) {
      this.select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;
    this.close();
    this._observer?.disconnect();
    this.select?.removeEventListener("change", this._onSelectChange);
    this.menu?.remove();
    if (this.select) {
      this.select.classList.remove("glb-cselect-native");
      this.select.tabIndex = 0;
      this.select.removeAttribute("aria-hidden");
      if (this.wrapper?.parentNode) {
        this.wrapper.parentNode.insertBefore(this.select, this.wrapper);
      }
      delete this.select._customSelect;
    }
    this.wrapper?.remove();
  }
}

export { CustomSelect };
