import { BlockManager } from "../Blocks/BlockManager.js";
import { BlockTypes } from "../Blocks/BlockTypes/index.js";
import { GraphCompiler } from "../Blocks/GraphCompiler.js";
import { CustomSelect } from "../MainUI/CustomSelect.js";

const ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  target: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`
};

const TICK_EVENT_BLOCK = {
  typeId: "gamelib.event.onTick",
  title: "On Tick (Every Frame)",
  category: "Events",
  kind: "event",
  color: "#dc2626",
  inputs: [],
  outputs: [
    { id: "exec", label: "Exec", type: "exec" },
    { id: "dt", label: "Delta Time (dt)", type: "number" },
    { id: "time", label: "Elapsed Time", type: "number" }
  ],
  compile(node, ctx) {
    const body = ctx.compileExecChain(node, "exec");
    return `game.on("tick", (dt, time) => {\n${ctx.indent(body)}\n});\n`;
  }
};

class LogicEditor {
  static async init() {
    return true;
  }

  static ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById("glb-logic-editor-styles")) return;
    const style = document.createElement("style");
    style.id = "glb-logic-editor-styles";
    style.textContent = LogicEditor.STYLES;
    document.head.appendChild(style);
  }

  constructor(options = {}) {
    this.project = options.project || null;
    this.activeWorkspaceId = options.resource?.id || null;
    this.onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.onSelectNode = typeof options.onSelectNode === "function" ? options.onSelectNode : null;
    this.onLog = typeof options.onLog === "function" ? options.onLog : null;

    this.container = null;
    this.dom = {};
    this.defMap = new Map();
    this.lastSelectedNodeId = null;
    this._isHydrating = false;

    this.blockManager = new BlockManager({
      evaluator: (ctx) => GraphCompiler.createLiveEvaluator(this.defMap)(ctx),
      onGraphChange: () => {
        if (this._isHydrating) return;
        this.flush();
      }
    });

    this._boundCheckSelection = this._checkSelectionChange.bind(this);
  }

  async mount(container) {
    if (!container) return this;
    LogicEditor.ensureStyles();
    this.destroy();
    this.container = container;

    container.innerHTML = `
      <div class="glb-logic-root">
        <div class="glb-logic-bar">
          <div class="glb-logic-bar-group">
            <label class="glb-logic-label">Graph</label>
            <select class="glb-logic-select" data-ref="workspaceSelect" aria-label="Block Graph Workspace"></select>
            <input type="text" class="glb-logic-input" data-ref="workspaceName" aria-label="Block Graph Name" />
            <button type="button" class="glb-logic-btn" data-ref="btnNewWorkspace" title="New Block Graph">
              ${ICONS.plus}
              <span>New</span>
            </button>
            <button type="button" class="glb-logic-btn glb-logic-btn-danger" data-ref="btnDeleteWorkspace" title="Delete Block Graph">
              ${ICONS.trash}
            </button>
          </div>

          <div class="glb-logic-bar-group">
            <span class="glb-logic-icon">${ICONS.target}</span>
            <label class="glb-logic-label">Target Object</label>
            <select class="glb-logic-select" data-ref="targetObjectSelect" aria-label="Target Scene Object"></select>
          </div>
        </div>

        <div class="glb-logic-canvas-host" data-ref="canvasHost"></div>
      </div>
    `;

    this.dom = {};
    container.querySelectorAll("[data-ref]").forEach((el) => {
      this.dom[el.dataset.ref] = el;
    });

    CustomSelect.enhanceAll(this.container);
    this._registerEngineBlocks();
    this.blockManager.mount(this.dom.canvasHost);

    this._bindEvents();
    this._ensureWorkspaceSelected();
    this._loadActiveWorkspace();
    this._renderToolbar();
    return this;
  }

  destroy() {
    this.flush();
    if (this.container) {
      this.container.removeEventListener("mouseup", this._boundCheckSelection);
      this.container.removeEventListener("keyup", this._boundCheckSelection);
    }
    this.blockManager.unmount();
    if (this.container) {
      this.container.innerHTML = "";
      this.container = null;
    }
    this.dom = {};
  }

  setResource(resource) {
    if (!resource || resource.kind !== "codeBlock") return;
    if (this.activeWorkspaceId === resource.id) return;
    this.flush();
    this.activeWorkspaceId = resource.id;
    this._loadActiveWorkspace();
    this._renderToolbar();
  }

  refresh() {
    this.blockManager.render();
    this._renderToolbar();
    this.flush();
  }

  setRunning(running) {
    if (running) this.flush();
    this.blockManager.setRunning(Boolean(running));
  }

  pushTelemetry(workspaceId, nodeId, pinId, rawValue) {
    if (workspaceId !== this.activeWorkspaceId) return;
    this.blockManager.setPinTelemetry(nodeId, pinId, rawValue);
  }

  flush() {
    const ws = this._getActiveWorkspace();
    if (!ws) return;

    const exported = this.blockManager.exportGraph();
    ws.state = {
      graph: exported,
      cam: { ...this.blockManager.mainCam }
    };
    ws.blocks = exported.nodes;
    ws.updatedAt = Date.now();

    try {
      const cleanCompiled = GraphCompiler.compileJS(exported, this.defMap, {
        instrumentTelemetry: false
      });
      ws.compiledJs = cleanCompiled.code || "";
      this.onChange?.(
        ws.compiledJs || "// Connect an Event block (e.g. On Game Start or On Tick) to generate JS."
      );
    } catch (err) {
      this.onLog?.(`Logic compile error in "${ws.name}": ${err.message}`, "error");
    }
  }

  _registerEngineBlocks() {
    this.blockManager.clearDefinitions();
    this.blockManager.registerTypes(BlockTypes.PinTypes.getAll());

    const is2D = this.project?.engineType === "2d";
    const engineBlocks = is2D ? BlockTypes.GameLib2DBlocks : BlockTypes.GameLib3DBlocks;

    const defs = [
      ...BlockTypes.normalizeBlocks(BlockTypes.LogicBlocks),
      ...BlockTypes.normalizeBlocks(BlockTypes.GameLibCoreBlocks),
      ...BlockTypes.normalizeBlocks(engineBlocks)
    ];

    const hasTickEvent = defs.some(
      (d) =>
        d.typeId === "gamelib.event.onTick" ||
        d.typeId === "gamelib.event.onUpdate" ||
        /tick|update|frame/i.test(d.title || "")
    );
    if (!hasTickEvent) {
      defs.unshift(...BlockTypes.normalizeBlocks([TICK_EVENT_BLOCK]));
    }

    this.defMap = new Map(defs.map((d) => [d.typeId, d]));
    this.blockManager.registerBlockTypes(defs);
  }

  _ensureWorkspaceSelected() {
    if (!this.project) return;
    if (this.project.codeBlocks.length === 0) {
      const created = this.project.addCodeBlockWorkspace({ name: "Main Logic" });
      this.activeWorkspaceId = created.id;
      return;
    }
    const exists = this.project.codeBlocks.some((cb) => cb.id === this.activeWorkspaceId);
    if (!exists) {
      this.activeWorkspaceId = this.project.codeBlocks[0].id;
    }
  }

  _getActiveWorkspace() {
    if (!this.project || !this.activeWorkspaceId) return null;
    return this.project.codeBlocks.find((cb) => cb.id === this.activeWorkspaceId) || null;
  }

  _loadActiveWorkspace() {
    const ws = this._getActiveWorkspace();
    if (!ws) return;

    this._isHydrating = true;
    const savedGraph = ws.state?.graph || {
      nodes: Array.isArray(ws.blocks) ? ws.blocks : [],
      links: []
    };
    const savedCam = ws.state?.cam || { x: 0, y: 0 };

    this.blockManager.mainCam = { ...savedCam };
    this.blockManager.importGraph(savedGraph);
    this._isHydrating = false;

    this.lastSelectedNodeId = null;
    this.onSelectNode?.(null, null);
    this.flush();
  }

  _renderToolbar() {
    if (!this.container || !this.project) return;
    const ws = this._getActiveWorkspace();

    this.dom.workspaceSelect.innerHTML = "";
    this.project.codeBlocks.forEach((cb) => {
      const opt = document.createElement("option");
      opt.value = cb.id;
      opt.textContent = cb.name;
      opt.selected = cb.id === this.activeWorkspaceId;
      this.dom.workspaceSelect.appendChild(opt);
    });
    this.dom.workspaceSelect._customSelect?.sync();

    if (ws && document.activeElement !== this.dom.workspaceName) {
      this.dom.workspaceName.value = ws.name;
    }
    this.dom.btnDeleteWorkspace.disabled = this.project.codeBlocks.length <= 1;

    const scene = this.project.getActiveScene();
    const objects = scene?.objects || [];
    this.dom.targetObjectSelect.innerHTML = `<option value="">Scene Global (No Object)</option>`;
    objects.forEach((obj) => {
      const opt = document.createElement("option");
      opt.value = obj.id;
      opt.textContent = obj.name;
      opt.selected = ws?.targetObjectId === obj.id;
      this.dom.targetObjectSelect.appendChild(opt);
    });
    this.dom.targetObjectSelect._customSelect?.sync();
  }

  _bindEvents() {
    this.container.addEventListener("mouseup", this._boundCheckSelection);
    this.container.addEventListener("keyup", this._boundCheckSelection);

    this.dom.workspaceSelect.addEventListener("change", () => {
      this.flush();
      this.activeWorkspaceId = this.dom.workspaceSelect.value;
      this._loadActiveWorkspace();
      this._renderToolbar();
    });

    this.dom.workspaceName.addEventListener("input", () => {
      const ws = this._getActiveWorkspace();
      if (!ws) return;
      ws.name = this.dom.workspaceName.value.trim() || "Block Script";
      this._renderToolbar();
      this.flush();
    });

    this.dom.btnNewWorkspace.addEventListener("click", () => {
      if (!this.project) return;
      this.flush();
      const created = this.project.addCodeBlockWorkspace();
      this.activeWorkspaceId = created.id;
      this._loadActiveWorkspace();
      this._renderToolbar();
      this.onLog?.(`Created block graph "${created.name}".`);
    });

    this.dom.btnDeleteWorkspace.addEventListener("click", () => {
      if (!this.project || this.project.codeBlocks.length <= 1) return;
      const idx = this.project.codeBlocks.findIndex((cb) => cb.id === this.activeWorkspaceId);
      if (idx === -1) return;
      const [removed] = this.project.codeBlocks.splice(idx, 1);
      this.activeWorkspaceId = this.project.codeBlocks[0].id;
      this._loadActiveWorkspace();
      this._renderToolbar();
      this.onLog?.(`Deleted block graph "${removed.name}".`);
    });

    this.dom.targetObjectSelect.addEventListener("change", () => {
      const ws = this._getActiveWorkspace();
      if (!ws) return;
      const nextObjId = this.dom.targetObjectSelect.value || null;
      ws.targetObjectId = nextObjId;

      const scene = this.project.getActiveScene();
      for (const obj of scene?.objects || []) {
        if (!Array.isArray(obj.codeBlockIds)) obj.codeBlockIds = [];
        if (obj.id === nextObjId) {
          if (!obj.codeBlockIds.includes(ws.id)) obj.codeBlockIds.push(ws.id);
        } else {
          obj.codeBlockIds = obj.codeBlockIds.filter((id) => id !== ws.id);
        }
      }
      this.flush();
    });
  }

  _checkSelectionChange() {
    let activeNode = null;
    if (this.blockManager.activeSwallowId && this.blockManager.selectedInnerNodeId) {
      const swallow = this.blockManager.rootGraph.nodes.find(
        (n) => n.id === this.blockManager.activeSwallowId
      );
      activeNode =
        swallow?.subGraph?.nodes.find((n) => n.id === this.blockManager.selectedInnerNodeId) || null;
    } else if (this.blockManager.selectedNodeId) {
      activeNode =
        this.blockManager.rootGraph.nodes.find((n) => n.id === this.blockManager.selectedNodeId) ||
        null;
    }

    const nextId = activeNode?.id || null;
    if (nextId !== this.lastSelectedNodeId) {
      this.lastSelectedNodeId = nextId;
      const def = activeNode ? this.defMap.get(activeNode.typeId) || null : null;
      this.onSelectNode?.(activeNode, def);
    }
  }
}

LogicEditor.STYLES = `
.glb-logic-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f8fafc;
}

.glb-logic-bar {
  min-height: 36px;
  height: auto;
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

.glb-logic-bar-group {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.glb-logic-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}

.glb-logic-icon {
  display: inline-flex;
  color: #64748b;
  flex-shrink: 0;
}

.glb-logic-input {
  height: 27px;
  width: 135px;
  padding: 0 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12px;
}

.glb-logic-btn {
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

.glb-logic-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.glb-logic-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.glb-logic-btn-danger:hover:not(:disabled) {
  border-color: #dc2626;
  color: #dc2626;
  background: #fef2f2;
}

.glb-logic-canvas-host {
  flex: 1;
  overflow: hidden;
  position: relative;
}

/* Prevent BlockManager canvas hint/status text from wrapping or clipping vertically */
.glb-logic-canvas-host [class*="hint"],
.glb-logic-canvas-host [class*="help"],
.glb-logic-canvas-host [class*="status"],
.glb-logic-canvas-host [class*="hud"] {
  height: auto !important;
  max-height: none !important;
  line-height: 1.4 !important;
  white-space: nowrap !important;
  overflow: visible !important;
}
`;

export { LogicEditor };
