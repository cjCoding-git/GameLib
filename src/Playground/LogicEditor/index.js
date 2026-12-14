import { BlockManager } from "../Blocks/BlockManager.js";
import { BlockTypes } from "../Blocks/BlockTypes/index.js";
import { GraphCompiler } from "../Blocks/GraphCompiler.js";
import { CustomSelect } from "../MainUI/CustomSelect.js";

const ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  target: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`
};

function resolveTarget(targetExpr) {
  if (!targetExpr || targetExpr === '""' || targetExpr === "null" || targetExpr === "undefined") {
    return "self";
  }
  return `((_t) => (typeof _t === "string" ? (game.getObject(_t) || self) : (_t || self)))(${targetExpr})`;
}

const KEY_OPTIONS = [
  "Space",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ShiftLeft",
  "Enter",
  "Escape"
];

// Maps node typeId -> renamed branch output pin ID so existing saved graphs keep their wires
const MIGRATED_EXEC_OUT_PINS = {
  "logic.flow.delay": "after",
  "3d.lifecycle.onUpdate": "body",
  "gamelib.event.onStart": "body",
  "gamelib.event.onTick": "body",
  "gamelib.event.onKeyDown": "body"
};

function buildExtraLogicBlocks(PinTypes) {
  const EXEC = PinTypes.EXEC || "exec";
  const NUMBER = PinTypes.NUMBER || "number";
  const STRING = PinTypes.STRING || "string";
  const BOOLEAN = PinTypes.BOOLEAN || "boolean";
  const ANY = PinTypes.ANY || "any";
  const OBJECT_3D = PinTypes.OBJECT_3D || "object";
  const VEC2 = PinTypes.VEC2 || "vec2";
  const VEC3 = PinTypes.VEC3 || "vec3";

  return [
    // --- Constants ---
    {
      id: "logic.const.number",
      category: "Constants",
      label: "Constant Number",
      inputs: [{ id: "val", label: "Value", type: NUMBER, defaultValue: 1 }],
      outputs: [{ id: "value", label: "Number", type: NUMBER }],
      expr: (_n, inp) => `Number(${inp.val})`
    },
    {
      id: "logic.const.int",
      category: "Constants",
      label: "Constant Integer",
      inputs: [{ id: "val", label: "Value", type: NUMBER, defaultValue: 0 }],
      outputs: [{ id: "value", label: "Int", type: NUMBER }],
      expr: (_n, inp) => `Math.round(Number(${inp.val}))`
    },
    {
      id: "logic.const.string",
      category: "Constants",
      label: "Constant String",
      inputs: [{ id: "val", label: "Text", type: STRING, defaultValue: "Hello" }],
      outputs: [{ id: "value", label: "String", type: STRING }],
      expr: (_n, inp) => `String(${inp.val})`
    },
    {
      id: "logic.const.boolean",
      category: "Constants",
      label: "Constant Boolean",
      inputs: [{ id: "val", label: "Flag", type: BOOLEAN, defaultValue: true }],
      outputs: [{ id: "value", label: "Boolean", type: BOOLEAN }],
      expr: (_n, inp) => `Boolean(${inp.val})`
    },
    {
      id: "logic.const.color",
      category: "Constants",
      label: "Constant Hex Color",
      inputs: [{ id: "val", label: "Color", type: STRING, defaultValue: "#2563eb" }],
      outputs: [{ id: "value", label: "Hex Color", type: STRING }],
      expr: (_n, inp) => `String(${inp.val})`
    },
    {
      id: "logic.const.vec2",
      category: "Constants",
      label: "Constant Vector2",
      inputs: [
        { id: "x", label: "X", type: NUMBER, defaultValue: 0 },
        { id: "y", label: "Y", type: NUMBER, defaultValue: 0 }
      ],
      outputs: [{ id: "vec", label: "Vec2", type: VEC2 }],
      expr: (_n, inp) => `[${inp.x}, ${inp.y}]`
    },
    {
      id: "logic.const.vec3",
      category: "Constants",
      label: "Constant Vector3",
      inputs: [
        { id: "x", label: "X", type: NUMBER, defaultValue: 0 },
        { id: "y", label: "Y", type: NUMBER, defaultValue: 0 },
        { id: "z", label: "Z", type: NUMBER, defaultValue: 0 }
      ],
      outputs: [{ id: "vec", label: "Vec3", type: VEC3 }],
      expr: (_n, inp) => `[${inp.x}, ${inp.y}, ${inp.z}]`
    },
    {
      id: "logic.const.object",
      category: "Constants",
      label: "Scene Object",
      inputs: [{ id: "objId", label: "Object ID", type: STRING, defaultValue: "" }],
      outputs: [{ id: "obj", label: "Object", type: OBJECT_3D }],
      expr: (_n, inp) => `(game.getObject(${inp.objId}) || self)`
    },
    {
      id: "logic.const.key",
      category: "Constants",
      label: "Keyboard Key",
      inputs: [{ id: "key", label: "Key", type: STRING, options: KEY_OPTIONS, defaultValue: "Space" }],
      outputs: [{ id: "key", label: "Key Code", type: STRING }],
      expr: (_n, inp) => `String(${inp.key})`
    },

    // --- 3D Lifecycle Overrides (prevent duplicate exec traversal) ---
    {
      id: "3d.lifecycle.onStart",
      category: "Lifecycle",
      label: "On Start",
      isEvent: true,
      inputs: [],
      outputs: [{ id: "exec", label: "", type: EXEC }],
      compile: () => ""
    },
    {
      id: "3d.lifecycle.onUpdate",
      category: "Lifecycle",
      label: "On Update",
      isEvent: true,
      inputs: [
        {
          id: "phase",
          label: "Phase",
          type: STRING,
          defaultValue: "pre-update",
          options: ["pre-update", "post-update", "pre-render", "post-render"]
        }
      ],
      outputs: [{ id: "body", label: "", type: EXEC }],
      compile: (_n, inp, { body }) => `game.addHook(${inp.phase}, () => {\n${body("body")}\n});`
    },

    // --- Events ---
    {
      id: "gamelib.event.onStart",
      category: "Events",
      label: "On Game Start",
      isEvent: true,
      inputs: [],
      outputs: [{ id: "body", label: "", type: EXEC }],
      compile: (_n, _inp, { body }) => `game.onStart(() => {\n${body("body")}\n});`
    },
    {
      id: "gamelib.event.onTick",
      category: "Events",
      label: "On Tick (Every Frame)",
      isEvent: true,
      inputs: [],
      outputs: [
        { id: "body", label: "", type: EXEC },
        { id: "dt", label: "Delta Time (dt)", type: NUMBER },
        { id: "time", label: "Elapsed Time", type: NUMBER }
      ],
      compile: (_n, _inp, { body }) => `game.onTick((dt, time) => {\n${body("body")}\n});`
    },
    {
      id: "gamelib.event.onKeyDown",
      category: "Events",
      label: "On Key Pressed",
      isEvent: true,
      inputs: [{ id: "key", label: "Key", type: STRING, options: KEY_OPTIONS, defaultValue: "Space" }],
      outputs: [{ id: "body", label: "", type: EXEC }],
      compile: (_n, inp, { body }) => `game.onKeyDown(${inp.key}, () => {\n${body("body")}\n});`
    },

    // --- Variables & Flow ---
    {
      id: "logic.var.set",
      category: "Variables",
      label: "Set Variable",
      inputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "name", label: "Name", type: STRING, defaultValue: "score" },
        { id: "value", label: "Value", type: ANY, defaultValue: 0 }
      ],
      outputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "value", label: "Value", type: ANY }
      ],
      compile: (_n, inp, { vars }) =>
        `const ${vars.value} = ((game.vars = game.vars || {})[${inp.name}] = ${inp.value});`
    },
    {
      id: "logic.var.get",
      category: "Variables",
      label: "Get Variable",
      inputs: [{ id: "name", label: "Name", type: STRING, defaultValue: "score" }],
      outputs: [{ id: "value", label: "Value", type: ANY }],
      expr: (_n, inp) => `(game.vars?.[${inp.name}])`
    },
    {
      id: "logic.flow.delay",
      category: "Flow",
      label: "Delay (Seconds)",
      inputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "seconds", label: "Seconds", type: NUMBER, defaultValue: 1 }
      ],
      outputs: [{ id: "after", label: "After", type: EXEC }],
      compile: (_n, inp, { body }) =>
        `setTimeout(() => {\n${body("after")}\n}, Math.max(0, Number(${inp.seconds}) * 1000));`
    },

    // --- Input & Transform / Physics / Scene Actions ---
    {
      id: "gamelib.input.isKeyDown",
      category: "Input",
      label: "Is Key Held Down",
      inputs: [{ id: "key", label: "Key", type: STRING, options: KEY_OPTIONS, defaultValue: "KeyW" }],
      outputs: [{ id: "pressed", label: "Is Down", type: BOOLEAN }],
      expr: (_n, inp) => `Boolean(game.isKeyDown(${inp.key}))`
    },
    {
      id: "gamelib.object.move",
      category: "Transform",
      label: "Move Object",
      inputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "target", label: "Object", type: ANY, defaultValue: "self" },
        { id: "dx", label: "Delta X", type: NUMBER, defaultValue: 0 },
        { id: "dy", label: "Delta Y", type: NUMBER, defaultValue: 0 },
        { id: "dz", label: "Delta Z", type: NUMBER, defaultValue: 0 }
      ],
      outputs: [{ id: "exec", label: "", type: EXEC }],
      compile: (_n, inp) =>
        `game.move(${resolveTarget(inp.target)}, ${inp.dx}, ${inp.dy}, ${inp.dz});`
    },
    {
      id: "gamelib.object.setPosition",
      category: "Transform",
      label: "Set Object Position",
      inputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "target", label: "Object", type: ANY, defaultValue: "self" },
        { id: "x", label: "X", type: NUMBER, defaultValue: 0 },
        { id: "y", label: "Y", type: NUMBER, defaultValue: 0 },
        { id: "z", label: "Z", type: NUMBER, defaultValue: 0 }
      ],
      outputs: [{ id: "exec", label: "", type: EXEC }],
      compile: (_n, inp) =>
        `game.setPosition(${resolveTarget(inp.target)}, ${inp.x}, ${inp.y}, ${inp.z});`
    },
    {
      id: "gamelib.object.rotate",
      category: "Transform",
      label: "Rotate Object",
      inputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "target", label: "Object", type: ANY, defaultValue: "self" },
        { id: "rx", label: "Rot X", type: NUMBER, defaultValue: 0 },
        { id: "ry", label: "Rot Y", type: NUMBER, defaultValue: 45 },
        { id: "rz", label: "Rot Z", type: NUMBER, defaultValue: 0 }
      ],
      outputs: [{ id: "exec", label: "", type: EXEC }],
      compile: (_n, inp) =>
        `game.rotate(${resolveTarget(inp.target)}, ${inp.rx}, ${inp.ry}, ${inp.rz});`
    },
    {
      id: "gamelib.physics.setVelocity",
      category: "Physics",
      label: "Set Velocity",
      inputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "target", label: "Object", type: ANY, defaultValue: "self" },
        { id: "vx", label: "VX", type: NUMBER, defaultValue: 0 },
        { id: "vy", label: "VY", type: NUMBER, defaultValue: 5 },
        { id: "vz", label: "VZ", type: NUMBER, defaultValue: 0 }
      ],
      outputs: [{ id: "exec", label: "", type: EXEC }],
      compile: (_n, inp) =>
        `game.setVelocity(${resolveTarget(inp.target)}, ${inp.vx}, ${inp.vy}, ${inp.vz});`
    },
    {
      id: "gamelib.scene.load",
      category: "Scene",
      label: "Switch Scene",
      inputs: [
        { id: "exec", label: "", type: EXEC },
        { id: "sceneId", label: "Scene", type: STRING, defaultValue: "init" }
      ],
      outputs: [{ id: "exec", label: "", type: EXEC }],
      compile: (_n, inp) => `game.loadScene(${inp.sceneId});`
    }
  ];
}

function migrateGraphLinks(graph) {
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.links)) return graph;
  const nodeTypeById = new Map(graph.nodes.map((n) => [n.id, n.typeId]));
  const links = graph.links.map((link) => {
    const srcNodeId = link.fromNode ?? link.sourceNode ?? link.from;
    const srcPin = link.fromPin ?? link.sourcePin ?? link.output;
    const mappedPin = MIGRATED_EXEC_OUT_PINS[nodeTypeById.get(srcNodeId)];
    if (mappedPin && srcPin === "exec") {
      const updated = { ...link };
      if ("fromPin" in updated) updated.fromPin = mappedPin;
      if ("sourcePin" in updated) updated.sourcePin = mappedPin;
      if ("output" in updated) updated.output = mappedPin;
      return updated;
    }
    return link;
  });
  return { ...graph, links };
}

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
    this._hasLoadedWorkspace = false;
    this._resizeObserver = null;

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

    if (typeof ResizeObserver === "function") {
      this._resizeObserver = new ResizeObserver(() => {
        this.blockManager.resize?.();
        this.blockManager.render?.();
      });
      this._resizeObserver.observe(this.dom.canvasHost);
    }

    this._bindEvents();
    this._ensureWorkspaceSelected();
    this._loadActiveWorkspace();
    this._renderToolbar();
    return this;
  }

  destroy() {
    this.flush();
    this._hasLoadedWorkspace = false;
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;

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
    this.blockManager.resize?.();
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
    if (!this._hasLoadedWorkspace) return;
    const ws = this._getActiveWorkspace();
    if (!ws) return;

    const exported = this.blockManager.exportGraph();
    ws.state = {
      graph: exported,
      cam: { ...this.blockManager.mainCam }
    };
    ws.blocks = exported.nodes;
    ws.links = exported.links;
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

    const baseDefs = [
      ...BlockTypes.normalizeBlocks(BlockTypes.LogicBlocks),
      ...BlockTypes.normalizeBlocks(BlockTypes.GameLibCoreBlocks),
      ...BlockTypes.normalizeBlocks(engineBlocks)
    ];

    this.defMap = new Map(baseDefs.map((d) => [d.typeId, d]));

    const extraNormalized = BlockTypes.normalizeBlocks({
      getAll: () => buildExtraLogicBlocks(BlockTypes.PinTypes)
    });
    for (const def of extraNormalized) {
      this.defMap.set(def.typeId, def);
    }

    this.blockManager.registerBlockTypes(Array.from(this.defMap.values()));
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
    const rawGraph = ws.state?.graph || {
      nodes: Array.isArray(ws.blocks) ? ws.blocks : [],
      links: Array.isArray(ws.links) ? ws.links : []
    };
    const savedGraph = migrateGraphLinks(rawGraph);
    const savedCam = ws.state?.cam || { x: 0, y: 0 };

    this.blockManager.mainCam = { ...savedCam };
    this.blockManager.importGraph(savedGraph);
    this.blockManager.resize?.();
    this.blockManager.render?.();
    this._isHydrating = false;
    this._hasLoadedWorkspace = true;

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
