import { Position } from "../Position.js"
import { Transform } from "../Transform.js"
import { Rotation } from "../Rotation.js"
import { mat4 } from "../../Core/Matrix/mat4.js"
import { FirstPersonCameraControl } from "./FirstPersonCameraControl.js"
import { ThirdPersonCameraControl } from "./ThirdPersonCameraControl.js"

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

class Camera {
  constructor(gameLib, fovDegrees=45, near=0.1, far=100.0) {
    this._gameLib = gameLib;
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
  enableFirstPersonControl(fullscreenManager, options={}) {
    if (!this._firstPersonControl) this._firstPersonControl = new FirstPersonCameraControl(this, this._gameLib, options);
    else this._firstPersonControl.configure(options);
    this._firstPersonControl.enable();
    return this._firstPersonControl;
  }
  disableFirstPersonControl() {
    if (this._firstPersonControl) this._firstPersonControl.disable();
    return this;
  }
  enableThirdPersonControl(target, fullscreenManager, options={}) {
    if (!this._thirdPersonControl) this._thirdPersonControl = new ThirdPersonCameraControl(this, this._gameLib, target, options);
    else { this._thirdPersonControl.setTarget(target); this._thirdPersonControl.configure(options); }
    this._thirdPersonControl.enable();
    return this._thirdPersonControl;
  }
  disableThirdPersonControl() {
    if (this._thirdPersonControl) this._thirdPersonControl.disable();
    return this;
  }
}

export { Camera, FirstPersonCameraControl, ThirdPersonCameraControl, normalize }
