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

  static getAll() {
    return Object.values(GameLibCoreBlocks).filter((v) => v && typeof v === "object" && v.id);
  }
}

export { GameLibCoreBlocks };
