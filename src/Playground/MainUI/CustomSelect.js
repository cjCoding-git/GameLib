const CHEVRON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
const CHECK_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

class CustomSelect {
  static activeInstance = null;
  static globalListenersBound = false;

  static enhance(selectEl, options = {}) {
    if (!selectEl) return null;
    if (selectEl._customSelect) {
      selectEl._customSelect.sync();
      return selectEl._customSelect;
    }
    return new CustomSelect(selectEl, options);
  }

  static enhanceAll(root = document) {
    if (!root) return [];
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
        if (inst.menu.contains(e.target)) return;
        inst.close();
      },
      true
    );
  }

  constructor(selectEl, options = {}) {
    CustomSelect._bindGlobalListeners();
    this.select = selectEl;
    this.select._customSelect = this;
    this.options = options;
    this.isOpen = false;
    this.focusedIndex = -1;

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

    // Floating menu mounted to body so sidebar scroll containers never clip it
    this.menu = document.createElement("div");
    this.menu.className = "glb-cselect-menu";
    this.menu.setAttribute("role", "listbox");
    this.menu.hidden = true;

    // Keep native select in DOM for form compatibility & event dispatch
    selectEl.classList.add("glb-cselect-native");
    selectEl.tabIndex = -1;
    selectEl.setAttribute("aria-hidden", "true");
    selectEl.parentNode.insertBefore(this.wrapper, selectEl);
    this.wrapper.append(selectEl, this.trigger);
    document.body.appendChild(this.menu);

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
          const dir = e.key === "ArrowDown" ? 1 : -1;
          this._moveFocus(dir);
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

    this.select.addEventListener("change", () => this.sync());
  }

  sync() {
    if (!this.select.isConnected) {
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

      item.addEventListener("mouseenter", () => {
        this._setFocusedIndex(idx);
      });

      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        if (opt.disabled) return;
        this._chooseIndex(idx);
      });

      this.menu.appendChild(item);
    });
  }

  open() {
    if (this.isOpen || this.select.disabled) return;
    CustomSelect.closeActive();
    this.sync();

    this.isOpen = true;
    CustomSelect.activeInstance = this;
    this.wrapper.classList.add("is-open");
    this.trigger.setAttribute("aria-expanded", "true");
    this.menu.hidden = false;

    const rect = this.trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const maxMenuH = 240;

    this.menu.style.minWidth = `${Math.max(rect.width, 130)}px`;
    this.menu.style.left = `${Math.min(rect.left, window.innerWidth - Math.max(rect.width, 130) - 8)}px`;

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
    this.close();
    this._observer?.disconnect();
    this.menu?.remove();
    if (this.select) {
      delete this.select._customSelect;
    }
  }
}

export { CustomSelect };
