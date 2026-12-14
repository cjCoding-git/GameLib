import { BlockManager } from "../Blocks/BlockManager.js";
import { BlockTypes } from "../Blocks/BlockTypes/index.js";
import { GraphCompiler } from "../Blocks/GraphCompiler.js";
import { CustomSelect } from "../MainUI/CustomSelect.js";

const ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  target: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`
};

function readIn(ctx, node, id, fallback = "0") {
  let raw;
  if (typeof ctx?.getInput === "function") raw = ctx.getInput(node, id);
  else if (typeof ctx?.input === "function") raw = ctx.input(node, id);
  else if (typeof ctx?.readInput === "function") raw = ctx.readInput(node, id);

  if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
    return String(raw);
  }

  const pin = node.inputs?.find((p) => p.id === id);
  if (!pin || pin.literal === undefined || pin.literal === null || pin.literal === "") {
    return fallback;
  }
  if (typeof pin.literal === "object") return JSON.stringify(pin.literal);
  return typeof pin.literal === "string" ? JSON.stringify(pin.literal) : String(pin.literal);
}

function readTarget(ctx, node, id = "target") {
  const raw = readIn(ctx, node, id, "self");
  if (!raw || raw === "self" || raw === '""' || raw === "null" || raw === "undefined") {
    return "self";
  }
  return `((_t) => (typeof _t === "string" ? (game.getObject(_t) || self) : (_t || self)))(${raw})`;
}

function readExec(ctx, node, id, helpers) {
  if (typeof helpers?.body === "function") return helpers.body(id) || "";
  if (typeof helpers?.compileExec === "function") return helpers.compileExec(node, id) || "";
  if (typeof ctx?.body === "function") return ctx.body(id) || "";
  if (typeof ctx?.compileExec === "function") return ctx.compileExec(node, id) || "";
  if (typeof ctx?.compileChain === "function") return ctx.compileChain(node, id) || "";
  if (typeof ctx?.compileExecChain === "function") return ctx.compileExecChain(node, id) || "";
  if (typeof ctx?.exec === "function") return ctx.exec(node, id) || "";
  return "";
}

function indentBlock(code) {
  return String(code || "")
    .split("\n")
    .map((line) => (line ? `  ${line}` : line))
    .join("\n");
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

const EXTRA_LOGIC_BLOCKS = [
  // --- Constants ---
  {
    typeId: "logic.const.number",
    title: "Constant Number",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [{ id: "val", label: "Value", type: "number", literal: 1 }],
    outputs: [{ id: "value", label: "Number", type: "number" }],
    compile: (n, c) => ({ value: `Number(${readIn(c, n, "val", "0")})` }),
    evaluate: (c) => ({ value: Number(c.getInput("val")) || 0 })
  },
  {
    typeId: "logic.const.int",
    title: "Constant Integer",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [{ id: "val", label: "Value", type: "int", literal: 0 }],
    outputs: [{ id: "value", label: "Int", type: "number" }],
    compile: (n, c) => ({ value: `Math.round(Number(${readIn(c, n, "val", "0")}))` }),
    evaluate: (c) => ({ value: Math.round(Number(c.getInput("val")) || 0) })
  },
  {
    typeId: "logic.const.string",
    title: "Constant String",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [{ id: "val", label: "Text", type: "string", literal: "Hello" }],
    outputs: [{ id: "value", label: "String", type: "string" }],
    compile: (n, c) => ({ value: `String(${readIn(c, n, "val", '""')})` }),
    evaluate: (c) => ({ value: String(c.getInput("val") ?? "") })
  },
  {
    typeId: "logic.const.boolean",
    title: "Constant Boolean",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [{ id: "val", label: "Flag", type: "boolean", literal: true }],
    outputs: [{ id: "value", label: "Boolean", type: "boolean" }],
    compile: (n, c) => ({ value: `Boolean(${readIn(c, n, "val", "false")})` }),
    evaluate: (c) => ({ value: Boolean(c.getInput("val")) })
  },
  {
    typeId: "logic.const.color",
    title: "Constant Color",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [{ id: "val", label: "Color", type: "color", literal: "#2563eb" }],
    outputs: [{ id: "value", label: "Hex Color", type: "string" }],
    compile: (n, c) => ({ value: `String(${readIn(c, n, "val", '"#2563eb"')})` }),
    evaluate: (c) => ({ value: String(c.getInput("val") || "#2563eb") })
  },
  {
    typeId: "logic.const.vec2",
    title: "Constant Vector2",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [
      { id: "x", label: "X", type: "number", literal: 0 },
      { id: "y", label: "Y", type: "number", literal: 0 }
    ],
    outputs: [{ id: "vec", label: "Vec2", type: "vec2" }],
    compile: (n, c) => ({
      vec: `({ x: Number(${readIn(c, n, "x", "0")}), y: Number(${readIn(c, n, "y", "0")}) })`
    }),
    evaluate: (c) => ({
      vec: { x: Number(c.getInput("x")) || 0, y: Number(c.getInput("y")) || 0 }
    })
  },
  {
    typeId: "logic.const.vec3",
    title: "Constant Vector3",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [
      { id: "x", label: "X", type: "number", literal: 0 },
      { id: "y", label: "Y", type: "number", literal: 0 },
      { id: "z", label: "Z", type: "number", literal: 0 }
    ],
    outputs: [{ id: "vec", label: "Vec3", type: "vec3" }],
    compile: (n, c) => ({
      vec: `({ x: Number(${readIn(c, n, "x", "0")}), y: Number(${readIn(c, n, "y", "0")}), z: Number(${readIn(c, n, "z", "0")}) })`
    }),
    evaluate: (c) => ({
      vec: {
        x: Number(c.getInput("x")) || 0,
        y: Number(c.getInput("y")) || 0,
        z: Number(c.getInput("z")) || 0
      }
    })
  },
  {
    typeId: "logic.const.object",
    title: "Scene Object",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [{ id: "objId", label: "Object", type: "object", literal: "" }],
    outputs: [{ id: "obj", label: "Object", type: "object" }],
    compile: (n, c) => ({ obj: `(game.getObject(${readIn(c, n, "objId", '""')}) || self)` })
  },
  {
    typeId: "logic.const.key",
    title: "Keyboard Key",
    category: "Constants",
    kind: "pure",
    color: "#0284c7",
    inputs: [{ id: "key", label: "Key", type: "string", options: KEY_OPTIONS, literal: "Space" }],
    outputs: [{ id: "key", label: "Key Code", type: "string" }],
    compile: (n, c) => ({ key: `String(${readIn(c, n, "key", '"Space"')})` }),
    evaluate: (c) => ({ key: String(c.getInput("key") || "Space") })
  },

  // --- Events ---
  {
    typeId: "gamelib.event.onStart",
    title: "On Game Start",
    category: "Events",
    kind: "event",
    color: "#dc2626",
    inputs: [],
    outputs: [{ id: "exec", label: "Exec", type: "exec" }],
    compile: (n, c, h) =>
      `game.onStart(() => {\n${indentBlock(readExec(c, n, "exec", h))}\n});\n`
  },
  {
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
    compile: (n, c, h) => {
      c?.setOutput?.(n, "dt", "dt");
      c?.setOutput?.(n, "time", "time");
      return `game.onTick((dt, time) => {\n${indentBlock(readExec(c, n, "exec", h))}\n});\n`;
    }
  },
  {
    typeId: "gamelib.event.onKeyDown",
    title: "On Key Pressed",
    category: "Events",
    kind: "event",
    color: "#dc2626",
    inputs: [{ id: "key", label: "Key", type: "string", options: KEY_OPTIONS, literal: "Space" }],
    outputs: [{ id: "exec", label: "Exec", type: "exec" }],
    compile: (n, c, h) =>
      `game.onKeyDown(${readIn(c, n, "key", '"Space"')}, () => {\n${indentBlock(readExec(c, n, "exec", h))}\n});\n`
  },

  // --- Variables & Flow ---
  {
    typeId: "logic.var.set",
    title: "Set Variable",
    category: "Variables",
    kind: "action",
    color: "#7c3aed",
    inputs: [
      { id: "exec", label: "Exec", type: "exec" },
      { id: "name", label: "Name", type: "string", literal: "score" },
      { id: "value", label: "Value", type: "any", literal: 0 }
    ],
    outputs: [
      { id: "next", label: "Next", type: "exec" },
      { id: "value", label: "Value", type: "any" }
    ],
    compile: (n, c, h) => {
      const k = readIn(c, n, "name", '"var"');
      const v = readIn(c, n, "value", "0");
      c?.setOutput?.(n, "value", `(game.vars?.[${k}])`);
      return `(game.vars = game.vars || {})[${k}] = ${v};\n${readExec(c, n, "next", h)}`;
    }
  },
  {
    typeId: "logic.var.get",
    title: "Get Variable",
    category: "Variables",
    kind: "pure",
    color: "#7c3aed",
    inputs: [{ id: "name", label: "Name", type: "string", literal: "score" }],
    outputs: [{ id: "value", label: "Value", type: "any" }],
    compile: (n, c) => ({ value: `(game.vars?.[${readIn(c, n, "name", '"var"')}])` })
  },
  {
    typeId: "logic.flow.delay",
    title: "Delay (Seconds)",
    category: "Flow",
    kind: "action",
    color: "#d97706",
    inputs: [
      { id: "exec", label: "Exec", type: "exec" },
      { id: "seconds", label: "Seconds", type: "number", literal: 1 }
    ],
    outputs: [{ id: "exec", label: "After", type: "exec" }],
    compile: (n, c, h) =>
      `setTimeout(() => {\n${indentBlock(readExec(c, n, "exec", h))}\n}, Math.max(0, Number(${readIn(c, n, "seconds", "1")}) * 1000));\n`
  },

  // --- Input & Transform / Physics / Scene Actions ---
  {
    typeId: "gamelib.input.isKeyDown",
    title: "Is Key Held Down",
    category: "Input",
    kind: "pure",
    color: "#059669",
    inputs: [{ id: "key", label: "Key", type: "string", options: KEY_OPTIONS, literal: "KeyW" }],
    outputs: [{ id: "pressed", label: "Is Down", type: "boolean" }],
    compile: (n, c) => ({ pressed: `Boolean(game.isKeyDown(${readIn(c, n, "key", '"KeyW"')}))` })
  },
  {
    typeId: "gamelib.object.move",
    title: "Move Object",
    category: "Transform",
    kind: "action",
    color: "#2563eb",
    inputs: [
      { id: "exec", label: "Exec", type: "exec" },
      { id: "target", label: "Object", type: "object" },
      { id: "dx", label: "Delta X", type: "number", literal: 0 },
      { id: "dy", label: "Delta Y", type: "number", literal: 0 },
      { id: "dz", label: "Delta Z", type: "number", literal: 0 }
    ],
    outputs: [{ id: "next", label: "Next", type: "exec" }],
    compile: (n, c, h) =>
      `game.move(${readTarget(c, n, "target")}, Number(${readIn(c, n, "dx", "0")}), Number(${readIn(c, n, "dy", "0")}), Number(${readIn(c, n, "dz", "0")}));\n${readExec(c, n, "next", h)}`
  },
  {
    typeId: "gamelib.object.setPosition",
    title: "Set Object Position",
    category: "Transform",
    kind: "action",
    color: "#2563eb",
    inputs: [
      { id: "exec", label: "Exec", type: "exec" },
      { id: "target", label: "Object", type: "object" },
      { id: "x", label: "X", type: "number", literal: 0 },
      { id: "y", label: "Y", type: "number", literal: 0 },
      { id: "z", label: "Z", type: "number", literal: 0 }
    ],
    outputs: [{ id: "next", label: "Next", type: "exec" }],
    compile: (n, c, h) =>
      `game.setPosition(${readTarget(c, n, "target")}, Number(${readIn(c, n, "x", "0")}), Number(${readIn(c, n, "y", "0")}), Number(${readIn(c, n, "z", "0")}));\n${readExec(c, n, "next", h)}`
  },
  {
    typeId: "gamelib.object.rotate",
    title: "Rotate Object",
    category: "Transform",
    kind: "action",
    color: "#2563eb",
    inputs: [
      { id: "exec", label: "Exec", type: "exec" },
      { id: "target", label: "Object", type: "object" },
      { id: "rx", label: "Rot X", type: "number", literal: 0 },
      { id: "ry", label: "Rot Y", type: "number", literal: 45 },
      { id: "rz", label: "Rot Z", type: "number", literal: 0 }
    ],
    outputs: [{ id: "next", label: "Next", type: "exec" }],
    compile: (n, c, h) =>
      `game.rotate(${readTarget(c, n, "target")}, Number(${readIn(c, n, "rx", "0")}), Number(${readIn(c, n, "ry", "0")}), Number(${readIn(c, n, "rz", "0")}));\n${readExec(c, n, "next", h)}`
  },
  {
    typeId: "gamelib.physics.setVelocity",
    title: "Set Velocity",
    category: "Physics",
    kind: "action",
    color: "#0891b2",
    inputs: [
      { id: "exec", label: "Exec", type: "exec" },
      { id: "target", label: "Object", type: "object" },
      { id: "vx", label: "VX", type: "number", literal: 0 },
      { id: "vy", label: "VY", type: "number", literal: 5 },
      { id: "vz", label: "VZ", type: "number", literal: 0 }
    ],
    outputs: [{ id: "next", label: "Next", type: "exec" }],
    compile: (n, c, h) =>
      `game.setVelocity(${readTarget(c, n, "target")}, Number(${readIn(c, n, "vx", "0")}), Number(${readIn(c, n, "vy", "0")}), Number(${readIn(c, n, "vz", "0")}));\n${readExec(c, n, "next", h)}`
  },
  {
    typeId: "gamelib.scene.load",
    title: "Switch Scene",
    category: "Scene",
    kind: "action",
    color: "#db2777",
    inputs: [
      { id: "exec", label: "Exec", type: "exec" },
      { id: "sceneId", label: "Scene", type: "scene", literal: "" }
    ],
    outputs: [{ id: "next", label: "Next", type: "exec" }],
    compile: (n, c, h) => {
      const sid = readIn(c, n, "sceneId", '""');
      return `if (${sid}) game.loadScene(${sid});\n${readExec(c, n, "next", h)}`;
    }
  }
];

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
      getAll: () => EXTRA_LOGIC_BLOCKS
    });
    const rawExtraMap = new Map(EXTRA_LOGIC_BLOCKS.map((b) => [b.typeId, b]));

    for (const def of extraNormalized) {
      if (!this.defMap.has(def.typeId)) {
        const raw = rawExtraMap.get(def.typeId);
        if (raw?.compile) def.compile = raw.compile;
        if (raw?.evaluate) def.evaluate = raw.evaluate;
        this.defMap.set(def.typeId, def);
      }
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
    const savedGraph = ws.state?.graph || {
      nodes: Array.isArray(ws.blocks) ? ws.blocks : [],
      links: Array.isArray(ws.links) ? ws.links : []
    };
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
