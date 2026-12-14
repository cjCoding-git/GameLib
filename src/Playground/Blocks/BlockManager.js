import { Block } from "./Block.js";

class BlockManager {
  static WILDCARD_TYPE = {
    id: "any",
    label: "Any",
    color: "#64748b",
    shape: "circle",
    defaultValue: null
  };

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-blocks-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-blocks-styles";
    style.textContent = BlockManager.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.pinTypes = new Map(); // typeId -> pin/signal type definition supplied by host editor
    this.blockDefinitions = new Map(); // typeId -> block blueprint supplied by host editor

    this.rootGraph = {
      id: "root",
      nodes: [],
      links: []
    };

    // Host editor callbacks (optional)
    this.evaluator = typeof options.evaluator === "function" ? options.evaluator : null;
    this.onGraphChange = typeof options.onGraphChange === "function" ? options.onGraphChange : null;
    this.formatValue = typeof options.formatValue === "function" ? options.formatValue : BlockManager.defaultFormatValue;

    // Runtime & Telemetry state
    this.isRunning = false;
    this.telemetryValues = new Map(); // `${graphId}:${fromNode}:${fromPin}` -> display string

    // Camera state
    this.mainCam = { x: 0, y: 0, zoom: 1 };
    this.dialogCam = { x: 0, y: 0, zoom: 1 };

    // UI & Interaction state
    this.container = null;
    this.dom = {};
    this.selectedNodeId = null;
    this.selectedLinkId = null;
    this.activeSwallowId = null;
    this.selectedInnerNodeId = null;
    this.selectedInnerLinkId = null;
    this.renamingSwallowId = null;

    this.spacePressed = false;
    this.panState = null;
    this.suppressNextContextMenu = false;
    this.dragInfo = null;
    this.wireDrag = null;
    this.snapGuides = [];
    this.paletteDragTypeId = null;
    this.collapsedCategories = new Set();
    this.toastTimer = null;

    this._boundWindowMouseMove = this._onWindowMouseMove.bind(this);
    this._boundWindowMouseUp = this._onWindowMouseUp.bind(this);
    this._boundWindowMouseDown = this._onWindowMouseDown.bind(this);
    this._boundWindowKeyDown = this._onWindowKeyDown.bind(this);
    this._boundWindowKeyUp = this._onWindowKeyUp.bind(this);

    if (Array.isArray(options.types)) {
      this.registerTypes(options.types);
    }
    if (Array.isArray(options.blocks)) {
      this.registerBlockTypes(options.blocks);
    }
  }

  static defaultFormatValue(val) {
    if (val === null || val === undefined) return "—";
    if (typeof val === "boolean") return val ? "true" : "false";
    if (typeof val === "number") {
      if (Number.isNaN(val)) return "0.00";
      const sign = val > 0 ? "+" : "";
      return Math.abs(val) < 0.1 && val !== 0 ? sign + val.toFixed(3) : sign + val.toFixed(2);
    }
    return String(val);
  }

  /* =========================================================================
   * Editor Registration API (Types & Nodes supplied by host editors)
   * ========================================================================= */

  registerType(typeDef) {
    if (!typeDef || !typeDef.id) return this;
    this.pinTypes.set(typeDef.id, {
      id: typeDef.id,
      label: typeDef.label || typeDef.id,
      color: typeDef.color || "#2563eb",
      shape: typeDef.shape || "circle",
      defaultValue: typeDef.defaultValue !== undefined ? typeDef.defaultValue : null,
      isCompatibleWith: typeof typeDef.isCompatibleWith === "function" ? typeDef.isCompatibleWith : null
    });
    this.render();
    return this;
  }

  registerTypes(typeDefs = []) {
    typeDefs.forEach((def) => this.registerType(def));
    return this;
  }

  _getPinType(typeId) {
    if (!typeId || typeId === "any") return BlockManager.WILDCARD_TYPE;
    return this.pinTypes.get(typeId) || {
      id: typeId,
      label: typeId,
      color: "#64748b",
      shape: "circle",
      defaultValue: null
    };
  }

  _areTypesCompatible(sourceTypeId, targetTypeId) {
    if (!sourceTypeId || !targetTypeId) return true;
    if (sourceTypeId === "any" || targetTypeId === "any") return true;
    if (sourceTypeId === targetTypeId) return true;

    const srcDef = this.pinTypes.get(sourceTypeId);
    if (srcDef?.isCompatibleWith && srcDef.isCompatibleWith(targetTypeId)) return true;

    const dstDef = this.pinTypes.get(targetTypeId);
    if (dstDef?.isCompatibleWith && dstDef.isCompatibleWith(sourceTypeId)) return true;

    return false;
  }

  /**
   * Register a reusable block definition supplied by a host editor.
   * @param {{
   *   typeId: string,
   *   title: string,
   *   category?: string,
   *   badge?: string,
   *   headerColor?: string,
   *   headerTextColor?: string,
   *   undeletable?: boolean,
   *   inputs?: Array<{ id: string, label?: string, type?: string, literal?: any, editable?: boolean }>,
   *   outputs?: Array<{ id: string, label?: string, type?: string }>,
   *   data?: object
   * }} blockDef
   */
  registerBlockType(blockDef) {
    if (!blockDef || !blockDef.typeId) return this;
    this.blockDefinitions.set(blockDef.typeId, {
      typeId: blockDef.typeId,
      title: blockDef.title || blockDef.typeId,
      category: blockDef.category || "Nodes",
      badge: blockDef.badge || blockDef.outputs?.[0]?.type || blockDef.inputs?.[0]?.type || "node",
      headerColor: blockDef.headerColor || null,
      headerTextColor: blockDef.headerTextColor || null,
      undeletable: Boolean(blockDef.undeletable),
      inputs: blockDef.inputs || [],
      outputs: blockDef.outputs || [],
      data: blockDef.data || {}
    });
    this.render();
    return this;
  }

  registerBlockTypes(blockDefs = []) {
    blockDefs.forEach((def) => this.registerBlockType(def));
    return this;
  }

  clearDefinitions() {
    this.blockDefinitions.clear();
    this.pinTypes.clear();
    this.render();
  }

  /* =========================================================================
   * Graph & Telemetry API
   * ========================================================================= */

  createBlockInstance(typeId, x = 60, y = 60, overrides = {}) {
    if (typeId === "__swallow__") {
      const count = this.rootGraph.nodes.filter((n) => n.kind === "swallow").length + 1;
      return new Block({
        typeId: "__swallow__",
        kind: "swallow",
        title: overrides.title || `Swallow Group #${count}`,
        x,
        y,
        ...overrides
      });
    }
    if (typeId === "__reroute__") {
      return new Block({
        typeId: "__reroute__",
        kind: "reroute",
        title: "Reroute",
        pinType: overrides.pinType || "any",
        x,
        y,
        inputs: [{ id: "in", label: "", type: overrides.pinType || "any" }],
        outputs: [{ id: "out", label: "", type: overrides.pinType || "any" }],
        ...overrides
      });
    }

    const def = this.blockDefinitions.get(typeId);
    if (!def) return null;

    return new Block({
      typeId: def.typeId,
      kind: "standard",
      title: def.title,
      category: def.category,
      headerColor: def.headerColor,
      headerTextColor: def.headerTextColor,
      undeletable: def.undeletable,
      inputs: def.inputs,
      outputs: def.outputs,
      data: def.data,
      x,
      y,
      ...overrides
    });
  }

  addBlock(blockOrTypeId, x = 60, y = 60, targetGraph = this.rootGraph) {
    const block = blockOrTypeId instanceof Block
      ? blockOrTypeId
      : this.createBlockInstance(blockOrTypeId, x, y);
    if (!block) return null;

    targetGraph.nodes.push(block);
    this._notifyChange("addBlock", { block });
    this.render();
    return block;
  }

  setRunning(running) {
    this.isRunning = Boolean(running);
    if (!this.isRunning) {
      this.telemetryValues.clear();
    }
    this.render();
  }

  /**
   * Push live telemetry values from the running game loop onto active output pins.
   */
  setPinTelemetry(nodeId, pinId, rawValue, graphId = "root") {
    this.telemetryValues.set(`${graphId}:${nodeId}:${pinId}`, this.formatValue(rawValue));
    if (this.isRunning) {
      this.updateLiveBadges();
    }
  }

  tickTelemetry(context = {}) {
    if (!this.isRunning) return;
    this.updateLiveBadges(context);
  }

  exportGraph() {
    return {
      nodes: this.rootGraph.nodes.map((n) => n.toJSON()),
      links: this.rootGraph.links.map((l) => ({ ...l }))
    };
  }

  importGraph(serialized) {
    this.activeSwallowId = null;
    this.selectedNodeId = null;
    this.selectedLinkId = null;
    this.rootGraph.nodes = (serialized?.nodes || []).map((n) => Block.fromJSON(n));
    this.rootGraph.links = (serialized?.links || []).map((l) => ({ ...l }));
    this.render();
  }

  _notifyChange(reason, detail = {}) {
    if (this.onGraphChange) {
      this.onGraphChange({ reason, detail, graph: this.rootGraph });
    }
  }

  /* =========================================================================
   * UI Mounting & DOM Scaffold
   * ========================================================================= */

  mount(container) {
    if (!container) return this;
    BlockManager.ensureStyles();
    this.unmount();
    this.container = container;

    container.innerHTML = `
      <div class="glb-blocks-root">
        <div class="glb-workspace">
          <aside class="glb-palette-sidebar" aria-label="Node Palette">
            <div class="glb-palette-top">
              <div class="glb-palette-title-row">
                <span class="glb-palette-title">Node Palette</span>
                <span class="glb-palette-target" data-ref="paletteTarget">Main Graph</span>
              </div>
              <input type="text" class="glb-palette-search" data-ref="paletteSearch" placeholder="Search nodes..." aria-label="Search nodes" />
            </div>
            <div class="glb-palette-list" data-ref="paletteList"></div>
          </aside>

          <div class="glb-graph-surface" data-ref="mainSurface">
            <div class="glb-world-layer" data-ref="mainWorld"></div>
            <svg class="glb-wires" data-ref="mainWires"></svg>
            <div data-ref="mainBadges"></div>
            <div class="glb-camera-hud">
              <span data-ref="mainCamLabel">0, 0</span>
              <div class="glb-zoom-controls">
                <button type="button" class="glb-hud-btn glb-zoom-step" data-ref="btnMainZoomOut" title="Zoom Out">−</button>
                <span class="glb-zoom-readout" data-ref="mainZoomLabel">100%</span>
                <button type="button" class="glb-hud-btn glb-zoom-step" data-ref="btnMainZoomIn" title="Zoom In">+</button>
              </div>
              <button type="button" class="glb-hud-btn" data-ref="btnResetMainCam">Reset</button>
            </div>
          </div>
        </div>

        <div class="glb-dialog-backdrop" data-ref="dialogBackdrop" hidden>
          <div class="glb-dialog-box" role="dialog" aria-modal="true">
            <div class="glb-dialog-header">
              <div class="glb-dialog-title-wrap">
                <span class="glb-dialog-eyebrow">Swallow Node Sub-Graph Editor</span>
                <div class="glb-dialog-title-row">
                  <input type="text" class="glb-dialog-name-input" data-ref="dialogNameInput" aria-label="Swallow node name" />
                  <span class="glb-dialog-sub">Pan canvas, right-click to add nodes, or drag pins to rewire.</span>
                </div>
              </div>
              <div class="glb-dialog-actions">
                <button type="button" class="glb-btn" data-ref="btnDialogUnpack">Unpack All to Main Graph</button>
                <button type="button" class="glb-btn glb-btn-primary" data-ref="btnDialogClose">Done</button>
              </div>
            </div>
            <div class="glb-dialog-body glb-graph-surface" data-ref="dialogSurface">
              <div class="glb-world-layer" data-ref="dialogWorld"></div>
              <svg class="glb-wires" data-ref="dialogWires"></svg>
              <div data-ref="dialogBadges"></div>
              <div class="glb-camera-hud">
                <span data-ref="dialogCamLabel">0, 0</span>
                <div class="glb-zoom-controls">
                  <button type="button" class="glb-hud-btn glb-zoom-step" data-ref="btnDialogZoomOut" title="Zoom Out">−</button>
                  <span class="glb-zoom-readout" data-ref="dialogZoomLabel">100%</span>
                  <button type="button" class="glb-hud-btn glb-zoom-step" data-ref="btnDialogZoomIn" title="Zoom In">+</button>
                </div>
                <button type="button" class="glb-hud-btn" data-ref="btnResetDialogCam">Reset</button>
              </div>
            </div>
          </div>
        </div>

        <div class="glb-ctx-menu" data-ref="ctxMenu" hidden></div>
        <div class="glb-toast" data-ref="toast" hidden></div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    this._bindEvents();
    this.render();
    return this;
  }

  unmount() {
    window.removeEventListener("mousemove", this._boundWindowMouseMove);
    window.removeEventListener("mouseup", this._boundWindowMouseUp);
    window.removeEventListener("mousedown", this._boundWindowMouseDown);
    window.removeEventListener("keydown", this._boundWindowKeyDown);
    window.removeEventListener("keyup", this._boundWindowKeyUp);
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  showToast(message) {
    if (!this.dom.toast) return;
    this.dom.toast.textContent = message;
    this.dom.toast.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      if (this.dom.toast) this.dom.toast.hidden = true;
    }, 2400);
  }

  _bindEvents() {
    window.addEventListener("mousemove", this._boundWindowMouseMove);
    window.addEventListener("mouseup", this._boundWindowMouseUp);
    window.addEventListener("mousedown", this._boundWindowMouseDown);
    window.addEventListener("keydown", this._boundWindowKeyDown);
    window.addEventListener("keyup", this._boundWindowKeyUp);

    this.dom.paletteSearch.addEventListener("input", () => this._renderPalette());

    this.dom.btnResetMainCam.addEventListener("click", () => {
      this.mainCam = { x: 0, y: 0, zoom: 1 };
      this.render();
    });

    this.dom.btnResetDialogCam.addEventListener("click", () => {
      this.dialogCam = { x: 0, y: 0, zoom: 1 };
      this._renderDialog();
    });

    this.dom.btnMainZoomIn.addEventListener("click", () => this._zoomSurfaceCenter("main", 1.15));
    this.dom.btnMainZoomOut.addEventListener("click", () => this._zoomSurfaceCenter("main", 1 / 1.15));
    this.dom.btnDialogZoomIn.addEventListener("click", () => this._zoomSurfaceCenter("dialog", 1.15));
    this.dom.btnDialogZoomOut.addEventListener("click", () => this._zoomSurfaceCenter("dialog", 1 / 1.15));

    this.dom.mainSurface.addEventListener("wheel", (e) => this._onSurfaceWheel("main", e), { passive: false });
    this.dom.dialogSurface.addEventListener("wheel", (e) => this._onSurfaceWheel("dialog", e), { passive: false });

    this.dom.dialogNameInput.addEventListener("input", () => {
      const swallow = this._getActiveSwallow();
      if (!swallow) return;
      swallow.title = this.dom.dialogNameInput.value.trim() || "Swallow Group";
      this._renderPalette();
      this._renderGraphView({
        scope: "main",
        graph: this.rootGraph,
        surfaceEl: this.dom.mainSurface,
        worldEl: this.dom.mainWorld,
        wiresEl: this.dom.mainWires,
        badgesEl: this.dom.mainBadges,
        selectedId: this.selectedNodeId,
        selectedWireId: this.selectedLinkId,
        swallowOwner: null
      });
    });

    this.dom.btnDialogClose.addEventListener("click", () => this.closeSwallowDialog());
    this.dom.btnDialogUnpack.addEventListener("click", () => {
      const swallow = this._getActiveSwallow();
      if (swallow) this.unpackSwallowNode(swallow);
    });
    this.dom.dialogBackdrop.addEventListener("mousedown", (e) => {
      if (e.target === this.dom.dialogBackdrop) this.closeSwallowDialog();
    });

    this._bindPaletteDropTarget(this.dom.mainSurface, () => this.mainCam);
    this._bindPaletteDropTarget(this.dom.dialogSurface, () => this.dialogCam);

    this._setupSurfacePanning("main", this.dom.mainSurface, () => this.mainCam);
    this._setupSurfacePanning("dialog", this.dom.dialogSurface, () => this.dialogCam);

    this.dom.mainSurface.addEventListener("contextmenu", (e) => this._onSurfaceContextMenu("main", e));
    this.dom.dialogSurface.addEventListener("contextmenu", (e) => this._onSurfaceContextMenu("dialog", e));
  }

  /* =========================================================================
   * Rendering
   * ========================================================================= */

  render() {
    if (!this.container) return;

    this._renderTypeLegend();
    this._renderPalette();
    this._applyCameraTransform("main");

    if (this.dom.statusHint) {
      this.dom.statusHint.textContent = this.isRunning
        ? "Running: Live telemetry badges and directional signal pulses are active on wires."
        : "Stopped: Clean wires shown. Drag blocks from the palette, pan by dragging canvas, and Alt+Click or drag input pins to disconnect.";
    }

    this._renderGraphView({
      scope: "main",
      graph: this.rootGraph,
      surfaceEl: this.dom.mainSurface,
      worldEl: this.dom.mainWorld,
      wiresEl: this.dom.mainWires,
      badgesEl: this.dom.mainBadges,
      selectedId: this.selectedNodeId,
      selectedWireId: this.selectedLinkId,
      swallowOwner: null
    });

    if (this.activeSwallowId) {
      this._renderDialog();
    }
  }

  _renderTypeLegend() {
    const legendEl = this.dom.typeLegend;
    if (!legendEl) return;
    legendEl.innerHTML = "";
    const types = Array.from(this.pinTypes.values());
    types.forEach((t) => {
      const item = document.createElement("span");
      item.className = "glb-legend-item";
      const dot = document.createElement("span");
      dot.className = "glb-pin connected";
      dot.dataset.shape = t.shape;
      dot.style.borderColor = t.color;
      dot.style.backgroundColor = t.color;
      dot.style.pointerEvents = "none";
      item.append(dot, document.createTextNode(t.label));
      legendEl.appendChild(item);
    });
  }

  _renderPalette() {
    const listEl = this.dom.paletteList;
    const targetBadge = this.dom.paletteTarget;
    if (!listEl || !targetBadge) return;

    const query = this.dom.paletteSearch.value.trim().toLowerCase();
    const swallow = this._getActiveSwallow();

    if (swallow) {
      targetBadge.textContent = `Inside: ${swallow.title}`;
      targetBadge.classList.add("is-sub");
    } else {
      targetBadge.textContent = "Main Graph";
      targetBadge.classList.remove("is-sub");
    }

    listEl.innerHTML = "";

    // Built-in structural primitives (always available regardless of editor)
    const structuralItems = [
      {
        typeId: "__swallow__",
        title: "Swallow Node",
        badge: "group",
        swatch: "#4f46e5",
        disabled: Boolean(swallow)
      },
      {
        typeId: "__reroute__",
        title: "Reroute Waypoint",
        badge: "any",
        swatch: "#64748b",
        disabled: false
      }
    ].filter((it) => !query || it.title.toLowerCase().includes(query) || it.badge.includes(query));

    if (structuralItems.length > 0) {
      this._appendPaletteGroup(listEl, "Containers & Routing", structuralItems, Boolean(query));
    }

    // Dynamic blocks supplied by the active editor
    const grouped = new Map();
    this.blockDefinitions.forEach((def) => {
      if (query && !def.title.toLowerCase().includes(query) && !def.category.toLowerCase().includes(query)) {
        return;
      }
      if (!grouped.has(def.category)) grouped.set(def.category, []);
      const badgeType = this._getPinType(def.badge);
      grouped.get(def.category).push({
        typeId: def.typeId,
        title: def.title,
        badge: def.badge,
        swatch: def.headerColor || badgeType.color,
        disabled: false
      });
    });

    if (grouped.size === 0 && this.blockDefinitions.size === 0) {
      const empty = document.createElement("div");
      empty.className = "glb-palette-empty";
      empty.textContent = "Editor-specific blocks will appear here once registered.";
      listEl.appendChild(empty);
    } else {
      grouped.forEach((items, categoryName) => {
        this._appendPaletteGroup(listEl, categoryName, items, Boolean(query));
      });
    }
  }

  _appendPaletteGroup(listEl, groupLabel, items, forceExpand = false) {
    const isCollapsed = !forceExpand && this.collapsedCategories.has(groupLabel);
    const grpEl = document.createElement("div");
    grpEl.className = "glb-palette-group" + (isCollapsed ? " is-collapsed" : "");

    const lbl = document.createElement("button");
    lbl.type = "button";
    lbl.className = "glb-palette-group-label";
    lbl.setAttribute("aria-expanded", String(!isCollapsed));

    const titleWrap = document.createElement("span");
    titleWrap.className = "glb-palette-group-title";
    const chevron = document.createElement("span");
    chevron.className = "glb-palette-chevron";
    chevron.textContent = isCollapsed ? "▸" : "▾";
    titleWrap.append(chevron, document.createTextNode(groupLabel));

    const countTag = document.createElement("span");
    countTag.className = "glb-palette-group-count";
    countTag.textContent = String(items.length);

    lbl.append(titleWrap, countTag);
    lbl.addEventListener("click", () => {
      if (this.collapsedCategories.has(groupLabel)) {
        this.collapsedCategories.delete(groupLabel);
      } else {
        this.collapsedCategories.add(groupLabel);
      }
      this._renderPalette();
    });
    grpEl.appendChild(lbl);

    const itemsWrap = document.createElement("div");
    itemsWrap.className = "glb-palette-group-items";

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "glb-palette-item" + (item.disabled ? " disabled" : "");
      card.draggable = !item.disabled;
      card.title = item.disabled
        ? "Swallow nodes cannot be nested inside another Swallow node"
        : `Drag onto canvas or click to add ${item.title}`;

      const left = document.createElement("div");
      left.className = "glb-palette-item-left";
      const swatch = document.createElement("span");
      swatch.className = "glb-palette-swatch";
      swatch.style.background = item.swatch;
      const nameSpan = document.createElement("span");
      nameSpan.textContent = item.title;
      left.append(swatch, nameSpan);

      const tag = document.createElement("span");
      tag.className = "glb-type-tag";
      tag.textContent = item.disabled ? "no nest" : item.badge;

      card.append(left, tag);

      if (!item.disabled) {
        card.addEventListener("click", () => this._spawnFromPalette(item.typeId));
        card.addEventListener("dragstart", (e) => {
          this.paletteDragTypeId = item.typeId;
          e.dataTransfer.setData("text/plain", item.typeId);
          e.dataTransfer.effectAllowed = "copy";
        });
        card.addEventListener("dragend", () => {
          this.paletteDragTypeId = null;
          this.dom.mainSurface?.classList.remove("palette-drop-hover");
          this.dom.dialogSurface?.classList.remove("palette-drop-hover");
        });
      }

      itemsWrap.appendChild(card);
    });

    grpEl.appendChild(itemsWrap);
    listEl.appendChild(grpEl);
  }

  _spawnFromPalette(typeId, worldX, worldY) {
    const swallow = this._getActiveSwallow();
    const targetScope = swallow ? "dialog" : "main";
    const targetGraph = swallow ? swallow.subGraph : this.rootGraph;
    const surface = swallow ? this.dom.dialogSurface : this.dom.mainSurface;
    const cam = swallow ? this.dialogCam : this.mainCam;

    if (typeId === "__swallow__" && swallow) {
      this.showToast("Swallow nodes cannot be created inside another Swallow node.");
      return;
    }

    const rect = surface.getBoundingClientRect();
    const zoom = cam.zoom || 1;
    const x = typeof worldX === "number"
      ? Math.round(worldX)
      : Math.round((rect.width * 0.42 - cam.x) / zoom + (Math.random() * 40 - 20));
    const y = typeof worldY === "number"
      ? Math.round(worldY)
      : Math.round((rect.height * 0.35 - cam.y) / zoom + (Math.random() * 40 - 20));

    const block = this.createBlockInstance(typeId, x, y);
    if (!block) return;
    targetGraph.nodes.push(block);

    if (targetScope === "dialog" && swallow) {
      this.selectedInnerNodeId = block.id;
      this.rebuildSwallowInterface(swallow);
    } else {
      this.selectedNodeId = block.id;
    }
    this._notifyChange("spawn", { block, scope: targetScope });
    this.render();
  }

  _renderDialog() {
    const swallow = this._getActiveSwallow();
    if (!swallow) {
      this.closeSwallowDialog();
      return;
    }
    this.rebuildSwallowInterface(swallow);
    this._applyCameraTransform("dialog");

    this._renderGraphView({
      scope: "dialog",
      graph: swallow.subGraph,
      surfaceEl: this.dom.dialogSurface,
      worldEl: this.dom.dialogWorld,
      wiresEl: this.dom.dialogWires,
      badgesEl: this.dom.dialogBadges,
      selectedId: this.selectedInnerNodeId,
      selectedWireId: this.selectedInnerLinkId,
      swallowOwner: swallow
    });
  }

  _renderGraphView({ scope, graph, surfaceEl, worldEl, wiresEl, badgesEl, selectedId, selectedWireId, swallowOwner }) {
    worldEl.querySelectorAll(".glb-node, .glb-reroute-dot").forEach((el) => el.remove());

    if (swallowOwner) {
      this._renderBoundaryCards(swallowOwner, worldEl);
    }

    graph.nodes.forEach((node) => {
      if (node.kind === "reroute") {
        this._renderRerouteDot(scope, graph, node, worldEl, selectedId === node.id);
      } else {
        this._renderNodeCard(scope, graph, node, worldEl, selectedId === node.id);
      }
    });

    this._drawViewWires({ scope, graph, surfaceEl, wiresEl, badgesEl, selectedWireId, swallowOwner });
  }

  _connectWireToBoundaryCard(swallow, side) {
    const drag = this.wireDrag;
    if (!drag || drag.scope !== "dialog" || !swallow) {
      this.wireDrag = null;
      this._clearPinHighlights();
      return;
    }

    const graph = swallow.subGraph;

    if (side === "in") {
      if (drag.dir !== "in" || drag.toNode === "__boundary_out__") {
        this.showToast("Drag from an inner input pin to Swallow Inputs.");
        this.wireDrag = null;
        this._clearPinHighlights();
        this.render();
        return;
      }

      const targetNodeObj = graph.nodes.find((n) => n.id === drag.toNode);
      const targetPinObj = targetNodeObj?.inputs?.find((p) => p.id === drag.toPin);
      const pinType = drag.type !== "any" ? drag.type : (targetPinObj?.type || "any");
      const baseLabel = targetNodeObj?.kind === "reroute"
        ? `Input ${swallow.inputs.length + 1}`
        : targetPinObj?.label
          ? `${targetNodeObj.title.split(" ")[0]}: ${targetPinObj.label}`
          : (targetNodeObj?.title || `Input ${swallow.inputs.length + 1}`);

      const newPort = {
        id: Block.uid("swin"),
        label: baseLabel,
        type: pinType,
        literal: targetPinObj?.literal,
        editable: targetPinObj ? targetPinObj.editable !== false : true,
        innerNodeId: targetNodeObj?.kind === "reroute" ? null : drag.toNode,
        innerPinId: targetNodeObj?.kind === "reroute" ? null : drag.toPin
      };
      swallow.inputs.push(newPort);

      if (this._isSingleInputPin(graph, drag.toNode, drag.toPin)) {
        graph.links = graph.links.filter((l) => !(l.toNode === drag.toNode && l.toPin === drag.toPin));
      }

      graph.links.push({
        id: Block.uid("lnk"),
        fromNode: "__boundary_in__",
        fromPin: newPort.id,
        toNode: drag.toNode,
        toPin: drag.toPin,
        type: pinType
      });

      if (targetNodeObj?.kind === "reroute") {
        this._syncRerouteType(graph, targetNodeObj);
      }

      this.wireDrag = null;
      this._clearPinHighlights();
      this.rebuildSwallowInterface(swallow);
      this._notifyChange("connect", { scope: "dialog" });
      this.render();
      return;
    }

    if (side === "out") {
      if (drag.dir !== "out" || drag.fromNode === "__boundary_in__") {
        this.showToast("Drag from an inner output pin to Swallow Outputs.");
        this.wireDrag = null;
        this._clearPinHighlights();
        this.render();
        return;
      }

      const srcNodeObj = graph.nodes.find((n) => n.id === drag.fromNode);
      const srcPinObj = srcNodeObj?.outputs?.find((p) => p.id === drag.fromPin);
      const origin = this._resolveRerouteOrigin(graph, drag.fromNode, drag.fromPin);
      const pinType = origin?.type && origin.type !== "any" ? origin.type : drag.type;
      const baseLabel = origin?.pin?.label
        || origin?.node?.title
        || srcPinObj?.label
        || (srcNodeObj?.kind !== "reroute" ? srcNodeObj?.title : null)
        || `Output ${swallow.outputs.length + 1}`;

      const newPort = {
        id: Block.uid("swout"),
        label: baseLabel,
        type: pinType,
        innerNodeId: origin?.node?.id || null,
        innerPinId: origin?.pin?.id || null
      };
      swallow.outputs.push(newPort);

      if (!this._supportsMultipleOutgoingLinks(graph, drag.fromNode, drag.fromPin)) {
        graph.links = graph.links.filter((l) => !(l.fromNode === drag.fromNode && l.fromPin === drag.fromPin));
      }

      graph.links.push({
        id: Block.uid("lnk"),
        fromNode: drag.fromNode,
        fromPin: drag.fromPin,
        toNode: "__boundary_out__",
        toPin: newPort.id,
        type: pinType
      });

      this.wireDrag = null;
      this._clearPinHighlights();
      this.rebuildSwallowInterface(swallow);
      this._notifyChange("connect", { scope: "dialog" });
      this.render();
    }
  }

  _renderBoundaryCards(swallowOwner, worldEl) {
    const inPos = swallowOwner.boundaryInPos || (swallowOwner.boundaryInPos = { x: 20, y: 36 });
    const outPos = swallowOwner.boundaryOutPos || (swallowOwner.boundaryOutPos = { x: 710, y: 36 });

    const startBoundaryDrag = (e, boundaryKey, posObj) => {
      if (e.button !== 0 || this.spacePressed || e.target.closest(".glb-pin, input, button")) return;
      e.stopPropagation();
      this._hideContextMenu();
      this.selectedInnerNodeId = boundaryKey;
      this.selectedInnerLinkId = null;
      this.dragInfo = {
        scope: "dialog",
        isBoundary: true,
        boundaryKey,
        node: posObj,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startNodeX: posObj.x,
        startNodeY: posObj.y,
        hoverSwallowId: null,
        hoverValid: false
      };
      this.render();
    };

    const inCard = document.createElement("div");
    inCard.className = "glb-node is-boundary" + (this.selectedInnerNodeId === "__boundary_in__" ? " selected" : "");
    inCard.dataset.nodeId = "__boundary_in__";
    inCard.style.left = inPos.x + "px";
    inCard.style.top = inPos.y + "px";
    inCard.addEventListener("mouseup", (e) => {
      if (this.wireDrag && this.wireDrag.scope === "dialog") {
        e.stopPropagation();
        this._connectWireToBoundaryCard(swallowOwner, "in");
      }
    });

    const inHead = document.createElement("div");
    inHead.className = "glb-node-head head-boundary";
    inHead.textContent = "Swallow Inputs";
    inHead.addEventListener("mousedown", (e) => startBoundaryDrag(e, "__boundary_in__", inPos));
    const inBody = document.createElement("div");
    inBody.className = "glb-node-body";

    swallowOwner.inputs.forEach((mIn) => {
      const row = document.createElement("div");
      row.className = "glb-pin-row";
      const right = document.createElement("div");
      right.className = "glb-pin-side";
      right.style.marginLeft = "auto";
      const isConnected = swallowOwner.subGraph.links.some(
        (l) => l.fromNode === "__boundary_in__" && l.fromPin === mIn.id
      );
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "glb-boundary-remove-btn";
      delBtn.title = "Remove exposed input & disconnect wires";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.disconnectPin("dialog", swallowOwner.subGraph, "__boundary_in__", mIn.id, "out");
      });
      const lbl = document.createElement("span");
      lbl.className = "glb-pin-label";
      lbl.textContent = mIn.label;
      const tag = document.createElement("span");
      tag.className = "glb-type-tag";
      tag.textContent = mIn.type;
      const dot = this._createPinElement("dialog", "__boundary_in__", mIn.id, "out", mIn.type, isConnected);
      right.append(delBtn, lbl, tag, dot);
      row.appendChild(right);
      inBody.appendChild(row);
    });

    const inHint = document.createElement("div");
    inHint.className = "glb-swallow-well-hint";
    inHint.textContent = "Drop a wire from an input pin here to expose";
    inBody.appendChild(inHint);

    inCard.append(inHead, inBody);
    worldEl.appendChild(inCard);

    const outCard = document.createElement("div");
    outCard.className = "glb-node is-boundary" + (this.selectedInnerNodeId === "__boundary_out__" ? " selected" : "");
    outCard.dataset.nodeId = "__boundary_out__";
    outCard.style.left = outPos.x + "px";
    outCard.style.top = outPos.y + "px";
    outCard.addEventListener("mouseup", (e) => {
      if (this.wireDrag && this.wireDrag.scope === "dialog") {
        e.stopPropagation();
        this._connectWireToBoundaryCard(swallowOwner, "out");
      }
    });

    const outHead = document.createElement("div");
    outHead.className = "glb-node-head head-boundary";
    outHead.textContent = "Swallow Outputs";
    outHead.addEventListener("mousedown", (e) => startBoundaryDrag(e, "__boundary_out__", outPos));
    const outBody = document.createElement("div");
    outBody.className = "glb-node-body";

    swallowOwner.outputs.forEach((mOut) => {
      const row = document.createElement("div");
      row.className = "glb-pin-row";
      const left = document.createElement("div");
      left.className = "glb-pin-side";
      const isConnected = swallowOwner.subGraph.links.some(
        (l) => l.toNode === "__boundary_out__" && l.toPin === mOut.id
      );
      const dot = this._createPinElement("dialog", "__boundary_out__", mOut.id, "in", mOut.type, isConnected);
      const lbl = document.createElement("span");
      lbl.className = "glb-pin-label";
      lbl.textContent = mOut.label;
      const tag = document.createElement("span");
      tag.className = "glb-type-tag";
      tag.textContent = mOut.type;
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "glb-boundary-remove-btn";
      delBtn.title = "Remove exposed output & disconnect wire";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.disconnectPin("dialog", swallowOwner.subGraph, "__boundary_out__", mOut.id, "in");
      });
      left.append(dot, lbl, tag, delBtn);
      row.appendChild(left);
      outBody.appendChild(row);
    });

    const outHint = document.createElement("div");
    outHint.className = "glb-swallow-well-hint";
    outHint.textContent = "Drop a wire from an output pin here to expose";
    outBody.appendChild(outHint);

    outCard.append(outHead, outBody);
    worldEl.appendChild(outCard);
  }

  _createPinElement(scope, nodeId, pinId, dir, pinType, isConnected) {
    const typeDef = this._getPinType(pinType);
    const dot = document.createElement("span");
    dot.className = `glb-pin ${isConnected ? "connected" : ""}`;
    dot.dataset.scope = scope;
    dot.dataset.node = nodeId;
    dot.dataset.pin = pinId;
    dot.dataset.dir = dir;
    dot.dataset.type = pinType;
    dot.dataset.shape = typeDef.shape;
    dot.style.borderColor = typeDef.color;
    if (isConnected) {
      dot.style.backgroundColor = typeDef.color;
    }
    dot.title = isConnected
      ? `${dir === "in" ? "Input" : "Output"} (${typeDef.label}) — Alt+Click or Right-Click to disconnect${dir === "in" ? ", drag off to detach, or Shift+Drag to rewire" : ""}`
      : `${dir === "in" ? "Input" : "Output"} (${typeDef.label}) — Drag to connect`;

    dot.addEventListener("click", (e) => {
      if ((e.altKey || e.ctrlKey || e.metaKey) && isConnected) {
        e.stopPropagation();
        const swallow = this._getActiveSwallow();
        const graph = scope === "dialog" && swallow ? swallow.subGraph : this.rootGraph;
        this.disconnectPin(scope, graph, nodeId, pinId, dir);
      }
    });

    dot.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const swallow = this._getActiveSwallow();
      const graph = scope === "dialog" && swallow ? swallow.subGraph : this.rootGraph;
      const items = [];

      if (isConnected && nodeId !== "__boundary_in__" && nodeId !== "__boundary_out__") {
        items.push({
          label: "Disconnect Pin",
          hint: "Alt+Click",
          danger: true,
          action: () => this.disconnectPin(scope, graph, nodeId, pinId, dir)
        });
      }
      items.push({
        label: "Start Wire From Pin",
        hint: pinType,
        action: () => {
          this.wireDrag = dir === "out"
            ? {
                scope,
                dir: "out",
                fromNode: nodeId,
                fromPin: pinId,
                type: pinType,
                startX: e.clientX,
                startY: e.clientY,
                mouseX: e.clientX,
                mouseY: e.clientY
              }
            : {
                scope,
                dir: "in",
                toNode: nodeId,
                toPin: pinId,
                type: pinType,
                startX: e.clientX,
                startY: e.clientY,
                mouseX: e.clientX,
                mouseY: e.clientY
              };
          this._highlightCompatiblePins(scope, pinType, dir);
        }
      });
      if (items.length > 0) {
        this._openContextMenu(e.clientX, e.clientY, `Pin (${typeDef.label})`, items);
      }
    });

    if (dir === "out") {
      dot.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        this._hideContextMenu();
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        this.wireDrag = {
          scope,
          dir: "out",
          fromNode: nodeId,
          fromPin: pinId,
          type: pinType,
          startX: e.clientX,
          startY: e.clientY,
          mouseX: e.clientX,
          mouseY: e.clientY
        };
        this._highlightCompatiblePins(scope, pinType, "out");
      });

      dot.addEventListener("mouseup", (e) => {
        e.stopPropagation();
        if (!this.wireDrag || this.wireDrag.scope !== scope) return;
        this._completeWireConnection(scope, nodeId, pinId, pinType, "out");
      });
    } else {
      dot.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        this._hideContextMenu();
        if (e.altKey || e.ctrlKey || e.metaKey) return;

        // If connected (and not Shift-dragging), detach & re-drag existing source wire (including boundary outputs)
        if (isConnected && !e.shiftKey) {
          const swallow = this._getActiveSwallow();
          const graph = scope === "dialog" && swallow ? swallow.subGraph : this.rootGraph;
          const existingLink = graph.links.find((l) => l.toNode === nodeId && l.toPin === pinId);
          if (existingLink) {
            graph.links = graph.links.filter((l) => l.id !== existingLink.id);
            const toObj = graph.nodes.find((n) => n.id === nodeId);
            if (toObj?.kind === "reroute") this._syncRerouteType(graph, toObj);

            this.wireDrag = {
              scope,
              dir: "out",
              fromNode: existingLink.fromNode,
              fromPin: existingLink.fromPin,
              type: existingLink.type,
              startX: e.clientX,
              startY: e.clientY,
              mouseX: e.clientX,
              mouseY: e.clientY
            };
            this.render();
            this._highlightCompatiblePins(scope, existingLink.type, "out");
            return;
          }
        }

        // Start backward wire drag from left-side input pin toward an output pin or Swallow Inputs
        this.wireDrag = {
          scope,
          dir: "in",
          toNode: nodeId,
          toPin: pinId,
          type: pinType,
          startX: e.clientX,
          startY: e.clientY,
          mouseX: e.clientX,
          mouseY: e.clientY
        };
        this._highlightCompatiblePins(scope, pinType, "in");
      });

      dot.addEventListener("mouseup", (e) => {
        e.stopPropagation();
        if (!this.wireDrag || this.wireDrag.scope !== scope) return;
        this._completeWireConnection(scope, nodeId, pinId, pinType, "in");
      });
    }

    return dot;
  }

  _renderRerouteDot(scope, graph, node, worldEl, isSelected) {
    const resolvedType = this._resolveRerouteOrigin(graph, node.id)?.type || node.pinType || "any";
    const typeDef = this._getPinType(resolvedType);

    const wrap = document.createElement("div");
    wrap.className = "glb-reroute-dot" + (isSelected ? " selected" : "");
    wrap.style.left = node.x + "px";
    wrap.style.top = node.y + "px";
    wrap.style.color = typeDef.color;
    wrap.dataset.scope = scope;
    wrap.dataset.node = node.id;
    wrap.dataset.type = resolvedType;

    const startWireFromReroute = (e) => {
      const curType = this._resolveRerouteOrigin(graph, node.id)?.type || node.pinType || "any";
      this.wireDrag = {
        scope,
        dir: "out",
        fromNode: node.id,
        fromPin: "out",
        type: curType,
        startX: e.clientX,
        startY: e.clientY,
        mouseX: e.clientX,
        mouseY: e.clientY
      };
      this._highlightCompatiblePins(scope, curType, "out");
    };

    const completeDropOnReroute = (e) => {
      if (
        this.wireDrag &&
        this.wireDrag.scope === scope &&
        this.wireDrag.fromNode !== node.id &&
        this.wireDrag.toNode !== node.id
      ) {
        e.stopPropagation();
        const targetDir = this.wireDrag.dir === "in" ? "out" : "in";
        this._completeWireConnection(scope, node.id, targetDir, resolvedType, targetDir);
      }
    };

    // 1. Dedicated Move Grip (centered on waypoint coordinates)
    const moveGrip = document.createElement("div");
    moveGrip.className = "glb-reroute-move";
    moveGrip.title = `Move Reroute (${typeDef.label}) — Drag to reposition, Alt+Click to disconnect`;

    moveGrip.addEventListener("click", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) {
        e.stopPropagation();
        graph.links = graph.links.filter((l) => l.fromNode !== node.id && l.toNode !== node.id);
        this._syncRerouteType(graph, node);
        this.showToast("Disconnected reroute");
        this.render();
      }
    });

    moveGrip.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || this.spacePressed) return;
      e.stopPropagation();
      this._hideContextMenu();

      if (e.shiftKey) {
        startWireFromReroute(e);
        return;
      }

      if (scope === "main") {
        this.selectedNodeId = node.id;
        this.selectedLinkId = null;
      } else {
        this.selectedInnerNodeId = node.id;
        this.selectedInnerLinkId = null;
      }

      this.dragInfo = {
        scope,
        node,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startNodeX: node.x,
        startNodeY: node.y,
        hoverSwallowId: null,
        hoverValid: false
      };
      this.render();
    });

    moveGrip.addEventListener("mouseup", completeDropOnReroute);

    // 2. Dedicated Connect Socket (distinct right-hand output port for branching wires)
    const connectPort = document.createElement("div");
    connectPort.className = "glb-reroute-connect";
    connectPort.title = `Connect From Reroute (${typeDef.label}) — Drag to pull out wire(s)`;

    connectPort.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || this.spacePressed) return;
      e.stopPropagation();
      this._hideContextMenu();
      startWireFromReroute(e);
    });

    connectPort.addEventListener("mouseup", completeDropOnReroute);
    wrap.addEventListener("mouseup", completeDropOnReroute);

    wrap.append(moveGrip, connectPort);

    wrap.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const curType = this._resolveRerouteOrigin(graph, node.id)?.type || node.pinType || "any";
      this._openContextMenu(e.clientX, e.clientY, "Reroute Waypoint", [
        {
          label: "Start Wire From Reroute",
          hint: curType,
          action: () => startWireFromReroute(e)
        },
        {
          label: "Disconnect All Wires",
          action: () => {
            graph.links = graph.links.filter((l) => l.fromNode !== node.id && l.toNode !== node.id);
            this._syncRerouteType(graph, node);
            this.render();
          }
        },
        {
          label: "Dissolve Reroute (Reconnect)",
          action: () => this.dissolveReroute(graph, node.id)
        },
        { separator: true },
        {
          label: "Delete Reroute",
          danger: true,
          action: () => this.deleteNodeFromGraph(graph, node.id)
        }
      ]);
    });

    worldEl.appendChild(wrap);
  }

  _renderNodeCard(scope, graph, node, worldEl, isSelected) {
    const isSwallow = node.kind === "swallow";
    const isRenaming = isSwallow && this.renamingSwallowId === node.id;

    const card = document.createElement("div");
    card.className = `glb-node ${isSwallow ? "is-swallow" : ""} ${isSelected ? "selected" : ""}`;
    card.dataset.nodeId = node.id;
    card.style.left = node.x + "px";
    card.style.top = node.y + "px";

    card.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || this.spacePressed || e.target.closest(".glb-pin, input, button")) return;
      e.stopPropagation();
      this._hideContextMenu();
      if (scope === "main") {
        this.selectedNodeId = node.id;
        this.selectedLinkId = null;
      } else {
        this.selectedInnerNodeId = node.id;
        this.selectedInnerLinkId = null;
      }
      this.render();
    });

    card.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (scope === "main") {
        this.selectedNodeId = node.id;
        this.selectedLinkId = null;
      } else {
        this.selectedInnerNodeId = node.id;
        this.selectedInnerLinkId = null;
      }

      const menuItems = [];
      if (isSwallow) {
        menuItems.push(
          { label: "Pop Out Inner Graph", action: () => this.openSwallowDialog(node.id) },
          {
            label: "Rename Swallow Node",
            action: () => {
              this.renamingSwallowId = node.id;
              this.render();
            }
          },
          {
            label: "Unpack Swallowed Nodes",
            disabled: !node.subGraph || node.subGraph.nodes.length === 0,
            action: () => this.unpackSwallowNode(node)
          },
          { separator: true }
        );
      }
      menuItems.push({
        label: isSwallow ? "Delete Swallow Node" : "Delete Node",
        danger: true,
        disabled: Boolean(node.undeletable),
        action: () => this.deleteNodeFromGraph(graph, node.id)
      });
      this._openContextMenu(e.clientX, e.clientY, node.title, menuItems);
    });

    const head = document.createElement("div");
    head.className = `glb-node-head ${isSwallow ? "head-swallow" : "head-standard"}`;
    if (!isSwallow && node.headerColor) {
      head.style.backgroundColor = node.headerColor;
      if (node.headerTextColor) head.style.color = node.headerTextColor;
    }

    if (isRenaming) {
      const renameInput = document.createElement("input");
      renameInput.type = "text";
      renameInput.className = "glb-inline-rename-input";
      renameInput.value = node.title;
      renameInput.setAttribute("aria-label", "Swallow node name");

      const commitRename = () => {
        const nextName = renameInput.value.trim();
        if (nextName) node.title = nextName;
        this.renamingSwallowId = null;
        this._notifyChange("rename", { block: node });
        this.render();
      };

      renameInput.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") commitRename();
        if (e.key === "Escape") {
          this.renamingSwallowId = null;
          this.render();
        }
      });
      renameInput.addEventListener("blur", commitRename);
      renameInput.addEventListener("mousedown", (e) => e.stopPropagation());
      head.appendChild(renameInput);
      requestAnimationFrame(() => {
        renameInput.focus();
        renameInput.select();
      });
    } else {
      const titleSpan = document.createElement("span");
      titleSpan.className = "glb-node-title-text" + (isSwallow ? " swallow-title-editable" : "");
      titleSpan.textContent = node.title;
      if (isSwallow) {
        titleSpan.title = "Double-click to rename Swallow Node";
        titleSpan.addEventListener("dblclick", (e) => {
          e.stopPropagation();
          this.renamingSwallowId = node.id;
          this.render();
        });
      }
      head.appendChild(titleSpan);
    }

    if (isSwallow && !isRenaming) {
      const headActions = document.createElement("div");
      headActions.className = "glb-head-actions";

      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.className = "glb-mini-btn";
      renameBtn.title = "Rename Swallow Node";
      renameBtn.textContent = "✎";
      renameBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._hideContextMenu();
        this.renamingSwallowId = node.id;
        this.render();
      });

      const popBtn = document.createElement("button");
      popBtn.type = "button";
      popBtn.className = "glb-mini-btn";
      popBtn.textContent = "Pop Out";
      popBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._hideContextMenu();
        this.openSwallowDialog(node.id);
      });

      headActions.append(renameBtn, popBtn);
      head.appendChild(headActions);
    }

    head.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || this.spacePressed || e.target.closest("button, input")) return;
      e.stopPropagation();
      this._hideContextMenu();
      if (scope === "main") {
        this.selectedNodeId = node.id;
        this.selectedLinkId = null;
      } else {
        this.selectedInnerNodeId = node.id;
        this.selectedInnerLinkId = null;
      }

      this.dragInfo = {
        scope,
        node,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startNodeX: node.x,
        startNodeY: node.y,
        hoverSwallowId: null,
        hoverValid: false
      };
      this.render();
    });

    const body = document.createElement("div");
    body.className = "glb-node-body";

    const rowCount = Math.max(node.inputs.length, node.outputs.length);
    for (let i = 0; i < rowCount; i++) {
      const row = document.createElement("div");
      row.className = "glb-pin-row";

      const left = document.createElement("div");
      left.className = "glb-pin-side is-left";
      const inPin = node.inputs[i];
      if (inPin) {
        const isConnected = graph.links.some((l) => l.toNode === node.id && l.toPin === inPin.id);
        const dot = this._createPinElement(scope, node.id, inPin.id, "in", inPin.type, isConnected);
        left.append(dot);
        if (inPin.label) {
          const lbl = document.createElement("span");
          lbl.className = "glb-pin-label";
          lbl.textContent = inPin.label;
          left.append(lbl);
        }

        if (!isConnected && inPin.editable && (typeof inPin.literal === "number" || typeof inPin.literal === "string")) {
          const inp = document.createElement("input");
          inp.type = typeof inPin.literal === "number" ? "number" : "text";
          if (typeof inPin.literal === "number") inp.step = "0.5";
          inp.value = inPin.literal;
          inp.addEventListener("input", () => {
            inPin.literal = typeof inPin.literal === "number" ? Number(inp.value) || 0 : inp.value;
            this._notifyChange("literalChange", { block: node, pin: inPin });
            this.updateLiveBadges();
          });
          left.appendChild(inp);
        } else {
          const tag = document.createElement("span");
          tag.className = "glb-type-tag";
          tag.textContent = inPin.type;
          left.appendChild(tag);
        }
      }

      const right = document.createElement("div");
      right.className = "glb-pin-side is-right";
      const outPin = node.outputs[i];
      if (outPin) {
        const isConnected = graph.links.some((l) => l.fromNode === node.id && l.fromPin === outPin.id);
        const tag = document.createElement("span");
        tag.className = "glb-type-tag";
        tag.textContent = outPin.type;
        const dot = this._createPinElement(scope, node.id, outPin.id, "out", outPin.type, isConnected);
        right.append(tag);
        if (outPin.label) {
          const lbl = document.createElement("span");
          lbl.className = "glb-pin-label";
          lbl.textContent = outPin.label;
          right.append(lbl);
        }
        right.append(dot);
      }

      row.append(left, right);
      body.appendChild(row);
    }

    if (isSwallow) {
      const well = document.createElement("div");
      well.className = "glb-swallow-well";
      const innerNodes = node.subGraph?.nodes || [];

      const wTitle = document.createElement("div");
      wTitle.className = "glb-swallow-well-title";
      wTitle.textContent = `Swallowed Nodes (${innerNodes.length})`;
      well.appendChild(wTitle);

      if (innerNodes.length === 0) {
        const hint = document.createElement("div");
        hint.className = "glb-swallow-well-hint";
        hint.textContent = "Drag and drop regular nodes here to swallow them.";
        well.appendChild(hint);
      } else {
        const chips = document.createElement("div");
        chips.className = "glb-swallow-chips";
        innerNodes.forEach((inner) => {
          const chip = document.createElement("span");
          chip.className = "glb-swallow-chip";
          chip.textContent = inner.title;
          chips.appendChild(chip);
        });
        well.appendChild(chips);
      }
      body.appendChild(well);
    }

    card.append(head, body);
    worldEl.appendChild(card);
  }

  /* =========================================================================
   * Wire Rendering & Live Telemetry
   * ========================================================================= */

  _getEndpointCenter(scope, surfaceEl, graph, nodeId, pinId, dir) {
    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const zoom = cam.zoom || 1;
    const node = graph.nodes.find((n) => n.id === nodeId);
    if (node && node.kind === "reroute") {
      return { x: cam.x + node.x * zoom, y: cam.y + node.y * zoom };
    }
    const el = surfaceEl.querySelector(
      `.glb-pin[data-scope="${scope}"][data-node="${nodeId}"][data-pin="${pinId}"][data-dir="${dir}"]`
    );
    if (!el) return { x: 0, y: 0 };
    const sRect = surfaceEl.getBoundingClientRect();
    const pRect = el.getBoundingClientRect();
    return {
      x: pRect.left - sRect.left + pRect.width / 2,
      y: pRect.top - sRect.top + pRect.height / 2
    };
  }

  _cubicPath(x1, y1, x2, y2, zoom = 1) {
    const dx = Math.max(40 * zoom, Math.abs(x2 - x1) * 0.48);
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  }

  _drawViewWires({ scope, graph, surfaceEl, wiresEl, badgesEl, selectedWireId, swallowOwner }) {
    wiresEl.innerHTML = "";
    badgesEl.innerHTML = "";
    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const zoom = cam.zoom || 1;

    graph.links.forEach((link) => {
      const p1 = this._getEndpointCenter(scope, surfaceEl, graph, link.fromNode, link.fromPin, "out");
      const p2 = this._getEndpointCenter(scope, surfaceEl, graph, link.toNode, link.toPin, "in");
      const d = this._cubicPath(p1.x, p1.y, p2.x, p2.y, zoom);
      const typeDef = this._getPinType(link.type);
      const strokeColor = typeDef.color;
      const isWireSelected = selectedWireId === link.id;
      const isBoundaryWire = link.fromNode === "__boundary_in__" || link.toNode === "__boundary_out__";

      if (this.isRunning && !isBoundaryWire) {
        const track = document.createElementNS("http://www.w3.org/2000/svg", "path");
        track.setAttribute("class", "glb-wire-track");
        track.setAttribute("d", d);

        const pulse = document.createElementNS("http://www.w3.org/2000/svg", "path");
        pulse.setAttribute("class", "glb-wire-pulse");
        pulse.setAttribute("d", d);
        pulse.setAttribute("stroke", strokeColor);
        wiresEl.append(track, pulse);

        const srcNode = graph.nodes.find((n) => n.id === link.fromNode);
        if (!srcNode || srcNode.kind !== "reroute") {
          const badge = document.createElement("div");
          badge.className = "glb-wire-badge";
          badge.dataset.graphId = scope === "dialog" && swallowOwner ? swallowOwner.id : "root";
          badge.dataset.fromNode = link.fromNode;
          badge.dataset.fromPin = link.fromPin;
          badge.style.borderColor = strokeColor;
          badge.style.color = strokeColor;
          badge.style.left = ((p1.x + p2.x) / 2) + "px";
          badge.style.top = ((p1.y + p2.y) / 2) + "px";
          badge.textContent = this._resolveBadgeText(graph, link.fromNode, link.fromPin, badge.dataset.graphId);
          badgesEl.appendChild(badge);
        }
      } else {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
        line.setAttribute("class", "glb-wire-static" + (isWireSelected ? " selected-wire" : ""));
        line.setAttribute("d", d);
        line.setAttribute("stroke", strokeColor);
        wiresEl.appendChild(line);
      }

      const hit = document.createElementNS("http://www.w3.org/2000/svg", "path");
      hit.setAttribute("class", "glb-wire-hit");
      hit.setAttribute("d", d);

      hit.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || this.spacePressed) return;
        e.stopPropagation();
        this._hideContextMenu();
        if (e.altKey || e.ctrlKey || e.metaKey) {
          this._removeLink(scope, graph, link.id, swallowOwner);
          this.showToast("Deleted wire");
          return;
        }
        if (scope === "main") {
          this.selectedLinkId = link.id;
          this.selectedNodeId = null;
        } else {
          this.selectedInnerLinkId = link.id;
          this.selectedInnerNodeId = null;
        }
        this.render();
      });

      hit.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const sRect = surfaceEl.getBoundingClientRect();
        const worldX = (e.clientX - sRect.left - cam.x) / zoom;
        const worldY = (e.clientY - sRect.top - cam.y) / zoom;

        this._openContextMenu(e.clientX, e.clientY, `Wire (${typeDef.label})`, [
          {
            label: "Insert Reroute Node",
            action: () => this.splitWireWithReroute(graph, link, worldX, worldY)
          },
          { separator: true },
          {
            label: "Delete Wire",
            danger: true,
            action: () => this._removeLink(scope, graph, link.id, swallowOwner)
          }
        ]);
      });

      wiresEl.appendChild(hit);
    });

    if (this.wireDrag && this.wireDrag.scope === scope) {
      const sRect = surfaceEl.getBoundingClientRect();
      const typeDef = this._getPinType(this.wireDrag.type);
      const isReverse = this.wireDrag.dir === "in";
      const p1 = isReverse
        ? { x: this.wireDrag.mouseX - sRect.left, y: this.wireDrag.mouseY - sRect.top }
        : this._getEndpointCenter(scope, surfaceEl, graph, this.wireDrag.fromNode, this.wireDrag.fromPin, "out");
      const p2 = isReverse
        ? this._getEndpointCenter(scope, surfaceEl, graph, this.wireDrag.toNode, this.wireDrag.toPin, "in")
        : { x: this.wireDrag.mouseX - sRect.left, y: this.wireDrag.mouseY - sRect.top };
      const preview = document.createElementNS("http://www.w3.org/2000/svg", "path");
      preview.setAttribute("d", this._cubicPath(p1.x, p1.y, p2.x, p2.y, zoom));
      preview.setAttribute("fill", "none");
      preview.setAttribute("stroke", typeDef.color);
      preview.setAttribute("stroke-width", "2.25");
      preview.setAttribute("stroke-dasharray", "5 4");
      wiresEl.appendChild(preview);
    }

    for (const guide of this.snapGuides) {
      if (guide.scope !== scope) continue;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("class", "glb-snap-guide");
      line.setAttribute("x1", String(cam.x + guide.x1 * zoom));
      line.setAttribute("y1", String(cam.y + guide.y1 * zoom));
      line.setAttribute("x2", String(cam.x + guide.x2 * zoom));
      line.setAttribute("y2", String(cam.y + guide.y2 * zoom));
      wiresEl.appendChild(line);
    }
  }

  _resolveBadgeText(graph, nodeId, pinId, graphId, context = {}) {
    const key = `${graphId}:${nodeId}:${pinId}`;
    if (this.telemetryValues.has(key)) {
      return this.telemetryValues.get(key);
    }
    if (this.evaluator) {
      const raw = this.evaluator({ graph, nodeId, pinId, manager: this, context });
      return this.formatValue(raw);
    }
    return "LIVE";
  }

  updateLiveBadges(context = {}) {
    if (!this.isRunning) return;
    this.dom.mainBadges?.querySelectorAll(".glb-wire-badge").forEach((b) => {
      b.textContent = this._resolveBadgeText(this.rootGraph, b.dataset.fromNode, b.dataset.fromPin, "root", context);
    });
    const swallow = this._getActiveSwallow();
    if (swallow) {
      this.dom.dialogBadges?.querySelectorAll(".glb-wire-badge").forEach((b) => {
        b.textContent = this._resolveBadgeText(swallow.subGraph, b.dataset.fromNode, b.dataset.fromPin, swallow.id, context);
      });
    }
  }

  /* =========================================================================
   * Swallow, Reroute & Deletion Operations
   * ========================================================================= */

  _findFirstInnerTarget(subGraph, fromNode, fromPin, visited = new Set()) {
    const key = `${fromNode}:${fromPin}`;
    if (visited.has(key)) return null;
    visited.add(key);

    const outgoing = subGraph.links.filter((l) => l.fromNode === fromNode && l.fromPin === fromPin);
    for (const l of outgoing) {
      const node = subGraph.nodes.find((n) => n.id === l.toNode);
      if (!node) continue;
      if (node.kind === "reroute") {
        const next = this._findFirstInnerTarget(subGraph, node.id, "out", visited);
        if (next) return next;
      } else {
        return { node, pinId: l.toPin };
      }
    }
    return null;
  }

  _findInnerSource(subGraph, toNode, toPin, visited = new Set()) {
    const key = `${toNode}:${toPin}`;
    if (visited.has(key)) return null;
    visited.add(key);

    const incoming = subGraph.links.find((l) => l.toNode === toNode && l.toPin === toPin);
    if (!incoming) return null;
    const node = subGraph.nodes.find((n) => n.id === incoming.fromNode);
    if (!node) return null;
    if (node.kind === "reroute") {
      return this._findInnerSource(subGraph, node.id, "in", visited);
    }
    return { node, pinId: incoming.fromPin };
  }

  rebuildSwallowInterface(swallowNode) {
    const sub = swallowNode.subGraph;
    const innerNodeIds = new Set(sub.nodes.map((n) => n.id));
    sub.links = sub.links.filter(
      (l) =>
        (innerNodeIds.has(l.fromNode) || l.fromNode === "__boundary_in__") &&
        (innerNodeIds.has(l.toNode) || l.toNode === "__boundary_out__")
    );

    const isDraggingInDialog = this.wireDrag && this.wireDrag.scope === "dialog";

    const validInputs = [];
    swallowNode.inputs.forEach((mIn) => {
      const connectedLinks = sub.links.filter(
        (l) => l.fromNode === "__boundary_in__" && l.fromPin === mIn.id
      );
      if (connectedLinks.length === 0 && !isDraggingInDialog) {
        return;
      }
      const target = this._findFirstInnerTarget(sub, "__boundary_in__", mIn.id);
      if (target) {
        const targetPin = target.node.inputs.find((p) => p.id === target.pinId);
        if (targetPin) {
          if (!mIn.type || mIn.type === "any") mIn.type = targetPin.type;
          if (!mIn.label) {
            mIn.label = targetPin.label ? `${target.node.title.split(" ")[0]}: ${targetPin.label}` : target.node.title;
          }
          mIn.innerNodeId = target.node.id;
          mIn.innerPinId = target.pinId;
        }
      }
      connectedLinks.forEach((l) => {
        l.type = mIn.type;
        const dst = sub.nodes.find((n) => n.id === l.toNode);
        if (dst?.kind === "reroute") this._syncRerouteType(sub, dst);
      });
      validInputs.push(mIn);
    });

    const validOutputs = [];
    swallowNode.outputs.forEach((mOut) => {
      const incoming = sub.links.find(
        (l) => l.toNode === "__boundary_out__" && l.toPin === mOut.id
      );
      if (!incoming && !isDraggingInDialog) {
        return;
      }
      const src = this._findInnerSource(sub, "__boundary_out__", mOut.id);
      if (src) {
        const srcPin = src.node.outputs.find((p) => p.id === src.pinId);
        if (srcPin) {
          mOut.type = srcPin.type;
          if (!mOut.label) mOut.label = srcPin.label || src.node.title;
          mOut.innerNodeId = src.node.id;
          mOut.innerPinId = src.pinId;
        }
      }
      if (incoming) {
        incoming.type = mOut.type;
      }
      validOutputs.push(mOut);
    });

    swallowNode.inputs = validInputs;
    swallowNode.outputs = validOutputs;

    const inIdSet = new Set(validInputs.map((p) => p.id));
    const outIdSet = new Set(validOutputs.map((p) => p.id));
    sub.links = sub.links.filter((l) => {
      if (l.fromNode === "__boundary_in__" && !inIdSet.has(l.fromPin)) return false;
      if (l.toNode === "__boundary_out__" && !outIdSet.has(l.toPin)) return false;
      return true;
    });
    this.rootGraph.links = this.rootGraph.links.filter((l) => {
      if (l.toNode === swallowNode.id && !inIdSet.has(l.toPin)) return false;
      if (l.fromNode === swallowNode.id && !outIdSet.has(l.fromPin)) return false;
      return true;
    });
  }

  swallowNodeInto(nodeToSwallow, targetSwallowNode) {
    if (!nodeToSwallow || !targetSwallowNode) return;
    if (nodeToSwallow.kind === "swallow") {
      this.showToast("Swallow nodes cannot swallow other swallow nodes.");
      return;
    }
    if (nodeToSwallow.undeletable) {
      this.showToast("Entry event nodes cannot be swallowed.");
      return;
    }

    const sub = targetSwallowNode.subGraph;
    const incoming = this.rootGraph.links.filter((l) => l.toNode === nodeToSwallow.id);
    const outgoing = this.rootGraph.links.filter((l) => l.fromNode === nodeToSwallow.id);

    const idx = sub.nodes.length;
    nodeToSwallow.x = 260 + (idx % 2) * 260;
    nodeToSwallow.y = 65 + Math.floor(idx / 2) * 145;

    this.rootGraph.nodes = this.rootGraph.nodes.filter((n) => n.id !== nodeToSwallow.id);
    sub.nodes.push(nodeToSwallow);

    this.rootGraph.links = this.rootGraph.links.filter(
      (l) => l.toNode !== nodeToSwallow.id && l.fromNode !== nodeToSwallow.id
    );

    // Expose only pins that were actively wired on the main graph
    incoming.forEach((link) => {
      if (link.fromNode === targetSwallowNode.id) {
        const innerSrc = sub.links.find(
          (l) => l.toNode === "__boundary_out__" && l.toPin === link.fromPin
        );
        if (innerSrc) {
          sub.links.push({
            id: Block.uid("sl"),
            fromNode: innerSrc.fromNode,
            fromPin: innerSrc.fromPin,
            toNode: nodeToSwallow.id,
            toPin: link.toPin,
            type: link.type
          });
        }
      } else {
        const inPin = nodeToSwallow.inputs.find((p) => p.id === link.toPin);
        const mIn = {
          id: Block.uid("swin"),
          label: inPin?.label ? `${nodeToSwallow.title.split(" ")[0]}: ${inPin.label}` : nodeToSwallow.title,
          type: inPin?.type || link.type,
          literal: inPin?.literal,
          editable: inPin?.editable !== false,
          innerNodeId: nodeToSwallow.id,
          innerPinId: link.toPin
        };
        targetSwallowNode.inputs.push(mIn);
        sub.links.push({
          id: Block.uid("sl"),
          fromNode: "__boundary_in__",
          fromPin: mIn.id,
          toNode: nodeToSwallow.id,
          toPin: link.toPin,
          type: mIn.type
        });
        this.rootGraph.links.push({
          id: Block.uid("lnk"),
          fromNode: link.fromNode,
          fromPin: link.fromPin,
          toNode: targetSwallowNode.id,
          toPin: mIn.id,
          type: mIn.type
        });
      }
    });

    outgoing.forEach((link) => {
      if (link.toNode === targetSwallowNode.id) {
        const innerDsts = sub.links.filter(
          (l) => l.fromNode === "__boundary_in__" && l.fromPin === link.toPin
        );
        innerDsts.forEach((dst) => {
          sub.links.push({
            id: Block.uid("sl"),
            fromNode: nodeToSwallow.id,
            fromPin: link.fromPin,
            toNode: dst.toNode,
            toPin: dst.toPin,
            type: link.type
          });
        });
      } else {
        const outPin = nodeToSwallow.outputs.find((p) => p.id === link.fromPin);
        const mOut = {
          id: Block.uid("swout"),
          label: outPin?.label || nodeToSwallow.title,
          type: outPin?.type || link.type,
          innerNodeId: nodeToSwallow.id,
          innerPinId: link.fromPin
        };
        targetSwallowNode.outputs.push(mOut);
        sub.links.push({
          id: Block.uid("sl"),
          fromNode: nodeToSwallow.id,
          fromPin: link.fromPin,
          toNode: "__boundary_out__",
          toPin: mOut.id,
          type: mOut.type
        });
        this.rootGraph.links.push({
          id: Block.uid("lnk"),
          fromNode: targetSwallowNode.id,
          fromPin: mOut.id,
          toNode: link.toNode,
          toPin: link.toPin,
          type: mOut.type
        });
      }
    });

    this.rebuildSwallowInterface(targetSwallowNode);
    this.selectedNodeId = targetSwallowNode.id;
    this._notifyChange("swallow", { swallowed: nodeToSwallow, target: targetSwallowNode });
    this.showToast(`Swallowed "${nodeToSwallow.title}" into "${targetSwallowNode.title}"`);
    this.render();
  }

  unpackSwallowNode(swallowNode) {
    const sub = swallowNode.subGraph;
    if (!sub || sub.nodes.length === 0) return;

    sub.nodes.forEach((inner, idx) => {
      inner.x = swallowNode.x + (idx % 2) * 245;
      inner.y = swallowNode.y + Math.floor(idx / 2) * 145;
      this.rootGraph.nodes.push(inner);
    });

    const rebuiltLinks = [];
    this.rootGraph.links.forEach((link) => {
      if (link.toNode === swallowNode.id) {
        const innerTargets = sub.links.filter(
          (l) => l.fromNode === "__boundary_in__" && l.fromPin === link.toPin
        );
        innerTargets.forEach((sl) => {
          rebuiltLinks.push({
            id: Block.uid("lnk"),
            fromNode: link.fromNode,
            fromPin: link.fromPin,
            toNode: sl.toNode,
            toPin: sl.toPin,
            type: link.type
          });
        });
      } else if (link.fromNode === swallowNode.id) {
        const innerSrc = sub.links.find(
          (l) => l.toNode === "__boundary_out__" && l.toPin === link.fromPin
        );
        if (innerSrc) {
          rebuiltLinks.push({
            id: Block.uid("lnk"),
            fromNode: innerSrc.fromNode,
            fromPin: innerSrc.fromPin,
            toNode: link.toNode,
            toPin: link.toPin,
            type: link.type
          });
        }
      } else {
        rebuiltLinks.push(link);
      }
    });

    sub.links.forEach((sl) => {
      if (sl.fromNode !== "__boundary_in__" && sl.toNode !== "__boundary_out__") {
        rebuiltLinks.push({ ...sl, id: Block.uid("lnk") });
      }
    });

    sub.nodes = [];
    sub.links = [];
    swallowNode.inputs = [];
    swallowNode.outputs = [];
    this.rootGraph.links = rebuiltLinks;

    if (this.activeSwallowId === swallowNode.id) {
      this.closeSwallowDialog();
    }
    this._notifyChange("unpack", { swallow: swallowNode });
    this.showToast(`Unpacked inner nodes from "${swallowNode.title}"`);
    this.render();
  }

  openSwallowDialog(swallowId) {
    const swallow = this.rootGraph.nodes.find((n) => n.id === swallowId && n.kind === "swallow");
    if (!swallow) return;
    this.dialogCam = { x: 0, y: 0, zoom: 1 };
    this.renamingSwallowId = null;
    this.activeSwallowId = swallow.id;
    this.selectedInnerNodeId = null;
    this.selectedInnerLinkId = null;
    this.dialogCam = { x: 0, y: 0 };
    if (this.dom.dialogNameInput) this.dom.dialogNameInput.value = swallow.title;
    if (this.dom.dialogBackdrop) this.dom.dialogBackdrop.hidden = false;
    this.render();
  }

  closeSwallowDialog() {
    this.activeSwallowId = null;
    this.selectedInnerNodeId = null;
    this.selectedInnerLinkId = null;
    if (this.dom.dialogBackdrop) this.dom.dialogBackdrop.hidden = true;
    this.render();
  }

  deleteNodeFromGraph(graph, nodeId) {
    const target = graph.nodes.find((n) => n.id === nodeId);
    if (!target) return;
    if (target.undeletable) {
      this.showToast("Entry event node cannot be deleted.");
      return;
    }

    graph.nodes = graph.nodes.filter((n) => n.id !== nodeId);
    graph.links = graph.links.filter((l) => l.fromNode !== nodeId && l.toNode !== nodeId);

    if (this.selectedNodeId === nodeId) this.selectedNodeId = null;
    if (this.selectedInnerNodeId === nodeId) this.selectedInnerNodeId = null;
    if (this.renamingSwallowId === nodeId) this.renamingSwallowId = null;

    const activeSwallow = this._getActiveSwallow();
    if (activeSwallow && graph === activeSwallow.subGraph) {
      this.rebuildSwallowInterface(activeSwallow);
    }
    this._notifyChange("deleteNode", { nodeId });
    this.render();
  }

  disconnectPin(scope, graph, nodeId, pinId, dir) {
    const before = graph.links.length;
    if (dir === "in") {
      graph.links = graph.links.filter((l) => !(l.toNode === nodeId && l.toPin === pinId));
    } else {
      graph.links = graph.links.filter((l) => !(l.fromNode === nodeId && l.fromPin === pinId));
    }
    const nodeObj = graph.nodes.find((n) => n.id === nodeId);
    if (nodeObj?.kind === "reroute") this._syncRerouteType(graph, nodeObj);

    const activeSwallow = this._getActiveSwallow();
    if (scope === "dialog" && activeSwallow) {
      this.rebuildSwallowInterface(activeSwallow);
    }
    if (graph.links.length < before) {
      this._notifyChange("disconnectPin", { nodeId, pinId, dir });
      this.showToast("Disconnected pin");
    }
    this.render();
  }

  splitWireWithReroute(graph, link, worldX, worldY) {
    const rrNode = this.createBlockInstance("__reroute__", Math.round(worldX), Math.round(worldY), {
      pinType: link.type
    });
    graph.nodes.push(rrNode);
    graph.links = graph.links.filter((l) => l.id !== link.id);
    graph.links.push(
      { id: Block.uid("lnk"), fromNode: link.fromNode, fromPin: link.fromPin, toNode: rrNode.id, toPin: "in", type: link.type },
      { id: Block.uid("lnk"), fromNode: rrNode.id, fromPin: "out", toNode: link.toNode, toPin: link.toPin, type: link.type }
    );
    this._notifyChange("insertReroute", { reroute: rrNode });
    this.render();
  }

  dissolveReroute(graph, rerouteId) {
    const rr = graph.nodes.find((n) => n.id === rerouteId && n.kind === "reroute");
    if (!rr) return;
    const incoming = graph.links.find((l) => l.toNode === rerouteId);
    const outgoings = graph.links.filter((l) => l.fromNode === rerouteId);

    graph.links = graph.links.filter((l) => l.fromNode !== rerouteId && l.toNode !== rerouteId);
    graph.nodes = graph.nodes.filter((n) => n.id !== rerouteId);

    if (incoming) {
      outgoings.forEach((out) => {
        graph.links.push({
          id: Block.uid("lnk"),
          fromNode: incoming.fromNode,
          fromPin: incoming.fromPin,
          toNode: out.toNode,
          toPin: out.toPin,
          type: incoming.type
        });
      });
    }
    if (this.selectedNodeId === rerouteId) this.selectedNodeId = null;
    if (this.selectedInnerNodeId === rerouteId) this.selectedInnerNodeId = null;
    this._notifyChange("dissolveReroute", { rerouteId });
    this.render();
  }

  /* =========================================================================
   * Internal Interaction Handlers
   * ========================================================================= */

  _getActiveSwallow() {
    if (!this.activeSwallowId) return null;
    return this.rootGraph.nodes.find((n) => n.id === this.activeSwallowId && n.kind === "swallow") || null;
  }

  _applyCameraTransform(scope) {
    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const zoom = cam.zoom || 1;
    const surface = scope === "dialog" ? this.dom.dialogSurface : this.dom.mainSurface;
    const world = scope === "dialog" ? this.dom.dialogWorld : this.dom.mainWorld;
    const label = scope === "dialog" ? this.dom.dialogCamLabel : this.dom.mainCamLabel;
    const zoomLabel = scope === "dialog" ? this.dom.dialogZoomLabel : this.dom.mainZoomLabel;

    if (world) world.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${zoom})`;
    if (surface) {
      const gridSize = 20 * zoom;
      surface.style.backgroundPosition = `${cam.x}px ${cam.y}px`;
      surface.style.backgroundSize = `${gridSize}px ${gridSize}px`;
    }
    if (label) label.textContent = `${Math.round(cam.x)}, ${Math.round(cam.y)}`;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  }

  _setSurfaceZoom(scope, nextZoom, focalClientX, focalClientY) {
    const surface = scope === "dialog" ? this.dom.dialogSurface : this.dom.mainSurface;
    if (!surface) return;
    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const oldZoom = cam.zoom || 1;
    const clampedZoom = Math.min(2.5, Math.max(0.25, Number(nextZoom.toFixed(4))));
    if (Math.abs(clampedZoom - oldZoom) < 0.0001) return;

    const rect = surface.getBoundingClientRect();
    const sx = focalClientX - rect.left;
    const sy = focalClientY - rect.top;
    const wx = (sx - cam.x) / oldZoom;
    const wy = (sy - cam.y) / oldZoom;

    cam.zoom = clampedZoom;
    cam.x = sx - wx * clampedZoom;
    cam.y = sy - wy * clampedZoom;

    this._applyCameraTransform(scope);

    if (scope === "main") {
      this._drawViewWires({
        scope: "main",
        graph: this.rootGraph,
        surfaceEl: this.dom.mainSurface,
        wiresEl: this.dom.mainWires,
        badgesEl: this.dom.mainBadges,
        selectedWireId: this.selectedLinkId,
        swallowOwner: null
      });
    } else {
      const swallow = this._getActiveSwallow();
      if (swallow) {
        this._drawViewWires({
          scope: "dialog",
          graph: swallow.subGraph,
          surfaceEl: this.dom.dialogSurface,
          wiresEl: this.dom.dialogWires,
          badgesEl: this.dom.dialogBadges,
          selectedWireId: this.selectedInnerLinkId,
          swallowOwner: swallow
        });
      }
    }
  }

  _onSurfaceWheel(scope, e) {
    e.preventDefault();
    this._hideContextMenu();
    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const clampedDelta = Math.max(-120, Math.min(120, e.deltaY));
    const factor = Math.pow(1.0018, -clampedDelta);
    this._setSurfaceZoom(scope, (cam.zoom || 1) * factor, e.clientX, e.clientY);
  }

  _zoomSurfaceCenter(scope, factor) {
    const surface = scope === "dialog" ? this.dom.dialogSurface : this.dom.mainSurface;
    if (!surface) return;
    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const rect = surface.getBoundingClientRect();
    this._setSurfaceZoom(
      scope,
      (cam.zoom || 1) * factor,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
  }

  _resolveRerouteOrigin(graph, nodeId, pinId = "out", visited = new Set()) {
    if (visited.has(nodeId)) return null;
    visited.add(nodeId);

    if (nodeId === "__boundary_in__") {
      const swallow = this._getActiveSwallow();
      const mIn = swallow?.inputs.find((p) => p.id === pinId) || null;
      return { node: null, pin: mIn, type: mIn?.type || "any" };
    }

    const node = graph.nodes.find((n) => n.id === nodeId);
    if (!node) return null;

    if (node.kind === "reroute") {
      const incoming = graph.links.find((l) => l.toNode === node.id);
      if (!incoming) return null;
      return this._resolveRerouteOrigin(graph, incoming.fromNode, incoming.fromPin, visited);
    }

    const pin = node.getOutput?.(pinId) || node.outputs?.find((p) => p.id === pinId) || null;
    return { node, pin, type: pin?.type || "any" };
  }
  
  _supportsMultipleOutgoingLinks(graph, nodeId, pinId) {
    if (nodeId === "__boundary_in__") return true;
    const origin = this._resolveRerouteOrigin(graph, nodeId, pinId);
    if (!origin) return true;
    // Execution outputs trigger a single downstream path; data outputs can fan out to multiple inputs
    return origin.type !== "exec";
  }

  _isSingleInputPin(graph, nodeId, pinId) {
    if (nodeId === "__boundary_out__") return true;
    const node = graph.nodes.find((n) => n.id === nodeId);
    if (!node) return true;
    if (node.kind === "reroute") return true;
    const pin = node.getInput?.(pinId) || node.inputs?.find((p) => p.id === pinId);
    // Data input pins hold a single incoming value; exec inputs can merge multiple branches
    return (pin?.type || "any") !== "exec";
  }

  _syncRerouteType(graph, rerouteNode, visited = new Set()) {
    if (!rerouteNode || rerouteNode.kind !== "reroute" || visited.has(rerouteNode.id)) return;
    visited.add(rerouteNode.id);

    const origin = this._resolveRerouteOrigin(graph, rerouteNode.id);
    const connected = graph.links.find((l) => l.toNode === rerouteNode.id || l.fromNode === rerouteNode.id);
    const nextType = origin?.type || connected?.type || "any";

    rerouteNode.pinType = nextType;
    rerouteNode.inputs[0].type = nextType;
    rerouteNode.outputs[0].type = nextType;

    // Propagate type to downstream links and chained reroute waypoints
    graph.links.forEach((l) => {
      if (l.fromNode === rerouteNode.id) {
        l.type = nextType;
        const downstream = graph.nodes.find((n) => n.id === l.toNode);
        if (downstream?.kind === "reroute") {
          this._syncRerouteType(graph, downstream, visited);
        }
      }
    });
  }

  _removeLink(scope, graph, linkId, swallowOwner) {
    graph.links = graph.links.filter((l) => l.id !== linkId);
    graph.nodes.forEach((n) => {
      if (n.kind === "reroute") this._syncRerouteType(graph, n);
    });
    if (swallowOwner) this.rebuildSwallowInterface(swallowOwner);
    this._notifyChange("removeLink", { linkId });
    this.render();
  }

  _highlightCompatiblePins(scope, sourceType, dragDir = "out") {
    const targetDir = dragDir === "in" ? "out" : "in";
    this.container?.querySelectorAll(`.glb-pin[data-scope="${scope}"][data-dir="${targetDir}"]`).forEach((pinEl) => {
      const ok = this._areTypesCompatible(sourceType, pinEl.dataset.type);
      pinEl.classList.toggle("compatible-target", ok);
      pinEl.classList.toggle("incompatible-target", !ok);
    });
    this.container?.querySelectorAll(`.glb-reroute-dot[data-scope="${scope}"]`).forEach((rrEl) => {
      const ok = this._areTypesCompatible(sourceType, rrEl.dataset.type);
      rrEl.classList.toggle("compatible-target", ok);
    });
    if (scope === "dialog") {
      const boundaryId = dragDir === "in" ? "__boundary_in__" : "__boundary_out__";
      this.dom.dialogWorld?.querySelector(`.glb-node[data-node-id="${boundaryId}"]`)?.classList.add("compatible-target");
    }
  }

  _clearPinHighlights() {
    this.container?.querySelectorAll(".compatible-target, .incompatible-target").forEach((el) => {
      el.classList.remove("compatible-target", "incompatible-target");
    });
  }

  _completeWireConnection(scope, targetNode, targetPin, targetType, targetDir = "in") {
    const swallow = this._getActiveSwallow();
    const graph = scope === "dialog" && swallow ? swallow.subGraph : this.rootGraph;
    const drag = this.wireDrag;

    if (!drag) {
      this._clearPinHighlights();
      return;
    }

    const isReverse = drag.dir === "in";
    const fromNode = isReverse ? targetNode : drag.fromNode;
    const fromPin = isReverse ? targetPin : drag.fromPin;
    const toNode = isReverse ? drag.toNode : targetNode;
    const toPin = isReverse ? drag.toPin : targetPin;

    // Validate direction pairing (allow reroute nodes as either endpoint)
    const targetObj = graph.nodes.find((n) => n.id === targetNode);
    const isTargetReroute = targetObj?.kind === "reroute";
    if (!isTargetReroute) {
      if (!isReverse && targetDir !== "in") {
        this.showToast("Connect an output pin to an input pin.");
        this.wireDrag = null;
        this._clearPinHighlights();
        return;
      }
      if (isReverse && targetDir !== "out") {
        this.showToast("Connect an input pin to an output pin.");
        this.wireDrag = null;
        this._clearPinHighlights();
        return;
      }
    }

    if (!fromNode || !toNode || fromNode === toNode) {
      this.wireDrag = null;
      this._clearPinHighlights();
      return;
    }

    const sourceType = drag.type;
    if (!this._areTypesCompatible(sourceType, targetType)) {
      this.showToast(`Type mismatch: cannot connect "${sourceType}" to "${targetType}".`);
      this.wireDrag = null;
      this._clearPinHighlights();
      return;
    }

    const resolvedType = sourceType !== "any" ? sourceType : targetType;

    if (scope === "dialog" && swallow) {
      if (fromNode === "__boundary_in__" && toNode === "__boundary_out__") {
        this.showToast("Connect boundary pins through at least one node or reroute.");
        this.wireDrag = null;
        this._clearPinHighlights();
        return;
      }
    }

    // Replace existing link if target input only accepts one link
    if (this._isSingleInputPin(graph, toNode, toPin)) {
      graph.links = graph.links.filter((l) => !(l.toNode === toNode && l.toPin === toPin));
    }

    // Replace existing link if source output (or reroute origin) only supports one outgoing link
    if (!this._supportsMultipleOutgoingLinks(graph, fromNode, fromPin)) {
      graph.links = graph.links.filter((l) => !(l.fromNode === fromNode && l.fromPin === fromPin));
    }

    // Deduplicate identical link
    graph.links = graph.links.filter(
      (l) => !(l.fromNode === fromNode && l.fromPin === fromPin && l.toNode === toNode && l.toPin === toPin)
    );

    graph.links.push({
      id: Block.uid("lnk"),
      fromNode,
      fromPin,
      toNode,
      toPin,
      type: resolvedType
    });

    const fromObj = graph.nodes.find((n) => n.id === fromNode);
    const toObj = graph.nodes.find((n) => n.id === toNode);
    if (fromObj?.kind === "reroute") this._syncRerouteType(graph, fromObj);
    if (toObj?.kind === "reroute") this._syncRerouteType(graph, toObj);

    if (scope === "dialog" && swallow) {
      this.rebuildSwallowInterface(swallow);
    }

    this.wireDrag = null;
    this._clearPinHighlights();
    this._notifyChange("connect", { scope });
    this.render();
  }

  _bindPaletteDropTarget(surfaceEl, getCam) {
    surfaceEl.addEventListener("dragover", (e) => {
      if (!this.paletteDragTypeId) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      surfaceEl.classList.add("palette-drop-hover");
    });
    surfaceEl.addEventListener("dragleave", () => {
      surfaceEl.classList.remove("palette-drop-hover");
    });
    surfaceEl.addEventListener("drop", (e) => {
      surfaceEl.classList.remove("palette-drop-hover");
      const typeId = this.paletteDragTypeId || e.dataTransfer.getData("text/plain");
      if (!typeId) return;
      e.preventDefault();
      const rect = surfaceEl.getBoundingClientRect();
      const cam = getCam();
      const zoom = cam.zoom || 1;
      const worldX = (e.clientX - rect.left - cam.x) / zoom;
      const worldY = (e.clientY - rect.top - cam.y) / zoom;
      this.paletteDragTypeId = null;
      this._spawnFromPalette(typeId, worldX, worldY);
    });
  }

  _setupSurfacePanning(scope, surfaceEl, getCam) {
    surfaceEl.addEventListener("mousedown", (e) => {
      const isBackground =
        e.target === surfaceEl || e.target === this.dom.mainWires || e.target === this.dom.dialogWires;
      const canPan =
        e.button === 1 ||
        e.button === 2 ||
        (e.button === 0 && (this.spacePressed || isBackground));

      if (!canPan) return;
      if (e.button === 1) e.preventDefault();
      this._hideContextMenu();

      if (e.button === 0 && isBackground && !this.spacePressed) {
        if (scope === "main") {
          this.selectedNodeId = null;
          this.selectedLinkId = null;
        } else {
          this.selectedInnerNodeId = null;
          this.selectedInnerLinkId = null;
        }
        this.render();
      }

      const cam = getCam();
      this.panState = {
        scope,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCamX: cam.x,
        startCamY: cam.y,
        moved: false,
        isRightButton: e.button === 2
      };
      surfaceEl.classList.add("is-panning");
    });
  }

  _onSurfaceContextMenu(scope, e) {
    if (this.suppressNextContextMenu) {
      this.suppressNextContextMenu = false;
      e.preventDefault();
      return;
    }
    const surfaceEl = scope === "dialog" ? this.dom.dialogSurface : this.dom.mainSurface;
    const wiresEl = scope === "dialog" ? this.dom.dialogWires : this.dom.mainWires;
    if (e.target !== surfaceEl && e.target !== wiresEl) return;

    e.preventDefault();
    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const zoom = cam.zoom || 1;
    const sRect = surfaceEl.getBoundingClientRect();
    const x = Math.round((e.clientX - sRect.left - cam.x) / zoom);
    const y = Math.round((e.clientY - sRect.top - cam.y) / zoom);

    const items = [];
    if (scope === "main") {
      items.push({
        label: "Create Swallow Node",
        hint: "group",
        action: () => this._spawnFromPalette("__swallow__", x, y)
      });
    }
    items.push({
      label: "Add Reroute Node",
      hint: "any",
      action: () => this._spawnFromPalette("__reroute__", x, y)
    });

    if (this.blockDefinitions.size > 0) {
      items.push({ separator: true });
      this.blockDefinitions.forEach((def) => {
        items.push({
          label: def.title,
          hint: def.badge,
          action: () => this._spawnFromPalette(def.typeId, x, y)
        });
      });
    }

    items.push(
      { separator: true },
      {
        label: "Reset Camera View",
        action: () => {
          if (scope === "dialog") {
            this.dialogCam = { x: 0, y: 0, zoom: 1 };
            this._renderDialog();
          } else {
            this.mainCam = { x: 0, y: 0, zoom: 1 };
            this.render();
          }
        }
      }
    );

    this._openContextMenu(
      e.clientX,
      e.clientY,
      scope === "dialog" ? "Add Inner Node" : "Add to Scripting Area",
      items
    );
  }

  _openContextMenu(clientX, clientY, headerText, items) {
    const menu = this.dom.ctxMenu;
    if (!menu) return;
    menu.innerHTML = "";
    if (headerText) {
      const h = document.createElement("div");
      h.className = "glb-ctx-header";
      h.textContent = headerText;
      menu.appendChild(h);
    }

    items.forEach((item) => {
      if (item.separator) {
        const sep = document.createElement("div");
        sep.className = "glb-ctx-sep";
        menu.appendChild(sep);
        return;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "glb-ctx-item" + (item.danger ? " danger" : "");
      btn.disabled = Boolean(item.disabled);
      btn.textContent = item.label;
      if (item.hint) {
        const span = document.createElement("span");
        span.className = "glb-type-tag";
        span.textContent = item.hint;
        btn.appendChild(span);
      }
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._hideContextMenu();
        item.action();
      });
      menu.appendChild(btn);
    });

    menu.hidden = false;
    const rect = menu.getBoundingClientRect();
    const left = Math.min(clientX, window.innerWidth - rect.width - 8);
    const top = Math.min(clientY, window.innerHeight - rect.height - 8);
    menu.style.left = Math.max(8, left) + "px";
    menu.style.top = Math.max(8, top) + "px";
  }

  _hideContextMenu() {
    if (!this.dom.ctxMenu) return;
    this.dom.ctxMenu.hidden = true;
    this.dom.ctxMenu.innerHTML = "";
  }

  _computeDragSnap(scope, graph, surfaceEl, worldEl, info, rawX, rawY, bypassSnap = false) {
    this.snapGuides = [];
    if (bypassSnap) return { x: rawX, y: rawY };

    const cam = scope === "dialog" ? this.dialogCam : this.mainCam;
    const zoom = cam.zoom || 1;
    const SNAP_PX = 9 / zoom;

    // 1. Straight-line snapping for reroute waypoints (aligns horizontally/vertically with connected pins & reroutes)
    if (!info.isBoundary && info.node.kind === "reroute") {
      const anchors = [];
      graph.links.forEach((l) => {
        if (l.toNode === info.node.id) {
          const pt = this._getEndpointCenter(scope, surfaceEl, graph, l.fromNode, l.fromPin, "out");
          anchors.push({ x: (pt.x - cam.x) / zoom, y: (pt.y - cam.y) / zoom });
        }
        if (l.fromNode === info.node.id) {
          const pt = this._getEndpointCenter(scope, surfaceEl, graph, l.toNode, l.toPin, "in");
          anchors.push({ x: (pt.x - cam.x) / zoom, y: (pt.y - cam.y) / zoom });
        }
      });

      const swallow = this._getActiveSwallow();
      if (scope === "dialog" && swallow) {
        swallow.inputs.forEach((mIn) => {
          if (mIn.innerNodeId === info.node.id) {
            const pt = this._getEndpointCenter(scope, surfaceEl, graph, "__boundary_in__", mIn.id, "out");
            anchors.push({ x: pt.x - cam.x, y: pt.y - cam.y });
          }
        });
        swallow.outputs.forEach((mOut) => {
          if (mOut.innerNodeId === info.node.id) {
            const pt = this._getEndpointCenter(scope, surfaceEl, graph, "__boundary_out__", mOut.id, "in");
            anchors.push({ x: pt.x - cam.x, y: pt.y - cam.y });
          }
        });
      }

      let snappedX = rawX;
      let snappedY = rawY;
      let bestDx = SNAP_PX + 1;
      let bestDy = SNAP_PX + 1;
      let bestAnchorX = null;
      let bestAnchorY = null;

      for (const a of anchors) {
        const dx = Math.abs(rawX - a.x);
        const dy = Math.abs(rawY - a.y);
        if (dx < bestDx) {
          bestDx = dx;
          snappedX = a.x;
          bestAnchorX = a;
        }
        if (dy < bestDy) {
          bestDy = dy;
          snappedY = a.y;
          bestAnchorY = a;
        }
      }

      if (bestAnchorX) {
        this.snapGuides.push({
          scope,
          x1: snappedX,
          y1: Math.min(snappedY, bestAnchorX.y),
          x2: snappedX,
          y2: Math.max(snappedY, bestAnchorX.y)
        });
      }
      if (bestAnchorY) {
        this.snapGuides.push({
          scope,
          x1: Math.min(snappedX, bestAnchorY.x),
          y1: snappedY,
          x2: Math.max(snappedX, bestAnchorY.x),
          y2: snappedY
        });
      }

      return { x: Math.round(snappedX), y: Math.round(snappedY) };
    }

    // 2. Node-to-node edge & center alignment snapping
    const selfId = info.isBoundary ? info.boundaryKey : info.node.id;
    const selfEl = worldEl?.querySelector(`.glb-node[data-node-id="${selfId}"]`);
    const selfW = selfEl?.offsetWidth || (info.isBoundary ? 210 : info.node.kind === "swallow" ? 276 : 236);
    const selfH = selfEl?.offsetHeight || 100;

    const others = [];
    worldEl?.querySelectorAll(".glb-node").forEach((el) => {
      const otherId = el.dataset.nodeId;
      if (!otherId || otherId === selfId) return;
      const ox = parseFloat(el.style.left) || 0;
      const oy = parseFloat(el.style.top) || 0;
      const ow = el.offsetWidth || 236;
      const oh = el.offsetHeight || 100;
      others.push({ x: ox, y: oy, w: ow, h: oh });
    });

    let snappedX = rawX;
    let snappedY = rawY;
    let bestDx = SNAP_PX + 1;
    let bestDy = SNAP_PX + 1;
    let guideX = null;
    let guideY = null;

    for (const o of others) {
      const xPairs = [
        [rawX, o.x, o.x],
        [rawX + selfW / 2, o.x + o.w / 2, o.x + o.w / 2],
        [rawX + selfW, o.x + o.w, o.x + o.w],
        [rawX, o.x + o.w, o.x + o.w],
        [rawX + selfW, o.x, o.x]
      ];
      for (const [selfVal, targetVal, lineCoord] of xPairs) {
        const diff = targetVal - selfVal;
        if (Math.abs(diff) < bestDx) {
          bestDx = Math.abs(diff);
          snappedX = rawX + diff;
          guideX = {
            scope,
            x1: lineCoord,
            y1: Math.min(snappedY, o.y) - 12,
            x2: lineCoord,
            y2: Math.max(snappedY + selfH, o.y + o.h) + 12
          };
        }
      }

      const yPairs = [
        [rawY, o.y, o.y],
        [rawY + selfH / 2, o.y + o.h / 2, o.y + o.h / 2],
        [rawY + selfH, o.y + o.h, o.y + o.h]
      ];
      for (const [selfVal, targetVal, lineCoord] of yPairs) {
        const diff = targetVal - selfVal;
        if (Math.abs(diff) < bestDy) {
          bestDy = Math.abs(diff);
          snappedY = rawY + diff;
          guideY = {
            scope,
            x1: Math.min(snappedX, o.x) - 12,
            y1: lineCoord,
            x2: Math.max(snappedX + selfW, o.x + o.w) + 12,
            y2: lineCoord
          };
        }
      }
    }

    if (guideX) this.snapGuides.push(guideX);
    if (guideY) this.snapGuides.push(guideY);

    return { x: Math.round(snappedX), y: Math.round(snappedY) };
  }

  _onWindowMouseMove(e) {
    if (this.panState) {
      const dx = e.clientX - this.panState.startClientX;
      const dy = e.clientY - this.panState.startClientY;
      if (Math.hypot(dx, dy) > 4) this.panState.moved = true;

      const cam = this.panState.scope === "dialog" ? this.dialogCam : this.mainCam;
      cam.x = this.panState.startCamX + dx;
      cam.y = this.panState.startCamY + dy;
      this._applyCameraTransform(this.panState.scope);

      if (this.panState.scope === "main") {
        this._drawViewWires({
          scope: "main",
          graph: this.rootGraph,
          surfaceEl: this.dom.mainSurface,
          wiresEl: this.dom.mainWires,
          badgesEl: this.dom.mainBadges,
          selectedWireId: this.selectedLinkId,
          swallowOwner: null
        });
      } else {
        const swallow = this._getActiveSwallow();
        if (swallow) {
          this._drawViewWires({
            scope: "dialog",
            graph: swallow.subGraph,
            surfaceEl: this.dom.dialogSurface,
            wiresEl: this.dom.dialogWires,
            badgesEl: this.dom.dialogBadges,
            selectedWireId: this.selectedInnerLinkId,
            swallowOwner: swallow
          });
        }
      }
      return;
    }

    if (this.dragInfo) {
      const zoom = (this.dragInfo.scope === "dialog" ? this.dialogCam.zoom : this.mainCam.zoom) || 1;
      const rawX = this.dragInfo.startNodeX + (e.clientX - this.dragInfo.startClientX) / zoom;
      const rawY = this.dragInfo.startNodeY + (e.clientY - this.dragInfo.startClientY) / zoom;
      const isMain = this.dragInfo.scope === "main";
      const swallow = isMain ? null : this._getActiveSwallow();
      const graph = isMain ? this.rootGraph : swallow?.subGraph;
      const surfaceEl = isMain ? this.dom.mainSurface : this.dom.dialogSurface;
      const worldEl = isMain ? this.dom.mainWorld : this.dom.dialogWorld;

      if (graph && surfaceEl && worldEl) {
        const snapped = this._computeDragSnap(
          this.dragInfo.scope,
          graph,
          surfaceEl,
          worldEl,
          this.dragInfo,
          rawX,
          rawY,
          e.altKey
        );
        this.dragInfo.node.x = snapped.x;
        this.dragInfo.node.y = snapped.y;
      } else {
        this.dragInfo.node.x = rawX;
        this.dragInfo.node.y = rawY;
      }

      if (isMain) {
        this.dragInfo.hoverSwallowId = null;
        this.dragInfo.hoverValid = false;

        this.dom.mainWorld.querySelectorAll(".glb-node.is-swallow").forEach((swEl) => {
          swEl.classList.remove("drop-valid", "drop-invalid");
          const swId = swEl.dataset.nodeId;
          if (swId === this.dragInfo.node.id) return;
          const rect = swEl.getBoundingClientRect();
          const isOver =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;

          if (isOver) {
            this.dragInfo.hoverSwallowId = swId;
            const canSwallow = this.dragInfo.node.kind !== "swallow" && !this.dragInfo.node.undeletable;
            this.dragInfo.hoverValid = canSwallow;
            swEl.classList.add(canSwallow ? "drop-valid" : "drop-invalid");
          }
        });

        const el = this.dragInfo.node.kind === "reroute"
          ? this.dom.mainWorld.querySelector(`.glb-reroute-dot[data-node="${this.dragInfo.node.id}"]`)
          : this.dom.mainWorld.querySelector(`.glb-node[data-node-id="${this.dragInfo.node.id}"]`);
        if (el) {
          el.style.left = this.dragInfo.node.x + "px";
          el.style.top = this.dragInfo.node.y + "px";
        }
        this._drawViewWires({
          scope: "main",
          graph: this.rootGraph,
          surfaceEl: this.dom.mainSurface,
          wiresEl: this.dom.mainWires,
          badgesEl: this.dom.mainBadges,
          selectedWireId: this.selectedLinkId,
          swallowOwner: null
        });
      } else if (swallow) {
        const selector = this.dragInfo.isBoundary
          ? `.glb-node[data-node-id="${this.dragInfo.boundaryKey}"]`
          : this.dragInfo.node.kind === "reroute"
            ? `.glb-reroute-dot[data-node="${this.dragInfo.node.id}"]`
            : `.glb-node[data-node-id="${this.dragInfo.node.id}"]`;
        const el = this.dom.dialogWorld.querySelector(selector);
        if (el) {
          el.style.left = this.dragInfo.node.x + "px";
          el.style.top = this.dragInfo.node.y + "px";
        }
        this._drawViewWires({
          scope: "dialog",
          graph: swallow.subGraph,
          surfaceEl: this.dom.dialogSurface,
          wiresEl: this.dom.dialogWires,
          badgesEl: this.dom.dialogBadges,
          selectedWireId: this.selectedInnerLinkId,
          swallowOwner: swallow
        });
      }
    } else if (this.wireDrag) {
      this.wireDrag.mouseX = e.clientX;
      this.wireDrag.mouseY = e.clientY;
      if (this.wireDrag.scope === "main") {
        this._drawViewWires({
          scope: "main",
          graph: this.rootGraph,
          surfaceEl: this.dom.mainSurface,
          wiresEl: this.dom.mainWires,
          badgesEl: this.dom.mainBadges,
          selectedWireId: this.selectedLinkId,
          swallowOwner: null
        });
      } else {
        const swallow = this._getActiveSwallow();
        if (swallow) {
          this._drawViewWires({
            scope: "dialog",
            graph: swallow.subGraph,
            surfaceEl: this.dom.dialogSurface,
            wiresEl: this.dom.dialogWires,
            badgesEl: this.dom.dialogBadges,
            selectedWireId: this.selectedInnerLinkId,
            swallowOwner: swallow
          });
        }
      }
    }
  }

  _onWindowMouseUp(e) {
    if (this.panState) {
      if (this.panState.isRightButton && this.panState.moved) {
        this.suppressNextContextMenu = true;
      }
      this.dom.mainSurface?.classList.remove("is-panning");
      this.dom.dialogSurface?.classList.remove("is-panning");
      this.panState = null;
    }

    if (this.dragInfo) {
      const info = this.dragInfo;
      this.dragInfo = null;
      this.snapGuides = [];
      this.dom.mainWorld?.querySelectorAll(".glb-node.is-swallow").forEach((el) => {
        el.classList.remove("drop-valid", "drop-invalid");
      });

      if (info.scope === "main" && info.hoverSwallowId) {
        const targetSwallow = this.rootGraph.nodes.find((n) => n.id === info.hoverSwallowId);
        if (info.hoverValid && targetSwallow) {
          this.swallowNodeInto(info.node, targetSwallow);
          return;
        } else if (info.node.kind === "swallow") {
          this.showToast("Blocked: Swallow nodes cannot swallow other swallow nodes.");
        }
      }
      if (info.node.x !== info.startNodeX || info.node.y !== info.startNodeY) {
        this._notifyChange("moveNode", { block: info.node });
      }
      this.render();
    }

    if (this.wireDrag) {
      const drag = this.wireDrag;
      this.wireDrag = null;
      this._clearPinHighlights();

      const movedDist = Math.hypot((e?.clientX ?? drag.mouseX) - drag.startX, (e?.clientY ?? drag.mouseY) - drag.startY);
      const surfaceEl = drag.scope === "dialog" ? this.dom.dialogSurface : this.dom.mainSurface;
      const swallow = this._getActiveSwallow();
      const graph = drag.scope === "dialog" && swallow ? swallow.subGraph : this.rootGraph;
      const cam = drag.scope === "dialog" ? this.dialogCam : this.mainCam;

      // Dropping a wire onto blank canvas spawns a reroute waypoint at the cursor
      if (movedDist > 8 && surfaceEl && graph && e) {
        const sRect = surfaceEl.getBoundingClientRect();
        const insideSurface =
          e.clientX >= sRect.left &&
          e.clientX <= sRect.right &&
          e.clientY >= sRect.top &&
          e.clientY <= sRect.bottom;

        if (insideSurface) {
          const zoom = cam.zoom || 1;
          const worldX = Math.round((e.clientX - sRect.left - cam.x) / zoom);
          const worldY = Math.round((e.clientY - sRect.top - cam.y) / zoom);
          const rrNode = this.createBlockInstance("__reroute__", worldX, worldY, {
            pinType: drag.type
          });
          graph.nodes.push(rrNode);

          if (drag.dir === "in") {
            if (this._isSingleInputPin(graph, drag.toNode, drag.toPin)) {
              graph.links = graph.links.filter((l) => !(l.toNode === drag.toNode && l.toPin === drag.toPin));
            }
            graph.links.push({
              id: Block.uid("lnk"),
              fromNode: rrNode.id,
              fromPin: "out",
              toNode: drag.toNode,
              toPin: drag.toPin,
              type: drag.type
            });
          } else {
            if (!this._supportsMultipleOutgoingLinks(graph, drag.fromNode, drag.fromPin)) {
              graph.links = graph.links.filter((l) => !(l.fromNode === drag.fromNode && l.fromPin === drag.fromPin));
            }
            graph.links.push({
              id: Block.uid("lnk"),
              fromNode: drag.fromNode,
              fromPin: drag.fromPin,
              toNode: rrNode.id,
              toPin: "in",
              type: drag.type
            });
          }

          this._syncRerouteType(graph, rrNode);
          if (drag.scope === "dialog" && swallow) {
            this.selectedInnerNodeId = rrNode.id;
            this.rebuildSwallowInterface(swallow);
          } else {
            this.selectedNodeId = rrNode.id;
          }
          this._notifyChange("insertReroute", { reroute: rrNode });
        } else if (drag.scope === "dialog" && swallow) {
          this.rebuildSwallowInterface(swallow);
        }
      } else if (drag.scope === "dialog" && swallow) {
        this.rebuildSwallowInterface(swallow);
      }

      this.render();
    }
  }

  _onWindowMouseDown(e) {
    if (!e.target.closest(".glb-ctx-menu")) {
      this._hideContextMenu();
    }
  }

  _onWindowKeyDown(e) {
    if (e.code === "Space" && document.activeElement?.tagName !== "INPUT") {
      this.spacePressed = true;
    }

    if (e.key === "Escape") {
      if (this.dom.ctxMenu && !this.dom.ctxMenu.hidden) {
        this._hideContextMenu();
        return;
      }
      if (this.activeSwallowId) {
        this.closeSwallowDialog();
        return;
      }
    }

    if ((e.key === "Delete" || e.key === "Backspace") && document.activeElement?.tagName !== "INPUT") {
      if (this.activeSwallowId) {
        const swallow = this._getActiveSwallow();
        if (swallow && this.selectedInnerNodeId) {
          this.deleteNodeFromGraph(swallow.subGraph, this.selectedInnerNodeId);
        } else if (swallow && this.selectedInnerLinkId) {
          this._removeLink("dialog", swallow.subGraph, this.selectedInnerLinkId, swallow);
          this.selectedInnerLinkId = null;
        }
      } else {
        if (this.selectedNodeId) {
          this.deleteNodeFromGraph(this.rootGraph, this.selectedNodeId);
        } else if (this.selectedLinkId) {
          this._removeLink("main", this.rootGraph, this.selectedLinkId, null);
          this.selectedLinkId = null;
        }
      }
    }
  }

  _onWindowKeyUp(e) {
    if (e.code === "Space") {
      this.spacePressed = false;
    }
  }
}

BlockManager.STYLES = `
.glb-blocks-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 13px;
  color: #0f172a;
  user-select: none;
}

.glb-subbar {
  height: 34px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-size: 12px;
  color: #475569;
  flex-shrink: 0;
}

.glb-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 500;
}

.glb-workspace {
  flex: 1;
  display: grid;
  grid-template-columns: 224px 1fr;
  overflow: hidden;
}

.glb-palette-sidebar {
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 20;
}

.glb-palette-top {
  padding: 12px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.glb-palette-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.glb-palette-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #475569;
}

.glb-palette-target {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  max-width: 112px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glb-palette-target.is-sub {
  background: #eef2ff;
  color: #4338ca;
}

.glb-palette-search {
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  font-family: inherit;
  font-size: 12px;
  color: #0f172a;
}

.glb-palette-search:focus {
  outline: none;
  border-color: #2563eb;
}

.glb-palette-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.glb-palette-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.glb-palette-group-label {
  width: 100%;
  padding: 3px 4px;
  border: none;
  border-radius: 4px;
  background: transparent;
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.glb-palette-group-label:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.glb-palette-group-title {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.glb-palette-chevron {
  width: 10px;
  font-size: 10px;
  line-height: 1;
}

.glb-palette-group-count {
  font-size: 9.5px;
  font-weight: 600;
  color: #94a3b8;
}

.glb-palette-group-items {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.glb-palette-group.is-collapsed .glb-palette-group-items {
  display: none;
}

.glb-palette-empty {
  padding: 10px;
  border-radius: 6px;
  border: 1px dashed #cbd5e1;
  background: #f8fafc;
  color: #64748b;
  font-size: 11.5px;
  line-height: 1.45;
}

.glb-palette-item {
  padding: 7px 9px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #0f172a;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  cursor: grab;
  transition: border-color 0.12s ease, background-color 0.12s ease;
}

.glb-palette-item:hover:not(.disabled) {
  background: #ffffff;
  border-color: #2563eb;
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.1);
}

.glb-palette-item.disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.glb-palette-item-left {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.glb-palette-swatch {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  flex-shrink: 0;
}

.glb-graph-surface {
  position: relative;
  overflow: hidden;
  background-color: #f8fafc;
  background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 20px 20px;
  cursor: grab;
}

.glb-graph-surface.is-panning {
  cursor: grabbing !important;
}

.glb-graph-surface.palette-drop-hover {
  box-shadow: inset 0 0 0 3px rgba(37, 99, 235, 0.45);
}

.glb-world-layer {
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  transform-origin: 0 0;
}

svg.glb-wires {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.glb-wire-hit {
  fill: none;
  stroke: transparent;
  stroke-width: 14;
  pointer-events: stroke;
  cursor: pointer;
}

.glb-wire-static {
  fill: none;
  stroke-width: 2.25;
  stroke-linecap: round;
}

.glb-wire-static.selected-wire {
  stroke-width: 4;
  filter: drop-shadow(0 0 3px rgba(37, 99, 235, 0.45));
}

.glb-wire-track {
  fill: none;
  stroke: #cbd5e1;
  stroke-width: 3.5;
  stroke-linecap: round;
}

.glb-wire-pulse {
  fill: none;
  stroke-width: 2.5;
  stroke-dasharray: 6 6;
  stroke-linecap: round;
  animation: glbPulseFlow 0.65s linear infinite;
}

@keyframes glbPulseFlow {
  to {
    stroke-dashoffset: -12;
  }
}

.glb-wire-badge {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 2px 7px;
  border-radius: 999px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10.5px;
  font-weight: 600;
  background: #ffffff;
  border: 1.5px solid #2563eb;
  color: #1d4ed8;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
  pointer-events: none;
  white-space: nowrap;
}

.glb-camera-hud {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 15;
  padding: 4px 6px 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #cbd5e1;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #475569;
}

.glb-hud-btn {
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  font-family: system-ui, sans-serif;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
}

.glb-hud-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
  background: #eff6ff;
}

.glb-zoom-controls {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.glb-hud-btn.glb-zoom-step {
  width: 20px;
  padding: 2px 0;
  text-align: center;
  line-height: 1;
}

.glb-zoom-readout {
  min-width: 36px;
  text-align: center;
  font-size: 10.5px;
  font-weight: 600;
  color: #334155;
}

.glb-pin {
  width: 12px;
  height: 12px;
  border: 2px solid #64748b;
  background: #ffffff;
  cursor: crosshair;
  flex-shrink: 0;
  border-radius: 50%;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.glb-pin[data-shape="square"] {
  border-radius: 2px;
}

.glb-pin[data-shape="rounded"] {
  border-radius: 4px;
}

.glb-pin[data-shape="diamond"] {
  border-radius: 2px;
  transform: rotate(45deg);
  width: 10px;
  height: 10px;
}

.glb-pin:hover {
  transform: scale(1.25);
}

.glb-pin[data-shape="diamond"]:hover {
  transform: rotate(45deg) scale(1.25);
}

.glb-pin.connected:hover {
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.25);
}

.glb-pin.compatible-target {
  box-shadow: 0 0 0 4px rgba(5, 150, 105, 0.3);
  transform: scale(1.28);
}

.glb-pin.incompatible-target {
  opacity: 0.28;
  cursor: not-allowed;
}

.glb-node {
  position: absolute;
  width: max-content;
  min-width: 236px;
  max-width: 440px;
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.07);
  cursor: default;
}

.glb-snap-guide {
  stroke: #3b82f6;
  stroke-width: 1.25;
  stroke-dasharray: 4 3;
  opacity: 0.85;
  pointer-events: none;
}

.glb-node.selected {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18), 0 6px 16px rgba(15, 23, 42, 0.09);
}

.glb-node.is-swallow {
  width: max-content;
  min-width: 276px;
  max-width: 480px;
  border: 2px solid #4f46e5;
  box-shadow: 0 6px 18px rgba(79, 70, 229, 0.12);
}

.glb-node.is-swallow.drop-valid {
  border-color: #059669;
  background: #f0fdf4;
  box-shadow: 0 0 0 4px rgba(5, 150, 105, 0.25), 0 10px 24px rgba(5, 150, 105, 0.18);
}

.glb-node.is-swallow.drop-invalid {
  border-color: #dc2626;
  background: #fef2f2;
  box-shadow: 0 0 0 4px rgba(220, 38, 38, 0.22);
}

.glb-node.is-boundary {
  width: max-content;
  min-width: 210px;
  max-width: 360px;
  border: 1.5px dashed #4f46e5;
  background: #fafaff;
}

.glb-node.is-boundary.compatible-target {
  border-style: solid;
  border-color: #059669;
  background: #f0fdf4;
  box-shadow: 0 0 0 4px rgba(5, 150, 105, 0.24), 0 8px 20px rgba(5, 150, 105, 0.14);
}

.glb-boundary-remove-btn {
  width: 16px;
  height: 16px;
  padding: 0;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #ffffff;
  color: #64748b;
  font-size: 11px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.glb-boundary-remove-btn:hover {
  border-color: #dc2626;
  background: #fef2f2;
  color: #dc2626;
}

.glb-node-head {
  padding: 6px 9px;
  font-weight: 600;
  font-size: 12px;
  border-bottom: 1px solid #e2e8f0;
  border-radius: 6px 6px 0 0;
  cursor: move;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.glb-node-head.head-standard {
  background: #f1f5f9;
  color: #0f172a;
}

.glb-node-head.head-swallow {
  background: #eef2ff;
  color: #3730a3;
}

.glb-node-head.head-boundary {
  background: #e0e7ff;
  color: #3730a3;
  cursor: move;
}

.glb-node-title-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.glb-node-title-text.swallow-title-editable {
  cursor: text;
  border-radius: 3px;
  padding: 1px 3px;
  margin: -1px -3px;
}

.glb-node-title-text.swallow-title-editable:hover {
  background: rgba(79, 70, 229, 0.1);
}

.glb-inline-rename-input {
  flex: 1;
  min-width: 80px;
  height: 20px;
  padding: 0 5px;
  border: 1px solid #4f46e5;
  border-radius: 4px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
}

.glb-head-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.glb-mini-btn {
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #c7d2fe;
  background: #ffffff;
  color: #3730a3;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
}

.glb-mini-btn:hover {
  background: #4f46e5;
  border-color: #4f46e5;
  color: #ffffff;
}

.glb-node-body {
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.glb-pin-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  min-height: 22px;
  gap: 14px;
}

.glb-pin-side {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.glb-pin-label {
  white-space: nowrap;
}

.glb-node-body input[type="number"],
.glb-node-body input[type="text"] {
  width: 54px;
  padding: 2px 5px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #ffffff;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
}

.glb-type-tag {
  font-family: ui-monospace, monospace;
  font-size: 9.5px;
  color: #64748b;
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 3px;
  white-space: nowrap;
}

.glb-swallow-well {
  padding: 8px;
  border-radius: 6px;
  background: #f8fafc;
  border: 1.5px dashed #c7d2fe;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.glb-swallow-well-title {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #4f46e5;
}

.glb-swallow-well-hint {
  font-size: 11px;
  color: #64748b;
  font-style: italic;
}

.glb-swallow-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.glb-swallow-chip {
  padding: 2px 6px;
  border-radius: 4px;
  background: #eef2ff;
  color: #3730a3;
  font-size: 11px;
  font-weight: 500;
}

.glb-reroute-dot {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 18px;
  height: 18px;
  z-index: 10;
  overflow: visible;
}

.glb-reroute-move {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #ffffff;
  border: 2.5px solid currentColor;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.22);
  cursor: move;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.glb-reroute-move::after {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  pointer-events: none;
}

.glb-reroute-move:hover,
.glb-reroute-dot.selected .glb-reroute-move {
  transform: scale(1.14);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.24);
}

.glb-reroute-dot.compatible-target .glb-reroute-move {
  transform: scale(1.22);
  box-shadow: 0 0 0 4px rgba(5, 150, 105, 0.3);
}

.glb-reroute-connect {
  position: absolute;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid currentColor;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.2);
  cursor: crosshair;
  z-index: 12;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.1s ease, background-color 0.1s ease, box-shadow 0.1s ease;
}

.glb-reroute-connect::before {
  content: "";
  position: absolute;
  left: -4px;
  width: 4px;
  height: 2px;
  background: currentColor;
  opacity: 0.65;
  pointer-events: none;
}

.glb-reroute-connect::after {
  content: "+";
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
  color: currentColor;
  pointer-events: none;
}

.glb-reroute-connect:hover {
  transform: translateY(-50%) scale(1.2);
  background: currentColor;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.22);
}

.glb-reroute-connect:hover::after {
  color: #ffffff;
}

.glb-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.glb-dialog-backdrop[hidden] {
  display: none;
}

.glb-dialog-box {
  width: 100%;
  max-width: 980px;
  height: 610px;
  max-height: calc(100vh - 48px);
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.glb-dialog-header {
  padding: 14px 18px;
  background: #eef2ff;
  border-bottom: 1px solid #c7d2fe;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.glb-dialog-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.glb-dialog-eyebrow {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #4f46e5;
}

.glb-dialog-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.glb-dialog-name-input {
  width: 240px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.glb-dialog-sub {
  font-size: 12px;
  color: #475569;
}

.glb-dialog-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.glb-dialog-body {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.glb-btn {
  height: 30px;
  padding: 0 11px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.glb-btn:hover {
  background: #f8fafc;
  border-color: #2563eb;
}

.glb-btn-primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.glb-btn-primary:hover {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

.glb-ctx-menu {
  position: fixed;
  z-index: 2000;
  min-width: 215px;
  padding: 5px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.glb-ctx-menu[hidden] {
  display: none;
}

.glb-ctx-header {
  padding: 4px 9px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.glb-ctx-item {
  width: 100%;
  padding: 6px 9px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
}

.glb-ctx-item:hover:not(:disabled) {
  background: #eff6ff;
  color: #1d4ed8;
}

.glb-ctx-item.danger {
  color: #dc2626;
}

.glb-ctx-item.danger:hover:not(:disabled) {
  background: #fef2f2;
  color: #b91c1c;
}

.glb-ctx-item:disabled {
  opacity: 0.4;
  cursor: default;
}

.glb-ctx-sep {
  height: 1px;
  background: #e2e8f0;
  margin: 3px 4px;
}

.glb-toast {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2500;
  padding: 7px 14px;
  border-radius: 999px;
  background: #0f172a;
  color: #ffffff;
  font-size: 12px;
  font-weight: 500;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.22);
  pointer-events: none;
}

.glb-toast[hidden] {
  display: none;
}
`;

export { BlockManager };
