import { Position } from "./Position.js"
import { Transform } from "./Transform.js"
import { Rotation } from "./Rotation.js"
import { mat4 } from "../Core/Matrix/mat4.js"

function normalize(vector) {
  var length = Math.hypot(vector[0], vector[1], vector[2]);
  if (length === 0) return [0, 0, 0];
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

const MAX_FIRST_PERSON_PITCH = 85 * Math.PI / 180;

class Camera {
  constructor(fovDegrees=45, near=0.1, far=100.0) {
    this.transform = new Transform(new Position(0, 0, 0));
    this.transform.rotation.z = 0;
    this.fov = Rotation.d2r(fovDegrees);
    this.near = near;
    this.far = far;
    this._canvas = null;
    this._firstPersonControl = null;
    this._thirdPersonControl = null;
  }
  getProjectionMatrix(aspectRatio) {
    var proj = mat4.create();
    mat4.perspective(proj, this.fov, aspectRatio, this.near, this.far);
    return proj;
  }
  getViewMatrix() {
    var yaw = this.transform.rotation.y;
    var pitch = this.transform.rotation.x;

    var cosPitch = Math.cos(pitch);
    var forward = normalize([
      Math.sin(yaw) * cosPitch,
      Math.sin(pitch),
      -Math.cos(yaw) * cosPitch
    ]);

    var right = normalize(cross(forward, [0, 1, 0]));
    var up = normalize(cross(right, forward));

    var position = this.transform.position;
    var view = mat4.create();
    view[0] = right[0];
    view[1] = up[0];
    view[2] = -forward[0];
    view[3] = 0;
    view[4] = right[1];
    view[5] = up[1];
    view[6] = -forward[1];
    view[7] = 0;
    view[8] = right[2];
    view[9] = up[2];
    view[10] = -forward[2];
    view[11] = 0;
    view[12] = -(right[0] * position.x + right[1] * position.y + right[2] * position.z);
    view[13] = -(up[0] * position.x + up[1] * position.y + up[2] * position.z);
    view[14] = forward[0] * position.x + forward[1] * position.y + forward[2] * position.z;
    view[15] = 1;

    this.transform.rotation.z = 0;
    return view;
  }
  /**
   * Move in a camera-relative direction. Speed is measured in units per second.
   * @param direction One of "forward", "backward", "left", or "right".
   * @param speed Movement speed in units per second.
   * @param deltaTime Elapsed time in seconds.
   */
  move(direction, speed=1, deltaTime=1) {
    if (!["forward", "backward", "left", "right"].includes(direction)) {
      throw new Error('Camera.move direction must be "forward", "backward", "left", or "right".');
    }
    if (!Number.isFinite(speed) || !Number.isFinite(deltaTime)) {
      throw new TypeError("Camera.move speed and deltaTime must be finite numbers.");
    }
    var yaw = this.transform.rotation.y;
    var pitch = this.transform.rotation.x;
    var cosPitch = Math.cos(pitch);
    var forward = normalize([
      Math.sin(yaw) * cosPitch,
      Math.sin(pitch),
      -Math.cos(yaw) * cosPitch
    ]);
    var right = normalize(cross(forward, [0, 1, 0]));
    var axis = direction === "forward" || direction === "backward" ? forward : right;
    var sign = direction === "forward" || direction === "right" ? 1 : -1;
    var distance = sign * speed * deltaTime;
    this.transform.translate(axis[0] * distance, axis[1] * distance, axis[2] * distance);
    return this;
  }
  setCanvas(canvas) { this._canvas = canvas; return this; }
  enableFirstPersonControl(options={}) {
    if (!this._firstPersonControl) this._firstPersonControl = new FirstPersonCameraControl(this, options);
    else this._firstPersonControl.configure(options);
    this._firstPersonControl.enable();
    return this._firstPersonControl;
  }
  disableFirstPersonControl() {
    if (this._firstPersonControl) this._firstPersonControl.disable();
    return this;
  }
  enableThirdPersonControl(target, options={}) {
    if (!this._thirdPersonControl) this._thirdPersonControl = new ThirdPersonCameraControl(this, target, options);
    else { this._thirdPersonControl.setTarget(target); this._thirdPersonControl.configure(options); }
    this._thirdPersonControl.enable();
    return this._thirdPersonControl;
  }
  disableThirdPersonControl() {
    if (this._thirdPersonControl) this._thirdPersonControl.disable();
    return this;
  }
}

class FirstPersonCameraControl {
  constructor(camera, options={}) {
    this.camera = camera;
    this.enabled = false;
    this.sensitivity = options.sensitivity ?? 0.002;
    this.smoothing = options.smoothing ?? 12;
    this.requirePointerLock = options.requirePointerLock ?? true;
    this.minPitch = options.minPitch ?? -MAX_FIRST_PERSON_PITCH;
    this.maxPitch = options.maxPitch ?? MAX_FIRST_PERSON_PITCH;
    this.moveSpeed = options.moveSpeed ?? 5;
    this.moveWithKeyboard = options.moveWithKeyboard ?? true;
    this.moveOnGround = options.moveOnGround ?? false;
    this.yaw = camera.transform.rotation.y;
    if (this.minPitch > this.maxPitch) throw new RangeError("First-person minPitch must not exceed maxPitch.");
    this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, camera.transform.rotation.x));
    camera.transform.rotation.x = this.pitch;
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;
    this._pressedKeys = new Set();
    this._boundMouseMove = this._mouseMove.bind(this);
    this._boundKeyDown = this._keyDown.bind(this);
    this._boundKeyUp = this._keyUp.bind(this);
  }
  configure(options={}) {
    if (options.sensitivity != null) this.sensitivity = options.sensitivity;
    if (options.smoothing != null) this.smoothing = options.smoothing;
    if (options.requirePointerLock != null) this.requirePointerLock = options.requirePointerLock;
    var minPitch = options.minPitch ?? this.minPitch;
    var maxPitch = options.maxPitch ?? this.maxPitch;
    if (minPitch > maxPitch) throw new RangeError("First-person minPitch must not exceed maxPitch.");
    this.minPitch = minPitch;
    this.maxPitch = maxPitch;
    this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
    this.targetPitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.targetPitch));
    if (options.moveSpeed != null) this.moveSpeed = options.moveSpeed;
    if (options.moveWithKeyboard != null) this.moveWithKeyboard = options.moveWithKeyboard;
    if (options.moveOnGround != null) this.moveOnGround = options.moveOnGround;
  }
  setSensitivity(value) { this.sensitivity = Number(value) || 0; return this; }
  setSmoothing(value) { this.smoothing = Math.max(0, Number(value) || 0); return this; }
  setMoveSpeed(value) { this.moveSpeed = Math.max(0, Number(value) || 0); return this; }
  setEnabled(enabled) { return enabled ? this.enable() : this.disable(); }
  enable() {
    if (this.enabled) return this;
    this.enabled = true;
    document.addEventListener("mousemove", this._boundMouseMove);
    if (this.moveWithKeyboard) {
      document.addEventListener("keydown", this._boundKeyDown);
      document.addEventListener("keyup", this._boundKeyUp);
    }
    return this;
  }
  disable() {
    this.enabled = false;
    this._pressedKeys.clear();
    document.removeEventListener("mousemove", this._boundMouseMove);
    document.removeEventListener("keydown", this._boundKeyDown);
    document.removeEventListener("keyup", this._boundKeyUp);
    return this;
  }
  toggle() { return this.enabled ? this.disable() : this.enable(); }
  requestPointerLock() {
    var target = this.camera._canvas || document.body;
    if (target && target.requestPointerLock) target.requestPointerLock();
    return this;
  }
  look(yawDelta=0, pitchDelta=0) {
    this.targetYaw += yawDelta;
    this.targetPitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.targetPitch + pitchDelta));
    return this;
  }
  setYaw(yaw) { this.yaw = yaw; this.targetYaw = yaw; this.camera.transform.rotation.y = yaw; this.camera.transform.rotation.z = 0; return this; }
  setPitch(pitch) { this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, pitch)); this.targetPitch = this.pitch; this.camera.transform.rotation.x = this.pitch; this.camera.transform.rotation.z = 0; return this; }
  resetRoll() { this.camera.transform.rotation.z = 0; return this; }
  getForwardDirection(includePitch=!this.moveOnGround) {
    var cosPitch = includePitch ? Math.cos(this.pitch) : 1;
    var direction = [Math.sin(this.yaw) * cosPitch, includePitch ? Math.sin(this.pitch) : 0, -Math.cos(this.yaw) * cosPitch];
    return normalize(direction);
  }
  getRightDirection() {
    return normalize(cross(this.getForwardDirection(false), [0, 1, 0]));
  }
  move(forward=0, right=0, up=0) {
    var forwardDirection = this.getForwardDirection();
    var rightDirection = this.getRightDirection();
    this.camera.transform.translate(
      forwardDirection[0] * forward + rightDirection[0] * right,
      forwardDirection[1] * forward + rightDirection[1] * right + up,
      forwardDirection[2] * forward + rightDirection[2] * right
    );
    return this;
  }
  moveForward(distance) { return this.move(distance, 0, 0); }
  moveRight(distance) { return this.move(0, distance, 0); }
  translateInView(forward=0, right=0, up=0) { return this.move(forward, right, up); }
  _mouseMove(event) {
    if (!this.enabled) return;
    if (this.requirePointerLock && document.pointerLockElement == null) return;
    var movementX = event.movementX ?? event.mozMovementX ?? event.webkitMovementX ?? 0;
    var movementY = event.movementY ?? event.mozMovementY ?? event.webkitMovementY ?? 0;
    this.look(-movementX * this.sensitivity, -movementY * this.sensitivity);
  }
  _keyDown(event) {
    if (!this.enabled) return;
    var key = event.key.toLowerCase();
    if (["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright", "q", "e", " "].includes(key)) {
      this._pressedKeys.add(key);
      event.preventDefault();
    }
  }
  _keyUp(event) {
    var key = event.key.toLowerCase();
    this._pressedKeys.delete(key);
  }
  update(deltaTime=1 / 60) {
    if (!this.enabled) return;
    var factor = 1 - Math.exp(-this.smoothing * deltaTime);
    this.yaw += (this.targetYaw - this.yaw) * factor;
    this.pitch += (this.targetPitch - this.pitch) * factor;
    this.camera.transform.rotation.y = this.yaw;
    this.camera.transform.rotation.x = this.pitch;
    this.camera.transform.rotation.z = 0;

    var forward = (this._pressedKeys.has("w") || this._pressedKeys.has("arrowup") ? 1 : 0) - (this._pressedKeys.has("s") || this._pressedKeys.has("arrowdown") ? 1 : 0);
    var right = (this._pressedKeys.has("d") || this._pressedKeys.has("arrowright") ? 1 : 0) - (this._pressedKeys.has("a") || this._pressedKeys.has("arrowleft") ? 1 : 0);
    var up = (this._pressedKeys.has("e") || this._pressedKeys.has(" ") ? 1 : 0) - (this._pressedKeys.has("q") ? 1 : 0);
    if (forward !== 0 || right !== 0 || up !== 0) {
      var length = Math.hypot(forward, right);
      if (length > 1) { forward /= length; right /= length; }
      this.move(forward * this.moveSpeed * deltaTime, right * this.moveSpeed * deltaTime, up * this.moveSpeed * deltaTime);
    }
  }
}

class ThirdPersonCameraControl {
  constructor(camera, target, options={}) {
    this.camera = camera;
    this.target = target;
    this.enabled = false;
    this.distance = options.distance ?? 5;
    this.minDistance = options.minDistance ?? 1;
    this.maxDistance = options.maxDistance ?? 20;
    this.yaw = options.yaw ?? 0;
    this.pitch = options.pitch ?? 0.35;
    this.height = options.height ?? 1.5;
    this.sensitivity = options.sensitivity ?? 0.002;
    this.smoothing = options.smoothing ?? 12;
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;
    this.targetDistance = this.distance;
    this._boundMouseMove = this._mouseMove.bind(this);
    this._boundWheel = this._wheel.bind(this);
  }
  configure(options={}) { if (options.distance != null) { this.distance = options.distance; this.targetDistance = options.distance; } if (options.minDistance != null) this.minDistance = options.minDistance; if (options.maxDistance != null) this.maxDistance = options.maxDistance; if (options.yaw != null) { this.yaw = options.yaw; this.targetYaw = options.yaw; } if (options.pitch != null) this.pitch = options.pitch; if (options.height != null) this.height = options.height; if (options.sensitivity != null) this.sensitivity = options.sensitivity; if (options.smoothing != null) this.smoothing = options.smoothing; }
  setTarget(target) { this.target = target; return this; }
  setDistance(distance) { this.targetDistance = Math.max(this.minDistance, Math.min(this.maxDistance, distance)); return this; }
  setEnabled(enabled) { return enabled ? this.enable() : this.disable(); }
  enable() { if (this.enabled) return this; this.enabled = true; document.addEventListener("mousemove", this._boundMouseMove); document.addEventListener("wheel", this._boundWheel, { passive: true }); return this; }
  disable() { this.enabled = false; document.removeEventListener("mousemove", this._boundMouseMove); document.removeEventListener("wheel", this._boundWheel); return this; }
  look(yawDelta=0, pitchDelta=0) { this.targetYaw += yawDelta; this.targetPitch = Math.max(-1.4, Math.min(1.4, this.targetPitch + pitchDelta)); }
  resetRoll() { this.camera.transform.rotation.z = 0; return this; }
  _mouseMove(event) { if (!this.enabled || document.pointerLockElement == null) return; var movementX = event.movementX ?? event.mozMovementX ?? event.webkitMovementX ?? 0; var movementY = event.movementY ?? event.mozMovementY ?? event.webkitMovementY ?? 0; this.look(-movementX * this.sensitivity, -movementY * this.sensitivity); }
  _wheel(event) { if (!this.enabled) return; this.setDistance(this.targetDistance + event.deltaY * 0.01); }
  _getTargetPosition() { if (!this.target) return [0, 0, 0]; if (typeof this.target.x === "number" && typeof this.target.y === "number" && typeof this.target.z === "number") return [this.target.x, this.target.y, this.target.z]; if (this.target.position) { var position = this.target.position; return [position.x ?? 0, position.y ?? 0, position.z ?? 0]; } if (this.target.transform && this.target.transform.position) { var transformPosition = this.target.transform.position; return [transformPosition.x ?? 0, transformPosition.y ?? 0, transformPosition.z ?? 0]; } return [0, 0, 0]; }
  update(deltaTime=1 / 60) {
    if (!this.enabled) return;
    var factor = 1 - Math.exp(-this.smoothing * deltaTime);
    this.yaw += (this.targetYaw - this.yaw) * factor;
    this.pitch += (this.targetPitch - this.pitch) * factor;
    this.distance += (this.targetDistance - this.distance) * factor;
    var target = this._getTargetPosition();
    var horizontal = Math.cos(this.pitch) * this.distance;
    var x = target[0] - Math.sin(this.yaw) * horizontal;
    var y = target[1] + this.height + Math.sin(this.pitch) * this.distance;
    var z = target[2] - Math.cos(this.yaw) * horizontal;
    this.camera.transform.position.x = x;
    this.camera.transform.position.y = y;
    this.camera.transform.position.z = z;
    this.camera.transform.rotation.x = -this.pitch;
    this.camera.transform.rotation.y = this.yaw;
    this.camera.transform.rotation.z = 0;
  }
}

export { Camera, FirstPersonCameraControl, ThirdPersonCameraControl }
