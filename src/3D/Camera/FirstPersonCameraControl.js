import { normalize } from "./index.js"
import { InputManager } from "../../Core/InputManager.js"

const MAX_FIRST_PERSON_PITCH = 85 * Math.PI / 180;
const ACTIONS = ["forward", "backward", "left", "right", "up", "down", "sprint"];

class FirstPersonCameraControl {
  constructor(camera, gameLib, options = {}) {
    this.camera = camera;
    this._gameLib = gameLib;
    this._fullscreenManager = gameLib?.fullscreenManager || null;
    this._inputManager = gameLib?.inputManager || new InputManager();

    this.enabled = false;
    this.sensitivity = 0.0022;
    this.dragSensitivity = 0.0032;
    this.smoothing = 18;
    this.requirePointerLock = true;
    this.dragLook = true;
    this.clickToLock = false;
    this.minPitch = -MAX_FIRST_PERSON_PITCH;
    this.maxPitch = MAX_FIRST_PERSON_PITCH;

    this.moveSpeed = 5;
    this.sprintMultiplier = 2.1;
    this.moveWithKeyboard = true;
    this.moveOnGround = false;
    this.flyWithPitch = false;
    this.eyeHeight = 2.4;
    this.minClearance = 1.2;
    this.terrain = null;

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
    this._mouseListenersAttached = false;

    this.yaw = camera.transform.rotation.y;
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
      this._getInputManager().clearKeys();
      this._isDragging = false;
    };

    this.configure(options);
    this._attachMouseListeners();
  }

  _getInputManager() {
    if (!this._inputManager && this._gameLib?.inputManager) {
      this._inputManager = this._gameLib.inputManager;
    }
    return this._inputManager;
  }

  _getFullscreenManager() {
    if (!this._fullscreenManager && this._gameLib?.fullscreenManager) {
      this._fullscreenManager = this._gameLib.fullscreenManager;
    }
    return this._fullscreenManager;
  }

  _attachMouseListeners() {
    if (this._mouseListenersAttached) return;
    const im = this._getInputManager();
    if (!im) return;
    this._mouseListenersAttached = true;
    im.addMouseListener("down", () => this._onInputMouseDown());
    im.addMouseListener("move", () => this._onInputMouseMove());
    im.addMouseListener("up", () => this._onInputMouseUp());
    im.addMouseListener("click", () => this._onInputClick());
  }

  _registerKeyIdWithInputManager(action, keyId) {
    const im = this._getInputManager();
    if (!im) return;

    const bindingKey = `${action}:${keyId}`;
    if (this._registeredBindings.has(bindingKey)) return;
    this._registeredBindings.add(bindingKey);

    const downName = `_internal_FirstPersonCameraControl_${this._instanceId}_${action}_${keyId}_down`;
    const upName = `_internal_FirstPersonCameraControl_${this._instanceId}_${action}_${keyId}_up`;

    im.bindKey(keyId, "down", downName);
    im.bindKey(keyId, "up", upName);

    im.registerKeyBindCallback(downName, () => {
      if (!this.enabled) return;
      if (!this.keybinds[action] || !this.keybinds[action].includes(keyId)) return;
      if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      this._pressedKeys.add(keyId);
    });

    im.registerKeyBindCallback(upName, () => {
      this._pressedKeys.delete(keyId);
    });
  }

  configure(options = {}) {
    if (!options || typeof options !== "object") return this;
    if (options.sensitivity != null) this.sensitivity = options.sensitivity;
    if (options.dragSensitivity != null) this.dragSensitivity = options.dragSensitivity;
    if (options.smoothing != null) this.smoothing = options.smoothing;
    if (options.requirePointerLock != null) this.requirePointerLock = Boolean(options.requirePointerLock);
    if (options.dragLook != null) this.dragLook = Boolean(options.dragLook);
    if (options.clickToLock != null) this.clickToLock = Boolean(options.clickToLock);
    const minPitch = options.minPitch ?? this.minPitch;
    const maxPitch = options.maxPitch ?? this.maxPitch;
    if (minPitch > maxPitch) throw new RangeError("First-person minPitch must not exceed maxPitch.");
    this.minPitch = minPitch;
    this.maxPitch = maxPitch;
    this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
    this.targetPitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.targetPitch));
    if (options.moveSpeed != null) this.moveSpeed = options.moveSpeed;
    if (options.sprintMultiplier != null) this.sprintMultiplier = options.sprintMultiplier;
    if (options.moveWithKeyboard != null) this.moveWithKeyboard = Boolean(options.moveWithKeyboard);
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
    const im = this._getInputManager();
    for (let i = 0; i < keyIds.length; i++) {
      const keyId = keyIds[i];
      if (this._pressedKeys.has(keyId) || (im && im.isKeyDown(keyId))) return true;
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
    this._attachMouseListeners();
    const im = this._getInputManager();
    if (im) im.setActive(true);
    const target = this.camera._canvas || document;
    document.addEventListener("mousemove", this._boundPointerLockMove);
    document.addEventListener("keydown", this._boundPreventScrollKeys);
    window.addEventListener("blur", this._boundBlur);
    if (target && target.addEventListener) {
      target.addEventListener("touchstart", this._boundTouchStart, { passive: true });
      target.addEventListener("touchmove", this._boundTouchMove, { passive: true });
      target.addEventListener("touchend", this._boundTouchEnd);
    }
    return this;
  }

  disable() {
    this.enabled = false;
    this._pressedKeys.clear();
    const im = this._getInputManager();
    if (im) {
      im.clearKeys();
      im.setActive(false);
    }
    this._isDragging = false;
    const target = this.camera._canvas || document;
    document.removeEventListener("mousemove", this._boundPointerLockMove);
    document.removeEventListener("keydown", this._boundPreventScrollKeys);
    window.removeEventListener("blur", this._boundBlur);
    if (target && target.removeEventListener) {
      target.removeEventListener("touchstart", this._boundTouchStart);
      target.removeEventListener("touchmove", this._boundTouchMove);
      target.removeEventListener("touchend", this._boundTouchEnd);
    }
    return this;
  }

  toggle() { return this.enabled ? this.disable() : this.enable(); }

  requestPointerLock() {
    const fm = this._getFullscreenManager();
    if (fm) fm.setPointerLocked(true);
    return this;
  }

  look(yawDelta = 0, pitchDelta = 0) {
    this.targetYaw += yawDelta;
    this.targetPitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.targetPitch + pitchDelta));
    return this;
  }

  setYaw(yaw) {
    this.yaw = yaw;
    this.targetYaw = yaw;
    this.camera.transform.rotation.y = yaw;
    this.camera.transform.rotation.z = 0;
    return this;
  }

  setPitch(pitch) {
    this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, pitch));
    this.targetPitch = this.pitch;
    this.camera.transform.rotation.x = this.pitch;
    this.camera.transform.rotation.z = 0;
    return this;
  }

  resetRoll() { this.camera.transform.rotation.z = 0; return this; }

  _getBasis(includePitch = this.flyWithPitch && !this.moveOnGround) {
    const vm = typeof this.camera.getViewMatrix === "function" ? this.camera.getViewMatrix() : null;
    let forward, right;
    if (vm && vm.length >= 16) {
      right = [vm[0], vm[4], vm[8]];
      forward = [-vm[2], -vm[6], -vm[10]];
    } else {
      const cosPitch = Math.cos(this.pitch);
      forward = [Math.sin(this.yaw) * cosPitch, Math.sin(this.pitch), -Math.cos(this.yaw) * cosPitch];
      right = [Math.cos(this.yaw), 0, Math.sin(this.yaw)];
    }

    if (!includePitch) {
      forward = normalize([forward[0], 0, forward[2]]);
      if (Math.hypot(forward[0], forward[2]) < 1e-5) {
        forward = normalize([-right[2], 0, right[0]]);
      }
    } else {
      forward = normalize(forward);
    }

    const rx = -forward[2];
    const rz = forward[0];
    right = Math.hypot(rx, rz) > 1e-5 ? normalize([rx, 0, rz]) : normalize([right[0], 0, right[2]]);
    return { forward, right };
  }

  getForwardDirection(includePitch = this.flyWithPitch && !this.moveOnGround) {
    return this._getBasis(includePitch).forward;
  }

  getRightDirection() {
    return this._getBasis(false).right;
  }

  move(forward = 0, right = 0, up = 0) {
    const usePitch = this.flyWithPitch && !this.moveOnGround;
    const { forward: fwd, right: rgt } = this._getBasis(usePitch);
    this.camera.transform.translate(
      fwd[0] * forward + rgt[0] * right,
      (usePitch ? fwd[1] * forward : 0) + up,
      fwd[2] * forward + rgt[2] * right
    );
    return this;
  }

  moveForward(distance) { return this.move(distance, 0, 0); }
  moveRight(distance) { return this.move(0, distance, 0); }
  translateInView(forward = 0, right = 0, up = 0) { return this.move(forward, right, up); }

  _isPointerOverCanvas(x, y) {
    const canvas = this.camera._canvas;
    if (!canvas || typeof canvas.getBoundingClientRect !== "function") return true;
    const rect = canvas.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  _onInputMouseDown() {
    if (!this.enabled || !this.dragLook) return;
    const im = this._getInputManager();
    if (!im) return;
    const [x, y] = im.getMousePos();
    if (!this._isPointerOverCanvas(x, y)) return;
    this._isDragging = true;
    this._dragMoved = false;
    this._lastPointerX = x;
    this._lastPointerY = y;
  }

  _onInputMouseUp() {
    this._isDragging = false;
  }

  _onInputClick() {
    if (!this.enabled || !this.clickToLock || this._dragMoved) return;
    const im = this._getInputManager();
    if (!im) return;
    const [x, y] = im.getMousePos();
    if (!this._isPointerOverCanvas(x, y)) return;
    this.requestPointerLock();
  }

  _onInputMouseMove() {
    if (!this.enabled) return;
    const fm = this._getFullscreenManager();
    const locked = fm ? fm.hasPointerLock() : false;
    if (locked || !this.requirePointerLock) return;
    if (this.dragLook && this._isDragging) {
      const im = this._getInputManager();
      if (!im) return;
      const [x, y] = im.getMousePos();
      const dx = x - this._lastPointerX;
      const dy = y - this._lastPointerY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this._dragMoved = true;
      this._lastPointerX = x;
      this._lastPointerY = y;
      this.look(dx * this.dragSensitivity, -dy * this.dragSensitivity);
    }
  }

  _pointerLockMove(event) {
    if (!this.enabled) return;
    const fm = this._getFullscreenManager();
    const locked = fm ? fm.hasPointerLock() : false;
    if (locked || !this.requirePointerLock) {
      const movementX = event.movementX ?? event.mozMovementX ?? event.webkitMovementX ?? 0;
      const movementY = event.movementY ?? event.mozMovementY ?? event.webkitMovementY ?? 0;
      this.look(movementX * this.sensitivity, -movementY * this.sensitivity);
    }
  }

  _preventScrollKeys(event) {
    if (!this.enabled || !this.moveWithKeyboard) return;
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    if (this._isBoundKeyId(event.keyCode)) {
      if ([InputManager.KEYS.UP, InputManager.KEYS.DOWN, InputManager.KEYS.LEFT, InputManager.KEYS.RIGHT, InputManager.KEYS.SPACE].includes(event.keyCode)) {
        event.preventDefault();
      }
    }
  }

  _touchStart(event) {
    if (!this.enabled || !this.dragLook || event.touches.length !== 1) return;
    this._isDragging = true;
    this._lastPointerX = event.touches[0].clientX;
    this._lastPointerY = event.touches[0].clientY;
  }

  _touchMove(event) {
    if (!this.enabled || !this.dragLook || !this._isDragging || event.touches.length !== 1) return;
    const dx = event.touches[0].clientX - this._lastPointerX;
    const dy = event.touches[0].clientY - this._lastPointerY;
    this._lastPointerX = event.touches[0].clientX;
    this._lastPointerY = event.touches[0].clientY;
    this.look(dx * (this.dragSensitivity * 1.25), -dy * (this.dragSensitivity * 1.25));
  }

  _touchEnd() {
    this._isDragging = false;
  }

  update(deltaTime = 1 / 60) {
    if (!this.enabled) return;
    const dt = Math.min(0.1, Math.max(0.0001, deltaTime > 5 ? deltaTime / 1000 : deltaTime));
    const factor = this.smoothing > 0 ? (1 - Math.exp(-this.smoothing * dt)) : 1;
    this.yaw += (this.targetYaw - this.yaw) * factor;
    this.pitch += (this.targetPitch - this.pitch) * factor;
    this.camera.transform.rotation.y = this.yaw;
    this.camera.transform.rotation.x = this.pitch;
    this.camera.transform.rotation.z = 0;

    if (this.moveWithKeyboard && this.moveSpeed > 0) {
      const forward = (this._isActionPressed("forward") ? 1 : 0) - (this._isActionPressed("backward") ? 1 : 0);
      const right = (this._isActionPressed("right") ? 1 : 0) - (this._isActionPressed("left") ? 1 : 0);
      const up = this.moveOnGround
        ? 0
        : ((this._isActionPressed("up") ? 1 : 0) - (this._isActionPressed("down") ? 1 : 0));

      if (forward !== 0 || right !== 0 || up !== 0) {
        const usePitch = this.flyWithPitch && !this.moveOnGround;
        const { forward: fwd, right: rgt } = this._getBasis(usePitch);
        let mx = fwd[0] * forward + rgt[0] * right;
        let my = (usePitch ? fwd[1] * forward : 0) + up;
        let mz = fwd[2] * forward + rgt[2] * right;
        const len = Math.hypot(mx, my, mz);
        if (len > 0) { mx /= len; my /= len; mz /= len; }

        const sprint = this._isActionPressed("sprint") ? this.sprintMultiplier : 1;
        const dist = this.moveSpeed * sprint * dt;
        this.camera.transform.translate(mx * dist, my * dist, mz * dist);
      }
    }

    if (this.terrain && typeof this.terrain.getHeight === "function") {
      const pos = this.camera.transform.position;
      const groundY = this.terrain.getHeight(pos.x, pos.z);
      if (this.moveOnGround) {
        const waterLevel = typeof this.terrain.getWaterLevel === "function" ? this.terrain.getWaterLevel() : -Infinity;
        const targetY = Math.max(waterLevel + 0.4, groundY) + this.eyeHeight;
        pos.y += (targetY - pos.y) * Math.min(1, dt * 10);
      } else if (pos.y < groundY + this.minClearance) {
        pos.y = groundY + this.minClearance;
      }
    }
  }
}

export { FirstPersonCameraControl }
