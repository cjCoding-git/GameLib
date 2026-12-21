import { PinTypes } from "./Types.js";

const KEY_OPTIONS = () =>
  Object.keys(
    globalThis.GameLibCore?.InputManager?.KEYS || {
      W: 87, A: 65, S: 83, D: 68, SPACE: 32, SHIFT: 16,
      CONTROL: 17, ALT: 18, ENTER: 13, ESCAPE: 27, TAB: 9,
      UP: 38, DOWN: 40, LEFT: 37, RIGHT: 39
    }
  );

class GameLibCoreBlocks {
  constructor() {
    throw new GameLibCore.Error("Class GameLibCoreBlocks may not be constructed!");
  }

  // --- Flow Control ---
  static BRANCH = {
    id: "core.branch",
    category: "Flow",
    label: "If / Else",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "condition", label: "Condition", type: PinTypes.BOOLEAN, defaultValue: true }
    ],
    outputs: [
      { id: "trueExec", label: "True", type: PinTypes.EXEC },
      { id: "falseExec", label: "False", type: PinTypes.EXEC }
    ],
    compile: (_n, inp, { body }) =>
      `if (${inp.condition}) {\n${body("trueExec")}\n} else {\n${body("falseExec")}\n}`
  };

  // --- InputManager ---
  static ON_KEY_BIND = {
    id: "core.input.onKeyBind",
    category: "Input",
    label: "On Key Event",
    isEvent: true,
    inputs: [
      { id: "key", label: "Key", type: PinTypes.STRING, defaultValue: "SPACE", options: KEY_OPTIONS() },
      { id: "edge", label: "Trigger", type: PinTypes.STRING, defaultValue: "down", options: ["down", "up"] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (n, inp, { body, flags }) => {
      flags.usesInput = true;
      const key = n.data.key || "SPACE";
      const bindName = `bind_${n.id}`;
      return [
        `inputManager.bindKey(GameLibCore.InputManager.KEYS.${key}, ${inp.edge}, "${bindName}");`,
        `inputManager.registerKeyBindCallback("${bindName}", () => {\n${body("exec")}\n});`
      ].join("\n");
    }
  };

  static ON_MOUSE = {
    id: "core.input.onMouse",
    category: "Input",
    label: "On Mouse Event",
    isEvent: true,
    inputs: [
      { id: "event", label: "Event", type: PinTypes.STRING, defaultValue: "click", options: ["move", "down", "up", "click"] }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "pos", label: "Client Pos", type: PinTypes.VEC2 }
    ],
    compile: (_n, inp, { body, vars, flags }) => {
      flags.usesInput = true;
      return `inputManager.addMouseListener(${inp.event}, () => {\n  const ${vars.pos} = inputManager.getMousePos();\n${body("exec")}\n});`;
    }
  };

  static IS_KEY_DOWN = {
    id: "core.input.isKeyDown",
    category: "Input",
    label: "Is Key Down",
    inputs: [
      { id: "key", label: "Key", type: PinTypes.STRING, defaultValue: "W", options: KEY_OPTIONS() }
    ],
    outputs: [{ id: "isDown", label: "Down", type: PinTypes.BOOLEAN }],
    expr: (n, _inp, { flags }) => {
      flags.usesInput = true;
      return `inputManager.isKeyDown(GameLibCore.InputManager.KEYS.${n.data.key || "W"})`;
    }
  };

  static GET_MOUSE_POS = {
    id: "core.input.getMousePos",
    category: "Input",
    label: "Get Mouse Position",
    inputs: [],
    outputs: [{ id: "pos", label: "Pos [x, y]", type: PinTypes.VEC2 }],
    expr: (_n, _inp, { flags }) => {
      flags.usesInput = true;
      return `inputManager.getMousePos()`;
    }
  };

  static GET_CANVAS_MOUSE_POS = {
    id: "core.input.getCanvasMousePos",
    category: "Input",
    label: "Get Canvas Mouse Position",
    inputs: [],
    outputs: [{ id: "pos", label: "Canvas [x, y]", type: PinTypes.VEC2 }],
    expr: (_n, _inp, { flags }) => {
      flags.usesInput = true;
      return `inputManager.getCanvasMousePos(canvas)`;
    }
  };

  static CLEAR_KEYS = {
    id: "core.input.clearKeys",
    category: "Input",
    label: "Clear Pressed Keys",
    inputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: () => `inputManager.clearKeys();`
  };

  // --- FullscreenManager ---
  static SET_FULLSCREEN = {
    id: "core.fullscreen.setFullscreen",
    category: "Display",
    label: "Set Fullscreen",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "enabled", label: "Enabled", type: PinTypes.BOOLEAN, defaultValue: true },
      { id: "lockEscape", label: "Lock Escape", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `fullscreenManager.setFullscreen(${inp.enabled}, ${inp.lockEscape});`
  };

  static SET_POINTER_LOCK = {
    id: "core.fullscreen.setPointerLocked",
    category: "Display",
    label: "Set Pointer Lock",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "locked", label: "Locked", type: PinTypes.BOOLEAN, defaultValue: true }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `fullscreenManager.setPointerLocked(${inp.locked});`
  };

  // --- AudioManager ---
  static LOAD_SFX = {
    id: "core.audio.loadSfx",
    category: "Audio",
    label: "Load SFX",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "jump" },
      { id: "url", label: "URL", type: PinTypes.STRING, defaultValue: "jump.wav" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `audioManager.loadSfx(${inp.name}, ${inp.url});`
  };

  static PLAY_SFX = {
    id: "core.audio.playSfx",
    category: "Audio",
    label: "Play SFX",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "jump" },
      { id: "playbackRate", label: "Rate", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "gain", label: "Gain", type: PinTypes.NUMBER, defaultValue: 1.5 }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `audioManager.playSfx(${inp.name}, ${inp.playbackRate}, ${inp.gain});`
  };

  static LOOP_SOUND = {
    id: "core.audio.loopSound",
    category: "Audio",
    label: "Looping Sound Control",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "engine" },
      { id: "action", label: "Action", type: PinTypes.STRING, defaultValue: "play", options: ["play", "stop"] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (n, inp) =>
      n.data.action === "stop"
        ? `audioManager.stopLoopingSound(${inp.name});`
        : `audioManager.playLoopingSound(${inp.name});`
  };

  static MUSIC_CONTROL = {
    id: "core.audio.musicControl",
    category: "Audio",
    label: "Music Control",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "action", label: "Action", type: PinTypes.STRING, defaultValue: "play", options: ["play", "pause", "resume", "next"] }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (n) => {
      const map = {
        play: "audioManager.playMusic();",
        pause: "audioManager.pauseMusic();",
        resume: "audioManager.resumeMusic();",
        next: "audioManager.nextSong();"
      };
      return map[n.data.action || "play"];
    }
  };

  // --- AssetManager ---
  static LOAD_IMAGE = {
    id: "core.assets.loadImage",
    category: "Assets",
    label: "Load Image Asset",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "url", label: "URL", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "image", label: "Image", type: PinTypes.ANY }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.image} = await GameLibCore.AssetManager.shared.loadImage(${inp.url});`
  };

  static LOAD_JSON = {
    id: "core.assets.loadJSON",
    category: "Assets",
    label: "Load JSON Asset",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "url", label: "URL", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "data", label: "JSON", type: PinTypes.OBJECT }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.data} = await GameLibCore.AssetManager.shared.loadJSON(${inp.url});`
  };

  // --- Storage & Store (IndexedDB) ---
  static STORAGE_SET = {
    id: "core.storage.set",
    category: "Storage",
    label: "Save to Store",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "storage", label: "DB", type: PinTypes.STORAGE },
      { id: "storeName", label: "Store", type: PinTypes.STRING, defaultValue: "items" },
      { id: "key", label: "Key", type: PinTypes.STRING, defaultValue: "save1" },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) =>
      `${inp.storage}.getStore(${inp.storeName}).set({ key: ${inp.key}, value: ${inp.value} });`
  };

  static STORAGE_GET = {
    id: "core.storage.get",
    category: "Storage",
    label: "Load from Store",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "storage", label: "DB", type: PinTypes.STORAGE },
      { id: "storeName", label: "Store", type: PinTypes.STRING, defaultValue: "items" },
      { id: "key", label: "Key", type: PinTypes.STRING, defaultValue: "save1" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "value", label: "Value", type: PinTypes.ANY }
    ],
    compile: (_n, inp, { vars }) =>
      `const ${vars.value} = await ${inp.storage}.getStore(${inp.storeName}).get(${inp.key});`
  };

  // --- Multiplayer ---
  static SEND_TO_ALL = {
    id: "core.net.sendToAll",
    category: "Multiplayer",
    label: "Broadcast to All Peers",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "net", label: "Multiplayer", type: PinTypes.MULTIPLAYER },
      { id: "data", label: "Data", type: PinTypes.ANY }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.net}.sendToAll(${inp.data});`
  };

  static SEND_TO_PEER = {
    id: "core.net.sendToPeer",
    category: "Multiplayer",
    label: "Send to Peer",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "net", label: "Multiplayer", type: PinTypes.MULTIPLAYER },
      { id: "peerId", label: "Peer ID", type: PinTypes.STRING, defaultValue: "" },
      { id: "data", label: "Data", type: PinTypes.ANY }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `${inp.net}.sendToPeer(${inp.data}, ${inp.peerId});`
  };

  // --- Utils & Matrix ---
  static RANDOM_INT = {
    id: "core.utils.randomInt",
    category: "Math & Utils",
    label: "Random Integer",
    inputs: [
      { id: "min", label: "Min", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "max", label: "Max", type: PinTypes.NUMBER, defaultValue: 10 }
    ],
    outputs: [{ id: "value", label: "Value", type: PinTypes.NUMBER }],
    expr: (_n, inp) => `GameLibCore.Utils.getRandomInt(${inp.min}, ${inp.max})`
  };

  static UUID = {
    id: "core.utils.uuid",
    category: "Math & Utils",
    label: "Generate UUID",
    inputs: [],
    outputs: [{ id: "uuid", label: "UUID", type: PinTypes.STRING }],
    expr: () => `GameLibCore.Utils.UUID()`
  };

  static MAT4_CREATE = {
    id: "core.math.mat4Create",
    category: "Math & Utils",
    label: "Create Mat4 Identity",
    inputs: [],
    outputs: [{ id: "mat", label: "Mat4", type: PinTypes.MAT4 }],
    expr: () => `GameLibCore.Matrix.mat4.create()`
  };

  // --- Loading Screen & Sequential Assets ---
  static LOADING_RUN_SEQUENCE = {
    id: "core.loading.runSequence",
    category: "Loading",
    label: "Run Loading Sequence",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "initialStatus", label: "Initial Status", type: PinTypes.STRING, defaultValue: "Loading…" },
      { id: "indeterminate", label: "Indeterminate", type: PinTypes.BOOLEAN, defaultValue: false },
      { id: "showLoading", label: "Call startLoading()", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [
      { id: "sequence", label: "Sequence", type: PinTypes.EXEC },
      { id: "onComplete", label: "On Complete", type: PinTypes.EXEC },
      { id: "onError", label: "On Error", type: PinTypes.EXEC },
      { id: "error", label: "Error", type: PinTypes.STRING }
    ],
    compile: (_n, inp, { vars, body }) => `let ${vars.error} = "";
(async () => {
  const _patch = { progress: ${inp.indeterminate} ? null : 0 };
  const _s = ${inp.initialStatus};
  if (_s !== "" && _s != null) _patch.status = String(_s);
  game.setLoadingConfig(_patch);
  if (${inp.showLoading}) game.startLoading();
  let _ok = false;
  try {
${body("sequence")}
    _ok = true;
  } catch (_err) {
    ${vars.error} = String(_err?.message || _err);
${body("onError")}
  }
  if (_ok) {
${body("onComplete")}
  }
})();`
  };

  static LOADING_START = {
    id: "core.loading.start",
    category: "Loading",
    label: "Show Loading Screen",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "title", label: "Title", type: PinTypes.STRING, defaultValue: "" },
      { id: "status", label: "Status", type: PinTypes.STRING, defaultValue: "" },
      { id: "indeterminate", label: "Indeterminate", type: PinTypes.BOOLEAN, defaultValue: false }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `{
  const _patch = {};
  const _t = ${inp.title};
  const _s = ${inp.status};
  if (_t !== "" && _t != null) _patch.title = String(_t);
  if (_s !== "" && _s != null) _patch.status = String(_s);
  if (${inp.indeterminate}) _patch.progress = null;
  if (Object.keys(_patch).length) game.setLoadingConfig(_patch);
  game.startLoading();
}`
  };

  static LOADING_SET_PROGRESS = {
    id: "core.loading.setProgress",
    category: "Loading",
    label: "Set Loading Progress",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "progress", label: "Progress (0-1)", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "status", label: "Status", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `{
  const _p = Math.max(0, Math.min(1, Number(${inp.progress})));
  const _s = ${inp.status};
  game.setLoadingConfig(_s !== "" && _s != null ? { progress: _p, status: String(_s) } : { progress: _p });
}`
  };

  static LOADING_SET_INDETERMINATE = {
    id: "core.loading.setIndeterminate",
    category: "Loading",
    label: "Set Loading Indeterminate",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "status", label: "Status", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `{
  const _s = ${inp.status};
  game.setLoadingConfig(_s !== "" && _s != null ? { progress: null, status: String(_s) } : { progress: null });
}`
  };

  static LOADING_SET_STATUS = {
    id: "core.loading.setStatus",
    category: "Loading",
    label: "Set Loading Status",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "status", label: "Status", type: PinTypes.STRING, defaultValue: "Loading…" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setLoadingConfig({ status: String(${inp.status} ?? "") });`
  };

  static LOADING_SET_TITLE = {
    id: "core.loading.setTitle",
    category: "Loading",
    label: "Set Loading Title",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "title", label: "Title", type: PinTypes.STRING, defaultValue: "LOADING" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setLoadingConfig({ title: String(${inp.title} ?? "") });`
  };

  static LOADING_SET_COLOR = {
    id: "core.loading.setColor",
    category: "Loading",
    label: "Set Loading Color",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      {
        id: "property",
        label: "Property",
        type: PinTypes.STRING,
        defaultValue: "progressColor",
        options: ["background", "textColor", "mutedTextColor", "progressColor", "progressTrackColor"]
      },
      { id: "color", label: "Color", type: PinTypes.COLOR_CSS, defaultValue: "#78e0a3" }
    ],
    outputs: [{ id: "exec", label: "", type: PinTypes.EXEC }],
    compile: (_n, inp) => `game.setLoadingConfig({ [${inp.property}]: ${inp.color} });`
  };

  static LOADING_SET_IMAGE = {
    id: "core.loading.setImage",
    category: "Loading",
    label: "Set Loading Image Asset",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      {
        id: "slot",
        label: "Slot",
        type: PinTypes.STRING,
        defaultValue: "logo",
        options: ["logo", "backgroundImage"]
      },
      { id: "assetId", label: "Asset ID / Name", type: PinTypes.STRING, defaultValue: "" },
      { id: "width", label: "Logo Width", type: PinTypes.NUMBER, defaultValue: 96 },
      { id: "height", label: "Logo Height", type: PinTypes.NUMBER, defaultValue: 96 },
      { id: "opacity", label: "BG Opacity", type: PinTypes.NUMBER, defaultValue: 1 }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "onError", label: "On Error", type: PinTypes.EXEC },
      { id: "error", label: "Error", type: PinTypes.STRING }
    ],
    compile: (_n, inp, { vars, body }) => `let ${vars.error} = "";
try {
  const _slot = ${inp.slot} === "backgroundImage" ? "backgroundImage" : "logo";
  const _ref = ${inp.assetId};
  if (!_ref) {
    game.setLoadingConfig({ [_slot]: null });
  } else {
    const { id } = game.resolveEmbeddedAssetUrl(_ref);
    const _img = await game.loadAssetImage(id);
    if (!_img) throw new Error("Failed to decode image asset: " + id);
    const _patch = { [_slot]: _img };
    if (_slot === "logo") {
      const _w = Number(${inp.width});
      const _h = Number(${inp.height});
      if (_w > 0) _patch.logoWidth = _w;
      if (_h > 0) _patch.logoHeight = _h;
    } else {
      const _op = Number(${inp.opacity});
      if (Number.isFinite(_op)) _patch.backgroundImageOpacity = Math.max(0, Math.min(1, _op));
    }
    game.setLoadingConfig(_patch);
  }
} catch (_err) {
  ${vars.error} = String(_err?.message || _err);
${body("onError")}
}`
  };

  static LOADING_LOAD_ASSET = {
    id: "core.loading.loadAsset",
    category: "Loading",
    label: "Load Asset (Sequential)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      {
        id: "type",
        label: "Type",
        type: PinTypes.STRING,
        defaultValue: "image",
        options: ["image", "json", "text", "arraybuffer", "blob"]
      },
      { id: "assetId", label: "Asset ID / Name", type: PinTypes.STRING, defaultValue: "" },
      { id: "status", label: "Status", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "asset", label: "Asset", type: PinTypes.ANY },
      { id: "onError", label: "On Error", type: PinTypes.EXEC },
      { id: "error", label: "Error", type: PinTypes.STRING }
    ],
    compile: (_n, inp, { vars, body }) => `let ${vars.asset} = null;
let ${vars.error} = "";
try {
  const _s = ${inp.status};
  if (_s !== "" && _s != null) game.setLoadingConfig({ status: String(_s) });
  ${vars.asset} = await game.loadProjectAsset(${inp.type}, ${inp.assetId});
} catch (_err) {
  ${vars.error} = String(_err?.message || _err);
${body("onError")}
}`
  };

  static LOADING_LOAD_MANIFEST = {
    id: "core.loading.loadManifest",
    category: "Loading",
    label: "Load Asset Manifest (Sequential)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "manifest", label: "Manifest", type: PinTypes.ARRAY },
      { id: "startProgress", label: "Start (0-1)", type: PinTypes.NUMBER, defaultValue: 0 },
      { id: "endProgress", label: "End (0-1)", type: PinTypes.NUMBER, defaultValue: 1 },
      { id: "trackProgress", label: "Track Progress", type: PinTypes.BOOLEAN, defaultValue: true }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "results", label: "Results", type: PinTypes.ARRAY },
      { id: "failed", label: "Failed", type: PinTypes.ARRAY },
      { id: "onError", label: "On Error", type: PinTypes.EXEC },
      { id: "error", label: "Error", type: PinTypes.STRING },
      { id: "failedItem", label: "Failed Item", type: PinTypes.OBJECT }
    ],
    compile: (_n, inp, { vars, body }) => `let ${vars.results} = [];
let ${vars.failed} = [];
let ${vars.error} = "";
let ${vars.failedItem} = null;
{
  const _items = Array.isArray(${inp.manifest}) ? ${inp.manifest} : [];
  const _start = Number(${inp.startProgress});
  const _end = Number(${inp.endProgress});
  const _track = Boolean(${inp.trackProgress});
  const _totalW = _items.reduce((s, it) => s + Math.max(0, Number(it?.weight ?? 1)), 0) || 1;
  let _doneW = 0;
  for (const _item of _items) {
    const _w = Math.max(0, Number(_item?.weight ?? 1));
    const _ref = _item?.assetId ?? _item?.id ?? _item?.name;
    const _label = _item?.status ?? ("Loading " + String(_item?.name ?? _ref ?? "asset") + "…");
    game.setLoadingConfig({ status: _label });
    try {
      const _res = await game.loadProjectAsset(_item?.type || "image", _ref);
      ${vars.results}.push(_res);
    } catch (_err) {
      ${vars.error} = String(_err?.message || _err);
      ${vars.failedItem} = _item ?? null;
      ${vars.failed}.push({ item: _item, error: ${vars.error} });
${body("onError")}
    } finally {
      _doneW += _w;
      if (_track && Number.isFinite(_start) && Number.isFinite(_end)) {
        game.setLoadingConfig({ progress: Math.max(0, Math.min(1, _start + (_end - _start) * (_doneW / _totalW))) });
      }
    }
  }
}`
  };

  static LOADING_LOAD_SFX = {
    id: "core.loading.loadSfx",
    category: "Loading",
    label: "Load SFX (Sequential)",
    inputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "name", label: "Name", type: PinTypes.STRING, defaultValue: "jump" },
      { id: "assetId", label: "Asset ID / Name", type: PinTypes.STRING, defaultValue: "" },
      { id: "status", label: "Status", type: PinTypes.STRING, defaultValue: "" }
    ],
    outputs: [
      { id: "exec", label: "", type: PinTypes.EXEC },
      { id: "onError", label: "On Error", type: PinTypes.EXEC },
      { id: "error", label: "Error", type: PinTypes.STRING }
    ],
    compile: (_n, inp, { vars, body }) => `let ${vars.error} = "";
try {
  const _s = ${inp.status};
  if (_s !== "" && _s != null) game.setLoadingConfig({ status: String(_s) });
  const { dataUrl } = game.resolveEmbeddedAssetUrl(${inp.assetId});
  if (typeof audioManager?.loadSfx !== "function") throw new Error("audioManager.loadSfx is unavailable.");
  await audioManager.loadSfx(${inp.name}, dataUrl);
} catch (_err) {
  ${vars.error} = String(_err?.message || _err);
${body("onError")}
}`
  };

  static getAll() {
    return Object.values(GameLibCoreBlocks).filter((v) => v && typeof v === "object" && v.id);
  }
}

export { GameLibCoreBlocks };
