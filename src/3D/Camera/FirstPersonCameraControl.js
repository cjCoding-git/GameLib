import { normalize } from "./index.js"
import { InputManager } from "../Core/InputManager.js"

const MAX_FIRST_PERSON_PITCH = 85 * Math.PI / 180;
const ACTIONS = ["forward", "backward", "left", "right", "up", "down", "sprint"];

class FirstPersonCameraControl {
  constructor(camera, gameLib, options = {}) {
    this._gameLib = gameLib;
    this._fullscreenManager = this._gameLib.fullscreenManager;
    this._inputManager = this._gameLib.inputManager;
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
    this._inputManager.addMouseListener("click", ()
