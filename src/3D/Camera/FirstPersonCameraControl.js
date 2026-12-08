import { normalize } from "./index.js"
import { InputManager } from "../Core/InputManager.js"

const MAX_FIRST_PERSON_PITCH = 85 * Math.PI / 180;
const ACTIONS = ["forward", "backward", "left", "right", "up", "down", "sprint"];

class FirstPersonCameraControl {
  constructor(camera, gameLib, options = {}) {
    this._gameLib = gameLib;
    this._fullscreenManager = this._gameLib.fullscreenManager;
    this._inputManager = this._gameLib.inputManager || new InputManager();
    this.camera = camera;
    this.enabled = false;
    this.sensitivity = options.sensitivity ?? 0.0022;
    this.dragSensitivity = options.dragSensitivity ?? 0.0032;
    this.smoothing = options.smoothing ?? 18;
    this.requirePointerLock = options.requirePointerLock ?? true;
    this.dragLook = options.dragLook ?? true;
    this.clickToLock = options.clickToLock ?? false;
    this.minPitch = options.minPitch ?? -MAX_FIRST_PERSON_PITCH;
    this.maxPitch = options.maxPitch ?? MAX_FIRST_PERSON_PITCH;

    this.moveSpeed = options.moveSpeed ?? 5;
    this.sprintMultiplier = options.sprintMultiplier ?? 2.1;
    this.moveWithKeyboard = options.moveWithKeyboard ?? true;
    this.moveOnGround = options.moveOnGround ?? false;
    this.flyWithPitch = options.flyWithPitch ?? false;
    this.eyeHeight = options.eyeHeight ?? 2.4;
    this.minClearance = options.minClearance ?? 1.2;
    this.terrain = options.terrain ?? null;

    // Developer-defined keybinds using InputManager.KEYS key IDs (none bound by default)
    // Supported actions: "forward", "backward", "left", "right", "up", "down", "sprint"
    this.keybinds = {
      forward: [],
      backward: [],
      left: [],
      right: [],
      up: [],
      down: [],
      sprint: []
    };

    this._instanceId = Math.random().toString(36).slice(2, 8);
    this._registeredBindings = new Set();
    this._pressedKeys = new Set();

    if (options.keybinds) {
      this.setKeybinds(options.keybinds);
    }

    this.yaw = camera.transform.rotation.y;
    if (this.minPitch > this.maxPitch) throw new RangeError("First-person minPitch must not exceed maxPitch.");
    this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, camera.transform.rotation.x));
    camera.transform.rotation.x = this.pitch;
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;

    this._isDragging = false;
    this._dragMoved = false;
    this._lastPointerX = 0;
    this._lastPointerY = 0;

    this._boundPointerLockMove = this._pointerLockMove.bind(this);
    this._boundPreventScrollKeys = this._preventScrollKeys.bind(this);
    this._boundTouchStart = this._touchStart.bind(this);
    this._boundTouchMove = this._touchMove.bind(this);
    this._boundTouchEnd = this._touchEnd.bind(this);
    this._boundBlur = () => {
      this._pressedKeys.clear();
      this._inputManager.clearKeys();
      this._isDragging = false;
    };

    this._inputManager.addMouseListener("down", () => this._onInputMouseDown());
    this._inputManager.addMouseListener("move", () => this._onInputMouseMove());
    this._inputManager.addMouseListener("up", () => this._onInputMouseUp());
    this._inputManager.addMouseListener("click", () => this._onInputClick());
  }

  _registerKeyIdWithInputManager(action, keyId) {
    const bindingKey = `${action}:${keyId}`;
    if (this._registeredBindings.has(bindingKey)) return;
    this._registeredBindings.add(bindingKey);

    const downName = `_internal_FirstPersonCameraControl_${this._instanceId}_${action}_${keyId}_down`;
    const upName = `_internal_FirstPersonCameraControl_${this._instanceId}_${action}_${keyId}_up`;

    this._inputManager.bindKey(keyId, "down", downName);
    this._inputManager.bindKey(keyId, "up", upName);

    this._inputManager.registerKeyBindCallback(downName, () => {
      if (!this.enabled) return;
      if (!this.keybinds[action] || !this.keybinds[action].includes(keyId)) return;
      if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      this._pressedKeys.add(keyId);
    });

    this._inputManager.registerKeyBindCallback(upName, () => {
      this._pressedKeys.delete(keyId);
    });
  }

  configure(options = {}) {
    if (options.sensitivity != null) this.sensitivity = options.sensitivity;
    if (options.dragSensitivity != null) this.dragSensitivity = options.dragSensitivity;
    if (options.smoothing != null) this.smoothing = options.smoothing;
    if (options.requirePointerLock != null) this.requirePointerLock = options.requirePointerLock;
    if (options.dragLook != null) this.dragLook = Boolean(options.dragLook);
    if (options.clickToLock != null) this.clickToLock = Boolean(options.clickToLock);
    var minPitch = options.minPitch ?? this.minPitch;
    var maxPitch = options.maxPitch ?? this.maxPitch;
    if (minPitch > maxPitch) throw new RangeError("First-person minPitch must not exceed maxPitch.");
    this.minPitch = minPitch;
    this.maxPitch = maxPitch;
    this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
    this.targetPitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.targetPitch));
    if (options.moveSpeed != null) this.moveSpeed = options.moveSpeed;
    if (options.sprintMultiplier != null) this.sprintMultiplier = options.sprintMultiplier;
    if (options.moveWithKeyboard != null) this.moveWithKeyboard = options.moveWithKeyboard;
    if (options.moveOnGround != null) this.moveOnGround = Boolean(options.moveOnGround);
    if (options.flyWithPitch != null) this.flyWithPitch = Boolean(options.flyWithPitch);
    if (options.eyeHeight != null) this.eyeHeight = Number(options.eyeHeight);
    if (options.minClearance != null) this.minClearance = Number(options.minClearance);
    if ("terrain" in options) this.terrain = options.terrain;
    if (options.keybinds) this.setKeybinds(options.keybinds);
    return this;
  }

  setKeybinds(keybinds = {}) {
    for (const action of ACTIONS) {
      if (action in keybinds) {
        const raw = keybinds[action];
        const list = Array.isArray(raw) ? raw : raw != null ? [raw] : [];
        const keyIds = list.filter((k) => typeof k === "number" && Number.isFinite(k));
        this.keybinds[action] = keyIds;
        for (let i = 0; i < keyIds.length; i++) {
          this._registerKeyIdWithInputManager(action, keyIds[i]);
        }
      }
    }
    return this;
  }

  bindKey(action, keys) {
    return this.setKeybinds({ [action]: keys });
  }

  clearKeybinds() {
    for (const action of ACTIONS) {
      this.keybinds[action] = [];
    }
    this._pressedKeys.clear();
    return this;
  }

  _isActionPressed(action) {
    if (!this.moveWithKeyboard) return false;
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      return false;
    }
    const keyIds = this.keybinds[action];
    if (!keyIds || keyIds.length === 0) return false;
    for (let i = 0; i < keyIds.length; i++) {
      const keyId = keyIds[i];
      if (this._pressedKeys.has(keyId) || this._inputManager.isKeyDown(keyId)) return true;
    }
    return false;
  }

  _isBoundKeyId(keyId) {
    for (const action of ACTIONS) {
      if (this.keybinds[action].includes(keyId)) return true;
    }
    return false;
  }

  setTerrain(terrain, options = {}) {
    this.terrain = terrain || null;
    if (options.moveOnGround != null) this.moveOnGround = Boolean(options.moveOnGround);
    if (options.eyeHeight != null) this.eyeHeight = Number(options.eyeHeight);
    if (options.minClearance != null) this.minClearance = Number(options.minClearance);
    return this;
  }

  setMoveOnGround(enabled) { this.moveOnGround = Boolean(enabled); return this; }
  setSensitivity(value) { this.sensitivity = Number(value) || 0; return this; }
  setSmoothing(value) { this.smoothing = Math.max(0, Number(value) || 0); return this; }
  setMoveSpeed(value) { this.moveSpeed = Math.max(0, Number(value) || 0); return this; }
  setEnabled(enabled) { return enabled ? this.enable() : this.disable(); }

  enable() {
    if (this.enabled) return this;
    this.enabled = true;
    this._inputManager.setActive(true);
    const target = this.camera._canvas || document;
