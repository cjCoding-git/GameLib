import { GameLibCore } from "../Core/index.js"
import { GameLib3D } from "./index.js"
import { Object } from "./Object.js"
import { UIRenderer } from "./UI/UIRenderer.js"
import { UILoading } from "./UI/UILoading.js"
import { Group } from "./Group.js"
import { Physics } from "./Physics/index.js"
class GameLib extends GameLibCore.GameLibBase {
  constructor(renderCanvas, renderCtx, options) {
    super();
    if (GameLib3D.GameLib._instance != null) {
      return GameLib3D.GameLib._instance;
    } else {
      console.log("[GameLib] No GameLib3D instance found. Creating new instance.");
      this._canvas = renderCanvas;
      this._gl = renderCtx;
      this._objects = [];
      this._options = options;
      this._clearColor = [ 0.0, 0.0, 0.0, 1.0 ];
      this._camera = null;
      this._program = null;
      this._uiRenderer = new UIRenderer(this);
      this._scene = "loading";
      this._loadingConfig = {};
      this._uiLoading = new UILoading(this);
      this._uiLoading.setConfig(this._loadingConfig);
      this._uiRenderer.addObject(this._uiLoading);
      this._listeners = {};
      this._skybox = null;
      this._fog = null;
      this._lastTimestamp = GameLibCore.Utils.getPreciseTimestamp();
      this._lastTimestampMS = Date.now();
      this._deltaTime = 0;
      this.fps = 0;
      this.physics = new Physics.World();
      this.physicsWorld = this.physics;
      this.analytics = new GameLibCore.Analytics(options?.analytics !== false);
      this.inputManager = new GameLibCore.InputManager();
      this.fullscreenManager = new GameLibCore.FullscreenManager();
      this.registerMainloop();
      this._gl.clearColor(...this._clearColor);
      GameLib3D.GameLib._instance = this;
    }
  }
  static destroy() {
    GameLib3D.GameLib._instance = undefined;
  }
  updateFPS() {
    var currentTime = GameLibCore.Utils.getPreciseTimestamp();
    var deltaTime = currentTime - this._lastTimestamp;
    this.fps = 1000 / deltaTime;
    var currentMS = Date.now();
    this._deltaTime = currentMS - this._lastTimestampMS;
    this._lastTimestampMS = currentMS;
    this._lastTimestamp = currentTime;
  }
  normalizeSpeed(speed, expectedFramerate=60) {
    var framerateMultiplier = expectedFramerate / this.fps;
    return speed * framerateMultiplier;
  }
  setSkybox(skybox) {
    this._skybox = skybox;
  }
  setFog(fogOrMode, options={}) {
    if (fogOrMode && typeof fogOrMode.apply === "function") {
      this._fog = fogOrMode;
    } else if (typeof fogOrMode === "object" && fogOrMode !== null) {
      var FogClass = GameLib3D.Fog;
      this._fog = new FogClass(fogOrMode.mode, fogOrMode);
    } else {
      var FogClass = GameLib3D.Fog;
      this._fog = new FogClass(fogOrMode, options);
    }
    return this._fog;
  }
  getFog() {
    return this._fog;
  }
  enableFog(fogOrMode, options={}) {
    var fog = this.setFog(fogOrMode || "objects", options);
    fog.enabled = true;
    return fog;
  }
  disableFog() {
    if (this._fog) this._fog.enabled = false;
    return this;
  }
  getSkybox() {
    return this._skybox;
  }
  setLoadingConfig(config) {
    this._loadingConfig = config;
    this._uiLoading.setConfig(config);
  }
  static getContext(canvas, webgl2=true) {
    if(webgl2) {
      return canvas.getContext('webgl2');
    } else {
      return canvas.getContext('webgl');
    }
  }
  get webgl() {
    return this._gl;
  }
  get options() {
    return this._options;
  }
  setClearColor(color) {
    this._clearColor = color;
  }
  getClearColor() {
    return this._clearColor;
  }
  getOpaqueClearColor() {
    var clearColor = this._clearColor;
    return [clearColor[0], clearColor[1], clearColor[2]];
  }
  compileShader(type, source) {
    if(typeof type == "string") {
      if(type == "vertex") {
        type = this._gl.VERTEX_SHADER;
      }
      if(type == "fragment") {
        type = this._gl.FRAGMENT_SHADER;
      }
    }
    var shader = this._gl.createShader(type);
    this._gl.shaderSource(shader, source);
    this._gl.compileShader(shader);
    if(!this._gl.getShaderParameter(shader, this._gl.COMPILE_STATUS)) {
      console.warn("[GameLib] Shader compilation failed:", this._gl.getShaderInfoLog(shader));
      this._gl.deleteShader(shader);
      return null;
    }
    return shader;
  }
  createProgram(...shaders) {
    var program = this._gl.createProgram();
    for(var i=0;i<shaders.length;i++) {
      this._gl.attachShader(program, shaders[i]);
    }
    this._gl.linkProgram(program);
    if(!this._gl.getProgramParameter(program, this._gl.LINK_STATUS)) {
      console.warn("[GameLib] Program linking failed:", this._gl.getProgramInfoLog(program));
      return null;
    }
    return program;
  }
  useProgram(program) {
    this._program = program;
    this._gl.useProgram(program);
  }
  setCamera(camera) {
    this._camera = camera;
    if (camera && typeof camera.setCanvas === "function") camera.setCanvas(this._canvas);
  }
  getAttributeLocation(program, name, forceMode=null) {
    var location;
    if((!forceMode && name.startsWith('a')) || forceMode == 'attribute') {
      location = this._gl.getAttribLocation(program, name);
    }
    if((!forceMode && name.startsWith('u')) || forceMode == 'uniform') {
      location = this._gl.getUniformLocation(program, name);
    }
    return location;
  }
  setProgramAttribute(program, name, buffer, num, type, normalize=false, stride=0, offset=0, forceMode=null) {
    if(!type) type = this._gl.FLOAT;
    var location = this.getAttributeLocation(program, name, forceMode);
    if (location === null || location === -1) {
      return;
    }
    this._gl.bindBuffer(this._gl.ARRAY_BUFFER, buffer);
    this._gl.vertexAttribPointer(location, num, type, normalize, stride, offset);
    this._gl.enableVertexAttribArray(location);
  }
  addObject(object) {
    if(object instanceof Object || object instanceof Group) {
      object.id = GameLibCore.Utils.UUID();
      object.setup();
      this._objects.push(object);
      return object.id;
    } else {
      throw new GameLibCore.Error("GameLib3D.GameLib.addObject(object) must be passed an instance of Object!");
    }
  }
  getObjects() {
    return this._objects;
  }
  removeObject(data) {
    if(typeof data === "string") {
      this._objects = this._objects.filter(object => object.id !== data);
    } else if(typeof data === "object" && typeof data?.id === "string") {
      this.removeObject(data.id);
    }
  }
  update() {
    if(!this._active) return;
    this.callHook('pre-update');
    this.physics.step(this._deltaTime > 0 ? this._deltaTime / 1000 : 1 / 60);
    if (this._camera) {
      var cameraDelta = this._deltaTime > 0 ? this._deltaTime / 1000 : 1 / 60;
      if (this._camera._firstPersonControl) this._camera._firstPersonControl.update(cameraDelta);
      if (this._camera._thirdPersonControl) this._camera._thirdPersonControl.update(cameraDelta);
    }
    for(var i=0;i<this._objects.length;i++) {
      if(this._objects[i]?._disposed) {
        this.removeObject(this._objects[i].id);
      } else {
        this._objects[i].update(this._camera);
      }
    }
    if(this._skybox && typeof this._skybox.update === "function") {
      this._skybox.update(this._deltaTime);
    }
    this.callHook('post-update');
  }
  clearCanvas() {
    this._gl.clearColor(...this._clearColor);
    this._gl.clearDepth(1.0);
    this._gl.enable(this._gl.DEPTH_TEST);
    this._gl.depthFunc(this._gl.LEQUAL);
    this._gl.enable(this._gl.BLEND);
    this._gl.blendFunc(this._gl.SRC_ALPHA, this._gl.ONE_MINUS_SRC_ALPHA);
    this._gl.clear(this._gl.COLOR_BUFFER_BIT | this._gl.DEPTH_BUFFER_BIT);
  }
  draw() {
    if(!this._rendering) return;
    this._renderLightCache = new Map();
    try {
      this.clearCanvas();
      this.callHook('pre-render');
      for(var i=0;i<this._objects.length;i++) {
        if(this._objects[i].scene === this._scene) {
          this._objects[i].draw(this._camera);
        }
      }
      if(this._skybox !== null) {
        var aspectRatio = this._canvas.width / this._canvas.height;
        this._skybox.render(this._camera.getProjectionMatrix(aspectRatio), this._camera.getViewMatrix());
      }
      this._uiRenderer.render(this._scene);
      this.callHook('post-render');
    } finally {
      this._renderLightCache = null;
    }
  }
  addUIObject(object) {
    return this._uiRenderer.addObject(object);
  }
  getUIObjects() {
    return this._uiRenderer.getObjects();
  }
  removeUIObject(id) {
    this._uiRenderer.removeObject(id);
  }
  mainloop() {
    this.updateFPS();
    this.update();
    this.draw();
    this.registerMainloop();
  }
  registerMainloop() {
    window.requestAnimationFrame(this.mainloop.bind(this));
  }
  stopLoading() {
    this._scene = "init";
    this.analytics._reportGlobalEvent("loadFinished");
  }
  startLoading() {
    this._scene = "loading";
    this.analytics._reportGlobalEvent("loadStarted");
  }
  setScene(scene) {
    this._scene = scene;
  }
  getScene() {
    return this._scene;
  }
  listen(type, callback) {
    if(!this._listeners[type]) this._listeners[type] = [];
    this._listeners[type].push(callback);
  }
  _fire(type) {
    if(!this._listeners[type]) return;
    for(var i=0;i<this._listeners[type].length;i++) {
      var listener = this._listeners[type][i];
      if(listener && typeof listener === "function") {
        listener();
      }
    }
  }
  resizeToWindow() {
    this._canvas.width = window.innerWidth;
    this._canvas.height = window.innerHeight;
    this._canvas.style.position = "fixed";
    this._canvas.style.top = "0";
    this._canvas.style.left = "0";
    this._gl.viewport(0, 0, this._canvas.width, this._canvas.height);
    this._fire('resize');
  }
  fillWindow() {
    window.addEventListener('resize', this.resizeToWindow.bind(this), false);
    this.resizeToWindow();
  }
  getLights(scene) {
    if(!scene) scene = this._scene;
    return this._objects.filter(object => object.isLight && object.scene === scene);
  }
  _getLightsForRender(scene) {
    if (!this._renderLightCache) return this.getLights(scene);
    if (!this._renderLightCache.has(scene)) {
      this._renderLightCache.set(scene, this.getLights(scene));
    }
    return this._renderLightCache.get(scene);
  }
}
export {
  GameLib
}
