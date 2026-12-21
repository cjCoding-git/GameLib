const CHEVRON_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
const CHECK_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

const OVERFLOW_CSS = `
  .glb-tab-overflow-hidden {
    display: none !important;
  }

  .glb-tab-overflow-trigger {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    padding: 0 9px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: #334155;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    flex-shrink: 0;
    cursor: pointer;
  }

  .glb-tab-overflow-trigger:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  .glb-tab-overflow-trigger.is-active {
    background: #eff6ff;
    color: #2563eb;
    font-weight: 600;
  }

  .glb-tab-overflow-trigger[hidden] {
    display: none !important;
  }

  .glb-tab-overflow-menu {
    position: fixed;
    z-index: 10000;
    min-width: 150px;
    padding: 4px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
  }

  .glb-tab-overflow-menu[hidden] {
    display: none !important;
  }

  .glb-tab-overflow-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 7px 9px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: #0f172a;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
  }

  .glb-tab-overflow-item:hover {
    background: #f1f5f9;
  }

  .glb-tab-overflow-item.is-active {
    background: #eff6ff;
    color: #2563eb;
    font-weight: 600;
  }
`;

function ensureStyles() {
  if (document.getElementById("glb-tab-overflow-styles")) return;
  const style = document.createElement("style");
  style.id = "glb-tab-overflow-styles";
  style.textContent = OVERFLOW_CSS;
  document.head.appendChild(style);
}

function isBtnActive(btn) {
  return (
    btn.classList.contains("is-active") ||
    btn.classList.contains("active") ||
    btn.getAttribute("aria-selected") === "true" ||
    btn.getAttribute("aria-pressed") === "true"
  );
}

export function attachHeaderTabOverflow({ headerEl, tabsEl, primaryKeys = ["scene", "logic"] }) {
  if (!headerEl || !tabsEl) return { update() {}, destroy() {} };
  ensureStyles();

  const primarySet = new Set(primaryKeys.map((k) => String(k).toLowerCase()));
  const triggerBtn = document.createElement("button");
  triggerBtn.type = "button";
  triggerBtn.className = "glb-tab-overflow-trigger";
  triggerBtn.setAttribute("aria-haspopup", "menu");
  triggerBtn.setAttribute("aria-expanded", "false");
  triggerBtn.hidden = true;

  const labelEl = document.createElement("span");
  labelEl.textContent = "More";
  const chevronEl = document.createElement("span");
  chevronEl.style.display = "inline-flex";
  chevronEl.innerHTML = CHEVRON_SVG;
  triggerBtn.append(labelEl, chevronEl);
  tabsEl.appendChild(triggerBtn);

  const menuEl = document.createElement("div");
  menuEl.className = "glb-tab-overflow-menu";
  menuEl.setAttribute("role", "menu");
  menuEl.hidden = true;
  document.body.appendChild(menuEl);

  let isOpen = false;
  let isUpdating = false;
  let currentSecondary = [];

  const getTabButtons = () =>
    Array.from(tabsEl.querySelectorAll("button")).filter((btn) => btn !== triggerBtn);

  const isPrimary = (btn) => {
    const key = (btn.dataset.workspace || btn.dataset.tab || btn.textContent || "").trim().toLowerCase();
    return primarySet.has(key);
  };

  const syncTriggerState = () => {
    const activeHidden = currentSecondary.find(isBtnActive);
    labelEl.textContent = activeHidden ? activeHidden.textContent.trim() : "More";
    triggerBtn.classList.toggle("is-active", Boolean(activeHidden));
  };

  const closeMenu = () => {
    if (!isOpen) return;
    isOpen = false;
    menuEl.hidden = true;
    triggerBtn.setAttribute("aria-expanded", "false");
  };

  const openMenu = () => {
    if (currentSecondary.length === 0) return;
    menuEl.innerHTML = "";
    for (const btn of currentSecondary) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "glb-tab-overflow-item" + (isBtnActive(btn) ? " is-active" : "");
      item.setAttribute("role", "menuitem");

      const text = document.createElement("span");
      text.textContent = btn.textContent.trim();
      const check = document.createElement("span");
      check.style.display = "inline-flex";
      check.innerHTML = isBtnActive(btn) ? CHECK_SVG : "";

      item.append(text, check);
      item.addEventListener("click", () => {
        closeMenu();
        btn.click();
        update();
      });
      menuEl.appendChild(item);
    }

    menuEl.hidden = false;
    isOpen = true;
    triggerBtn.setAttribute("aria-expanded", "true");

    const rect = triggerBtn.getBoundingClientRect();
    const menuW = Math.max(150, menuEl.offsetWidth || 150);
    menuEl.style.top = `${rect.bottom + 4}px`;
    menuEl.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - menuW - 8))}px`;
  };

  const mutObserver = new MutationObserver(() => {
    if (isUpdating) return;
    update();
  });

  const update = () => {
    if (isUpdating || !headerEl.isConnected || headerEl.clientWidth === 0) return;
    isUpdating = true;
    try {
      const buttons = getTabButtons();
      for (const btn of buttons) {
        btn.classList.remove("glb-tab-overflow-hidden");
        btn.style.flexShrink = "0";
        btn.style.whiteSpace = "nowrap";
      }
      triggerBtn.hidden = true;

      // Skip tabs already hidden by 2D/3D engine mode
      const modeVisible = buttons.filter((btn) => getComputedStyle(btn).display !== "none");
      const secondaryBtns = modeVisible.filter((btn) => !isPrimary(btn));

      if (secondaryBtns.length === 0) {
        currentSecondary = [];
        closeMenu();
        return;
      }

      const overflows =
        headerEl.scrollWidth > headerEl.clientWidth + 1 ||
        tabsEl.scrollWidth > tabsEl.clientWidth + 1;

      if (overflows) {
        for (const btn of secondaryBtns) {
          btn.classList.add("glb-tab-overflow-hidden");
        }
        currentSecondary = secondaryBtns;
        triggerBtn.hidden = false;
        syncTriggerState();
      } else {
        currentSecondary = [];
        closeMenu();
      }
    } finally {
      mutObserver.takeRecords();
      isUpdating = false;
    }
  };

  triggerBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOpen) closeMenu();
    else openMenu();
  });

  const onOutsideDown = (e) => {
    if (!isOpen) return;
    if (triggerBtn.contains(e.target) || menuEl.contains(e.target)) return;
    closeMenu();
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape" && isOpen) closeMenu();
  };
  const onResize = () => {
    closeMenu();
    update();
  };

  window.addEventListener("mousedown", onOutsideDown);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", onResize);

  const resizeObserver = new ResizeObserver(() => update());
  resizeObserver.observe(headerEl);
  resizeObserver.observe(tabsEl);

  mutObserver.observe(tabsEl, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "hidden", "style", "aria-selected", "aria-pressed"]
  });

  requestAnimationFrame(update);

  return {
    update,
    destroy() {
      closeMenu();
      resizeObserver.disconnect();
      mutObserver.disconnect();
      window.removeEventListener("mousedown", onOutsideDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      for (const btn of getTabButtons()) {
        btn.classList.remove("glb-tab-overflow-hidden");
      }
      triggerBtn.remove();
      menuEl.remove();
    }
  };
}
