(() => {
  // src/Core/Error.js
  var GameLibError = class extends Error {
    constructor(message, options) {
      super(message);
      this.name = "GameLibError";
    }
  };

  // src/Core/InputManager.js
  var InputManager = class {
    constructor() {
      if (GameLibCore2.InputManager._instance) {
        return GameLibCore2.InputManager._instance;
      } else {
        console.log("[GameLib] No InputManager instance found. Creating new instance...");
        this._keys = [];
        this._keyBinds = {};
        this._keyBindCallbacks = {};
        this._active = false;
        this._mouseX = -1;
        this._mouseY = -1;
        this._mouseListeners = [];
        this.bindEvents();
        GameLibCore2.InputManager._instance = this;
      }
    }
    static KEYS = {
      "ESCAPE": 27,
      "BACKTICK": 192,
      "ONE": 49,
      "TWO": 50,
      "THREE": 51,
      "FOUR": 52,
      "FIVE": 53,
      "SIX": 54,
      "SEVEN": 55,
      "EIGHT": 56,
      "NINE": 57,
      "ZERO": 48,
      "MINUS": 189,
      "EQUALS": 187,
      "TAB": 9,
      "LEFTBRACKET": 219,
      "RIGHTBRACKET": 221,
      "BACKSLASH": 220,
      "META": 91,
      "SEMICOLON": 186,
      "APOSTROPE": 222,
      "ENTER": 13,
      "SHIFT": 16,
      "COMMA": 188,
      "PERIOD": 190,
      "SLASH": 191,
      "CONTROL": 17,
      "ALT": 18,
      "UP": 38,
      "DOWN": 40,
      "LEFT": 37,
      "RIGHT": 39,
      "SPACE": 32,
      "A": 65,
      "B": 66,
      "C": 67,
      "D": 68,
      "E": 69,
      "F": 70,
      "G": 71,
      "H": 72,
      "I": 73,
      "J": 74,
      "K": 75,
      "L": 76,
      "M": 77,
      "N": 78,
      "O": 79,
      "P": 80,
      "Q": 81,
      "R": 82,
      "S": 83,
      "W": 87,
      "X": 88,
      "Y": 89,
      "Z": 90
    };
    get keys() {
      return this._keys;
    }
    setActive(active) {
      this._active = active;
    }
    clearKeys() {
      this._keys = [];
    }
    keyUp(evt) {
      if (!this._active) {
        return;
      }
      this._keys = this._keys.filter((key2) => key2 != evt.keyCode);
      this._triggerKeyBind(evt.keyCode, "up");
    }
    keyDown(evt) {
      if (!this._active) {
        return;
      }
      if (this._keys.indexOf(evt.keyCode) == -1) {
        this._keys.push(evt.keyCode);
      }
      this._triggerKeyBind(evt.keyCode, "down");
    }
    _fireMouseListener(type) {
      for (var i2 = 0; i2 < this._mouseListeners.length; i2++) {
        var listener = this._mouseListeners[i2];
        if (listener.type === type) {
          if (listener.callback && typeof listener.callback === "function") {
            listener.callback();
          }
        }
      }
    }
    mouseMove(evt) {
      this._mouseX = evt.clientX;
      this._mouseY = evt.clientY;
      this._fireMouseListener("move");
    }
    mouseDown(evt) {
      this._mouseX = evt.clientX;
      this._mouseY = evt.clientY;
      this._fireMouseListener("down");
    }
    mouseUp(evt) {
      this._mouseX = evt.clientX;
      this._mouseY = evt.clientY;
      this._fireMouseListener("up");
    }
    click(evt) {
      this._mouseX = evt.clientX;
      this._mouseY = evt.clientY;
      this._fireMouseListener("click");
    }
    getMousePos() {
      return [this._mouseX, this._mouseY];
    }
    getCanvasMousePos(canvas) {
      var boundingRect = canvas.getBoundingClientRect();
      return [this._mouseX - boundingRect.x, this._mouseY - boundingRect.y];
    }
    _callBind(keyBindName) {
      if (this._keyBindCallbacks[keyBindName]) {
        for (var i2 = 0; i2 < this._keyBindCallbacks[keyBindName].length; i2++) {
          var bindCallback = this._keyBindCallbacks[keyBindName][i2];
          if (bindCallback && typeof bindCallback === "function") bindCallback();
        }
      }
    }
    _triggerKeyBind(key2, type) {
      if (this._keyBinds[key2]) {
        for (var i2 = 0; i2 < this._keyBinds.length; i2++) {
          var keyBind = this._keyBinds[i2];
          if (keyBind.type === type) {
            this.__callBind(this._keyBinds[i2].name);
          }
        }
      }
    }
    isKeyDown(key2) {
      return this._keys.indexOf(key2) != -1;
    }
    bindKey(key2, type, name) {
      if (!this._keyBinds[key2]) this._keyBinds[key2] = [];
      this._keyBinds[key2].push({
        name,
        type
      });
    }
    registerKeyBindCallback(name, callback) {
      if (!this._keyBindCallbacks[name]) this._keyBindCallbacks[name] = [];
      this._keyBindCallbacks[name].push({ callback });
    }
    static isKeyDown(key2) {
      if (GameLibCore2.InputManager._instance != null) {
        return GameLibCore2.InputManager._instance._keys.indexOf(key2) != -1;
      } else {
        throw new GameLibCore2.Error("An InputManager instance must exist to use GameLibCore.InputManager.isKeyDown(key)!");
      }
    }
    addMouseListener(type, callback) {
      this._mouseListeners.push({
        type,
        callback
      });
    }
    bindEvents() {
      window.addEventListener("keyup", this.keyUp.bind(this), false);
      window.addEventListener("keydown", this.keyDown.bind(this), false);
      window.addEventListener("mousemove", this.mouseMove.bind(this), false);
      window.addEventListener("mousedown", this.mouseDown.bind(this), false);
      window.addEventListener("mouseup", this.mouseUp.bind(this), false);
      window.addEventListener("click", this.click.bind(this), false);
    }
  };

  // src/Core/AudioManager.js
  var AudioManager = class {
    constructor() {
      if (GameLibCore2.AudioManager._instance) {
        return GameLibCore2.AudioManager._instance;
      } else {
        console.log("[GameLib] No AudioManager instance found. Creating new instance...");
        this._musicPool = [];
        this._loopingSoundPool = {};
        this._sfxPool = {};
        this._activeLoopingSoundPool = {};
        this._currentMusic = null;
        this._musicPaused = true;
        this._musicSource = null;
        this._musicOffset = 0;
        this._musicStartedAt = 0;
        this._audioCtx = new AudioContext();
        this.bindEvents();
        GameLibCore2.AudioManager._instance = this;
      }
    }
    bindEvents() {
      window.addEventListener("click", this.resumeMusic.bind(this), false);
      document.addEventListener("visibilitychange", this.visibilityChange.bind(this), false);
    }
    visibilityChange() {
      if (document.visibilityState != "visible") {
        this._audioCtx.suspend();
      } else {
        this._audioCtx.resume();
      }
    }
    async loadLoopingSound(name, url) {
      var data = await GameLibCore2.AssetManager.shared.loadArrayBuffer(url);
      this._loopingSoundPool[name] = await this._audioCtx.decodeAudioData(data.slice(0));
    }
    playLoopingSound(name) {
      if (this._loopingSoundPool[name] != null) {
        var source = this._audioCtx.createBufferSource();
        source.loop = true;
        source.buffer = this._loopingSoundPool[name];
        source.connect(this._audioCtx.destination);
        this._activeLoopingSoundPool[name] = source;
        source.start(0);
      } else {
        console.warn("[GameLib] Attempted to play a looping sound that does not exist!");
      }
    }
    stopLoopingSound(name) {
      if (this._activeLoopingSoundPool[name] != null) {
        this._activeLoopingSoundPool[name].stop();
        delete this._activeLoopingSoundPool[name];
      }
    }
    async addSong(url) {
      var data = await GameLibCore2.AssetManager.shared.loadArrayBuffer(url);
      var buffer = await this._audioCtx.decodeAudioData(data.slice(0));
      this._musicPool.push(buffer);
    }
    stopCurrentMusicSource() {
      if (this._musicSource != null) {
        this._musicSource.onended = null;
        try {
          this._musicSource.stop();
        } catch (error) {
        }
        this._musicSource.disconnect();
        this._musicSource = null;
      }
    }
    startCurrentMusic() {
      if (this._currentMusic == null || this._musicPaused || this._musicSource != null) {
        return;
      }
      var source = this._audioCtx.createBufferSource();
      source.buffer = this._currentMusic;
      source.connect(this._audioCtx.destination);
      source.onended = () => {
        if (this._musicSource === source) {
          this._musicSource = null;
          this._musicOffset = 0;
          if (!this._musicPaused) {
            this.nextSong();
          }
        }
      };
      this._musicSource = source;
      this._musicStartedAt = this._audioCtx.currentTime;
      source.start(0, this._musicOffset);
    }
    nextSong() {
      if (this._musicPool.length <= 0) {
        throw new GameLibCore2.Error("Music Pool is empty!");
      }
      this.stopCurrentMusicSource();
      this._currentMusic = GameLibCore2.Utils.getRandomListItem(this._musicPool);
      this._musicOffset = 0;
      this.startCurrentMusic();
    }
    async playMusic() {
      this._musicPaused = false;
      if (this._currentMusic == null) {
        if (this._musicPool.length <= 0) {
          this._musicPaused = true;
          throw new GameLibCore2.Error("Music Pool is empty!");
        }
        this._currentMusic = GameLibCore2.Utils.getRandomListItem(this._musicPool);
        this._musicOffset = 0;
      }
      if (this._audioCtx.state === "suspended") {
        await this._audioCtx.resume();
      }
      this.startCurrentMusic();
    }
    async resumeMusic() {
      if (this._audioCtx.state === "suspended") {
        await this._audioCtx.resume();
      }
      if (!this._musicPaused) {
        this.startCurrentMusic();
      }
    }
    pauseMusic() {
      this._musicPaused = true;
      if (this._musicSource != null) {
        this._musicOffset += this._audioCtx.currentTime - this._musicStartedAt;
        this._musicOffset %= this._currentMusic.duration;
        this.stopCurrentMusicSource();
      }
    }
    async loadSfx(name, url) {
      var data = await GameLibCore2.AssetManager.shared.loadArrayBuffer(url);
      this._sfxPool[name] = await this._audioCtx.decodeAudioData(data.slice(0));
    }
    playSfx(name, speed = 1, gain = 1.5) {
      if (this._sfxPool[name]) {
        var source = this._audioCtx.createBufferSource();
        source.buffer = this._sfxPool[name];
        source.playbackRate.value = speed;
        var gainNode = this._audioCtx.createGain();
        gainNode.gain.setValueAtTime(gain, 0);
        gainNode.connect(this._audioCtx.destination);
        source.connect(gainNode);
        source.start(0);
      } else {
        console.warn("[GameLib] Attempted to play SFX that does not exist!");
      }
    }
  };

  // src/Core/Utils.js
  var Utils = class _Utils {
    constructor() {
      throw new GameLibCore2.Error("Class Utils may not be constructed!");
    }
    static getPreciseTimestamp() {
      try {
        return performance.now() || Date.now();
      } catch (err) {
        return Date.now();
      }
    }
    static createCanvas(width, height) {
      var element = document.createElement("canvas");
      element.width = width;
      element.height = height;
      return element;
    }
    static getRandomListItem(list) {
      var index = Math.floor(Math.random() * list.length);
      return list[index];
    }
    static getRandomInt(min, max) {
      return Math.floor(Math.random() * (max - min)) + min;
    }
    static getRandomDigits(numberOfDigits) {
      var digits = "0123456789";
      var resultString = "";
      for (var i2 = 0; i2 < numberOfDigits; i2++) {
        var randomNumber = _Utils.getRandomInt(0, digits.length);
        var newDigit = digits.substring(randomNumber, randomNumber + 1);
        resultString += newDigit;
      }
      return resultString;
    }
    static UUID() {
      return crypto.randomUUID();
    }
    static getGraphicsSupport() {
      const canvas = document.createElement("canvas");
      var hasContext = (type) => {
        try {
          return !!(canvas.getContext && canvas.getContext(type));
        } catch (e) {
          return false;
        }
      };
      return {
        canvas2d: hasContext("2d"),
        webgl1: !!window.WebGLRenderingContext && (hasContext("webgl") || hasContext("experimental-webgl")),
        webgl2: !!window.WebGL2RenderingContext && hasContext("webgl2"),
        offscreenCanvas: typeof OffscreenCanvas !== "undefined",
        webgpu: "gpu" in navigator,
        htmlInCanvas: "content" in canvas && typeof canvas.drawElementImage === "function"
      };
    }
    static getRandomValues(length) {
      var values = new Uint32Array(length);
      crypto.getRandomValues(values);
      return Array.from(values);
    }
    static getRandomString(length) {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
      const charLen = chars.length;
      const maxValidByte = 256 - 256 % charLen;
      let result = "";
      const buffer = new Uint8Array(length);
      while (result.length < length) {
        crypto.getRandomValues(buffer);
        for (let i2 = 0; i2 < buffer.length && result.length < length; i2++) {
          if (buffer[i2] < maxValidByte) {
            result += chars[buffer[i2] % charLen];
          }
        }
      }
      return result;
    }
  };

  // src/Core/GameLibBase.js
  var GameLibBase = class {
    constructor() {
      this._active = true;
      this._rendering = true;
      this._hooks = {};
    }
    setActive(active) {
      this._active = active;
    }
    setRendering(rendering) {
      this._rendering = rendering;
    }
    addHook(event, hook) {
      if (!this._hooks[event]) {
        this._hooks[event] = [];
      }
      this._hooks[event].push(hook);
    }
    callHook(type) {
      if (!this._hooks[type]) return;
      var hooks = this._hooks[type];
      for (var i2 = 0; i2 < hooks.length; i2++) {
        hooks[i2]();
      }
    }
  };

  // src/Core/Storage.js
  var Storage = class {
    constructor(name, ...stores) {
      this._idb = indexedDB.open(name, 1);
      this._name = name;
      this._storeList = stores;
      this._stores = {};
      this._storeList.forEach((function(store) {
        this._stores[store.name] = store;
        store.setStorage(this);
      }).bind(this));
      this.onload = null;
      this._idb.onupgradeneeded = (function(evt) {
        this._storeList.forEach((function(store) {
          var objStore = evt.currentTarget.result.createObjectStore(store.name, { "keyPath": "key", "autoIncrement": false });
          objStore.createIndex("key", "key", { "unique": true });
          store.indexes.forEach((function(index) {
            objStore.createIndex(index, index, { "unique": false });
          }).bind(this));
        }).bind(this));
      }).bind(this);
      this._db = null;
      this._idb.onsuccess = (function(evt) {
        this._db = evt.target.result;
        this._storeList.forEach((function(store) {
          store.setGet(function(storeName) {
            var tx = this._storage._db.transaction(storeName, "readwrite");
            return tx.objectStore(storeName);
          });
        }));
        console.log("[GameLib] Initialized Database: " + this._name);
        if (this.onload) {
          this.onload();
        }
      }).bind(this);
    }
    delete() {
      indexedDB.deleteDatabase(this._name);
    }
    getStore(storeName) {
      return this._stores[storeName];
    }
  };

  // src/Core/Store.js
  var Store = class {
    constructor(name, ...indexes) {
      this._name = name;
      this._indexes = indexes;
      this._get = null;
      this._storage = null;
    }
    get name() {
      return this._name;
    }
    get indexes() {
      return this._indexes;
    }
    setStorage(storage) {
      this._storage = storage;
    }
    setGet(func) {
      this._get = func;
    }
    set(json) {
      this._get(this._name).put(json);
    }
    delete(key2) {
      this._get(this._name).delete(key2);
    }
    add(json) {
      this._get(this._name).add(json);
    }
    get(key2) {
      return new Promise((function(resolve, reject) {
        this._get(this._name).get(key2).onsuccess = function(evt) {
          if (evt.target.result) {
            if (!evt.target.result.value) throw new GameLibCore2.Error('IndexedDB get() result is missing "value" property!');
            resolve(evt.target.result.value);
          } else {
            resolve(null);
          }
        };
      }).bind(this));
    }
  };

  // src/Core/FullscreenManager.js
  var FullscreenManager = class {
    constructor() {
      this._fullscreen = 0;
      this._pointerLocked = false;
      this.bindEvents();
    }
    bindEvents() {
      window.addEventListener("click", this.fullscreen.bind(this), false);
    }
    async fullscreen() {
      if (this._pointerLocked && document.pointerLockElement == null) {
        document.documentElement.requestPointerLock().catch(function(err) {
        });
      }
      if (this._fullscreen > 0 && document.fullscreenElement == null) {
        document.documentElement.requestFullscreen().catch(function(err) {
        });
      }
      if (this._fullscreen == 2 && document.fullscreenElement == null) {
        try {
          await navigator.keyboard.lock(["Escape"]);
        } catch (err) {
        }
      }
    }
    setFullscreen(isFullscreen, locked = false) {
      if (isFullscreen) {
        document.documentElement.requestFullscreen();
        if (locked) {
          this._fullscreen = 2;
          navigator.keyboard.lock(["Escape"]);
        } else {
          this._fullscreen = 1;
        }
      } else {
        this._fullscreen = 0;
        document.exitFullscreen();
      }
    }
    setPointerLocked(isLocked) {
      if (isLocked == true) {
        this._pointerLocked = true;
        document.documentElement.requestPointerLock();
      } else {
        this._pointerLocked = false;
        document.exitPointerLock();
      }
    }
    hasPointerLock() {
      return document.pointerLockElement != null;
    }
  };

  // src/Core/Network/PeerNetwork.js
  var DEFAULT_CONFIG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
  var SIGNALING_VERSION = "1.5.5";
  var CLOSE_PACKET = JSON.stringify({ __peerData: { type: "close" } });
  var PeerNetwork = class _PeerNetwork {
    constructor(options = {}) {
      this.options = options;
      this.id = options.id || _PeerNetwork._makeId();
      this.token = options.token || _PeerNetwork._makeToken();
      this.socket = null;
      this.peers = /* @__PURE__ */ new Map();
      this.links = /* @__PURE__ */ new Map();
      this.listeners = /* @__PURE__ */ new Map();
      this.candidates = /* @__PURE__ */ new Map();
      this.state = "idle";
      this._ready = null;
      this._rejectReady = null;
      this._heartbeat = null;
      this._closed = false;
    }
    on(event, listener) {
      if (typeof listener !== "function") throw new TypeError("listener must be a function");
      if (!this.listeners.has(event)) this.listeners.set(event, /* @__PURE__ */ new Set());
      this.listeners.get(event).add(listener);
      return this;
    }
    off(event, listener) {
      if (this.listeners.has(event)) this.listeners.get(event).delete(listener);
      return this;
    }
    start() {
      if (this._closed) return Promise.reject(new Error("Network has been closed"));
      if (this.state === "ready") return Promise.resolve(this.id);
      if (this._ready) return this._ready;
      var WebSocketType = this.options.WebSocket || globalThis.WebSocket;
      if (!WebSocketType) return Promise.reject(new Error("WebSocket is unavailable"));
      this.state = "connecting";
      var self2 = this;
      this._ready = new Promise(function(resolve, reject) {
        var settled = false;
        try {
          self2.socket = new WebSocketType(self2._brokerUrl());
        } catch (error) {
          self2.state = "idle";
          self2._ready = null;
          reject(error);
          return;
        }
        var socket = self2.socket;
        self2._rejectReady = function(error) {
          if (settled) return;
          settled = true;
          self2.state = "idle";
          self2._ready = null;
          self2._rejectReady = null;
          reject(error);
          socket.close();
        };
        socket.onopen = function() {
          self2._heartbeat = setInterval(function() {
            self2._signal({ type: "HEARTBEAT" });
          }, self2.options.heartbeatInterval || 5e3);
        };
        socket.onmessage = function(event) {
          var message;
          try {
            message = JSON.parse(event.data);
          } catch (error) {
            self2._emit("error", new Error("Invalid broker message"));
            return;
          }
          if (message.type === "OPEN") {
            if (settled) return;
            settled = true;
            self2.state = "ready";
            self2._ready = null;
            self2._rejectReady = null;
            self2._emit("ready", self2.id);
            resolve(self2.id);
            return;
          }
          if (!settled && ["ERROR", "INVALID-KEY", "ID-TAKEN"].includes(message.type)) {
            self2._rejectReady(new Error(message.payload?.msg || message.type));
            self2._emit("error", new Error(message.payload?.msg || message.type));
            return;
          }
          self2._route(message);
        };
        socket.onerror = function(error) {
          self2._emit("error", error);
          if (!settled) self2._rejectReady(error instanceof Error ? error : new Error("Could not connect to signaling server"));
        };
        socket.onclose = function(event) {
          clearInterval(self2._heartbeat);
          self2._heartbeat = null;
          if (self2.socket === socket) self2.socket = null;
          var wasReady = self2.state === "ready";
          self2.state = self2._closed ? "closed" : "idle";
          if (!settled) {
            settled = true;
            self2._ready = null;
            self2._rejectReady = null;
            reject(new Error("Signaling socket closed before registration (" + (event.code || "closed") + ")"));
          }
          if (wasReady && !self2._closed) self2._emit("serverclose", event);
        };
      });
      return this._ready;
    }
    async connect(peerId, options = {}) {
      if (!peerId) throw new TypeError("peerId is required");
      if (this._closed) throw new Error("Network has been closed");
      await this.start();
      var id = options.connectionId || "dc_" + _PeerNetwork._makeToken();
      var link = this._newLink(peerId, id, options);
      link.channel = link.pc.createDataChannel(options.label || id, {
        ordered: options.reliable !== false,
        ...options.maxRetransmits == null ? {} : { maxRetransmits: options.maxRetransmits }
      });
      this._watchChannel(link);
      var opened = new Promise(function(resolve, reject) {
        link.once("open", function() {
          resolve(link);
        });
        link.once("error", reject);
        link.once("close", function() {
          reject(new Error("Connection to " + peerId + " closed before opening"));
        });
      });
      try {
        var offer = await link.pc.createOffer();
        await link.pc.setLocalDescription(offer);
        this._signal({
          type: "OFFER",
          dst: peerId,
          payload: {
            type: "data",
            connectionId: id,
            sdp: link.pc.localDescription,
            label: link.label,
            reliable: link.reliable,
            serialization: link.serialization,
            metadata: link.metadata
          }
        });
      } catch (error) {
        this._fail(link, error);
        throw error;
      }
      return opened;
    }
    getConnectedIds() {
      return Array.from(this.peers.keys());
    }
    send(peerId, data) {
      var link = this.peers.get(peerId);
      if (!link || !link.open) return false;
      link.send(data);
      return true;
    }
    broadcast(data) {
      var delivered = 0;
      this.peers.forEach(function(link) {
        if (link.open) {
          link.send(data);
          delivered++;
        }
      });
      return delivered;
    }
    close(peerId) {
      if (peerId == null) {
        Array.from(this.links.values()).forEach((link) => this._end(link, true));
      } else {
        this.links.forEach((link) => {
          if (link.peerId === peerId) this._end(link, true);
        });
      }
      return this;
    }
    destroy() {
      if (this._closed) return this;
      this._closed = true;
      if (this._rejectReady) this._rejectReady(new Error("Network has been closed"));
      this.close();
      clearInterval(this._heartbeat);
      this._heartbeat = null;
      var socket = this.socket;
      this.socket = null;
      if (socket) {
        socket.onopen = socket.onmessage = socket.onerror = socket.onclose = null;
        if (socket.readyState < 2) socket.close();
      }
      this.state = "closed";
      this._emit("close");
      this.listeners.clear();
      return this;
    }
    _brokerUrl() {
      var location = globalThis.location;
      var host = this.options.host || location?.hostname || "0.peerjs.com";
      var secure = this.options.secure ?? (host === "0.peerjs.com" || location?.protocol === "https:");
      var port = this.options.port ?? (secure ? 443 : 9e3);
      var path = this.options.path || "/";
      if (!path.startsWith("/")) path = "/" + path;
      if (!path.endsWith("/")) path += "/";
      var url = new URL((secure ? "wss:" : "ws:") + "//" + host + ":" + port + path + "peerjs");
      url.searchParams.set("key", this.options.key || "peerjs");
      url.searchParams.set("id", this.id);
      url.searchParams.set("token", this.token);
      url.searchParams.set("version", SIGNALING_VERSION);
      return url.href;
    }
    _signal(message) {
      if (this.socket && this.socket.readyState === 1) this.socket.send(JSON.stringify(message));
    }
    _route(message) {
      var payload = message.payload || {};
      switch (message.type) {
        case "OFFER":
          if (payload.type === "data") this._acceptOffer(message.src, payload);
          break;
        case "ANSWER":
          this._acceptAnswer(payload);
          break;
        case "CANDIDATE":
          this._acceptCandidate(payload);
          break;
        case "LEAVE":
          Array.from(this.links.values()).forEach((link) => {
            if (link.peerId === message.src) this._end(link, false);
          });
          break;
        case "EXPIRE":
          this._emit("error", new Error("Peer unavailable: " + (message.src || "unknown")));
          break;
        case "ID-TAKEN":
        case "INVALID-KEY":
        case "ERROR":
          this._emit("error", new Error(payload.msg || message.type));
          break;
        default:
          this._emit("signal", message);
      }
    }
    _newLink(peerId, connectionId, options = {}) {
      var RTCPeerConnectionType = this.options.RTCPeerConnection || globalThis.RTCPeerConnection;
      if (!RTCPeerConnectionType) throw new Error("WebRTC is unavailable");
      var pc = new RTCPeerConnectionType(options.config || this.options.config || DEFAULT_CONFIG);
      var listeners = /* @__PURE__ */ new Map();
      var self2 = this;
      var link = {
        peerId,
        connectionId,
        label: options.label || connectionId,
        metadata: options.metadata,
        serialization: options.serialization || "json",
        reliable: options.reliable !== false,
        pc,
        channel: null,
        open: false,
        on: function(name, callback) {
          if (!listeners.has(name)) listeners.set(name, /* @__PURE__ */ new Set());
          listeners.get(name).add(callback);
          return this;
        },
        once: function(name, callback) {
          var onceCallback = function() {
            this.off(name, onceCallback);
            callback.apply(null, arguments);
          }.bind(this);
          return this.on(name, onceCallback);
        },
        off: function(name, callback) {
          if (listeners.has(name)) listeners.get(name).delete(callback);
          return this;
        },
        emit: function(name) {
          var args = Array.prototype.slice.call(arguments, 1);
          Array.from(listeners.get(name) || []).forEach(function(callback) {
            callback.apply(null, args);
          });
        },
        send: function(data) {
          if (!this.open || !this.channel || this.channel.readyState !== "open") throw new Error("Connection is not open");
          this.channel.send(this.serialization === "json" ? JSON.stringify(data) : data);
        },
        close: function() {
          self2._end(link, true);
        }
      };
      this.links.set(connectionId, link);
      pc.onicecandidate = function(event) {
        if (event.candidate && event.candidate.candidate) {
          self2._signal({ type: "CANDIDATE", dst: peerId, payload: { type: "data", connectionId, candidate: event.candidate } });
        }
      };
      pc.ondatachannel = function(event) {
        link.channel = event.channel;
        link.label = event.channel.label;
        self2._watchChannel(link);
      };
      pc.onconnectionstatechange = function() {
        if (pc.connectionState === "failed") self2._fail(link, new Error("WebRTC connection failed"));
        else if (pc.connectionState === "closed") self2._end(link, false);
      };
      return link;
    }
    _watchChannel(link) {
      var channel = link.channel;
      channel.onopen = () => {
        if (link.open || link._ended) return;
        link.open = true;
        this.peers.set(link.peerId, link);
        link.emit("open", link);
        this._emit("connection", link);
      };
      channel.onmessage = (event) => {
        var packet = event.data;
        if (link.serialization === "json" && typeof packet === "string") {
          try {
            packet = JSON.parse(packet);
          } catch (error) {
          }
        }
        if (packet && packet.__peerData && packet.__peerData.type === "close") {
          this._end(link, false);
          return;
        }
        link.emit("data", packet);
        this._emit("data", packet, link);
      };
      channel.onerror = (error) => this._fail(link, error);
      channel.onclose = () => this._end(link, false);
    }
    async _acceptOffer(peerId, payload) {
      if (!peerId || !payload.connectionId || !payload.sdp) return;
      var previous = this.links.get(payload.connectionId);
      if (previous) this._end(previous, false);
      var link = this._newLink(peerId, payload.connectionId, payload);
      link.label = payload.label || payload.connectionId;
      link.metadata = payload.metadata;
      link.serialization = payload.serialization || "json";
      link.reliable = payload.reliable !== false;
      try {
        await link.pc.setRemoteDescription(payload.sdp);
        await this._drainCandidates(link);
        var answer = await link.pc.createAnswer();
        await link.pc.setLocalDescription(answer);
        this._signal({ type: "ANSWER", dst: peerId, payload: { type: "data", connectionId: link.connectionId, sdp: link.pc.localDescription } });
      } catch (error) {
        this._fail(link, error);
      }
    }
    async _acceptAnswer(payload) {
      var link = this.links.get(payload.connectionId);
      if (!link || !payload.sdp) return;
      try {
        await link.pc.setRemoteDescription(payload.sdp);
        await this._drainCandidates(link);
      } catch (error) {
        this._fail(link, error);
      }
    }
    async _acceptCandidate(payload) {
      if (!payload.connectionId || !payload.candidate) return;
      var link = this.links.get(payload.connectionId);
      if (!link || !link.pc.remoteDescription) {
        if (!this.candidates.has(payload.connectionId)) this.candidates.set(payload.connectionId, []);
        this.candidates.get(payload.connectionId).push(payload.candidate);
        return;
      }
      try {
        await link.pc.addIceCandidate(payload.candidate);
      } catch (error) {
        this._emit("error", error, link);
      }
    }
    async _drainCandidates(link) {
      var queued = this.candidates.get(link.connectionId) || [];
      this.candidates.delete(link.connectionId);
      for (var i2 = 0; i2 < queued.length; i2++) await link.pc.addIceCandidate(queued[i2]);
    }
    _fail(link, error) {
      link.emit("error", error);
      this._emit("error", error, link);
      this._end(link, false);
    }
    _end(link, notifyPeer) {
      if (!link || link._ended) return;
      link._ended = true;
      if (notifyPeer && link.channel && link.channel.readyState === "open") {
        try {
          link.channel.send(CLOSE_PACKET);
        } catch (error) {
        }
      }
      link.open = false;
      if (link.channel && link.channel.readyState !== "closed") {
        link.channel.onopen = link.channel.onmessage = link.channel.onerror = link.channel.onclose = null;
        try {
          link.channel.close();
        } catch (error) {
        }
      }
      if (link.pc.signalingState !== "closed") {
        link.pc.onicecandidate = link.pc.ondatachannel = link.pc.onconnectionstatechange = null;
        try {
          link.pc.close();
        } catch (error) {
        }
      }
      this.links.delete(link.connectionId);
      if (this.peers.get(link.peerId) === link) this.peers.delete(link.peerId);
      this.candidates.delete(link.connectionId);
      link.emit("close");
      this._emit("connectionclose", link);
    }
    _emit(event) {
      var args = Array.prototype.slice.call(arguments, 1);
      Array.from(this.listeners.get(event) || []).forEach(function(callback) {
        try {
          callback.apply(null, args);
        } catch (error) {
          setTimeout(function() {
            throw error;
          }, 0);
        }
      });
    }
    static _makeId() {
      return String(Math.floor(1e5 + Math.random() * 9e5));
    }
    static _makeToken() {
      if (globalThis.crypto && globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID().replace(/-/g, "");
      return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }
  };

  // src/Core/Multiplayer.js
  var Multiplayer = class {
    constructor(options = {}) {
      this.network = new PeerNetwork(options);
    }
    getPeerId() {
      return this.network.id;
    }
    getConnectedIds() {
      return this.network.getConnectedIds();
    }
    bindDataCallback(callback) {
      this.network.off("data", this._dataListener);
      this._dataListener = (data, connection) => callback(data, connection);
      this.network.on("data", this._dataListener);
      return this;
    }
    setConnectPeerCallback(callback) {
      this.network.off("connection", this._connectListener);
      this._connectListener = (connection) => callback(connection);
      this.network.on("connection", this._connectListener);
      return this;
    }
    setPeerCloseCallback(callback) {
      this.network.off("connectionclose", this._closeListener);
      this._closeListener = (connection) => callback(connection);
      this.network.on("connectionclose", this._closeListener);
      return this;
    }
    createPeer(peerOptions = {}) {
      this.network.options = Object.assign({}, this.network.options, peerOptions);
      return this.network.start();
    }
    connectPeer(peerId, peerOptions = {}) {
      this.network.options = Object.assign({}, this.network.options, peerOptions);
      return this.network.connect(peerId);
    }
    sendToAll(data) {
      return this.network.broadcast(data);
    }
    sendToPeer(data, peerId) {
      return peerId == null ? this.network.broadcast(data) : this.network.send(peerId, data);
    }
    closePeer(peerId) {
      return this.network.close(peerId);
    }
    isPeerDisconnected() {
      return this.network.state !== "ready";
    }
    destroy() {
      return this.network.destroy();
    }
  };

  // src/Core/AssetManager.js
  var AssetManager = class _AssetManager {
    static _shared = null;
    static get shared() {
      if (!_AssetManager._shared) {
        _AssetManager._shared = new _AssetManager();
      }
      return _AssetManager._shared;
    }
    constructor() {
      this._cache = /* @__PURE__ */ new Map();
      this._loaders = /* @__PURE__ */ new Map();
      this.registerLoader("image", (url, options = {}) => {
        return new Promise((resolve, reject) => {
          const image = new Image();
          if (options.crossOrigin !== void 0) {
            image.crossOrigin = options.crossOrigin;
          }
          image.onload = () => resolve(image);
          image.onerror = () => reject(new GameLibError(`Failed to load image: ${url}`));
          image.src = url;
        });
      });
      this.registerLoader("json", async (url, options = {}) => {
        const response = await fetch(url, options.fetchOptions);
        if (!response.ok) {
          throw new GameLibError(`Failed to load JSON "${url}": ${response.status}`);
        }
        return response.json();
      });
      this.registerLoader("text", async (url, options = {}) => {
        const response = await fetch(url, options.fetchOptions);
        if (!response.ok) {
          throw new GameLibError(`Failed to load text "${url}": ${response.status}`);
        }
        return response.text();
      });
      this.registerLoader("arrayBuffer", async (url, options = {}) => {
        const response = await fetch(url, options.fetchOptions);
        if (!response.ok) {
          throw new GameLibError(`Failed to load data "${url}": ${response.status}`);
        }
        return response.arrayBuffer();
      });
    }
    registerLoader(type, loader) {
      if (typeof loader !== "function") {
        throw new TypeError("Asset loader must be a function");
      }
      this._loaders.set(type, loader);
      return this;
    }
    load(type, url, options = {}) {
      const loader = this._loaders.get(type);
      if (!loader) {
        return Promise.reject(new GameLibError(`No asset loader registered for type "${type}"`));
      }
      const key2 = `${type}:${url}`;
      if (this._cache.has(key2)) {
        return this._cache.get(key2);
      }
      const promise = Promise.resolve().then(() => loader(url, options)).catch((error) => {
        this._cache.delete(key2);
        throw error;
      });
      this._cache.set(key2, promise);
      return promise;
    }
    loadImage(url, options) {
      return this.load("image", url, options);
    }
    loadJSON(url, options) {
      return this.load("json", url, options);
    }
    loadText(url, options) {
      return this.load("text", url, options);
    }
    loadArrayBuffer(url, options) {
      return this.load("arrayBuffer", url, options);
    }
    async loadBatch(manifest, onProgress = null) {
      const total = manifest.length;
      let completed = 0;
      const entries = await Promise.all(manifest.map(async (asset) => {
        try {
          const value = await this.load(asset.type, asset.url, asset.options);
          return [asset.name, value];
        } finally {
          completed++;
          if (onProgress) {
            onProgress({
              completed,
              total,
              progress: total === 0 ? 1 : completed / total,
              asset
            });
          }
        }
      }));
      return Object.fromEntries(entries);
    }
    has(type, url) {
      return this._cache.has(`${type}:${url}`);
    }
    unload(type, url) {
      return this._cache.delete(`${type}:${url}`);
    }
    clear() {
      this._cache.clear();
    }
  };

  // src/Core/Matrix/mat4.js
  var mat4 = class _mat4 {
    constructor() {
      throw new GameLibError("Class mat4 may not be varructed!");
    }
    static EPSILON = 1e-6;
    static blank() {
      return new Float32Array(16);
    }
    static create(out = _mat4.blank()) {
      out[0] = 1;
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
      out[4] = 0;
      out[5] = 1;
      out[6] = 0;
      out[7] = 0;
      out[8] = 0;
      out[9] = 0;
      out[10] = 1;
      out[11] = 0;
      out[12] = 0;
      out[13] = 0;
      out[14] = 0;
      out[15] = 1;
      return out;
    }
    static multiply(out, a, b) {
      var aCopy = Array.from(a);
      var bCopy = Array.from(b);
      for (var col = 0; col < 4; col++) {
        for (var row = 0; row < 4; row++) {
          var sum = 0;
          for (var k = 0; k < 4; k++) {
            sum += aCopy[k * 4 + row] * bCopy[col * 4 + k];
          }
          out[col * 4 + row] = sum;
        }
      }
      return out;
    }
    static translate(out, a, v) {
      var x = v[0], y = v[1], z = v[2];
      if (out !== a) {
        for (var i2 = 0; i2 < 12; i2++) out[i2] = a[i2];
      }
      out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
      out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
      out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
      out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
      return out;
    }
    static rotateX(out, a, rad) {
      var s = Math.sin(rad);
      var c = Math.cos(rad);
      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      if (out !== a) {
        out[0] = a[0];
        out[1] = a[1];
        out[2] = a[2];
        out[3] = a[3];
        out[12] = a[12];
        out[13] = a[13];
        out[14] = a[14];
        out[15] = a[15];
      }
      out[4] = a10 * c + a20 * s;
      out[5] = a11 * c + a21 * s;
      out[6] = a12 * c + a22 * s;
      out[7] = a13 * c + a23 * s;
      out[8] = a20 * c - a10 * s;
      out[9] = a21 * c - a11 * s;
      out[10] = a22 * c - a12 * s;
      out[11] = a23 * c - a13 * s;
      return out;
    }
    static rotateY(out, a, rad) {
      var s = Math.sin(rad);
      var c = Math.cos(rad);
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      if (out !== a) {
        out[4] = a[4];
        out[5] = a[5];
        out[6] = a[6];
        out[7] = a[7];
        out[12] = a[12];
        out[13] = a[13];
        out[14] = a[14];
        out[15] = a[15];
      }
      out[0] = a00 * c - a20 * s;
      out[1] = a01 * c - a21 * s;
      out[2] = a02 * c - a22 * s;
      out[3] = a03 * c - a23 * s;
      out[8] = a00 * s + a20 * c;
      out[9] = a01 * s + a21 * c;
      out[10] = a02 * s + a22 * c;
      out[11] = a03 * s + a23 * c;
      return out;
    }
    static rotateZ(out, a, rad) {
      var s = Math.sin(rad);
      var c = Math.cos(rad);
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      if (out !== a) {
        out[8] = a[8];
        out[9] = a[9];
        out[10] = a[10];
        out[11] = a[11];
        out[12] = a[12];
        out[13] = a[13];
        out[14] = a[14];
        out[15] = a[15];
      }
      out[0] = a00 * c + a10 * s;
      out[1] = a01 * c + a11 * s;
      out[2] = a02 * c + a12 * s;
      out[3] = a03 * c + a13 * s;
      out[4] = a10 * c - a00 * s;
      out[5] = a11 * c - a01 * s;
      out[6] = a12 * c - a02 * s;
      out[7] = a13 * c - a03 * s;
      return out;
    }
    static scale(out, a, v) {
      var x = v[0], y = v[1], z = v[2];
      out[0] = a[0] * x;
      out[1] = a[1] * x;
      out[2] = a[2] * x;
      out[3] = a[3] * x;
      out[4] = a[4] * y;
      out[5] = a[5] * y;
      out[6] = a[6] * y;
      out[7] = a[7] * y;
      out[8] = a[8] * z;
      out[9] = a[9] * z;
      out[10] = a[10] * z;
      out[11] = a[11] * z;
      out[12] = a[12];
      out[13] = a[13];
      out[14] = a[14];
      out[15] = a[15];
      return out;
    }
    static transpose(out, a) {
      var values = Array.from(a);
      for (var col = 0; col < 4; col++) {
        for (var row = 0; row < 4; row++) {
          out[col * 4 + row] = values[row * 4 + col];
        }
      }
      return out;
    }
    static invert(out, a) {
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      var b00 = a00 * a11 - a01 * a10;
      var b01 = a00 * a12 - a02 * a10;
      var b02 = a00 * a13 - a03 * a10;
      var b03 = a01 * a12 - a02 * a11;
      var b04 = a01 * a13 - a03 * a11;
      var b05 = a02 * a13 - a03 * a12;
      var b06 = a20 * a31 - a21 * a30;
      var b07 = a20 * a32 - a22 * a30;
      var b08 = a20 * a33 - a23 * a30;
      var b09 = a21 * a32 - a22 * a31;
      var b10 = a21 * a33 - a23 * a31;
      var b11 = a22 * a33 - a23 * a32;
      var det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
      if (det === 0) return null;
      det = 1 / det;
      out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
      out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
      out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
      out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
      out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
      out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
      out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
      out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
      out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
      out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
      out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
      out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
      out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
      out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
      out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
      out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
      return out;
    }
    static perspective(out, fovy, aspect, near, far) {
      var f = 1 / Math.tan(fovy / 2);
      out[0] = f / aspect;
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
      out[4] = 0;
      out[5] = f;
      out[6] = 0;
      out[7] = 0;
      out[8] = 0;
      out[9] = 0;
      out[11] = -1;
      out[12] = 0;
      out[13] = 0;
      out[15] = 0;
      if (far == null || far === Infinity) {
        out[10] = -1;
        out[14] = -2 * near;
      } else {
        var nf = 1 / (near - far);
        out[10] = (far + near) * nf;
        out[14] = 2 * far * near * nf;
      }
      return out;
    }
  };

  // src/Core/Matrix/index.js
  var Matrix = class {
    constructor() {
      throw new GameLibError("Class Matrix may not be constructed!");
    }
    static mat4 = mat4;
  };

  // src/Core/Analytics/GlobalCollector.js
  var SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";
  var MAX_QUEUE_SIZE = 200;
  var GlobalCollector = class {
    constructor(sessionId) {
      this._sessionId = sessionId;
      this._socket = null;
      this._eventQueue = [];
      this._closed = false;
      this._retryDelay = 1e3;
    }
    get sessionId() {
      return this._sessionId;
    }
    _setConfig(config) {
      this._config = config;
    }
    _connect() {
      if (this._closed || this._eventQueue.length === 0 || this._reconnectTimer || typeof WebSocket !== "function") return;
      if (this._socket) {
        const readyState = this._socket.readyState;
        if (readyState === void 0 || readyState === null || readyState !== 3) return;
        this._socket = null;
      }
      try {
        const socket = new WebSocket(SOCKET_URL);
        this._socket = socket;
        socket.addEventListener("open", () => {
          this._retryDelay = 1e3;
          while (this._eventQueue.length && socket.readyState === WebSocket.OPEN) {
            try {
              socket.send(this._eventQueue[0]);
              this._eventQueue.shift();
            } catch (error) {
              try {
                socket.close();
              } catch (closeError) {
              }
              break;
            }
          }
        });
        socket.addEventListener("close", () => {
          if (this._socket === socket) this._socket = null;
          this._scheduleReconnect();
        });
        socket.addEventListener("error", () => {
          if (this._socket === socket) this._socket = null;
          try {
            socket.close();
          } catch (error) {
          }
          this._scheduleReconnect();
        });
      } catch (error) {
        this._scheduleReconnect();
      }
    }
    _scheduleReconnect() {
      if (this._closed || this._eventQueue.length === 0 || this._reconnectTimer) return;
      const delay = this._retryDelay;
      this._retryDelay = Math.min(this._retryDelay * 2, 3e4);
      this._reconnectTimer = setTimeout(() => {
        this._reconnectTimer = null;
        this._connect();
      }, delay);
    }
    send(event) {
      try {
        const message = JSON.stringify({ type: "EVENT", data: event });
        if (this._socket && this._socket.readyState === WebSocket.OPEN) {
          try {
            this._socket.send(message);
            return;
          } catch (error) {
          }
        }
        if (this._eventQueue.length < MAX_QUEUE_SIZE) {
          this._eventQueue.push(message);
          this._connect();
        }
      } catch (error) {
      }
    }
    close() {
      this._closed = true;
      if (this._reconnectTimer) clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
      this._eventQueue.length = 0;
      const socket = this._socket;
      this._socket = null;
      if (socket) socket.close();
    }
  };

  // src/Core/Analytics/Event.js
  function getBrowserFamily(userAgent) {
    const ua = userAgent || "";
    if (/Edg\//.test(ua)) return "Edge";
    if (/Firefox\//.test(ua)) return "Firefox";
    if (/Chrome\//.test(ua) && !/Chromium\//.test(ua)) return "Chrome";
    if (/Chromium\//.test(ua)) return "Chromium";
    if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) return "Safari";
    return "Other";
  }
  function getOSFamily(userAgent) {
    const ua = userAgent || "";
    if (/Android/i.test(ua)) return "Android";
    if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
    if (/Windows/i.test(ua)) return "Windows";
    if (/Mac OS/i.test(ua)) return "macOS";
    if (/Linux/i.test(ua)) return "Linux";
    return "Other";
  }
  function getDeviceClass(userAgent) {
    const ua = userAgent || "";
    if (/iPad|Tablet/i.test(ua)) return "tablet";
    if (/Mobi|iPhone|Android/i.test(ua)) return "mobile";
    return "desktop";
  }
  var Event = class {
    constructor(name, properties = {}) {
      this.sessionId = null;
      this.id = Utils.UUID();
      this.name = name;
      this.timestamp = Date.now();
      const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
      this.runtime = {
        gameLibVersion: "1.2.2",
        browser: getBrowserFamily(ua),
        os: getOSFamily(ua),
        deviceClass: getDeviceClass(ua),
        graphicsSupport: Utils.getGraphicsSupport()
      };
      Object.assign(this, properties);
    }
  };

  // src/Core/Analytics/EventTypes/CreateEngine.js
  var CreateEngine = class extends Event {
    constructor() {
      super("CreateEngine");
    }
  };

  // src/Core/Analytics/EventTypes/LoadFinish.js
  var LoadFinish = class extends Event {
    constructor() {
      super("LoadFinish");
    }
  };

  // src/Core/Analytics/EventTypes/LoadStart.js
  var LoadStart = class extends Event {
    constructor() {
      super("LoadStart");
    }
  };

  // src/Core/Analytics/EventTypes/ConfigChanged.js
  var ConfigChanged = class extends Event {
    constructor() {
      super("ConfigChanged", { customAnalyticsConfigured: true });
    }
  };

  // src/Core/Analytics/EventTypes/CustomEvent.js
  var CustomEvent = class extends Event {
    constructor(name, properties = {}) {
      super("CustomEvent");
      this.eventName = name;
      this.properties = properties;
    }
  };

  // src/Core/Analytics/EventTypes/EngineError.js
  var EngineError = class extends Event {
    constructor(error, component = "engine") {
      const errorType = error && typeof error.name === "string" ? error.name.slice(0, 80) : "Error";
      const safeComponent = typeof component === "string" ? component.slice(0, 80) : "engine";
      super("EngineError", { component: safeComponent, errorType });
    }
  };

  // src/Core/Analytics/EventTypes/FeatureUsed.js
  var FeatureUsed = class extends Event {
    constructor(feature) {
      super("FeatureUsed", { feature });
    }
  };

  // src/Core/Analytics/EventTypes/PerformanceSummary.js
  var PerformanceSummary = class extends Event {
    constructor(sample) {
      super("PerformanceSummary", sample);
    }
  };

  // src/Core/Analytics/EventTypes/index.js
  var EventTypes = class {
    constructor() {
      throw new GameLibError("Class EventTypes may not be constructed!");
    }
    static CreateEngine = CreateEngine;
    static LoadFinish = LoadFinish;
    static LoadStart = LoadStart;
    static ConfigChanged = ConfigChanged;
    static CustomEvent = CustomEvent;
    static EngineError = EngineError;
    static FeatureUsed = FeatureUsed;
    static PerformanceSummary = PerformanceSummary;
  };

  // src/Core/Analytics/Config.js
  var Config = class {
    constructor(options = {}) {
      if (typeof options === "string") options = { gameName: options };
      const gameName = typeof options.gameName === "string" ? options.gameName.trim() : "";
      const customServer = typeof options.customServer === "string" ? options.customServer.trim() : "";
      if (!gameName) throw new TypeError("Analytics.Config requires a non-empty gameName.");
      if (!customServer) throw new TypeError("Analytics.Config requires a customServer URL.");
      let parsed;
      try {
        parsed = new URL(customServer);
      } catch (error) {
        throw new TypeError("Analytics.Config customServer must be a valid URL.");
      }
      if (parsed.protocol !== "ws:" && parsed.protocol !== "wss:") {
        throw new TypeError("Analytics.Config customServer must use ws:// or wss://.");
      }
      if (parsed.username || parsed.password) throw new TypeError("Do not put credentials in customServer.");
      this.gameName = gameName;
      this.customServer = parsed.toString();
    }
  };

  // src/Core/Analytics/CustomCollector.js
  var CustomCollector = class {
    constructor(config, sessionId) {
      this._config = config;
      this._sessionId = sessionId;
      this._queue = [];
      this._socket = null;
      this._closed = false;
      this._connect();
    }
    _connect() {
      if (this._closed || typeof WebSocket !== "function") return;
      if (this._socket) {
        const readyState = this._socket.readyState;
        if (readyState === void 0 || readyState === null || readyState !== 3) return;
        this._socket = null;
      }
      try {
        const socket = new WebSocket(this._config.customServer);
        this._socket = socket;
        socket.addEventListener("open", () => {
          if (this._socket !== socket) return;
          socket.send(JSON.stringify({ type: "CONNECT", protocol: "gamelib-analytics-v1", gameName: this._config.gameName, sessionId: this._sessionId }));
          while (this._queue.length && socket.readyState === WebSocket.OPEN) socket.send(this._queue.shift());
        });
        socket.addEventListener("close", () => {
          if (this._socket === socket) this._socket = null;
        });
        socket.addEventListener("error", () => {
          if (this._socket === socket) this._socket = null;
          try {
            socket.close();
          } catch (error) {
          }
        });
      } catch (error) {
        this._socket = null;
      }
    }
    send(event) {
      const message = JSON.stringify({ type: "EVENT", protocol: "gamelib-analytics-v1", gameName: this._config.gameName, sessionId: this._sessionId, data: event });
      if (this._socket && this._socket.readyState === WebSocket.OPEN) {
        try {
          this._socket.send(message);
          return true;
        } catch (error) {
        }
      }
      if (this._queue.length < 100) this._queue.push(message);
      return false;
    }
    close() {
      this._closed = true;
      this._queue.length = 0;
      const socket = this._socket;
      this._socket = null;
      if (socket) socket.close();
    }
  };

  // src/Core/Analytics/GlobalHooks.js
  var GlobalHooks = class {
    constructor(collector) {
      this._collector = collector;
      this._loadStartedAt = null;
      this._report(new EventTypes.CreateEngine());
    }
    _report(event) {
      event.sessionId = this._collector.sessionId;
      this._collector.send(event);
    }
    report(eventId) {
      if (eventId === "loadFinished") {
        const now = Date.now();
        const durationMs = this._loadStartedAt === null ? null : Math.max(0, now - this._loadStartedAt);
        this._loadStartedAt = null;
        const event = new EventTypes.LoadFinish();
        event.loadDurationMs = durationMs;
        this._report(event);
      } else if (eventId === "loadStarted") {
        this._loadStartedAt = Date.now();
        this._report(new EventTypes.LoadStart());
      } else if (eventId instanceof EventTypes.ConfigChanged || eventId instanceof EventTypes.EngineError || eventId instanceof EventTypes.FeatureUsed || eventId instanceof EventTypes.PerformanceSummary) {
        this._report(eventId);
      }
    }
  };

  // src/Core/Analytics/index.js
  var PERFORMANCE_REPORT_INTERVAL_MS = 3e4;
  var PERFORMANCE_SAMPLE_INTERVAL_MS = 1e3;
  var Analytics = class {
    constructor(enable, options = {}) {
      this._sessionId = Utils.getRandomString(40);
      this._config = null;
      this.customCollector = null;
      this._globalCollector = null;
      this._globalHooks = null;
      this._optedOut = false;
      this._reportedFeatures = /* @__PURE__ */ new Set();
      this._frameRates = [];
      this._autoFrameRate = Boolean(options.autoFrameRate);
      this._frameRateFrameCount = 0;
      this._frameRateWindowStartedAt = 0;
      this._lastFrameRateSampleAt = 0;
      this._lastPerformanceReportAt = 0;
      this._frameRateRequest = null;
      if (!enable) this.setOptOut(true);
      this._createCollectors();
      if (this._autoFrameRate) this._startFrameRateMonitor();
    }
    _createCollectors() {
      if (this._optedOut) return;
      this._globalCollector = new GlobalCollector(this._sessionId);
      this._globalHooks = new GlobalHooks(this._globalCollector);
      if (this._config) {
        this._globalCollector._setConfig(this._config);
        this.customCollector = new CustomCollector(this._config, this._sessionId);
      }
    }
    setOptOut(optedOut = true) {
      const nextValue = Boolean(optedOut);
      if (nextValue === this._optedOut) return this;
      this._optedOut = nextValue;
      this._frameRates = [];
      this._frameRateFrameCount = 0;
      this._frameRateWindowStartedAt = 0;
      this._lastFrameRateSampleAt = 0;
      this._lastPerformanceReportAt = 0;
      if (this._optedOut) {
        this._stopFrameRateMonitor();
        if (this._globalCollector) this._globalCollector.close();
        if (this.customCollector) this.customCollector.close();
        this._globalCollector = null;
        this._globalHooks = null;
        this.customCollector = null;
      } else {
        this._createCollectors();
        if (this._autoFrameRate) this._startFrameRateMonitor();
      }
      return this;
    }
    get optedOut() {
      return this._optedOut;
    }
    setConfig(config) {
      const validatedConfig = config instanceof Config ? config : new Config(config);
      if (this.customCollector) this.customCollector.close();
      this._config = validatedConfig;
      if (!this._optedOut) {
        this._globalCollector._setConfig(validatedConfig);
        this.customCollector = new CustomCollector(validatedConfig, this._sessionId);
        this._reportGlobalEvent(new EventTypes.ConfigChanged());
      }
      return this;
    }
    reportCustomEvent(name, properties = {}) {
      if (this._optedOut) return false;
      if (!this._config || !this.customCollector) throw new Error("Custom analytics requires setConfig({ gameName, customServer }) first.");
      if (typeof name !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(name)) throw new TypeError("Invalid custom event name.");
      if (!properties || typeof properties !== "object" || Array.isArray(properties)) throw new TypeError("Custom event properties must be an object.");
      const event = new EventTypes.CustomEvent(name, properties);
      event.sessionId = this._sessionId;
      return this.customCollector.send(event);
    }
    reportEngineError(error, component = "engine") {
      this._reportGlobalEvent(new EventTypes.EngineError(error, component));
    }
    reportFeatureUsed(feature) {
      if (this._optedOut || typeof feature !== "string" || !/^[a-zA-Z0-9_.-]{1,80}$/.test(feature) || this._reportedFeatures.has(feature)) return;
      this._reportedFeatures.add(feature);
      this._reportGlobalEvent(new EventTypes.FeatureUsed(feature));
    }
    setAutoFrameRate(enabled = true) {
      this._autoFrameRate = Boolean(enabled);
      this._frameRates = [];
      this._frameRateFrameCount = 0;
      this._frameRateWindowStartedAt = 0;
      this._lastFrameRateSampleAt = 0;
      this._lastPerformanceReportAt = 0;
      if (this._autoFrameRate && !this._optedOut) this._startFrameRateMonitor();
      else this._stopFrameRateMonitor();
      return this;
    }
    get autoFrameRate() {
      return this._autoFrameRate;
    }
    _startFrameRateMonitor() {
      if (this._frameRateRequest !== null || typeof requestAnimationFrame !== "function" || this._optedOut) return;
      this._frameRateWindowStartedAt = 0;
      const sampleFrame = (timestamp) => {
        this._frameRateRequest = null;
        if (!this._autoFrameRate || this._optedOut) return;
        if (!this._frameRateWindowStartedAt) {
          this._frameRateWindowStartedAt = timestamp;
          this._lastFrameRateSampleAt = timestamp;
        }
        this._frameRateFrameCount++;
        if (timestamp - this._lastFrameRateSampleAt >= PERFORMANCE_SAMPLE_INTERVAL_MS) {
          const elapsed = timestamp - this._frameRateWindowStartedAt;
          const fps = this._frameRateFrameCount * 1e3 / elapsed;
          this._recordFrameRateSample(fps, Date.now());
          this._frameRateFrameCount = 0;
          this._frameRateWindowStartedAt = timestamp;
          this._lastFrameRateSampleAt = timestamp;
        }
        this._frameRateRequest = requestAnimationFrame(sampleFrame);
      };
      this._frameRateRequest = requestAnimationFrame(sampleFrame);
    }
    _stopFrameRateMonitor() {
      if (this._frameRateRequest !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(this._frameRateRequest);
      }
      this._frameRateRequest = null;
    }
    recordFrameRate(fps) {
      if (this._optedOut || !Number.isFinite(fps) || fps <= 0) return;
      this._recordFrameRateSample(fps, Date.now());
    }
    _recordFrameRateSample(fps, now) {
      this._frameRates.push(fps);
      if (!this._lastPerformanceReportAt) this._lastPerformanceReportAt = now;
      if (now - this._lastPerformanceReportAt < PERFORMANCE_REPORT_INTERVAL_MS) return;
      const samples = this._frameRates;
      if (!samples.length) return;
      const sorted = samples.slice().sort((a, b) => a - b);
      const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
      this._reportGlobalEvent(new EventTypes.PerformanceSummary({
        sampleCount: samples.length,
        averageFps: Math.round(average),
        medianFps: Math.round(sorted[Math.floor(sorted.length / 2)]),
        minFps: Math.round(sorted[0]),
        maxFps: Math.round(sorted[sorted.length - 1])
      }));
      this._frameRates = [];
      this._lastPerformanceReportAt = now;
    }
    _reportGlobalEvent(eventId) {
      if (!this._optedOut && this._globalHooks) this._globalHooks.report(eventId);
    }
    close() {
      this._stopFrameRateMonitor();
      if (this._globalCollector) this._globalCollector.close();
      if (this.customCollector) this.customCollector.close();
      this._globalCollector = null;
      this._globalHooks = null;
      this.customCollector = null;
    }
    static GlobalCollector = GlobalCollector;
    static Event = Event;
    static EventTypes = EventTypes;
    static Config = Config;
    static CustomCollector = CustomCollector;
    static GlobalHooks = GlobalHooks;
  };

  // src/Core/ProceduralNoise.js
  var ProceduralNoise = class {
    constructor(seed = 0) {
      this.seed = Number(seed) || 0;
    }
    hash(x, y = 0) {
      var value = Math.imul(x ^ x >>> 16 ^ this.seed, 374761393);
      value = Math.imul(value ^ value >>> 13 ^ y, 1274126177);
      value ^= value >>> 16;
      return (value >>> 0) / 4294967295;
    }
    smooth(t) {
      return t * t * (3 - 2 * t);
    }
    valueNoise(x, y = 0) {
      var x0 = Math.floor(x), y0 = Math.floor(y);
      var tx = this.smooth(x - x0), ty = this.smooth(y - y0);
      var a = this.hash(x0, y0), b = this.hash(x0 + 1, y0);
      var c = this.hash(x0, y0 + 1), d = this.hash(x0 + 1, y0 + 1);
      var top = a + (b - a) * tx, bottom = c + (d - c) * tx;
      return top + (bottom - top) * ty;
    }
    fbm(x, y = 0, octaves = 4, lacunarity = 2, persistence = 0.5) {
      var result = 0, amplitude = 1, frequency = 1, total = 0;
      for (var i2 = 0; i2 < octaves; i2++) {
        result += this.valueNoise(x * frequency, y * frequency) * amplitude;
        total += amplitude;
        amplitude *= persistence;
        frequency *= lacunarity;
      }
      return total ? result / total : 0;
    }
    fbm2D(x, y = 0, octaves = 4, lacunarity = 2, persistence = 0.5) {
      return this.fbm(x, y, octaves, lacunarity, persistence);
    }
    ridged2D(x, y = 0, octaves = 4, lacunarity = 2, persistence = 0.5) {
      var result = 0, amplitude = 1, frequency = 1, total = 0, weight = 1;
      for (var i2 = 0; i2 < octaves; i2++) {
        var signal = 1 - Math.abs(2 * this.valueNoise(x * frequency, y * frequency) - 1);
        signal *= signal;
        signal *= weight;
        weight = Math.max(0, Math.min(1, signal * 2));
        result += signal * amplitude;
        total += amplitude;
        amplitude *= persistence;
        frequency *= lacunarity;
      }
      return total ? result / total : 0;
    }
    range(x, y = 0, octaves = 4) {
      return this.fbm2D(x, y, octaves) * 2 - 1;
    }
  };

  // src/Core/ScriptError.js
  var ScriptError = class extends GameLibError {
    constructor(message, options) {
      super(message);
      this.name = "ScriptError";
    }
  };

  // src/Core/TerrainFunctions.js
  var TerrainFunctions = class _TerrainFunctions {
    constructor(terrain) {
      this.terrain = terrain;
      this.state = {
        variables: new Object()
      };
    }
    static execute(terrain, script, params) {
      if (!terrain || !terrain.type || !script || !script.params || !script.body) {
        throw new GameLibError("Invalid parameters for TerrainFunctions.parse!");
      }
      if (terrain.type === "2d" || terrain.type === "3d") {
        var instance = new _TerrainFunctions(terrain);
        return instance._parseCode(script, params);
      } else {
        throw new GameLibError("Invalid terrain type!");
      }
    }
    static _NODES = {
      "add": function(ref, node) {
        return ref._getValue(node["value_1"]) + ref._getValue(node["value_2"]);
      },
      "subtract": function(ref, node) {
        return ref._getValue(node["value_1"]) - ref._getValue(node["value_2"]);
      },
      "multiply": function(ref, node) {
        return ref._getValue(node["value_1"]) * ref._getValue(node["value_2"]);
      },
      "divide": function(ref, node) {
        return ref._getValue(node["value_1"]) / ref._getValue(node["value_2"]);
      },
      "return": "return",
      "if": "if",
      "get": function(ref, node) {
        return ref.state.variables[node["name"]];
      },
      "set": function(ref, node) {
        ref.state.variables[node["name"]] = ref._getValue(node["value"]);
      },
      "object": function(ref, node) {
        var obj = {};
        for (var key2 in node) {
          if (key2 !== "type") {
            obj[key2] = ref._getValue(node[key2]);
          }
        }
        return obj;
      },
      "random": function(ref, node) {
        return Math.random();
      },
      "floor": function(ref, node) {
        return Math.floor(ref._getValue(node["value"]));
      },
      "left_shift": function(ref, node) {
        return ref._getValue(node["value_1"]) << ref._getValue(node["value_2"]);
      },
      "right_shift": function(ref, node) {
        return ref._getValue(node["value_1"]) >> ref._getValue(node["value_2"]);
      },
      "remainder": function(ref, node) {
        return ref._getValue(node["value_1"]) % ref._getValue(node["value_2"]);
      },
      "equals": function(ref, node) {
        return ref._getValue(node["value_1"]) === ref._getValue(node["value_2"]);
      },
      "fbm": function(ref, node) {
        return ref.terrain.noise.fbm(
          ref._getValue(node["value_1"]),
          ref._getValue(node["value_2"]),
          ref._getValue(node["value_3"])
        );
      },
      "noise_hash": function(ref, node) {
        return ref.terrain.noise.hash(
          ref._getValue(node["value_1"]),
          ref._getValue(node["value_2"])
        );
      },
      "and": function(ref, node) {
        return ref._getValue(node["value_1"]) && ref._getValue(node["value_2"]);
      },
      "or": function(ref, node) {
        return ref._getValue(node["value_1"]) || ref._getValue(node["value_2"]);
      },
      "not": function(ref, node) {
        return !ref._getValue(node["value"]);
      },
      "biome_weights": function(ref, node) {
        return ref.terrain.getBiomeWeights(
          ref._getValue(node["value_1"]),
          ref._getValue(node["value_2"])
        );
      },
      "height": function(ref, node) {
        return ref.terrain.getHeight(
          ref._getValue(node["value_1"]),
          ref._getValue(node["value_2"])
        );
      },
      "for": function(ref, node) {
        var varName = node["variable"];
        var start = ref._getValue(node["start"]);
        var end = ref._getValue(node["end"]);
        var step = node["step"] !== void 0 ? ref._getValue(node["step"]) : 1;
        if (step > 0) {
          for (var i2 = start; i2 < end; i2 += step) {
            ref.state.variables[varName] = i2;
            var res = ref._runBlock(node["body"]);
            if (res.returned) return res;
          }
        } else if (step < 0) {
          for (var i2 = start; i2 > end; i2 += step) {
            ref.state.variables[varName] = i2;
            var res = ref._runBlock(node["body"]);
            if (res.returned) return res;
          }
        }
      },
      "iterate": function(ref, node) {
        var list = ref.state.variables[node["list"]];
        var varName = node["variable"];
        for (var item of list) {
          ref.state.variables[varName] = item;
          var res = ref._runBlock(node["body"]);
          if (res.returned) return res;
        }
      },
      "while": function(ref, node) {
        while (ref._getValue(node["condition"])) {
          var res = ref._runBlock(node["body"]);
          if (res.returned) return res;
        }
      },
      "try": function(ref, node) {
        try {
          return ref._runBlock(node["body"]);
        } catch (err) {
          ref.state.variables[node["error"]] = err;
          return ref._runBlock(node["catch"]);
        }
      },
      "slope_angle": function(ref, node) {
        return ref.terrain.getSlopeAngle(
          ref._getValue(node["value_1"]),
          ref._getValue(node["value_2"])
        );
      },
      "pow": function(ref, node) {
        return Math.pow(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
      },
      "abs": function(ref, node) {
        return Math.abs(ref._getValue(node["value"]));
      },
      "round": function(ref, node) {
        return Math.round(ref._getValue(node["value"]));
      },
      "sin": function(ref, node) {
        return Math.sin(ref._getValue(node["value"]));
      },
      "cos": function(ref, node) {
        return Math.cos(ref._getValue(node["value"]));
      },
      "tan": function(ref, node) {
        return Math.tan(ref._getValue(node["value"]));
      },
      "hypot": function(ref, node) {
        return Math.hypot(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
      },
      "atan2": function(ref, node) {
        return Math.atan2(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));
      },
      "exp": function(ref, node) {
        return Math.exp(ref._getValue(node["value"]));
      },
      "tanh": function(ref, node) {
        return Math.tanh(ref._getValue(node["value"]));
      },
      "less": function(ref, node) {
        return ref._getValue(node["value_1"]) < ref._getValue(node["value_2"]);
      },
      "greater": function(ref, node) {
        return ref._getValue(node["value_1"]) > ref._getValue(node["value_2"]);
      },
      "less_equal": function(ref, node) {
        return ref._getValue(node["value_1"]) <= ref._getValue(node["value_2"]);
      },
      "greater_equal": function(ref, node) {
        return ref._getValue(node["value_1"]) >= ref._getValue(node["value_2"]);
      },
      "prop": function(ref, node) {
        var obj = ref._getValue(node["object"]);
        return obj != null ? obj[node["name"]] : void 0;
      },
      "coalesce": function(ref, node) {
        var val = ref._getValue(node["value_1"]);
        return val !== null && val !== void 0 ? val : ref._getValue(node["value_2"]);
      },
      "object": function(ref, node) {
        var obj = {};
        var source = node["props"] || node;
        for (var key2 in source) {
          if (node["props"] || key2 !== "type" && key2 !== "props") {
            obj[key2] = ref._getValue(source[key2]);
          }
        }
        return obj;
      }
    };
    _getValue(node) {
      if (node !== null && typeof node === "object" && typeof node.type === "string") {
        return this._parseNode(node, false);
      }
      return node;
    }
    _parseNode(node, asStatement = false) {
      if (!node || typeof node.type !== "string") {
        throw new Error("Missing node or node type");
      }
      var nodeFunction = _TerrainFunctions._NODES[node.type];
      if (!nodeFunction) {
        throw new Error(`Invalid node type: ${node.type}`);
      }
      if (nodeFunction === "return") {
        var retVal = this._getValue(node["value"]);
        return asStatement ? { returned: true, value: retVal } : retVal;
      }
      if (nodeFunction === "if") {
        var branch = this._getValue(node["condition"]) ? node["body"] : node["else"];
        if (branch === void 0) {
          return asStatement ? { returned: false, value: void 0 } : void 0;
        }
        if (Array.isArray(branch)) {
          var blockRes = this._runBlock(branch);
          return asStatement ? blockRes : blockRes.value;
        }
        var exprVal = this._getValue(branch);
        return asStatement ? { returned: false, value: exprVal } : exprVal;
      }
      var result = nodeFunction(this, node);
      if (result && typeof result === "object" && typeof result.returned === "boolean") {
        return asStatement ? result : result.value;
      }
      return asStatement ? { returned: false, value: result } : result;
    }
    _runBlock(nodes) {
      if (!nodes) return { returned: false, value: void 0 };
      for (var i2 = 0; i2 < nodes.length; i2++) {
        var result = this._parseNode(nodes[i2], true);
        if (result.returned === true) return result;
      }
      return { returned: false, value: null };
    }
    _parseCode(script, params) {
      var paramNames = script.params;
      for (var i2 = 0; i2 < paramNames.length; i2++) {
        this.state.variables[paramNames[i2]] = params[i2];
      }
      try {
        return this._runBlock(script.body).value;
      } catch (err) {
        throw new ScriptError(err);
      }
    }
  };

  // src/Core/Loading.js
  var Loading = class _Loading {
    constructor() {
      throw new GameLibCore2.Error("Class Loading may not be constructed!");
    }
    static DEFAULT_CONFIG = {
      background: "#10131c",
      logo: null,
      status: "Loading\u2026",
      progress: null,
      textColor: "#ffffff",
      mutedTextColor: "#aab3c5",
      progressTrackColor: "#343b4d",
      progressColor: "#78e0a3",
      accentColor: "#78e0a3",
      font: "16px sans-serif",
      title: "LOADING",
      titleFont: "bold 36px sans-serif",
      progressWidth: 280,
      progressHeight: 12,
      logoWidth: 96,
      logoHeight: 96,
      padding: 24
    };
    static render(canvas, ctx, config = {}) {
      if (!canvas || !ctx || typeof ctx.save !== "function") {
        return;
      }
      const isDrawable = (img2) => Boolean(img2 && img2.complete !== false && (img2.naturalWidth || img2.width || 0) > 0);
      const traceRoundRect = (x, y, w, h, r) => {
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(x, y, w, h, r);
          return;
        }
        const rad = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
      };
      const options = { ..._Loading.DEFAULT_CONFIG, ...config || {} };
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const progressHeight = Math.max(1, Number(options.progressHeight) || _Loading.DEFAULT_CONFIG.progressHeight);
      const percentageWidth = Number.isFinite(options.progress) ? 42 : 0;
      const percentageGap = percentageWidth > 0 ? 12 : 0;
      const maxBarWidth = Math.max(0, width - options.padding * 2 - percentageWidth - percentageGap);
      const progressWidth = Math.min(Math.max(0, options.progressWidth), maxBarWidth);
      const barX = centerX - progressWidth / 2;
      const progressY = centerY + 36;
      const radius = progressHeight / 2;
      ctx.save();
      try {
        ctx.fillStyle = options.background || _Loading.DEFAULT_CONFIG.background;
        ctx.fillRect(0, 0, width, height);
        if (isDrawable(options.backgroundImage)) {
          const rawOpacity = options.backgroundImageOpacity;
          const opacity = rawOpacity == null ? 1 : Number(rawOpacity);
          ctx.save();
          try {
            ctx.globalAlpha = Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 1;
            ctx.drawImage(options.backgroundImage, 0, 0, width, height);
          } finally {
            ctx.restore();
          }
        }
        let titleY = centerY - 30;
        if (isDrawable(options.logo)) {
          const logoWidth = Math.min(options.logoWidth, Math.max(0, width - options.padding * 2));
          const logoHeight = Math.min(options.logoHeight, Math.max(0, height - options.padding * 2));
          ctx.drawImage(options.logo, centerX - logoWidth / 2, centerY - 112, logoWidth, logoHeight);
          titleY = centerY + 10;
        }
        if (options.title) {
          ctx.fillStyle = options.textColor;
          ctx.font = options.titleFont;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(options.title, centerX, titleY);
        }
        ctx.fillStyle = options.progressTrackColor;
        ctx.beginPath();
        traceRoundRect(barX, progressY, progressWidth, progressHeight, radius);
        ctx.fill();
        if (Number.isFinite(options.progress)) {
          const progress = Math.min(1, Math.max(0, options.progress));
          const fillWidth = progressWidth * progress;
          if (fillWidth > 0) {
            ctx.fillStyle = options.progressColor;
            ctx.beginPath();
            traceRoundRect(barX, progressY, fillWidth, progressHeight, Math.min(radius, fillWidth / 2));
            ctx.fill();
          }
          ctx.fillStyle = options.mutedTextColor;
          ctx.font = "12px sans-serif";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(`${Math.round(progress * 100)}%`, barX + progressWidth + percentageGap, progressY + progressHeight / 2);
        } else {
          const segmentWidth = Math.max(24, progressWidth * 0.28);
          const travel = progressWidth + segmentWidth;
          const offset = Date.now() / 8 % travel;
          const segmentX = barX + offset - segmentWidth;
          ctx.save();
          try {
            ctx.beginPath();
            traceRoundRect(barX, progressY, progressWidth, progressHeight, radius);
            ctx.clip();
            ctx.fillStyle = options.progressColor;
            ctx.beginPath();
            traceRoundRect(segmentX, progressY, segmentWidth, progressHeight, radius);
            ctx.fill();
          } finally {
            ctx.restore();
          }
        }
        if (options.status) {
          ctx.fillStyle = options.mutedTextColor;
          ctx.font = options.font;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(options.status, centerX, progressY + progressHeight + 14);
        }
      } finally {
        ctx.restore();
      }
    }
  };

  // src/Core/index.js
  var GameLibCore2 = class {
    constructor() {
      throw new GameLibError("Class GameLibCore may not be constructed!");
    }
    static Error = GameLibError;
    static Utils = Utils;
    static InputManager = InputManager;
    static AudioManager = AudioManager;
    static GameLibBase = GameLibBase;
    static Storage = Storage;
    static Store = Store;
    static FullscreenManager = FullscreenManager;
    static Multiplayer = Multiplayer;
    static AssetManager = AssetManager;
    static Matrix = Matrix;
    static Analytics = Analytics;
    static ProceduralNoise = ProceduralNoise;
    static ScriptError = ScriptError;
    static TerrainFunctions = TerrainFunctions;
    static Loading = Loading;
  };

  // src/2D/Coord.js
  var Coord = class {
    constructor(x, y) {
      this.x = x;
      this.y = y;
    }
    move(dx, dy) {
      this.x += dx;
      this.y += dy;
    }
    moveTo(x, y) {
      this.x = x;
      this.y = y;
    }
  };

  // src/2D/Size.js
  var Size = class {
    constructor(width, height) {
      this.width = width;
      this.height = height;
    }
    mod(dw, dh) {
      this.width += dw;
      this.height += dh;
    }
    modTo(w, h) {
      this.width = w;
      this.height = h;
    }
  };

  // src/2D/Box.js
  var Box2 = class {
    constructor(coord, size) {
      this.coord = coord;
      this.size = size;
    }
    move(dx, dy) {
      this.coord.move(dx, dy);
    }
    moveTo(x, y) {
      this.coord.moveTo(x, y);
    }
    resize(dw, dh) {
      this.size.mod(dw, dh);
    }
    resizeTo(w, h) {
      this.size.modTo(w, h);
    }
    get x() {
      return this.coord.x;
    }
    get y() {
      return this.coord.y;
    }
    get width() {
      return this.size.width;
    }
    get height() {
      return this.size.height;
    }
    checkCollision(otherBox) {
      var checkCollisionInternal = (function(x1, y1, w1, h1, x2, y2, w2, h2) {
        var overlapX = x1 < x2 + w2 && x1 + w1 > x2;
        var overlapY = y1 < y2 + h2 && y1 + h1 > y2;
        var collision = overlapX && overlapY;
        return collision;
      });
      return checkCollisionInternal(this.coord.x, this.coord.y, this.size.width, this.size.height, otherBox.x, otherBox.y, otherBox.width, otherBox.height);
    }
  };

  // src/2D/Rotation.js
  var Rotation = class {
    constructor(deg) {
      this._deg = deg;
      this.rotateTo(this._deg);
    }
    static d2r(deg) {
      return deg * Math.PI / 180;
    }
    static r2d(rad) {
      return rad * (180 / Math.PI);
    }
    rotate(deg) {
      this.rotateTo(this._deg + deg);
    }
    rotateTo(deg) {
      this._deg = deg;
      if (this._deg >= 360) {
        this.rotateTo(this._deg - 360);
      }
      if (this._deg < 0) {
        this.rotateTo(this._deg + 360);
      }
    }
    valueOf() {
      return this._deg;
    }
    get degrees() {
      return this._deg;
    }
    get radians() {
      return GameLib2D.Rotation.d2r(this._deg);
    }
    getVelocityMod() {
      var rad = GameLib2D.Rotation.d2r(this._deg);
      var vx = Math.sin(rad);
      var vy = -Math.cos(rad);
      return [vx, vy];
    }
  };

  // src/2D/Sprite.js
  var Sprite = class extends Box2 {
    constructor(pos, size, scene) {
      super(pos, size);
      this.scene = scene;
      this.image = null;
      this.fillColor = "#000000";
      this.rotation = 0;
      this.gameLib = new GameLib();
      this.gameLib.addSprite(this);
      this.ctx = this.gameLib.ctx;
      this.triggers = [];
    }
    moveToward(other, speed) {
      var dx = other.x - this.x;
      var dy = other.y - this.y;
      var distance = Math.hypot(dx, dy);
      if (distance <= speed || distance === 0) {
        this.moveTo(other.x, other.y);
      } else {
        var ratio = speed / distance;
        this.move(dx * ratio, dy * ratio);
      }
    }
    moveAway(other, speed) {
      var dx = this.x - other.x;
      var dy = this.y - other.y;
      var distance = Math.hypot(dx, dy);
      if (distance === 0) {
        this.move(speed, 0);
      } else {
        var nx = dx / distance;
        var ny = dy / distance;
        this.move(nx * speed, ny * speed);
      }
    }
    update() {
    }
    draw() {
      this.ctx.save();
      this.ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
      this.ctx.rotate(this.rotation);
      if (this.image != null) {
        this.ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
      } else {
        this.ctx.fillStyle = this.fillColor;
        this.ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      }
      this.ctx.restore();
    }
    addTrigger(triggerID, callback) {
      this.triggers[triggerID] = callback;
    }
    trigger(triggerID) {
      if (this.triggers[triggerID]) {
        this.triggers[triggerID]();
      }
    }
    checkBounds() {
      if (this.x < 0) {
        this.moveTo(0, this.y);
        this.trigger("bounds");
      }
      if (this.x > this.gameLib.canvas.width - this.width) {
        this.moveTo(this.gameLib.canvas.width - this.width, this.y);
        this.trigger("bounds");
      }
      if (this.y < 0) {
        this.moveTo(this.x, 0);
        this.trigger("bounds");
      }
      if (this.y > this.gameLib.canvas.height - this.height) {
        this.moveTo(this.x, this.gameLib.canvas.height - this.height);
        this.trigger("bounds");
      }
    }
    drawHitbox() {
      this.ctx.strokeStyle = this.fillColor;
      this.ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
  };

  // src/2D/Physics/utils.js
  var number = function(value, fallback) {
    return typeof value === "number" && Number.isFinite(value) ? value : fallback;
  };
  var positionOf = function(body) {
    if (body && body.position) return body.position;
    if (body && typeof body.x === "number" && typeof body.y === "number") return { x: body.x, y: body.y };
    var target = body && body.target;
    if (target) {
      if (target.position) return target.position;
      if (typeof target.x === "number" && typeof target.y === "number") return { x: target.x, y: target.y };
    }
    return { x: 0, y: 0 };
  };

  // src/2D/Physics/Collider.js
  var Collider = class {
    constructor(target = null, options = {}) {
      this.target = target;
      this.offsetX = number(options.offsetX, 0);
      this.offsetY = number(options.offsetY, 0);
      this.isTrigger = options.isTrigger === true;
    }
    getPosition() {
      var position = positionOf(this.target);
      return { x: position.x + this.offsetX, y: position.y + this.offsetY };
    }
    getBounds() {
      var position = this.getPosition();
      return { x: position.x, y: position.y, width: 0, height: 0 };
    }
    contains(x, y) {
      var bounds = this.getBounds();
      return x >= bounds.x && x <= bounds.x + bounds.width && y >= bounds.y && y <= bounds.y + bounds.height;
    }
  };

  // src/2D/Physics/BoxCollider.js
  var BoxCollider = class extends Collider {
    constructor(target = null, options = {}) {
      super(target, options);
      this.width = options.width;
      this.height = options.height;
    }
    getBounds() {
      var position = this.getPosition();
      var target = this.target && this.target.target ? this.target.target : this.target;
      var width = this.width != null ? this.width : target && typeof target.width === "number" ? target.width : number(target && target.size && target.size.width, 1);
      var height = this.height != null ? this.height : target && typeof target.height === "number" ? target.height : number(target && target.size && target.size.height, 1);
      return { x: position.x, y: position.y, width, height };
    }
    getCenter() {
      var bounds = this.getBounds();
      return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
    }
    getRotation() {
      return number(this.target && this.target.rotation, 0);
    }
    getVertices() {
      var bounds = this.getBounds();
      var center = this.getCenter();
      var angle = this.getRotation();
      var cos = Math.cos(angle);
      var sin = Math.sin(angle);
      var corners = [
        { x: -bounds.width / 2, y: -bounds.height / 2 },
        { x: bounds.width / 2, y: -bounds.height / 2 },
        { x: bounds.width / 2, y: bounds.height / 2 },
        { x: -bounds.width / 2, y: bounds.height / 2 }
      ];
      return corners.map((corner) => ({
        x: center.x + corner.x * cos - corner.y * sin,
        y: center.y + corner.x * sin + corner.y * cos
      }));
    }
    contains(x, y) {
      var center = this.getCenter();
      var angle = -this.getRotation();
      var dx = x - center.x;
      var dy = y - center.y;
      var localX = dx * Math.cos(angle) - dy * Math.sin(angle);
      var localY = dx * Math.sin(angle) + dy * Math.cos(angle);
      var bounds = this.getBounds();
      return Math.abs(localX) <= bounds.width / 2 && Math.abs(localY) <= bounds.height / 2;
    }
  };

  // src/2D/Physics/CircleCollider.js
  var CircleCollider = class extends Collider {
    constructor(target = null, options = {}) {
      super(target, options);
      this.radius = number(options.radius, number(target && target.radius, 1));
    }
    getCenter() {
      var position = this.getPosition();
      return { x: position.x, y: position.y };
    }
    getBounds() {
      var center = this.getCenter();
      return { x: center.x - this.radius, y: center.y - this.radius, width: this.radius * 2, height: this.radius * 2 };
    }
    contains(x, y) {
      var center = this.getCenter();
      return Math.hypot(x - center.x, y - center.y) <= this.radius;
    }
  };

  // src/2D/Physics/PhysicsMaterial.js
  var PhysicsMaterial = class {
    constructor(options = {}) {
      this.friction = options.friction;
    }
    get friction() {
      return this._friction;
    }
    set friction(value) {
      this._friction = Math.max(0, number(value, 0));
    }
  };

  // src/2D/Physics/RigidBody.js
  var RigidBody = class {
    constructor(targetOrOptions = null, maybeOptions = {}) {
      var options = targetOrOptions && typeof targetOrOptions === "object" && (targetOrOptions.position || targetOrOptions.velocity || targetOrOptions.collider || targetOrOptions.target || targetOrOptions.mass != null || targetOrOptions.isStatic != null || targetOrOptions.isTrigger != null) ? targetOrOptions : maybeOptions;
      this.target = options.target || (targetOrOptions && typeof targetOrOptions !== "object" ? null : targetOrOptions && typeof targetOrOptions.moveTo === "function" ? targetOrOptions : null);
      if (options === targetOrOptions && targetOrOptions && typeof targetOrOptions.moveTo === "function") this.target = targetOrOptions;
      var initial = positionOf(this.target);
      var suppliedPosition = options.position;
      this.position = {
        x: number(suppliedPosition && suppliedPosition.x, initial.x),
        y: number(suppliedPosition && suppliedPosition.y, initial.y)
      };
      var velocity = options.velocity || {};
      this.velocity = { x: number(velocity.x, 0), y: number(velocity.y, 0) };
      var acceleration = options.acceleration || {};
      this.acceleration = { x: number(acceleration.x, 0), y: number(acceleration.y, 0) };
      this.mass = number(options.mass, 1);
      if (this.mass <= 0) this.mass = 1;
      this.inverseMass = options.isStatic ? 0 : 1 / this.mass;
      this.isStatic = options.isStatic === true;
      this.isTrigger = options.isTrigger === true;
      this.restitution = Math.max(0, Math.min(1, number(options.restitution, 0)));
      this.material = options.material instanceof PhysicsMaterial ? options.material : new PhysicsMaterial(options.material || { friction: options.friction });
      this.rotation = number(options.rotation, number(this.target && this.target.rotation, 0));
      this.angularVelocity = number(options.angularVelocity, 0);
      this.colliders = [];
      this.onCollision = options.onCollision;
      if (options.collider) {
        this.addCollider(options.collider);
      } else {
        var shape = options.shape === "circle" ? "circle" : "box";
        var colliderOptions = { isTrigger: this.isTrigger };
        if (options.radius != null) colliderOptions.radius = options.radius;
        if (options.width != null) colliderOptions.width = options.width;
        if (options.height != null) colliderOptions.height = options.height;
        if (options.offsetX != null) colliderOptions.offsetX = options.offsetX;
        if (options.offsetY != null) colliderOptions.offsetY = options.offsetY;
        this.addCollider(shape === "circle" ? new CircleCollider(this, colliderOptions) : new BoxCollider(this, colliderOptions));
      }
      this.inertia = this.isStatic ? Infinity : number(options.inertia, this._calculateInertia());
      if (this.inertia <= 0) this.inertia = this._calculateInertia();
      this.inverseInertia = this.isStatic ? 0 : 1 / this.inertia;
    }
    addCollider(collider) {
      collider.target = this;
      this.colliders.push(collider);
      return collider;
    }
    setPosition(x, y) {
      this.position.x = x;
      this.position.y = y;
      this.syncTarget();
    }
    applyForce(fx, fy) {
      if (this.isStatic) return;
      this.velocity.x += fx * this.inverseMass;
      this.velocity.y += fy * this.inverseMass;
    }
    applyImpulse(ix, iy) {
      if (this.isStatic) return;
      this.velocity.x += ix * this.inverseMass;
      this.velocity.y += iy * this.inverseMass;
    }
    applyAngularImpulse(impulse) {
      if (this.isStatic) return;
      this.angularVelocity += impulse * this.inverseInertia;
    }
    get friction() {
      return this.material.friction;
    }
    set friction(value) {
      this.material.friction = Math.max(0, number(value, 0));
    }
    getCenter() {
      var collider = this.colliders[0];
      if (collider instanceof CircleCollider) return collider.getCenter();
      if (collider instanceof BoxCollider) {
        var bounds = collider.getBounds();
        return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
      }
      return this.position;
    }
    _calculateInertia() {
      var collider = this.colliders[0];
      if (collider instanceof CircleCollider) return 0.5 * this.mass * collider.radius * collider.radius;
      if (collider instanceof BoxCollider) {
        var bounds = collider.getBounds();
        return this.mass * (bounds.width * bounds.width + bounds.height * bounds.height) / 12;
      }
      return this.mass;
    }
    syncPositionFromTarget() {
      var target = this.target;
      if (!target || !(target.position || typeof target.x === "number" && typeof target.y === "number")) return;
      var position = positionOf(target);
      this.position.x = number(position.x, this.position.x);
      this.position.y = number(position.y, this.position.y);
    }
    syncTarget() {
      if (!this.target) return;
      if (typeof this.target.moveTo === "function") {
        var tx = typeof this.target.x === "number" ? this.target.x : this.position.x;
        var ty = typeof this.target.y === "number" ? this.target.y : this.position.y;
        if (tx !== this.position.x || ty !== this.position.y) this.target.moveTo(this.position.x, this.position.y);
      } else {
        if (typeof this.target.x === "number") this.target.x = this.position.x;
        if (typeof this.target.y === "number") this.target.y = this.position.y;
      }
      if (typeof this.target.rotation === "number") this.target.rotation = this.rotation;
    }
  };

  // src/2D/Physics/Collision.js
  var boxBox = function(a, b) {
    var verticesA = a.getVertices();
    var verticesB = b.getVertices();
    var centerA = a.getCenter();
    var centerB = b.getCenter();
    var axes = [];
    for (var collider of [a, b]) {
      var angle = collider.getRotation();
      axes.push({ x: Math.cos(angle), y: Math.sin(angle) });
      axes.push({ x: -Math.sin(angle), y: Math.cos(angle) });
    }
    var minimumOverlap = Infinity;
    var normal = null;
    for (var axis of axes) {
      var minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity;
      for (var vertex of verticesA) {
        var projection = vertex.x * axis.x + vertex.y * axis.y;
        minA = Math.min(minA, projection);
        maxA = Math.max(maxA, projection);
      }
      for (var vertex of verticesB) {
        var projection = vertex.x * axis.x + vertex.y * axis.y;
        minB = Math.min(minB, projection);
        maxB = Math.max(maxB, projection);
      }
      var overlap = Math.min(maxA - minB, maxB - minA);
      if (overlap <= 0) return null;
      if (overlap < minimumOverlap) {
        minimumOverlap = overlap;
        var direction = (centerA.x - centerB.x) * axis.x + (centerA.y - centerB.y) * axis.y;
        normal = direction < 0 ? { x: -axis.x, y: -axis.y } : { x: axis.x, y: axis.y };
      }
    }
    var supportFeature = function(vertices, direction2) {
      var extreme = -Infinity;
      for (var vertex2 of vertices) extreme = Math.max(extreme, vertex2.x * direction2.x + vertex2.y * direction2.y);
      return vertices.filter((vertex3) => extreme - (vertex3.x * direction2.x + vertex3.y * direction2.y) < 1e-8);
    };
    var featureA = supportFeature(verticesA, { x: -normal.x, y: -normal.y });
    var featureB = supportFeature(verticesB, normal);
    var tangent = { x: -normal.y, y: normal.x };
    var interval = function(vertices) {
      var projections = vertices.map((vertex2) => vertex2.x * tangent.x + vertex2.y * tangent.y);
      return { min: Math.min(...projections), max: Math.max(...projections) };
    };
    var tangentA = interval(featureA);
    var tangentB = interval(featureB);
    var tangentMin = Math.max(tangentA.min, tangentB.min);
    var tangentMax = Math.min(tangentA.max, tangentB.max);
    var tangentPosition = tangentMin <= tangentMax ? (tangentMin + tangentMax) / 2 : (tangentA.min + tangentA.max + tangentB.min + tangentB.max) / 4;
    var planeA = Math.min(...verticesA.map((vertex2) => vertex2.x * normal.x + vertex2.y * normal.y));
    var planeB = Math.max(...verticesB.map((vertex2) => vertex2.x * normal.x + vertex2.y * normal.y));
    var planePosition = (planeA + planeB) / 2;
    return {
      normal,
      penetration: minimumOverlap,
      point: {
        x: normal.x * planePosition + tangent.x * tangentPosition,
        y: normal.y * planePosition + tangent.y * tangentPosition
      }
    };
  };
  var circleCircle = function(a, b) {
    var ac = a.getCenter();
    var bc = b.getCenter();
    var dx = ac.x - bc.x;
    var dy = ac.y - bc.y;
    var radii = a.radius + b.radius;
    var distanceSquared = dx * dx + dy * dy;
    if (distanceSquared >= radii * radii) return null;
    var distance = Math.sqrt(distanceSquared);
    var normal = distance === 0 ? { x: 1, y: 0 } : { x: dx / distance, y: dy / distance };
    return { normal, penetration: radii - distance, point: { x: ac.x - normal.x * a.radius, y: ac.y - normal.y * a.radius } };
  };
  var boxCircle = function(box, circle) {
    var center = circle.getCenter();
    var boxCenter = box.getCenter();
    var bounds = box.getBounds();
    var angle = box.getRotation();
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    var dx = center.x - boxCenter.x;
    var dy = center.y - boxCenter.y;
    var local = { x: dx * cos + dy * sin, y: -dx * sin + dy * cos };
    var halfWidth = bounds.width / 2;
    var halfHeight = bounds.height / 2;
    var inside = Math.abs(local.x) <= halfWidth && Math.abs(local.y) <= halfHeight;
    var toWorld = function(vector2) {
      return { x: vector2.x * cos - vector2.y * sin, y: vector2.x * sin + vector2.y * cos };
    };
    if (inside) {
      var faces = [
        { distance: local.x + halfWidth, normal: { x: -1, y: 0 } },
        { distance: halfWidth - local.x, normal: { x: 1, y: 0 } },
        { distance: local.y + halfHeight, normal: { x: 0, y: -1 } },
        { distance: halfHeight - local.y, normal: { x: 0, y: 1 } }
      ];
      var face = faces[0];
      for (var i2 = 1; i2 < faces.length; i2++) if (faces[i2].distance < face.distance) face = faces[i2];
      var faceOffset = toWorld({ x: face.normal.x * halfWidth, y: face.normal.y * halfHeight });
      return {
        normal: toWorld(face.normal),
        penetration: circle.radius + face.distance,
        point: { x: boxCenter.x + faceOffset.x, y: boxCenter.y + faceOffset.y }
      };
    }
    var closestLocal = {
      x: Math.max(-halfWidth, Math.min(local.x, halfWidth)),
      y: Math.max(-halfHeight, Math.min(local.y, halfHeight))
    };
    var closestOffset = toWorld(closestLocal);
    var closest = { x: boxCenter.x + closestOffset.x, y: boxCenter.y + closestOffset.y };
    dx = center.x - closest.x;
    dy = center.y - closest.y;
    var distanceSquared = dx * dx + dy * dy;
    if (distanceSquared > circle.radius * circle.radius) return null;
    var distance = Math.sqrt(distanceSquared);
    var normal = distance === 0 ? toWorld({ x: 0, y: -1 }) : { x: dx / distance, y: dy / distance };
    return { normal, penetration: circle.radius - distance, point: closest };
  };
  var collidersCollide = function(a, b) {
    if (a instanceof BoxCollider && b instanceof BoxCollider) return boxBox(a, b);
    if (a instanceof CircleCollider && b instanceof CircleCollider) return circleCircle(a, b);
    if (a instanceof BoxCollider && b instanceof CircleCollider) {
      var result = boxCircle(a, b);
      if (result) result.normal = { x: -result.normal.x, y: -result.normal.y };
      return result;
    }
    if (a instanceof CircleCollider && b instanceof BoxCollider) return boxCircle(b, a);
    if (typeof a.contains === "function" && typeof b.contains === "function") {
      var bounds = a.getBounds();
      var otherBounds = b.getBounds();
      if (a.contains(otherBounds.x, otherBounds.y) || b.contains(bounds.x, bounds.y)) return { normal: { x: 1, y: 0 }, penetration: 0 };
    }
    return null;
  };

  // src/2D/Physics/World.js
  var World = class {
    constructor(options = {}) {
      this._mode = "custom";
      this.gravity = { x: 0, y: 0 };
      this.mode = options.mode == null ? "custom" : options.mode;
      var gravity = options.gravity || {};
      this.gravity = {
        x: number(gravity.x, this.gravity.x),
        y: number(gravity.y, this.gravity.y)
      };
      this.bodies = [];
      this.collisions = [];
      this._previousContacts = /* @__PURE__ */ new Map();
      this.listeners = { collision: [], collisionenter: [], collisionstay: [], collisionexit: [] };
    }
    get mode() {
      return this._mode;
    }
    set mode(value) {
      var mode = String(value).toLowerCase();
      if (mode === "top-down" || mode === "topdown") mode = "topdown";
      if (mode !== "custom" && mode !== "topdown" && mode !== "side") throw new TypeError("Physics world mode must be 'custom', 'topdown', or 'side'.");
      this._mode = mode;
      if (this.gravity) {
        this.gravity.x = 0;
        this.gravity.y = mode === "side" ? 900 : 0;
      }
    }
    addBody(body) {
      if (!(body instanceof RigidBody)) body = new RigidBody(body);
      if (!this.bodies.includes(body)) {
        body._worldId = this.bodies.length;
        this.bodies.push(body);
      }
      return body;
    }
    removeBody(body) {
      this.bodies = this.bodies.filter((existing) => existing !== body);
    }
    add(body) {
      return this.addBody(body);
    }
    remove(body) {
      return this.removeBody(body);
    }
    on(type, callback) {
      var key2 = String(type).toLowerCase();
      if (this.listeners[key2]) this.listeners[key2].push(callback);
      return this;
    }
    onCollision(callback) {
      this.listeners.collision.push(callback);
      return this;
    }
    onCollisionEnter(callback) {
      this.listeners.collisionenter.push(callback);
      return this;
    }
    onCollisionStay(callback) {
      this.listeners.collisionstay.push(callback);
      return this;
    }
    onCollisionExit(callback) {
      this.listeners.collisionexit.push(callback);
      return this;
    }
    _emit(type, event) {
      var names = type === "enter" ? ["collisionenter", "collision"] : type === "stay" ? ["collisionstay", "collision"] : ["collisionexit"];
      for (var name of names) for (var callback of this.listeners[name]) callback(event);
    }
    step(deltaTime) {
      var dt = number(deltaTime, 1 / 60);
      if (dt > 1) dt = 1;
      if (dt <= 0) dt = 1 / 60;
      for (var body of this.bodies) {
        if (body.isStatic) {
          body.syncPositionFromTarget();
          continue;
        }
        if (this.mode === "topdown") {
          var drag = Math.exp(-body.friction * dt);
          body.velocity.x *= drag;
          body.velocity.y *= drag;
          body.angularVelocity *= drag;
        }
        body.velocity.x += (this.gravity.x + body.acceleration.x) * dt;
        body.velocity.y += (this.gravity.y + body.acceleration.y) * dt;
        body.position.x += body.velocity.x * dt;
        body.position.y += body.velocity.y * dt;
        body.rotation += body.angularVelocity * dt;
        body.syncTarget();
      }
      var contacts = /* @__PURE__ */ new Map();
      var currentCollisions = [];
      for (var i2 = 0; i2 < this.bodies.length; i2++) {
        for (var j = i2 + 1; j < this.bodies.length; j++) {
          var bodyA = this.bodies[i2];
          var bodyB = this.bodies[j];
          for (var a = 0; a < bodyA.colliders.length; a++) {
            for (var b = 0; b < bodyB.colliders.length; b++) {
              var colliderA = bodyA.colliders[a];
              var colliderB = bodyB.colliders[b];
              var result = collidersCollide(colliderA, colliderB);
              if (!result) continue;
              var event = { bodyA, bodyB, colliderA, colliderB, normal: result.normal, penetration: result.penetration };
              currentCollisions.push(event);
              var key2 = bodyA._worldId + ":" + bodyB._worldId + ":" + a + ":" + b;
              contacts.set(key2, event);
              if (!colliderA.isTrigger && !colliderB.isTrigger && !bodyA.isTrigger && !bodyB.isTrigger) this._resolve(bodyA, bodyB, result);
            }
          }
        }
      }
      this.collisions = currentCollisions;
      for (var [key2, event] of contacts) {
        if (typeof event.bodyA.onCollision === "function") event.bodyA.onCollision(event);
        if (typeof event.bodyB.onCollision === "function") event.bodyB.onCollision(event);
        if (this._previousContacts.has(key2)) this._emit("stay", event);
        else this._emit("enter", event);
      }
      for (var [key2, event] of this._previousContacts) if (!contacts.has(key2)) this._emit("exit", event);
      this._previousContacts = contacts;
      return currentCollisions;
    }
    _resolve(bodyA, bodyB, result) {
      var invA = bodyA.inverseMass;
      var invB = bodyB.inverseMass;
      var inverseSum = invA + invB;
      if (inverseSum === 0) return;
      var totalPenetration = result.penetration + 1e-3;
      var correctionA = invA / inverseSum * totalPenetration;
      var correctionB = invB / inverseSum * totalPenetration;
      bodyA.position.x += result.normal.x * correctionA;
      bodyA.position.y += result.normal.y * correctionA;
      bodyB.position.x -= result.normal.x * correctionB;
      bodyB.position.y -= result.normal.y * correctionB;
      bodyA.syncTarget();
      bodyB.syncTarget();
      var centerA = bodyA.getCenter();
      var centerB = bodyB.getCenter();
      var point = result.point || { x: (centerA.x + centerB.x) / 2, y: (centerA.y + centerB.y) / 2 };
      var rAx = point.x - centerA.x;
      var rAy = point.y - centerA.y;
      var rBx = point.x - centerB.x;
      var rBy = point.y - centerB.y;
      var normalA = rAx * result.normal.y - rAy * result.normal.x;
      var normalB = rBx * result.normal.y - rBy * result.normal.x;
      var normalDenominator = inverseSum + normalA * normalA * bodyA.inverseInertia + normalB * normalB * bodyB.inverseInertia;
      var angularVelocityA = bodyA.angularVelocity;
      var angularVelocityB = bodyB.angularVelocity;
      var rvx = bodyB.velocity.x - angularVelocityB * rBy - bodyA.velocity.x + angularVelocityA * rAy;
      var rvy = bodyB.velocity.y + angularVelocityB * rBx - bodyA.velocity.y - angularVelocityA * rAx;
      var velocityAlongNormal = rvx * result.normal.x + rvy * result.normal.y;
      if (velocityAlongNormal < 0) return;
      var restitution = Math.min(bodyA.restitution, bodyB.restitution);
      var normalImpulse = (1 + restitution) * velocityAlongNormal / normalDenominator;
      var ix = normalImpulse * result.normal.x;
      var iy = normalImpulse * result.normal.y;
      bodyA.velocity.x += ix * invA;
      bodyA.velocity.y += iy * invA;
      bodyA.angularVelocity += (rAx * iy - rAy * ix) * bodyA.inverseInertia;
      bodyB.velocity.x -= ix * invB;
      bodyB.velocity.y -= iy * invB;
      bodyB.angularVelocity -= (rBx * iy - rBy * ix) * bodyB.inverseInertia;
      rvx = bodyB.velocity.x - bodyB.angularVelocity * rBy - bodyA.velocity.x + bodyA.angularVelocity * rAy;
      rvy = bodyB.velocity.y + bodyB.angularVelocity * rBx - bodyA.velocity.y - bodyA.angularVelocity * rAx;
      var tangentX = rvx - (rvx * result.normal.x + rvy * result.normal.y) * result.normal.x;
      var tangentY = rvy - (rvx * result.normal.x + rvy * result.normal.y) * result.normal.y;
      var tangentLength = Math.hypot(tangentX, tangentY);
      if (tangentLength === 0 || normalImpulse === 0) return;
      tangentX /= tangentLength;
      tangentY /= tangentLength;
      var tangentCrossA = rAx * tangentY - rAy * tangentX;
      var tangentCrossB = rBx * tangentY - rBy * tangentX;
      var tangentDenominator = inverseSum + tangentCrossA * tangentCrossA * bodyA.inverseInertia + tangentCrossB * tangentCrossB * bodyB.inverseInertia;
      var tangentImpulse = (rvx * tangentX + rvy * tangentY) / tangentDenominator;
      var friction = Math.sqrt(bodyA.friction * bodyB.friction);
      tangentImpulse = Math.max(-normalImpulse * friction, Math.min(normalImpulse * friction, tangentImpulse));
      var tx = tangentImpulse * tangentX;
      var ty = tangentImpulse * tangentY;
      bodyA.velocity.x += tx * invA;
      bodyA.velocity.y += ty * invA;
      bodyA.angularVelocity += (rAx * ty - rAy * tx) * bodyA.inverseInertia;
      bodyB.velocity.x -= tx * invB;
      bodyB.velocity.y -= ty * invB;
      bodyB.angularVelocity -= (rBx * ty - rBy * tx) * bodyB.inverseInertia;
    }
    overlap(colliderOrPoint, y) {
      if (typeof colliderOrPoint === "number") {
        return this.bodies.filter((body) => body.colliders.some((collider) => collider.contains(colliderOrPoint, y)));
      }
      return this.bodies.filter((body) => body.colliders.some((collider) => collidersCollide(collider, colliderOrPoint)));
    }
    queryPoint(x, y) {
      return this.overlap(x, y);
    }
    checkCollision(a, b) {
      var colliderA = a instanceof RigidBody ? a.colliders[0] : a;
      var colliderB = b instanceof RigidBody ? b.colliders[0] : b;
      return colliderA && colliderB ? collidersCollide(colliderA, colliderB) != null : false;
    }
    raycast(startX, startY, endX, endY) {
      var dx = endX - startX;
      var dy = endY - startY;
      var length = Math.hypot(dx, dy);
      if (length === 0) return null;
      var nx = dx / length;
      var ny = dy / length;
      var closest = null;
      for (var body of this.bodies) {
        for (var collider of body.colliders) {
          var bounds = collider.getBounds();
          var tMin = 0;
          var tMax = length;
          var axes = [{ origin: startX, direction: dx, min: bounds.x, max: bounds.x + bounds.width }, { origin: startY, direction: dy, min: bounds.y, max: bounds.y + bounds.height }];
          for (var axis of axes) {
            if (Math.abs(axis.direction) < 1e-8) {
              if (axis.origin < axis.min || axis.origin > axis.max) {
                tMin = Infinity;
                break;
              }
            } else {
              var inv = 1 / axis.direction;
              var a = (axis.min - axis.origin) * inv;
              var b = (axis.max - axis.origin) * inv;
              if (a > b) {
                var temp = a;
                a = b;
                b = temp;
              }
              tMin = Math.max(tMin, a);
              tMax = Math.min(tMax, b);
              if (tMin > tMax) {
                tMin = Infinity;
                break;
              }
            }
          }
          if (tMin !== Infinity && (!closest || tMin < closest.distance)) {
            closest = { body, collider, distance: tMin, point: { x: startX + nx * tMin, y: startY + ny * tMin } };
          }
        }
      }
      return closest;
    }
  };

  // src/2D/Physics/index.js
  var Physics = class {
    constructor() {
      throw new GameLibCore2.Error("Class Physics may not be constructed!");
    }
    static World = World;
    static RigidBody = RigidBody;
    static Collider = Collider;
    static BoxCollider = BoxCollider;
    static CircleCollider = CircleCollider;
    static PhysicsMaterial = PhysicsMaterial;
    static createWorld(options) {
      return new World(options);
    }
    static createRigidBody(targetOrOptions, options) {
      return new RigidBody(targetOrOptions, options);
    }
    static checkCollision(a, b) {
      return new World().checkCollision(a, b);
    }
  };

  // src/2D/GameLib.js
  var GameLib = class _GameLib extends GameLibCore2.GameLibBase {
    constructor(renderCanvas, renderCtx, viewportCanvas, viewportCtx, options) {
      if (GameLib2D2.GameLib._instance != null) {
        return GameLib2D2.GameLib._instance;
      } else {
        super();
        console.log("[GameLib] No GameLib instance found. Creating new instance.");
        this._scene = "loading";
        this._sprites = [];
        this.clearColor = "#dddddd";
        renderCanvas.setAttribute("style", "image-rendering: pixelated;");
        this._renderCanvas = renderCanvas;
        this._renderCtx = renderCtx;
        viewportCanvas.setAttribute("style", "image-rendering: pixelated;");
        this._viewportCanvas = viewportCanvas;
        this._viewportCtx = viewportCtx;
        this._viewport = new Box2(new Coord(0, 0), new Size(this._viewportCanvas.width, this._viewportCanvas.height));
        this._renderables = [];
        this._background = {};
        this._loadingScreen = Loading.DEFAULT_CONFIG;
        this.oncontextmenu = null;
        this.inputManager = new GameLibCore2.InputManager();
        this.inputManager.addMouseListener("move", this.hoverButtons.bind(this), false);
        this.inputManager.addMouseListener("click", this.checkButtons.bind(this), false);
        this.fullscreenManager = new GameLibCore2.FullscreenManager();
        window.addEventListener("contextmenu", this.contextMenu.bind(this), false);
        this._listeners = {};
        this._lastTimestamp = GameLibCore2.Utils.getPreciseTimestamp();
        this.fps = 0;
        this.physics = new Physics.World();
        this.physicsWorld = this.physics;
        this.analytics = new GameLibCore2.Analytics(options?.analytics !== false);
        this.registerMainloop();
        _GameLib._instance = this;
      }
    }
    static destroy() {
      GameLib2D2.GameLib._instance = void 0;
    }
    updateFPS() {
      var currentTime = GameLibCore2.Utils.getPreciseTimestamp();
      var deltaTime = currentTime - this._lastTimestamp;
      this.fps = 1e3 / deltaTime;
      this._lastTimestamp = currentTime;
    }
    normalizeSpeed(speed, expectedFramerate = 60) {
      var framerateMultiplier = expectedFramerate / this.fps;
      return speed * framerateMultiplier;
    }
    contextMenu(evt) {
      evt.preventDefault();
      evt.returnValue = "";
      if (this.oncontextmenu) {
        this.oncontextmenu(evt);
      }
    }
    static cursor(cursorType) {
      document.body.setAttribute("style", "cursor: " + cursorType + ";");
    }
    hoverButtons(evt) {
      var mousePos = this.inputManager.getCanvasMousePos(this._viewportCanvas);
      var buttons = this._renderables.filter((renderable) => typeof renderable.handleClick === "function" && typeof renderable.handleHover === "function");
      var calcXY = new Coord(mousePos[0], mousePos[1]);
      var canvasRect = this._viewportCanvas.getBoundingClientRect();
      if (calcXY.x <= canvasRect.width && calcXY.y <= canvasRect.height) {
        var buttonHover = false;
        buttons.forEach((function(button) {
          if (this._scene == button.scene && button.shouldRender() && button.isActive()) {
            if (button.handleHover(evt, calcXY)) {
              buttonHover = true;
            }
          }
        }).bind(this));
        if (!buttonHover) {
          _GameLib.cursor("default");
        }
      }
    }
    checkButtons(evt) {
      var mousePos = this.inputManager.getCanvasMousePos(this._viewportCanvas);
      var buttons = this._renderables.filter((renderable) => typeof renderable.handleClick === "function" && typeof renderable.handleHover === "function");
      var calcXY = new Coord(mousePos[0], mousePos[1]);
      var canvasRect = this._viewportCanvas.getBoundingClientRect();
      if (calcXY.x <= canvasRect.width && calcXY.y <= canvasRect.height) {
        var buttonClicked = false;
        buttons.forEach((function(button) {
          if (!buttonClicked && this._scene == button.scene && button.shouldRender() && button.isActive()) {
            if (button.handleClick(evt, calcXY)) {
              buttonClicked = true;
            }
          }
        }).bind(this));
        this.hoverButtons(evt);
      }
    }
    setScene(scene) {
      this._scene = scene;
      _GameLib.cursor("default");
    }
    getScene() {
      return this._scene;
    }
    static getContext(canvas) {
      return canvas.getContext("2d", {
        "willReadFrequently": true
      });
    }
    static spriteImage(sprite, url) {
      return GameLibCore2.AssetManager.shared.loadImage(url).then((image) => {
        sprite.image = image;
        return image;
      });
    }
    addRenderable(renderable) {
      if (renderable instanceof Renderable) {
        this._renderables.push(renderable);
      } else {
        throw new GameLibCore2.Error("Parameter renderable must be an instance of Renderable");
      }
    }
    get sprites() {
      return this._sprites;
    }
    get renderables() {
      return this._renderables;
    }
    get canvas() {
      return this._renderCanvas;
    }
    get ctx() {
      return this._renderCtx;
    }
    get viewportCanvas() {
      return this._viewportCanvas;
    }
    get viewportCtx() {
      return this._viewportCtx;
    }
    moveViewport(dx, dy) {
      this._viewport.move(dx, dy);
    }
    moveViewportTo(x, y) {
      this._viewport.moveTo(x, y);
    }
    moveViewportToSprite(sprite) {
      if (!(sprite instanceof Sprite)) {
        throw new GameLibCore2.Error("Parameter sprite must be an instance of Sprite!");
      } else {
        var x = sprite.x - this._viewportCanvas.width / 2;
        var y = sprite.y - this._viewportCanvas.height / 2;
        var width = this._viewportCanvas.width;
        var height = this._viewportCanvas.height;
        if (x < 0) {
          x = 0;
        } else if (x + width > this._renderCanvas.width) {
          x = this._renderCanvas.width - width;
        }
        if (y < 0) {
          y = 0;
        } else if (y + height > this._renderCanvas.height) {
          y = this._renderCanvas.height - height;
        }
        this._viewport.moveTo(x, y);
      }
    }
    renderViewport() {
      var newImageData = this._renderCtx.getImageData(this._viewport.x, this._viewport.y, this._viewport.width, this._viewport.height);
      this._viewportCtx.putImageData(newImageData, 0, 0);
    }
    getSpritesOfType(spriteClass) {
      return this._sprites.filter((sprite) => sprite instanceof spriteClass);
    }
    getRenderablesOfType(renderableClass) {
      return this._renderables.filter((renderable) => renderable instanceof renderableClass);
    }
    clearRenderablesOfType(renderableClass) {
      this._renderables = this._renderables.filter((renderable) => !(renderable instanceof renderableClass));
    }
    addSprite(sprite) {
      if (sprite instanceof Sprite) {
        this._sprites.push(sprite);
      } else {
        throw new GameLibCore2.Error("Parameter sprite must be an instance of Sprite");
      }
    }
    clearCanvas(clearViewport = true) {
      this._renderCtx.fillStyle = this.clearColor;
      this._renderCtx.fillRect(0, 0, this._renderCanvas.width, this._renderCanvas.height);
      if (clearViewport) {
        this._viewportCtx.fillStyle = this.clearColor;
        this._viewportCtx.fillRect(0, 0, this._viewportCanvas.width, this._viewportCanvas.height);
      }
    }
    resizeViewPort(size) {
      this._viewport.size = size;
    }
    mainloop() {
      this.updateFPS();
      this.update();
      this.draw();
      this.registerMainloop();
    }
    stopLoading() {
      this._scene = "init";
      this.analytics._reportGlobalEvent("loadFinished");
    }
    startLoading() {
      this._scene = "loading";
      this.analytics._reportGlobalEvent("loadStarted");
    }
    update() {
      if (!this._active) {
        return;
      }
      this.callHook("pre-update");
      var deltaTime = this.fps > 0 ? 1 / this.fps : 1 / 60;
      this.physics.step(deltaTime);
      this._sprites.forEach((function(sprite) {
        if (this._scene == sprite.scene) {
          sprite.update();
        }
      }).bind(this));
      this.callHook("post-update");
    }
    setBackground(image, scene, repeat = "repeat") {
      this._background[scene] = this._renderCtx.createPattern(image, repeat);
    }
    setClearColor(color) {
      this.clearColor = color;
    }
    renderBackground() {
      if (this._background[this._scene] != null) {
        this._renderCtx.fillStyle = this._background[this._scene];
        this._renderCtx.fillRect(0, 0, this._renderCanvas.width, this._renderCanvas.height);
      }
    }
    drawGrid(size, color) {
      this._renderCtxstrokeStyle = color;
      for (var i2 = 0; i2 < this._renderCanvas.height; i2 += size) {
        this._renderCtxbeginPath();
        this._renderCtxmoveTo(0, i2);
        this._renderCtxlineTo(this._renderCanvas.width, i2);
        this._renderCtxclosePath();
        this._renderCtxstroke();
      }
      for (var i2 = 0; i2 < this._renderCanvas.width; i2 += size) {
        this._renderCtxbeginPath();
        this._renderCtxmoveTo(i2, 0);
        this._renderCtxlineTo(i2, this._renderCanvas.height);
        this._renderCtxclosePath();
        this._renderCtxstroke();
      }
    }
    draw() {
      if (!this._rendering) {
        return;
      }
      this.clearCanvas(false);
      this.callHook("pre-render");
      this.renderBackground();
      this._sprites.forEach((function(sprite) {
        if (sprite.checkCollision(this._viewport)) {
          if (this._scene == sprite.scene) {
            sprite.draw();
          }
        }
      }).bind(this));
      this._renderables.forEach((function(renderable) {
        if (!renderable.overlay) {
          if (renderable.isActive()) {
            if (renderable.shouldRender()) {
              if (this._scene == renderable.scene) {
                renderable.draw();
              }
            }
          }
        }
      }).bind(this));
      this.callHook("post-render");
      this.renderViewport();
      this._renderables.forEach((function(renderable) {
        if (renderable.overlay) {
          if (renderable.isActive()) {
            if (renderable.shouldRender()) {
              if (this._scene == renderable.scene) {
                renderable.draw();
              } else {
                renderable.overlaySkipped();
              }
            } else {
              renderable.overlaySkipped();
            }
          } else {
            renderable.overlaySkipped();
          }
        }
      }).bind(this));
      if (this._scene == "loading") {
        Loading.render(this._viewportCanvas, this._viewportCtx, this._loadingScreen);
      }
    }
    registerMainloop() {
      window.requestAnimationFrame(this.mainloop.bind(this));
    }
    setLoadingScreen(config) {
      this._loadingScreen = config;
    }
    listen(type, callback) {
      if (!this._listeners[type]) this._listeners[type] = [];
      this._listeners[type].push(callback);
    }
    _fire(type) {
      if (!this._listeners[type]) return;
      for (var i2 = 0; i2 < this._listeners[type].length; i2++) {
        var listener = this._listeners[type][i2];
        if (listener && typeof listener === "function") {
          listener();
        }
      }
    }
    resizeToWindow() {
      this._viewportCanvas.width = window.innerWidth;
      this._viewportCanvas.height = window.innerHeight;
      this._viewport.size = new Size(window.innerWidth, window.innerHeight);
      this._viewportCanvas.style.position = "fixed";
      this._viewportCanvas.style.top = "0";
      this._viewportCanvas.style.left = "0";
      this._fire("resize");
    }
    fillWindow() {
      window.addEventListener("resize", this.resizeToWindow.bind(this), false);
      this.resizeToWindow();
    }
  };

  // src/2D/Renderable.js
  var Renderable = class {
    constructor(scene) {
      this.gameLib = new GameLib();
      this.gameLib.addRenderable(this);
      this._active = true;
      this._canvas = this.gameLib.canvas;
      this._ctx = this.gameLib.ctx;
      this.overlay = false;
      this.scene = scene;
    }
    makeOverlay() {
      this.overlay = true;
      this._canvas = this.gameLib.viewportCanvas;
      this._ctx = this.gameLib.viewportCtx;
    }
    overlaySkipped() {
    }
    shouldRender() {
      return true;
    }
    isActive() {
      return this._active;
    }
    setActive(active) {
      this._active = active;
    }
    draw() {
    }
  };

  // src/2D/UI/UIElement.js
  var UIElement = class extends Renderable {
    constructor(scene) {
      super(scene);
      this.makeOverlay();
    }
  };

  // src/2D/UI/Button.js
  var Button = class extends Renderable {
    constructor(pos, size, scene) {
      super(scene);
      this.overlay = true;
      this._canvas = this.gameLib.viewportCanvas;
      this._ctx = this.gameLib.viewportCtx;
      this._box = new Box(pos, size);
      this.hover = false;
      this.cursor = "default";
    }
    moveTo(x, y) {
      this._box.moveTo(x, y);
    }
    get x() {
      return this._box.x;
    }
    get y() {
      return this._box.y;
    }
    get width() {
      return this._box.width;
    }
    get height() {
      return this._box.height;
    }
    handleClick(evt, coord) {
      if (coord.x >= this._box.x && coord.y >= this._box.y && coord.x <= this._box.x + this._box.width && coord.y <= this._box.y + this._box.height) {
        this.clicked();
        return true;
      }
      return false;
    }
    handleHover(evt, coord) {
      if (coord.x >= this._box.x && coord.y >= this._box.y && coord.x <= this._box.x + this._box.width && coord.y <= this._box.y + this._box.height) {
        this.hover = true;
        GameLib.cursor(this.cursor);
        return true;
      } else {
        this.hover = false;
        return false;
      }
    }
    clicked() {
      this.hover = false;
      GameLib.cursor("default");
    }
  };

  // src/2D/UI/TextInput.js
  var TextInput = class extends Renderable {
    constructor(pos, size, scene) {
      super(scene);
      this.overlay = true;
      this._canvas = this.gameLib.viewportCanvas;
      this._canvasRect = this._canvas.getBoundingClientRect();
      this.canvasX = this._canvasRect.x;
      this.canvasY = this._canvasRect.y;
      this._ctx = this.gameLib.viewportCtx;
      this._box = new Box(pos, size);
      this._active = false;
      this._value = null;
      this._element = null;
    }
    createElement() {
      this._element = document.createElement("input");
      this._element.setAttribute("style", this.getStyle());
      this._element.setAttribute("type", "text");
      document.body.appendChild(this._element);
    }
    getStyle() {
      return "box-sizing: border-box;padding-left: 5px;padding-right: 5px;z-index: 999;display: block;position: absolute;left: " + (this.canvasX + this.x) + "px;top: " + (this.canvasY + this.y) + "px;width: " + this.width + "px;height: " + this.height + "px;outline: none;background: transparent;border: 0;";
    }
    draw() {
      if (this._element) {
        this._canvasRect = this._canvas.getBoundingClientRect();
        this.canvasX = this._canvasRect.x;
        this.canvasY = this._canvasRect.y;
        this._element.setAttribute("style", this.getStyle());
      } else {
        this.createElement();
      }
      this._ctx.fillStyle = "#ffffff";
      this._ctx.fillRect(this.x, this.y, this.width, this.height);
    }
    get value() {
      if (this._element) {
        return this._element.value;
      }
    }
    overlaySkipped() {
      if (this._element) {
        this.removeElement();
      }
    }
    removeElement() {
      this._element.remove();
      this._element = null;
    }
    setActive(active) {
      super.setActive(active);
      if (active) {
        this.createElement();
      } else {
        this.removeElement();
      }
    }
    moveTo(x, y) {
      this._box.moveTo(x, y);
    }
    get x() {
      return this._box.x;
    }
    get y() {
      return this._box.y;
    }
    get width() {
      return this._box.width;
    }
    get height() {
      return this._box.height;
    }
  };

  // src/2D/UI/index.js
  var UI = class {
    constructor() {
      throw new GameLibCore2.Error("Class UI may not be constructed!");
    }
    static UIElement = UIElement;
    static Button = Button;
    static TextInput = TextInput;
  };

  // src/2D/Particles/ParticleOptions.js
  var ParticleOptions = class {
    constructor() {
      this.color = {
        start: [1, 1, 1],
        end: [0.5, 0.5, 0.5]
      };
      this.lifetime = 1e4;
      this.lifetimeVariance = 0;
      this.opacity = {
        start: 1,
        end: 0
      };
      this.size = {
        start: 4,
        end: 2
      };
      this.sizeVariance = 0;
      this.velocity = {
        start: [0, 0],
        end: [0, 0]
      };
      this.acceleration = [0, 0];
      this.gravityScale = 0;
      this.drag = 0;
      this.mass = 1;
      this.rotation = {
        start: 0,
        end: 0
      };
      this.angularVelocity = 0;
      this.angularAcceleration = 0;
      this.texture = null;
      this.material = null;
      this.blendMode = "normal";
      this.renderOrder = 0;
      this.spriteSheet = {
        columns: 1,
        rows: 1,
        frameCount: 1,
        frameRate: 0,
        loop: true
      };
      this.collision = false;
      this.restitution = 0;
      this.friction = 0;
      this.shape = "circle";
      this.updateOptions = null;
    }
  };

  // src/2D/Particles/EmitterOptions.js
  var EmitterOptions = class {
    constructor() {
      this.particleOptions = new ParticleOptions();
      this.emitDelay = 1;
      this.maxParticles = 100;
      this.playOnAwake = true;
      this.loop = true;
      this.duration = Infinity;
      this.emissionRate = 1;
      this.burstCount = 0;
      this.bursts = [];
      this.prewarm = false;
      this.timeScale = 1;
      this.shape = "point";
      this.shapeOptions = {
        radius: 1,
        size: [1, 1],
        arc: Math.PI * 2
      };
      this.positionOffset = [0, 0];
      this.positionVariance = [0, 0];
      this.direction = [0, -1];
      this.directionVariance = [0, 0];
      this.speed = {
        min: 0,
        max: 0
      };
      this.velocityInheritance = 0;
      this.simulationSpace = "local";
      this.randomSeed = null;
      this.active = true;
      this.updateOptions = null;
    }
  };

  // src/2D/Particles/Particle.js
  var vector = (value, dimensions) => Array.from({ length: dimensions }, (_, index) => Number(value?.[index]) || 0);
  var randomBetween = (min, max) => min + Math.random() * (max - min);
  var lerp = (start, end, amount) => start + (end - start) * amount;
  var lerpArray = (start, end, amount, dimensions) => Array.from({ length: dimensions }, (_, index) => lerp(Number(start?.[index]) || 0, Number(end?.[index]) || 0, amount));
  var Particle = class {
    constructor(position = [0, 0], options = {}) {
      this.options = options;
      this.position = vector(position, 2);
      var velocity = options.velocity || {};
      this.velocity = vector(velocity.start, 2);
      this.age = 0;
      this.lifetime = Math.max(0, Number(options.lifetime) || 0) + randomBetween(-Math.abs(Number(options.lifetimeVariance) || 0), Math.abs(Number(options.lifetimeVariance) || 0));
      this.lifetime = Math.max(0, this.lifetime);
      this.alive = this.lifetime > 0;
      this.rotation = Number(options.rotation?.start) || 0;
      this.rotationEnd = Number(options.rotation?.end ?? options.rotation?.start) || 0;
      this.angularVelocity = Number(options.angularVelocity) || 0;
      this.size = Number(options.size?.start) || 0;
      this.opacity = Number(options.opacity?.start ?? 1);
      this.color = [...options.color?.start || [1, 1, 1]];
      this.shape = String(options.shape || "circle").toLowerCase();
    }
    update(deltaMs) {
      if (!this.alive || deltaMs <= 0) return;
      var dt = deltaMs / 1e3;
      this.age += deltaMs;
      var t = Math.min(1, this.age / this.lifetime);
      var options = this.options;
      var acceleration = vector(options.acceleration, 2);
      var endVelocity = vector(options.velocity?.end, 2);
      var drag = Math.max(0, Number(options.drag) || 0);
      for (var i2 = 0; i2 < 2; i2++) {
        var targetVelocity = lerp(Number(options.velocity?.start?.[i2]) || 0, endVelocity[i2], t);
        this.velocity[i2] += (acceleration[i2] + (targetVelocity - this.velocity[i2]) * Math.min(1, dt)) * dt;
        this.velocity[i2] *= Math.max(0, 1 - drag * dt);
        this.position[i2] += this.velocity[i2] * dt;
      }
      var endRotation = this.rotationEnd;
      this.rotation = lerp(Number(options.rotation?.start) || 0, endRotation, t);
      this.rotation += this.angularVelocity * dt + (Number(options.angularAcceleration) || 0) * dt * dt * 0.5;
      this.size = Math.max(0, lerp(Number(options.size?.start) || 0, Number(options.size?.end) || 0, t));
      if (Number(options.sizeVariance) > 0) this.size += randomBetween(-Math.abs(Number(options.sizeVariance) || 0), Math.abs(Number(options.sizeVariance) || 0)) * (1 - t);
      this.opacity = lerp(Number(options.opacity?.start ?? 1), Number(options.opacity?.end ?? 0), t);
      this.color = lerpArray(options.color?.start, options.color?.end, t, 3);
      if (options.collision && this.position[1] > 0 && this.velocity[1] > 0) {
        this.position[1] = 0;
        this.velocity[1] *= -Math.max(0, Number(options.restitution) || 0);
      }
      if (this.age >= this.lifetime) this.alive = false;
    }
    draw(ctx) {
      if (!this.alive || !ctx) return;
      var size = this.size;
      var cssColor = `rgb(${this.color.map((value) => Math.round(Math.max(0, Math.min(1, value)) * 255)).join(",")})`;
      ctx.save();
      var blendModes = {
        additive: "lighter",
        multiply: "multiply",
        screen: "screen",
        normal: "source-over"
      };
      ctx.globalCompositeOperation = blendModes[String(this.options.blendMode || "normal").toLowerCase()] || "source-over";
      ctx.globalAlpha *= Math.max(0, Math.min(1, this.opacity));
      ctx.translate(this.position[0], this.position[1]);
      ctx.rotate(this.rotation * Math.PI / 180);
      if (this.options.texture && typeof ctx.drawImage === "function") {
        var image = this.options.texture.image || this.options.texture;
        ctx.drawImage(image, -size / 2, -size / 2, size, size);
      } else {
        ctx.fillStyle = cssColor;
        if (this.options.shape === "square") ctx.fillRect(-size / 2, -size / 2, size, size);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  };

  // src/2D/Particles/Emitter.js
  var Emitter = class extends Renderable {
    constructor(options = new EmitterOptions(), scene = null) {
      if (options == null) options = new EmitterOptions();
      if (typeof options === "string" || options && !options.particleOptions && typeof options === "object") {
        scene = options;
        options = new EmitterOptions();
      }
      super(scene);
      this.options = options;
      this._particles = [];
      this._emitAccumulator = 0;
      this._elapsed = 0;
      this._lastFrameTime = null;
      this._playing = Boolean(options.playOnAwake && options.active);
      this.position = [0, 0];
      if (options.burstCount > 0 && this._playing) this.emit(options.burstCount);
      if (options.prewarm && this._playing) {
        var duration = Number(options.duration);
        var warmDuration = Number.isFinite(duration) ? duration * 1e3 : 1e3;
        var warmSteps = Math.min(120, Math.max(1, Math.ceil(warmDuration / (1e3 / 60))));
        for (var i2 = 0; i2 < warmSteps; i2++) this.update(warmDuration / warmSteps);
      }
    }
    get particles() {
      return this._particles;
    }
    get isPlaying() {
      return this._playing;
    }
    play() {
      this._playing = true;
      this._elapsed = 0;
      return this;
    }
    pause() {
      this._playing = false;
      return this;
    }
    stop(clear = false) {
      this._playing = false;
      this._emitAccumulator = 0;
      if (clear) this.clearParticles();
      return this;
    }
    clearParticles() {
      this._particles.length = 0;
    }
    emit(count = 1) {
      var options = this.options;
      for (var i2 = 0; i2 < Math.max(0, Math.floor(count)); i2++) {
        if (this._particles.length >= options.maxParticles) break;
        if (this.options.updateOptions && typeof this.options.updateOptions === "function") this.options.updateOptions();
        var spawn = this._getSpawnPosition();
        var particleOptions = options.particleOptions;
        var speed = options.speed || { min: 0, max: 0 };
        var magnitude = speed.min + Math.random() * (speed.max - speed.min);
        var direction = (options.direction || [0, -1]).map((value, axis) => value + (Math.random() * 2 - 1) * (options.directionVariance?.[axis] || 0));
        var length = Math.hypot(...direction) || 1;
        var velocity = particleOptions.velocity || {};
        var start = (velocity.start || [0, 0]).map((value, axis) => value + direction[axis] / length * magnitude);
        var configured = { ...particleOptions, velocity: { ...velocity, start } };
        this._particles.push(new Particle(spawn, configured));
      }
      return this._particles;
    }
    _getSpawnPosition() {
      var options = this.options;
      var offset = options.positionOffset || [0, 0];
      var variance = options.positionVariance || [0, 0];
      var x = this.position[0] + (offset[0] || 0) + (Math.random() * 2 - 1) * (variance[0] || 0);
      var y = this.position[1] + (offset[1] || 0) + (Math.random() * 2 - 1) * (variance[1] || 0);
      var shape = options.shapeOptions || {};
      if (options.shape === "circle" || options.shape === "sphere") {
        var angle = Math.random() * (shape.arc || Math.PI * 2);
        var radius = Math.sqrt(Math.random()) * (shape.radius || 1);
        x += Math.cos(angle) * radius;
        y += Math.sin(angle) * radius;
      } else if (options.shape === "rectangle" || options.shape === "box") {
        x += (Math.random() - 0.5) * (shape.size?.[0] || 0);
        y += (Math.random() - 0.5) * (shape.size?.[1] || 0);
      } else if (options.shape === "line") {
        var amount = Math.random() - 0.5;
        x += amount * (shape.size?.[0] || 0);
        y += amount * (shape.size?.[1] || 0);
      }
      return [x, y];
    }
    update(deltaMs = 1e3 / 60) {
      var scaledDelta = Math.max(0, Number(deltaMs) || 0) * Math.max(0, Number(this.options.timeScale) || 0);
      for (var particle of this._particles) particle.update(scaledDelta);
      this._particles = this._particles.filter((particle2) => particle2.alive);
      if (!this._playing || !this.options.active) return this._particles;
      this._elapsed += scaledDelta;
      var duration = Number(this.options.duration);
      if (Number.isFinite(duration) && this._elapsed >= duration * 1e3) {
        if (this.options.loop) this._elapsed %= Math.max(1, duration * 1e3);
        else {
          this._playing = false;
          return this._particles;
        }
      }
      const rate = Number(this.options.emissionRate);
      if (rate > 0) {
        this._emitAccumulator += scaledDelta * rate / 1e3;
        var count = Math.floor(this._emitAccumulator);
        if (count > 0) {
          this._emitAccumulator -= count;
          this.emit(count);
        }
      } else if (this.options.emitDelay > 0) {
        this._emitAccumulator += scaledDelta;
        while (this._emitAccumulator >= this.options.emitDelay) {
          this._emitAccumulator -= this.options.emitDelay;
          this.emit(1);
        }
      }
      for (var burst of this.options.bursts || []) {
        var burstTime = Number(burst.time) * 1e3;
        if (Number.isFinite(burstTime) && this._elapsed - scaledDelta < burstTime && this._elapsed >= burstTime) this.emit(burst.count || 1);
      }
      return this._particles;
    }
    draw() {
      var now = typeof performance !== "undefined" ? performance.now() : Date.now();
      if (this._lastFrameTime !== null) this.update(now - this._lastFrameTime);
      this._lastFrameTime = now;
      for (var particle of this._particles) particle.draw(this._ctx);
    }
  };

  // src/2D/Particles/index.js
  var Particles = class {
    constructor() {
      throw new GameLibCore2.Error("Class Particles may not be constructed!");
    }
    static Emitter = Emitter;
    static Particle = Particle;
    static ParticleOptions = ParticleOptions;
    static EmitterOptions = EmitterOptions;
  };

  // src/2D/Terrain/ProceduralTerrainWorker.js
  var import_meta = {};
  function workerOptions(terrain) {
    return {
      seed: terrain.seed,
      scale: terrain.scale,
      terrainScale: terrain.terrainScale,
      octaves: terrain.octaves,
      heightScale: terrain.heightScale,
      landscape: terrain.landscape,
      terrace: terrain.terrace,
      smoothing: terrain.smoothing,
      flatAreaRemoval: terrain.flatAreaRemoval,
      materials: terrain.materials,
      spawnRules: terrain.spawnRules,
      spawnScale: terrain.spawnScale,
      spawnLocations: terrain.spawnLocations
    };
  }
  function runWorker(workerUrl, options, chunks) {
    if (typeof Worker !== "function") {
      return Promise.reject(new Error("Terrain worker generation requires browser module Worker support."));
    }
    return new Promise((resolve, reject) => {
      var worker;
      try {
        worker = new Worker(workerUrl, { type: "module" });
      } catch (error) {
        reject(error);
        return;
      }
      var finish = (callback, value) => {
        worker.terminate();
        callback(value);
      };
      worker.onmessage = (event) => {
        if (event.data && event.data.error) finish(reject, new Error(event.data.error));
        else finish(resolve, event.data.chunks);
      };
      worker.onerror = (event) => {
        event.preventDefault?.();
        finish(reject, new Error(event.message || "Terrain worker failed."));
      };
      worker.onmessageerror = () => finish(reject, new Error("Could not read the terrain worker response."));
      try {
        worker.postMessage({ options, chunks });
      } catch (error) {
        finish(reject, error);
      }
    });
  }
  function generateChunksInWorker(terrain, chunks) {
    return runWorker(new URL("./ProceduralTerrain.worker.js", import_meta.url), workerOptions(terrain), chunks);
  }

  // src/2D/Terrain/ProceduralTerrain.js
  var DEFAULT_2D_PALETTE = {
    water: "#14426b",
    sand: "#b89e66",
    grass: "#3d7a33",
    rock: "#615c57",
    snow: "#e0e8f0"
  };
  var TerrainChunkRenderable = class extends Renderable {
    constructor(gameLib, scene, chunk, bounds, canvas) {
      super(scene, bounds.coord, bounds.size);
      this.gameLib = gameLib;
      this.scene = scene;
      this.chunk = chunk;
      this.bounds = bounds;
      this.canvas = canvas;
      this.overlay = false;
      this._active = true;
    }
    isActive() {
      return this._active;
    }
    shouldRender() {
      if (!this._active || !this.canvas) return false;
      const viewport = this.gameLib?._viewport;
      return viewport ? this.bounds.checkCollision(viewport) : true;
    }
    draw() {
      if (!this.canvas || !this.gameLib?.ctx) return;
      this.gameLib.ctx.drawImage(
        this.canvas,
        this.bounds.x,
        this.bounds.y,
        this.bounds.width,
        this.bounds.height
      );
    }
  };
  var TerrainFeatureSprite = class extends Sprite {
    constructor(gameLib, scene, feature, prototype, tileSize) {
      const width = prototype?.width ?? feature.width ?? tileSize;
      const height = prototype?.height ?? feature.height ?? tileSize;
      const offsetX = prototype?.offsetX ?? 0;
      const offsetY = prototype?.offsetY ?? 0;
      const scale = Number.isFinite(feature.scale) ? feature.scale : 1;
      const scaledW = width * scale;
      const scaledH = height * scale;
      const px = feature.x * tileSize + offsetX - (scaledW - tileSize) * 0.5;
      const py = feature.y * tileSize + offsetY - (scaledH - tileSize) * 0.5;
      const coord = new Coord(px, py);
      const size = new Size(scaledW, scaledH);
      super(scene, coord, size, prototype?.image || null);
      this.gameLib = gameLib;
      this.scene = scene;
      this.coord = coord;
      this.size = size;
      this.box = new Box2(coord, size);
      this.image = prototype?.image || null;
      this.color = prototype?.color || null;
      this.feature = feature;
      this.yaw = feature.yaw ?? 0;
    }
    checkCollision(otherBox) {
      return this.box.checkCollision(otherBox);
    }
    update() {
    }
    draw() {
      const ctx = this.gameLib?.ctx;
      if (!ctx) return;
      if (this.yaw) {
        const cx = this.coord.x + this.size.width * 0.5;
        const cy = this.coord.y + this.size.height * 0.5;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.yaw);
        if (this.image) {
          ctx.drawImage(this.image, -this.size.width * 0.5, -this.size.height * 0.5, this.size.width, this.size.height);
        } else if (this.color) {
          ctx.fillStyle = this.color;
          ctx.fillRect(-this.size.width * 0.5, -this.size.height * 0.5, this.size.width, this.size.height);
        }
        ctx.restore();
        return;
      }
      if (this.image) {
        ctx.drawImage(this.image, this.coord.x, this.coord.y, this.size.width, this.size.height);
      } else if (this.color) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.coord.x, this.coord.y, this.size.width, this.size.height);
      }
    }
  };
  var ProceduralTerrain = class {
    constructor(options = {}) {
      this.seed = options.seed ?? 0;
      this.scale = options.scale ?? 0.08;
      this.terrainScale = options.terrainScale ?? options.worldScale ?? options.scaleMultiplier ?? 1;
      this.terrainScale = Math.max(0.01, Number(this.terrainScale) || 1);
      this.octaves = options.octaves ?? 5;
      this.heightScale = options.heightScale ?? 1;
      this.terrace = options.terrace ?? options.terracing ?? false;
      this.smoothing = options.smoothing ?? options.smoothTerrain ?? true;
      this.flatAreaRemoval = options.flatAreaRemoval ?? options.removeFlatAreas ?? true;
      this.landscape = options.landscape || options.biome || "terrain";
      this.noise = options.noise || new GameLibCore2.ProceduralNoise(this.seed);
      this.tileSize = Math.max(1, Number(options.tileSize ?? 16) || 16);
      this.chunkWidth = Math.max(1, Math.floor(options.chunkWidth ?? options.chunkSize ?? 16));
      this.chunkHeight = Math.max(1, Math.floor(options.chunkHeight ?? options.chunkSize ?? 16));
      this.waterLevel = options.waterLevel ?? -0.2;
      this.elevationThresholds = options.elevationThresholds || options.biomeThresholds || {};
      this.palette = { ...DEFAULT_2D_PALETTE, ...options.palette || options.biomePalette || {} };
      this.materials = options.materials || options.biomeMaterials || {};
      this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;
      this.chunks = /* @__PURE__ */ new Map();
      this.streamedChunks = /* @__PURE__ */ new Map();
      this.gameLib = options.gameLib || null;
      this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);
      this.heightFn = typeof options.heightFn === "function" ? options.heightFn : null;
      this.spawnLocations = options.spawnLocations || options.spawnWhere || null;
      this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource ?? this.spawnLocations);
      this.spawnRules = options.spawnRules || options.spawns || null;
      this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource ?? this.spawnRules);
      this.featureGeneratorSource = null;
      this.featureGenerator = null;
      const rawFeatureGen = options.featureGeneratorSource ?? options.featureGenerator ?? options.features ?? null;
      const fgAst = this._normalizeScript(rawFeatureGen);
      if (fgAst) {
        this.featureGeneratorSource = fgAst;
        this.featureGenerator = this.runTerrainScript.bind(this, fgAst);
      } else if (typeof rawFeatureGen === "function") {
        this.featureGenerator = rawFeatureGen;
      }
    }
    _normalizeScript(source) {
      if (!source) return null;
      if (typeof source === "string") {
        try {
          source = JSON.parse(source);
        } catch (e) {
          throw new GameLibCore2.Error(`Invalid terrain script JSON: ${e.message}`);
        }
      }
      if (typeof source === "object" && Array.isArray(source.params) && Array.isArray(source.body)) {
        return source;
      }
      return null;
    }
    runTerrainScript(source, ...args) {
      const script = this._normalizeScript(source);
      if (!script) {
        throw new GameLibCore2.Error("Invalid terrain script AST: expected { params, body }.");
      }
      if (script.params[0] === "terrain" && args[0] !== this) {
        args = [this, ...args];
      }
      return TerrainFunctions.execute(this, script, args);
    }
    get type() {
      return "2d";
    }
    configure(options = {}) {
      if (options.seed != null) {
        this.seed = options.seed;
        this.noise = options.noise || new GameLibCore2.ProceduralNoise(this.seed);
      }
      if (options.noise != null) this.noise = options.noise;
      if (options.scale != null) this.scale = options.scale;
      if (options.terrainScale != null) this.terrainScale = Math.max(0.01, Number(options.terrainScale) || 1);
      if (options.worldScale != null) this.terrainScale = Math.max(0.01, Number(options.worldScale) || 1);
      if (options.scaleMultiplier != null) this.terrainScale = Math.max(0.01, Number(options.scaleMultiplier) || 1);
      if (options.octaves != null) this.octaves = options.octaves;
      if (options.heightScale != null) this.heightScale = options.heightScale;
      if (options.terrace != null) this.terrace = options.terrace;
      if (options.terracing != null) this.terrace = options.terracing;
      if (options.smoothing != null) this.smoothing = Boolean(options.smoothing);
      if (options.smoothTerrain != null) this.smoothing = Boolean(options.smoothTerrain);
      if (options.flatAreaRemoval != null) this.flatAreaRemoval = Boolean(options.flatAreaRemoval);
      if (options.removeFlatAreas != null) this.flatAreaRemoval = Boolean(options.removeFlatAreas);
      if (options.landscape != null) this.landscape = options.landscape;
      if (options.biome != null) this.landscape = options.biome;
      if (options.tileSize != null) this.tileSize = Math.max(1, Number(options.tileSize) || 16);
      if (options.chunkSize != null) {
        this.chunkWidth = Math.max(1, Math.floor(options.chunkSize));
        this.chunkHeight = Math.max(1, Math.floor(options.chunkSize));
      }
      if (options.chunkWidth != null) this.chunkWidth = Math.max(1, Math.floor(options.chunkWidth));
      if (options.chunkHeight != null) this.chunkHeight = Math.max(1, Math.floor(options.chunkHeight));
      if (options.waterLevel != null) this.waterLevel = Number(options.waterLevel);
      if (options.elevationThresholds != null) this.elevationThresholds = options.elevationThresholds;
      if (options.biomeThresholds != null) this.elevationThresholds = options.biomeThresholds;
      if (options.palette != null) this.palette = { ...this.palette, ...options.palette };
      if (options.biomePalette != null) this.palette = { ...this.palette, ...options.biomePalette };
      if (options.materials != null) this.materials = options.materials;
      if (options.biomeMaterials != null) this.materials = options.biomeMaterials;
      if (options.spawnScale != null) this.spawnScale = options.spawnScale;
      if (options.featureScale != null) this.spawnScale = options.featureScale;
      if (options.gameLib != null) this.gameLib = options.gameLib;
      if (options.heightFnSource != null || options.heightFn != null) {
        const rawHeight = options.heightFnSource ?? options.heightFn;
        this.heightFnSource = this._normalizeScript(rawHeight);
        this.heightFn = typeof rawHeight === "function" ? rawHeight : null;
      }
      if (options.featureGeneratorSource != null) {
        this.featureGeneratorSource = this._normalizeScript(options.featureGeneratorSource);
        this.featureGenerator = this.featureGeneratorSource ? this.runTerrainScript.bind(this, this.featureGeneratorSource) : null;
      } else if (options.featureGenerator != null || options.features != null) {
        const rawFg = options.featureGenerator ?? options.features;
        const fgAst = this._normalizeScript(rawFg);
        this.featureGeneratorSource = fgAst;
        this.featureGenerator = fgAst ? this.runTerrainScript.bind(this, fgAst) : typeof rawFg === "function" ? rawFg : null;
      }
      if (options.spawnRulesSource != null || options.spawnRules != null || options.spawns != null) {
        const rawRules = options.spawnRulesSource ?? options.spawnRules ?? options.spawns;
        this.spawnRules = rawRules;
        this.spawnRulesSource = this._normalizeScript(rawRules);
      }
      if (options.spawnLocationsSource != null || options.spawnLocations != null || options.spawnWhere != null) {
        const rawLocs = options.spawnLocationsSource ?? options.spawnLocations ?? options.spawnWhere;
        this.spawnLocations = rawLocs;
        this.spawnLocationsSource = this._normalizeScript(rawLocs);
      }
      this.clearChunks();
      return this;
    }
    setScale(scale) {
      this.scale = Number(scale);
      this.clearChunks();
      return this;
    }
    setTerrainScale(scale) {
      this.terrainScale = Math.max(0.01, Number(scale) || 1);
      this.clearChunks();
      return this;
    }
    setWorldScale(scale) {
      return this.setTerrainScale(scale);
    }
    setTileSize(tileSize) {
      this.tileSize = Math.max(1, Number(tileSize) || 16);
      this.clearChunks();
      return this;
    }
    setSmoothing(enabled) {
      this.smoothing = Boolean(enabled);
      this.clearChunks();
      return this;
    }
    setTerracing(options = true) {
      this.terrace = options;
      this.clearChunks();
      return this;
    }
    setHeightScale(heightScale) {
      this.heightScale = Number(heightScale);
      this.clearChunks();
      return this;
    }
    setWaterLevel(level) {
      this.waterLevel = Number(level);
      this.clearChunks();
      return this;
    }
    setPalette(palette) {
      this.palette = { ...DEFAULT_2D_PALETTE, ...palette || {} };
      this.clearChunks();
      return this;
    }
    setElevationThresholds(thresholds) {
      this.elevationThresholds = thresholds || {};
      this.clearChunks();
      return this;
    }
    setHeightFn(fnOrAst) {
      this.heightFnSource = this._normalizeScript(fnOrAst);
      this.heightFn = typeof fnOrAst === "function" ? fnOrAst : null;
      this.clearChunks();
      return this;
    }
    setHeightFunction(fnOrAst) {
      return this.setHeightFn(fnOrAst);
    }
    setLandscape(landscape) {
      this.landscape = landscape;
      this.clearChunks();
      return this;
    }
    setBiome(landscape) {
      return this.setLandscape(landscape);
    }
    setMaterials(materials) {
      this.materials = materials || {};
      this.clearChunks();
      return this;
    }
    setBiomeMaterials(materials) {
      return this.setMaterials(materials);
    }
    setSpawnRules(rules) {
      this.spawnRules = rules || null;
      this.spawnRulesSource = this._normalizeScript(this.spawnRules);
      this.clearChunks();
      return this;
    }
    setSpawns(rules) {
      return this.setSpawnRules(rules);
    }
    setSpawnScale(scale) {
      this.spawnScale = Math.max(0.01, Number(scale) || 1);
      this.clearChunks();
      return this;
    }
    setFeatureScale(scale) {
      return this.setSpawnScale(scale);
    }
    setSpawnLocations(locations) {
      this.spawnLocations = locations || null;
      this.spawnLocationsSource = this._normalizeScript(this.spawnLocations);
      this.clearChunks();
      return this;
    }
    setSpawnWhere(locations) {
      return this.setSpawnLocations(locations);
    }
    setFeatureGenerator(generator) {
      const fgAst = this._normalizeScript(generator);
      if (fgAst) {
        this.featureGeneratorSource = fgAst;
        this.featureGenerator = this.runTerrainScript.bind(this, fgAst);
      } else {
        this.featureGeneratorSource = null;
        this.featureGenerator = typeof generator === "function" ? generator : null;
      }
      this.clearChunks();
      return this;
    }
    worldToTile(px, py) {
      return new Coord(Math.floor(px / this.tileSize), Math.floor(py / this.tileSize));
    }
    tileToWorld(tileX, tileY) {
      return new Coord(tileX * this.tileSize, tileY * this.tileSize);
    }
    getHeight(x, y = 0) {
      var sampleScale = this.scale / this.terrainScale;
      var height;
      if (this.heightFnSource || this.heightFn) {
        var args = [
          x / this.terrainScale,
          y / this.terrainScale,
          this.noise,
          this.heightScale,
          this.octaves
        ];
        var customHeight = this.heightFnSource ? this.runTerrainScript(this.heightFnSource, ...args) : this.heightFn(...args);
        if (!Number.isFinite(customHeight)) {
          throw new GameLibCore2.Error("Terrain heightFn must return a finite number.");
        }
        height = customHeight * this.terrainScale;
      } else {
        var broad = this.noise.fbm(x * sampleScale, y * sampleScale, this.octaves);
        if (this.smoothing) {
          var left = this.noise.fbm((x - 0.18) * sampleScale, y * sampleScale, this.octaves);
          var back = this.noise.fbm(x * sampleScale, (y - 0.18) * sampleScale, this.octaves);
          broad = broad * 0.5 + left * 0.25 + back * 0.25;
        }
        var value = broad * 2 - 1;
        if (this.landscape === "mountains") value = value * value * (value < 0 ? -1 : 1) * 1.5;
        if (this.landscape === "plains") value *= 0.35;
        if (this.landscape === "desert") value = broad * 0.6 - 0.15;
        height = value * this.heightScale * this.terrainScale;
      }
      if (this.terrace) {
        var options = typeof this.terrace === "object" ? this.terrace : {};
        var step = Math.max(1e-3, options.step ?? this.heightScale * this.terrainScale / 8);
        var amount = Math.max(0, Math.min(1, options.strength ?? 1));
        var quantized = Math.round(height / step) * step;
        height += (quantized - height) * amount;
      }
      if (this.flatAreaRemoval) {
        var detail = this.noise.fbm(x * sampleScale * 5.5 + 181.1, y * sampleScale * 5.5 + 337.7, 3) - 0.5;
        height += detail * Math.max(Math.abs(this.heightScale) * this.terrainScale * 0.012, 0.01);
      }
      return height;
    }
    getBiomeThresholds() {
      return {
        water: this.elevationThresholds.water ?? this.waterLevel,
        sand: this.elevationThresholds.sand ?? 0,
        rock: this.elevationThresholds.rock ?? 0.4,
        snow: this.elevationThresholds.snow ?? 0.65
      };
    }
    getBiome(x, y = 0) {
      var height = this.getHeight(x, y);
      var thresholds = this.getBiomeThresholds();
      if (height < thresholds.water) return "water";
      if (height < thresholds.sand) return "sand";
      if (height > thresholds.snow) return "snow";
      if (height > thresholds.rock) return "rock";
      return "grass";
    }
    getMaterial(biome) {
      return this.materials && this.materials[biome] != null ? this.materials[biome] : null;
    }
    getBiomeMaterial(biome) {
      return this.getMaterial(biome);
    }
    _locationAllows(x, y) {
      if (!this.spawnLocations && !this.spawnLocationsSource) return true;
      if (this.spawnLocationsSource) return this.runTerrainScript(this.spawnLocationsSource, x, y) !== false;
      if (typeof this.spawnLocations === "function") return this.spawnLocations(x, y) !== false;
      if (Array.isArray(this.spawnLocations)) return this.spawnLocations.some((location2) => {
        var locAst = this._normalizeScript(location2);
        if (locAst) return this.runTerrainScript(locAst, x, y) !== false;
        if (typeof location2 === "function") return location2(x, y);
        var dx = x - (location2.x ?? 0), dy = y - (location2.y ?? 0);
        var radius = location2.radius ?? 0;
        return dx * dx + dy * dy <= radius * radius;
      });
      var location = this.spawnLocations;
      if (location.xMin != null && x < location.xMin) return false;
      if (location.xMax != null && x > location.xMax) return false;
      if (location.yMin != null && y < location.yMin) return false;
      if (location.yMax != null && y > location.yMax) return false;
      return true;
    }
    _spawnAllows(biome, x, y) {
      if (!this._locationAllows(x, y)) return false;
      if (!this.spawnRules && !this.spawnRulesSource) return true;
      if (this.spawnRulesSource) return this.runTerrainScript(this.spawnRulesSource, biome, x, y) !== false;
      if (typeof this.spawnRules === "function") return this.spawnRules(biome, x, y) !== false;
      var rule = this.spawnRules[biome] ?? this.spawnRules.types?.[biome] ?? this.spawnRules;
      if (rule === false) return false;
      if (rule == null) return true;
      if (typeof rule === "number") return this.noise.hash(x, y) < rule;
      var ruleAst = this._normalizeScript(rule);
      if (ruleAst) return this.runTerrainScript(ruleAst, x, y, biome) !== false;
      if (typeof rule === "object") {
        if (rule.enabled === false) return false;
        if (rule.probability != null && this.noise.hash(x, y) >= rule.probability) return false;
        var whereAst = this._normalizeScript(rule.whereSource ?? rule.where);
        if (whereAst && this.runTerrainScript(whereAst, x, y, biome) === false) return false;
        if (!whereAst && typeof rule.where === "function" && rule.where(x, y) === false) return false;
      }
      return true;
    }
    _serializeWorkerConfig() {
      return {
        seed: this.seed,
        scale: this.scale,
        terrainScale: this.terrainScale,
        octaves: this.octaves,
        heightScale: this.heightScale,
        terrace: this.terrace,
        smoothing: this.smoothing,
        flatAreaRemoval: this.flatAreaRemoval,
        landscape: this.landscape,
        tileSize: this.tileSize,
        chunkWidth: this.chunkWidth,
        chunkHeight: this.chunkHeight,
        waterLevel: this.waterLevel,
        elevationThresholds: this.elevationThresholds,
        palette: this.palette,
        materials: this.materials,
        spawnScale: this.spawnScale,
        heightFnSource: this.heightFnSource || null,
        featureGeneratorSource: this.featureGeneratorSource || null,
        spawnRules: typeof this.spawnRules === "function" ? null : this.spawnRules,
        spawnRulesSource: this.spawnRulesSource || null,
        spawnLocations: typeof this.spawnLocations === "function" ? null : this.spawnLocations,
        spawnLocationsSource: this.spawnLocationsSource || null
      };
    }
    generateChunk(chunkX = 0, chunkY = 0, width = this.chunkWidth, height = this.chunkHeight) {
      var key2 = chunkX + ":" + chunkY;
      var originX = chunkX * width, originY = chunkY * height;
      var cells = [], features = [];
      var spacing = Math.max(1, Math.round(1 / this.spawnScale));
      for (var y = 0; y < height; y++) {
        var row = [];
        for (var x = 0; x < width; x++) {
          var worldX = originX + x, worldY = originY + y;
          var elevation = this.getHeight(worldX, worldY);
          var biome = this.getBiome(worldX, worldY);
          row.push({ x: worldX, y: worldY, height: elevation, biome, material: this.getMaterial(biome) });
          if (x % spacing !== 0 || y % spacing !== 0) continue;
          if (this.featureGenerator) {
            var feature = this.featureGenerator(worldX, worldY, elevation, biome);
            if (feature && this._spawnAllows(feature.biome || biome, worldX, worldY)) {
              features.push({ x: worldX, y: worldY, ...feature });
            }
          } else if (this._spawnAllows(biome, worldX, worldY) && biome === "grass" && this.noise.hash(worldX, worldY) > 0.985) {
            features.push({ type: "tree", x: worldX, y: worldY });
          } else if (this._spawnAllows(biome, worldX, worldY) && biome === "water" && this.noise.hash(worldX + 17, worldY + 31) > 0.994) {
            features.push({ type: "river", x: worldX, y: worldY });
          }
        }
        cells.push(row);
      }
      var bounds = new Box2(
        new Coord(originX * this.tileSize, originY * this.tileSize),
        new Size(width * this.tileSize, height * this.tileSize)
      );
      var chunk = { key: key2, chunkX, chunkY, originX, originY, width, height, bounds, cells, features };
      this.chunks.set(key2, chunk);
      return chunk;
    }
    _renderChunkToCanvas(chunk) {
      if (typeof document === "undefined") return null;
      const canvas = document.createElement("canvas");
      canvas.width = chunk.width * this.tileSize;
      canvas.height = chunk.height * this.tileSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      for (let y = 0; y < chunk.height; y++) {
        const row = chunk.cells[y];
        for (let x = 0; x < chunk.width; x++) {
          const cell = row[x];
          const mat = cell.material;
          const px = x * this.tileSize;
          const py = y * this.tileSize;
          if (mat && typeof mat === "object" && (mat instanceof HTMLImageElement || mat instanceof HTMLCanvasElement || mat.width)) {
            ctx.drawImage(mat, px, py, this.tileSize, this.tileSize);
          } else {
            ctx.fillStyle = (typeof mat === "string" ? mat : mat?.color) || this.palette[cell.biome] || DEFAULT_2D_PALETTE.grass;
            ctx.fillRect(px, py, this.tileSize, this.tileSize);
          }
        }
      }
      return canvas;
    }
    _removeChunkFromEngine(chunk, gameLib = this.gameLib) {
      if (!chunk || !gameLib) return;
      if (chunk.renderable && Array.isArray(gameLib._renderables)) {
        const idx = gameLib._renderables.indexOf(chunk.renderable);
        if (idx !== -1) gameLib._renderables.splice(idx, 1);
      }
      chunk.renderable = null;
      if (Array.isArray(chunk.featureSprites) && Array.isArray(gameLib._sprites)) {
        for (const sprite of chunk.featureSprites) {
          const idx = gameLib._sprites.indexOf(sprite);
          if (idx !== -1) gameLib._sprites.splice(idx, 1);
        }
      }
      chunk.featureSprites = null;
    }
    generateChunkRenderable(gameLib, scene, chunkX = 0, chunkY = 0, options = {}) {
      if (!gameLib || typeof gameLib.addRenderable !== "function") {
        throw new GameLibCore2.Error("ProceduralTerrain.generateChunkRenderable requires a GameLib2D instance.");
      }
      this.gameLib = gameLib;
      const width = options.width ?? this.chunkWidth;
      const height = options.height ?? this.chunkHeight;
      const key2 = chunkX + ":" + chunkY;
      const cached = this.chunks.get(key2);
      const chunk = cached && !options.forceRebuild ? cached : this.generateChunk(chunkX, chunkY, width, height);
      if (chunk.renderable) {
        this._removeChunkFromEngine(chunk, gameLib);
      }
      const targetScene = scene ?? gameLib.getScene();
      const canvas = this._renderChunkToCanvas(chunk);
      const renderable = new TerrainChunkRenderable(gameLib, targetScene, chunk, chunk.bounds, canvas);
      gameLib.addRenderable(renderable);
      chunk.renderable = renderable;
      if (options.featurePrototypes) {
        this.createFeatureSprites(gameLib, targetScene, chunk, options.featurePrototypes);
      }
      return renderable;
    }
    createFeatureSprites(gameLib, scene, chunk, prototypes = {}) {
      if (!gameLib || typeof gameLib.addSprite !== "function") {
        throw new GameLibCore2.Error("ProceduralTerrain.createFeatureSprites requires a GameLib2D instance.");
      }
      this.gameLib = gameLib;
      if (Array.isArray(chunk.featureSprites) && Array.isArray(gameLib._sprites)) {
        for (const existing of chunk.featureSprites) {
          const idx = gameLib._sprites.indexOf(existing);
          if (idx !== -1) gameLib._sprites.splice(idx, 1);
        }
      }
      const targetScene = scene ?? gameLib.getScene();
      const sprites = [];
      for (const feature of chunk.features || []) {
        const proto = prototypes[feature.type];
        if (!proto) continue;
        const sprite = new TerrainFeatureSprite(gameLib, targetScene, feature, proto, this.tileSize);
        gameLib.addSprite(sprite);
        sprites.push(sprite);
      }
      chunk.featureSprites = sprites;
      return sprites;
    }
    unloadChunk(chunkX, chunkY) {
      const key2 = chunkX + ":" + chunkY;
      const chunk = this.chunks.get(key2) || this.streamedChunks.get(key2);
      if (chunk) {
        this._removeChunkFromEngine(chunk, this.gameLib);
      }
      this.chunks.delete(key2);
      this.streamedChunks.delete(key2);
      return chunk || null;
    }
    clearChunks() {
      for (const chunk of this.chunks.values()) {
        this._removeChunkFromEngine(chunk, this.gameLib);
      }
      this.chunks.clear();
      this.streamedChunks.clear();
      return this;
    }
    generate(width = this.chunkWidth, height = this.chunkHeight, originX = 0, originY = 0) {
      return this.generateChunk(Math.floor(originX / width), Math.floor(originY / height), width, height);
    }
    generateGrid(width = this.chunkWidth, height = this.chunkHeight, originX = 0, originY = 0) {
      return this.generate(width, height, originX, originY).cells;
    }
    getTile(x, y) {
      var biome = this.getBiome(x, y);
      return { x, y, height: this.getHeight(x, y), biome, material: this.getMaterial(biome) };
    }
    getTileAtWorld(px, py) {
      const tile = this.worldToTile(px, py);
      return this.getTile(tile.x, tile.y);
    }
    stream(gameLibOrTarget, sceneOrRadius = 1, radius = 1, width = this.chunkWidth, height = this.chunkHeight) {
      if (gameLibOrTarget && typeof gameLibOrTarget.addRenderable === "function") {
        const gameLib = gameLibOrTarget;
        this.gameLib = gameLib;
        const scene = typeof sceneOrRadius === "string" ? sceneOrRadius : gameLib.getScene();
        const padRadius2 = typeof sceneOrRadius === "number" ? sceneOrRadius : radius;
        const viewport = gameLib._viewport;
        const chunkPxW = width * this.tileSize;
        const chunkPxH = height * this.tileSize;
        const minChunkX = Math.floor(viewport.x / chunkPxW) - padRadius2;
        const maxChunkX = Math.floor((viewport.x + viewport.width) / chunkPxW) + padRadius2;
        const minChunkY = Math.floor(viewport.y / chunkPxH) - padRadius2;
        const maxChunkY = Math.floor((viewport.y + viewport.height) / chunkPxH) + padRadius2;
        const activeKeys = /* @__PURE__ */ new Set();
        const renderables = [];
        for (let cy = minChunkY; cy <= maxChunkY; cy++) {
          for (let cx = minChunkX; cx <= maxChunkX; cx++) {
            const key2 = cx + ":" + cy;
            activeKeys.add(key2);
            const cached = this.chunks.get(key2);
            if (cached && cached.renderable && cached.renderable.scene === scene) {
              this.streamedChunks.set(key2, cached);
              renderables.push(cached.renderable);
            } else {
              const renderable = this.generateChunkRenderable(gameLib, scene, cx, cy, { width, height });
              this.streamedChunks.set(key2, renderable.chunk);
              renderables.push(renderable);
            }
          }
        }
        for (const key2 of Array.from(this.streamedChunks.keys())) {
          if (!activeKeys.has(key2)) {
            const [ux, uy] = key2.split(":").map(Number);
            this.unloadChunk(ux, uy);
          }
        }
        return renderables;
      }
      const padRadius = typeof sceneOrRadius === "number" ? sceneOrRadius : radius;
      const position = gameLibOrTarget?.coord || gameLibOrTarget?.position || gameLibOrTarget;
      const px = Number(position?.x ?? 0);
      const py = Number(position?.y ?? position?.z ?? 0);
      const centerX = Math.floor(px / (width * this.tileSize));
      const centerY = Math.floor(py / (height * this.tileSize));
      const chunks = [];
      for (let chunkY = centerY - padRadius; chunkY <= centerY + padRadius; chunkY++) {
        for (let chunkX = centerX - padRadius; chunkX <= centerX + padRadius; chunkX++) {
          chunks.push({ chunkX, chunkY, width, height });
        }
      }
      return generateChunksInWorker(this, chunks);
    }
    streamAroundViewport(gameLib, scene, radius = 1, width = this.chunkWidth, height = this.chunkHeight) {
      return this.stream(gameLib, scene, radius, width, height);
    }
  };
  var LandscapeGenerator = class extends ProceduralTerrain {
  };

  // src/2D/Terrain/index.js
  var Terrain = class {
    static ProceduralTerrain = ProceduralTerrain;
    static LandscapeGenerator = LandscapeGenerator;
  };

  // src/2D/index.js
  var GameLib2D2 = class {
    constructor() {
      throw new GameLibCore.Error("Wrapper class GameLib2D may not be constructed!");
    }
    static Coord = Coord;
    static Size = Size;
    static Box = Box2;
    static Rotation = Rotation;
    static Renderable = Renderable;
    static Sprite = Sprite;
    static GameLib = GameLib;
    static UI = UI;
    static Physics = Physics;
    static World = World;
    static RigidBody = RigidBody;
    static Collider = Collider;
    static BoxCollider = BoxCollider;
    static CircleCollider = CircleCollider;
    static PhysicsMaterial = PhysicsMaterial;
    static Particles = Particles;
    static ProceduralTerrain = ProceduralTerrain;
    static LandscapeGenerator = LandscapeGenerator;
    static Terrain = Terrain;
  };

  // src/3D/Utils/ModelConverters.js
  var ModelConverters = class {
    constructor() {
      throw new GameLibCore2.Error("Class ModelConverters may not be constructed!");
    }
    static async gltf2gml(blobs) {
      const files = Array.isArray(blobs) ? blobs : [blobs];
      const entries = await Promise.all(files.map(async (file, index) => {
        if (file instanceof ArrayBuffer) return { name: `model-${index}.gltf`, buffer: file };
        if (ArrayBuffer.isView(file)) return { name: `model-${index}.gltf`, buffer: file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) };
        if (file instanceof Blob) return { name: file.name || `model-${index}.gltf`, buffer: await file.arrayBuffer() };
        throw new GameLibCore2.Error("gltf2gml expects a Blob, ArrayBuffer, typed-array view, or array of those values.");
      }));
      const fail = (message) => {
        throw new GameLibCore2.Error(message);
      };
      const readU32 = (view2, offset2) => view2.getUint32(offset2, true);
      let source = entries.find((entry) => /\.glb$/i.test(entry.name));
      let json, glbBinary = null;
      if (source) {
        const buffer = source.buffer, view2 = new DataView(buffer);
        if (view2.byteLength < 20 || readU32(view2, 0) !== 1179937895 || readU32(view2, 4) !== 2 || readU32(view2, 8) !== view2.byteLength) fail("Invalid or unsupported GLB file.");
        let offset2 = 12;
        while (offset2 < view2.byteLength) {
          if (offset2 + 8 > view2.byteLength) fail("Truncated GLB chunk header.");
          const length = readU32(view2, offset2), type = readU32(view2, offset2 + 4);
          offset2 += 8;
          if (offset2 + length > view2.byteLength) fail("GLB chunk extends beyond the file.");
          const chunk = buffer.slice(offset2, offset2 + length);
          if (type === 1313821514) json = JSON.parse(new TextDecoder().decode(chunk).replace(/[\u0000\u0020]+$/g, ""));
          if (type === 5130562 && glbBinary === null) glbBinary = chunk;
          offset2 += length;
        }
        if (!json) fail("GLB has no JSON chunk.");
      } else {
        source = entries.find((entry) => /\.gltf$/i.test(entry.name)) || entries[0];
        if (!source) fail("No glTF input was provided.");
        try {
          json = JSON.parse(new TextDecoder().decode(source.buffer));
        } catch {
          fail("The glTF input is not valid JSON.");
        }
      }
      if (json.asset?.version?.split(".")[0] !== "2") fail("Only glTF 2.x assets are supported.");
      const decodeDataUri = (uri) => {
        const comma = uri.indexOf(",");
        if (comma < 0) fail("Malformed data URI in glTF buffer.");
        const metadata = uri.slice(0, comma), payload = uri.slice(comma + 1);
        if (/;base64/i.test(metadata)) {
          const raw = atob(payload), bytes2 = new Uint8Array(raw.length);
          for (let i2 = 0; i2 < raw.length; i2++) bytes2[i2] = raw.charCodeAt(i2);
          return bytes2.buffer;
        }
        return new TextEncoder().encode(decodeURIComponent(payload)).buffer;
      };
      const buffers = [];
      for (let i2 = 0; i2 < (json.buffers || []).length; i2++) {
        const definition = json.buffers[i2];
        if (definition.uri) {
          if (/^data:/i.test(definition.uri)) buffers.push(decodeDataUri(definition.uri));
          else {
            const wanted = decodeURIComponent(definition.uri.split("/").pop());
            const match = entries.find((entry) => entry.name.split("/").pop() === wanted);
            if (!match) fail(`Missing external glTF buffer: ${wanted}`);
            buffers.push(match.buffer);
          }
        } else if (i2 === 0 && glbBinary) buffers.push(glbBinary);
        else fail(`No data found for glTF buffer ${i2}.`);
      }
      const components = { 5120: [1, "getInt8"], 5121: [1, "getUint8"], 5122: [2, "getInt16"], 5123: [2, "getUint16"], 5125: [4, "getUint32"], 5126: [4, "getFloat32"] };
      const itemCounts = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
      const accessor = (index) => {
        const def = json.accessors?.[index], info = components[def?.componentType], count = itemCounts[def?.type];
        if (!def || !info || !count || def.sparse || def.bufferView === void 0) fail(`Unsupported or invalid glTF accessor ${index}.`);
        const viewDef = json.bufferViews?.[def.bufferView], buffer = buffers[viewDef?.buffer];
        if (!viewDef || !buffer) fail(`Accessor ${index} references missing buffer data.`);
        const [size, getter] = info, itemSize = size * count, stride = viewDef.byteStride || itemSize;
        const start = (viewDef.byteOffset || 0) + (def.byteOffset || 0), end = def.count ? start + (def.count - 1) * stride + itemSize : start;
        if (!Number.isInteger(def.count) || def.count < 0 || stride < itemSize || end > (viewDef.byteOffset || 0) + viewDef.byteLength || end > buffer.byteLength) fail(`Accessor ${index} data is out of bounds.`);
        const data = new DataView(buffer), values = new Array(def.count * count);
        for (let i2 = 0; i2 < def.count; i2++) for (let c = 0; c < count; c++) {
          let value = data[getter](start + i2 * stride + c * size, true);
          if (def.normalized && def.componentType !== 5126) value = def.componentType === 5120 ? Math.max(value / 127, -1) : def.componentType === 5121 ? value / 255 : def.componentType === 5122 ? Math.max(value / 32767, -1) : value / 65535;
          values[i2 * count + c] = value;
        }
        return { values, count: def.count, components: count };
      };
      const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
      const multiply = (a, b) => {
        const out = new Array(16).fill(0);
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
        return out;
      };
      const nodeMatrix = (node) => {
        if (node.matrix) return node.matrix;
        const [x, y, z, w] = node.rotation || [0, 0, 0, 1], [sx, sy, sz] = node.scale || [1, 1, 1], [tx, ty, tz] = node.translation || [0, 0, 0];
        return [(1 - 2 * y * y - 2 * z * z) * sx, (2 * x * y + 2 * w * z) * sx, (2 * x * z - 2 * w * y) * sx, 0, (2 * x * y - 2 * w * z) * sy, (1 - 2 * x * x - 2 * z * z) * sy, (2 * y * z + 2 * w * x) * sy, 0, (2 * x * z + 2 * w * y) * sz, (2 * y * z - 2 * w * x) * sz, (1 - 2 * x * x - 2 * y * y) * sz, 0, tx, ty, tz, 1];
      };
      const position = (m, x, y, z) => {
        const w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
        return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
      };
      const normalTransform = (m, x, y, z) => {
        const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i2 = m[10], A = e * i2 - f * h, B = f * g - d * i2, C = d * h - e * g, det = a * A + b * B + c * C;
        if (Math.abs(det) < 1e-12) fail("Cannot convert a mesh with a singular node transform.");
        const q = 1 / det, nx = (A * x + (c * h - b * i2) * y + (b * f - c * e) * z) * q, ny = (B * x + (a * i2 - c * g) * y + (c * d - a * f) * z) * q, nz = (C * x + (b * g - a * h) * y + (a * e - b * d) * z) * q, len = Math.hypot(nx, ny, nz) || 1;
        return [nx / len, ny / len, nz / len];
      };
      const meshes = [], materials = json.materials || [];
      const addMesh = (definition, world, nodeName) => {
        for (let p = 0; p < (definition.primitives || []).length; p++) {
          const primitive = definition.primitives[p];
          if ((primitive.mode ?? 4) !== 4) fail("Only triangle-list glTF primitives are supported.");
          if (primitive.attributes?.POSITION === void 0) fail("Every glTF primitive must have POSITION data.");
          const pos = accessor(primitive.attributes.POSITION);
          if (pos.components !== 3) fail("POSITION must be a VEC3 accessor.");
          const indices = primitive.indices === void 0 ? Array.from({ length: pos.count }, (_, i2) => i2) : accessor(primitive.indices).values;
          if (!indices.length || indices.length % 3) continue;
          if (indices.some((index) => !Number.isInteger(index) || index < 0 || index >= pos.count)) fail("Primitive has an invalid vertex index.");
          let normals = primitive.attributes.NORMAL === void 0 ? new Array(pos.values.length).fill(0) : accessor(primitive.attributes.NORMAL).values;
          if (normals.length !== pos.values.length) fail("NORMAL must match POSITION vertex count.");
          if (primitive.attributes.NORMAL === void 0) for (let j = 0; j < indices.length; j += 3) {
            const a = indices[j] * 3, b = indices[j + 1] * 3, c = indices[j + 2] * 3, ux = pos.values[b] - pos.values[a], uy = pos.values[b + 1] - pos.values[a + 1], uz = pos.values[b + 2] - pos.values[a + 2], vx = pos.values[c] - pos.values[a], vy = pos.values[c + 1] - pos.values[a + 1], vz = pos.values[c + 2] - pos.values[a + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
            for (const k of [a, b, c]) {
              normals[k] += n[0];
              normals[k + 1] += n[1];
              normals[k + 2] += n[2];
            }
          }
          const tex = primitive.attributes.TEXCOORD_0 === void 0 ? { values: new Array(pos.count * 2).fill(0), count: pos.count, components: 2 } : accessor(primitive.attributes.TEXCOORD_0);
          if (tex.components !== 2 || tex.count !== pos.count) fail("TEXCOORD_0 must be a VEC2 matching POSITION.");
          const positions = [], transformedNormals = [];
          for (let i2 = 0; i2 < pos.values.length; i2 += 3) positions.push(...position(world, pos.values[i2], pos.values[i2 + 1], pos.values[i2 + 2]));
          for (let i2 = 0; i2 < normals.length; i2 += 3) transformedNormals.push(...normalTransform(world, normals[i2], normals[i2 + 1], normals[i2 + 2]));
          const material = materials[primitive.material] || {}, color = material.pbrMetallicRoughness?.baseColorFactor || [1, 1, 1, 1];
          const name = definition.name || nodeName || `mesh_${meshes.length}`;
          meshes.push({ name: definition.primitives.length > 1 ? `${name}_${p}` : name, positions, normals: transformedNormals, uv: tex.values, indices, color });
        }
      };
      const nodes = json.nodes || [], visited = /* @__PURE__ */ new Set();
      const visit = (nodeIndex, parent) => {
        if (visited.has(nodeIndex)) fail("glTF node graph contains a cycle or repeated node instance.");
        const node = nodes[nodeIndex];
        if (!node) fail(`Missing glTF node ${nodeIndex}.`);
        visited.add(nodeIndex);
        const world = multiply(parent, nodeMatrix(node));
        if (node.mesh !== void 0) {
          const mesh = json.meshes?.[node.mesh];
          if (!mesh) fail(`Node references missing mesh ${node.mesh}.`);
          addMesh(mesh, world, node.name);
        }
        for (const child of node.children || []) visit(child, world);
        visited.delete(nodeIndex);
      };
      if (nodes.length) {
        const scene = (json.scenes || [])[json.scene ?? 0];
        if (scene) for (const root of scene.nodes || []) visit(root, identity());
        else if (!(json.scenes || []).length) {
          for (let i2 = 0; i2 < nodes.length; i2++) if (!nodes.some((node) => (node.children || []).includes(i2))) visit(i2, identity());
        }
      } else for (const mesh of json.meshes || []) addMesh(mesh, identity(), mesh.name);
      if (!meshes.length) fail("No supported triangle meshes found in the glTF asset.");
      const encoder = new TextEncoder(), encoded = meshes.map((mesh) => ({ mesh, name: encoder.encode(mesh.name), vertices: mesh.positions.length / 3, indices: mesh.indices.length }));
      if (encoded.length > 65535 || encoded.some((item) => item.name.length > 65535 || item.vertices > 4294967295 || item.indices > 4294967295)) fail("Model exceeds GML1 format limits.");
      const total = 8 + encoded.reduce((size, item) => size + 2 + item.name.length + 8 + 16 + (item.vertices * 8 + item.indices) * 4, 0);
      if (!Number.isSafeInteger(total)) fail("Output model is too large.");
      const output = new ArrayBuffer(total), view = new DataView(output), bytes = new Uint8Array(output);
      bytes.set(encoder.encode("GML1"));
      view.setUint16(4, 1, true);
      view.setUint16(6, encoded.length, true);
      let offset = 8;
      const put16 = (value) => {
        view.setUint16(offset, value, true);
        offset += 2;
      }, put32 = (value) => {
        view.setUint32(offset, value, true);
        offset += 4;
      }, putFloats = (values) => {
        for (const value of values) {
          if (!Number.isFinite(value)) fail("Model contains a non-finite numeric value.");
          view.setFloat32(offset, value, true);
          offset += 4;
        }
      };
      for (const { mesh, name, vertices, indices } of encoded) {
        put16(name.length);
        bytes.set(name, offset);
        offset += name.length;
        put32(vertices);
        put32(indices);
        putFloats(mesh.color.length === 4 ? mesh.color : [1, 1, 1, 1]);
        putFloats(mesh.positions);
        putFloats(mesh.normals);
        putFloats(mesh.uv);
        for (const index of mesh.indices) put32(index);
      }
      return new Blob([output], { type: "application/octet-stream" });
    }
  };

  // src/3D/Utils/index.js
  var Utils2 = class {
    constructor() {
      throw new GameLibError("Class GameLib3D.Utils may not be constructed!");
    }
    static ModelConverters = ModelConverters;
  };

  // src/3D/Object.js
  var Object2 = class {
    constructor(gameLib, scene) {
      this._gameLib = gameLib;
      this._gl = this._gameLib.webgl;
      this.scene = scene;
      this.group = null;
    }
    setup() {
    }
    update(camera) {
    }
    draw(camera) {
    }
  };

  // src/3D/ShaderFactory/Node.js
  var Node = class {
    constructor() {
      this.canHaveChildren = false;
      this.canAddNode = false;
      this.canAddVar = false;
      this.canAddHeader = false;
      this._nodes = [];
      this._parent = null;
      this.text = null;
    }
    addNode(node) {
      if (!node.canAddNode) {
        throw new GameLibCore2.Error("Cannot add a GameLib3D.ShaderFactory.Node that has canAddNode set to false!");
      }
      if (!this.canHaveChildren) {
        throw new GameLibCore2.Error("Trying to add children to a GameLib3D.ShaderFactory.Node that cannot contain children!");
      }
      node._parent = this;
      this._nodes.push(node);
    }
  };

  // src/3D/ShaderFactory/Modifiers/Variable.js
  var Variable = class {
    constructor({ input = false, output = false, uniform = false, attribute = false, varying = false, constant = false, precision = null } = {}) {
      this._input = input;
      this._output = output;
      this._uniform = uniform;
      this._attribute = attribute;
      this._varying = varying;
      this._constant = constant;
      this._precision = precision;
      this.text = null;
      this.update();
    }
    update() {
      var includeProps = ["_input", "_output", "_uniform", "_attribute", "_varying"];
      var matchedProps = 0;
      for (var i2 = 0; i2 < includeProps.length; i2++) {
        var prop = includeProps[i2];
        if (this[prop]) matchedProps += 1;
      }
      if (matchedProps > 1) {
        throw new GameLibCore2.Error("Class GameLib3D.ShaderFactory.Modifiers.Variable has conflicting properties!");
      }
      this.text = "";
      if (this._constant) this.text += "const ";
      if (this._input) this.text += "in ";
      if (this._output) this.text += "out ";
      if (this._uniform) this.text += "uniform ";
      if (this._attribute) this.text += "attribute ";
      if (this._varying) this.text += "varying ";
      if (this._precision) this.text += `${this._precision} `;
    }
    get input() {
      return this._input;
    }
    set input(value) {
      this._input = value;
      this.update();
    }
    get output() {
      return this._output;
    }
    set output(value) {
      this._output = value;
      this.update();
    }
    get uniform() {
      return this._uniform;
    }
    set uniform(value) {
      this._uniform = value;
      this.update();
    }
    get attribute() {
      return this._attribute;
    }
    set attribute(value) {
      this._attribute = value;
      this.update();
    }
    get varying() {
      return this._varying;
    }
    set varying(value) {
      this._varying = value;
      this.update();
    }
    get constant() {
      return this._constant;
    }
    set constant(value) {
      this._constant = value;
      this.update();
    }
    get precision() {
      return this._precision;
    }
    set precision(value) {
      this._precision = value;
      this.update();
    }
  };

  // src/3D/ShaderFactory/Modifiers/index.js
  var Modifiers = class {
    constructor() {
      throw new GameLibCore2.Error("Class GameLib3D.ShaderFactory.Modifiers may not be constructed!");
    }
    static Variable = Variable;
  };

  // src/3D/ShaderFactory/FunctionParam.js
  var FunctionParam = class {
    constructor(type, name, modifiers) {
      if (!modifiers || !Modifiers.Variable) modifiers = new Modifiers.Variable();
      modifiers.update();
      this._type = type;
      this._name = name;
      this._modifiers = modifiers;
      this.text = `${this._modifiers.text}${this._type} ${this._name}`;
    }
  };

  // src/3D/ShaderFactory/VariableTypes.js
  var VariableTypes = {
    "VECTOR": {
      "FLOAT": {
        "2": "vec2",
        "3": "vec3",
        "4": "vec4"
      },
      "DOUBLE": {
        "2": "dvec2",
        "3": "dvec3",
        "4": "dvec4"
      },
      "INT": {
        "2": "ivec2",
        "3": "ivec3",
        "4": "ivec4"
      },
      "UINT": {
        "2": "uvec2",
        "3": "uvec3",
        "4": "uvec4"
      },
      "BOOL": {
        "2": "bvec2",
        "3": "bvec3",
        "4": "bvec4"
      }
    },
    "MATRIX": {
      "2": "mat2",
      "3": "mat3",
      "4": "mat4",
      "custom": function(rows, cols) {
        return `mat${rows}x${cols}`;
      }
    },
    "FLOAT": "float",
    "DOUBLE": "double",
    "INT": "int",
    "UINT": "uint",
    "BOOL": "bool",
    "VOID": "void",
    "SAMPLER": {
      "2D": "sampler2D"
    }
  };

  // src/3D/ShaderFactory/PrecisionTypes.js
  var PrecisionTypes = {
    "LOW": "lowp",
    "MEDIUM": "mediump",
    "HIGH": "highp"
  };

  // src/3D/ShaderFactory/NodeTypes/NodeTypes.js
  var NodeTypes = class {
    constructor() {
      throw new GameLibCore2.Error("Class GameLib3D.ShaderFactory.NodeTypes may not be constructed!");
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Header.js
  NodeTypes.Header = class HeaderNode extends Node {
    constructor(type, ...data) {
      super();
      this.canAddHeader = true;
      this._type = type;
      this._data = data;
      var joinedData = this._data.join(" ");
      this.text = `#${this._type} ${joinedData}`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Variable.js
  NodeTypes.Variable = class VariableNode extends Node {
    constructor(type, name, modifiers = null, initialValue = null) {
      super();
      if (!modifiers || !(modifiers instanceof Modifiers.Variable)) modifiers = new Modifiers.Variable();
      modifiers.update();
      this.canAddNode = true;
      this.canAddVar = true;
      this._type = type;
      this._name = name;
      this._modifiers = modifiers;
      this._initialValue = initialValue;
      var initialValueText = "";
      if (this._initialValue !== null) {
        var valueString = this._initialValue.text;
        initialValueText = ` = ${valueString}`;
      }
      this.text = `${this._modifiers.text}${this._type} ${this._name}${initialValueText};`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Function.js
  NodeTypes.Function = class FunctionNode extends Node {
    constructor(type, name, params) {
      super();
      this.canAddNode = true;
      this.canHaveChildren = true;
      this._type = type;
      this._name = name;
      this._params = params;
      var paramsText = this._params.join(", ");
      this._startText = `${this._type} ${this._name}(${paramsText}) {
`;
      this._endText = "\n}";
      this.update();
    }
    update() {
      var nodeTexts = [];
      for (var i2 = 0; i2 < this._nodes.length; i2++) {
        nodeTexts.push(this._nodes[i2].text);
      }
      var nodesText = nodeTexts.join("\n");
      this.text = `${this._startText}${nodesText}${this._endText}`;
    }
    addNode(node) {
      if (!node.canAddNode) {
        throw new GameLibCore2.Error("Cannot add a GameLib3D.ShaderFactory.Node that has canAddNode set to false!");
      }
      if (!this.canHaveChildren) {
        throw new GameLibCore2.Error("Trying to add children to a GameLib3D.ShaderFactory.Node that cannot contain children!");
      }
      node._parent = this;
      this._nodes.push(node);
      this.update();
    }
  };

  // src/3D/ShaderFactory/NodeTypes/MainFunction.js
  NodeTypes.MainFunction = class MainFunctionNode extends NodeTypes.Function {
    constructor() {
      super(VariableTypes.VOID, "main", []);
    }
  };

  // src/3D/ShaderFactory/NodeTypes/AssignVariable.js
  NodeTypes.AssignVariable = class AssignVariableNode extends Node {
    constructor(target, node) {
      super();
      this._target = target;
      this._node = node;
      this.canAddNode = true;
      this.text = `${this._target} = ${this._node.text};`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Constant.js
  NodeTypes.Constant = class ConstantNode extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = value;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Symbol.js
  NodeTypes.Symbol = class SymbolNode extends Node {
    constructor(name) {
      super();
      this._name = name;
      this.text = name;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Add.js
  NodeTypes.Add = class AddNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      this.text = valueTexts.join(" + ");
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Subtract.js
  NodeTypes.Subtract = class SubtractNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      this.text = valueTexts.join(" - ");
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Multiply.js
  NodeTypes.Multiply = class MultiplyNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      this.text = valueTexts.join(" * ");
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Divide.js
  NodeTypes.Divide = class DivideNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      this.text = valueTexts.join(" / ");
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Vector.js
  NodeTypes.Vector = class VectorNode extends Node {
    constructor(type, ...values) {
      super();
      this._type = type;
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      var joinedValues = valueTexts.join(", ");
      this.text = `${this._type}(${joinedValues})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Normalize.js
  NodeTypes.Normalize = class NormalizeNode extends Node {
    constructor(value) {
      super();
      this._value = value;
      var valueText = this._value.text;
      this.text = `normalize(${valueText})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Precision.js
  NodeTypes.Precision = class PrecisionNode extends Node {
    constructor(type, precision) {
      super();
      this.canAddHeader = true;
      this._type = type;
      this._precision = precision;
      this.text = `precision ${this._precision} ${this._type};`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Dot.js
  NodeTypes.Dot = class DotNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      var valuesText = valueTexts.join(", ");
      this.text = `dot(${valuesText})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Max.js
  NodeTypes.Max = class MaxNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      var valuesText = valueTexts.join(", ");
      this.text = `max(${valuesText})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/XYZ.js
  NodeTypes.XYZ = class XYZNode extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = `(${this._value.text}).xyz`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Group.js
  NodeTypes.Group = class GroupNode extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = `(${this._value.text})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Texture2D.js
  NodeTypes.Texture2D = class Texture2DNode extends Node {
    constructor(value1, value2) {
      super();
      this._value1 = value1;
      this._value2 = value2;
      this.text = `texture2D(${value1.text}, ${value2.text})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/RGB.js
  NodeTypes.RGB = class RGBNode extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = `(${this._value.text}).rgb`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/A.js
  NodeTypes.A = class ANode extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = `(${this._value.text}).a`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Length.js
  NodeTypes.Length = class LengthNode extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = `length(${this._value.text})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Exp2.js
  NodeTypes.Exp2 = class Exp2Node extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = `exp2(${this._value.text})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Define.js
  NodeTypes.Define = class DefineNode extends Node {
    constructor(name, value) {
      super();
      this.canAddNode = true;
      this._name = name;
      this._value = value;
      this.text = `#define ${this._name} ${this._value.text}`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Negative.js
  NodeTypes.Negative = class NegativeNode extends Node {
    constructor(value) {
      super();
      this._value = value;
      this.text = `-${this._value.text}`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Clamp.js
  NodeTypes.Clamp = class ClampNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      var valuesText = valueTexts.join(", ");
      this.text = `clamp(${valuesText})`;
    }
  };

  // src/3D/ShaderFactory/NodeTypes/Mix.js
  NodeTypes.Mix = class MixNode extends Node {
    constructor(...values) {
      super();
      this._values = values;
      var valueTexts = [];
      for (var i2 = 0; i2 < this._values.length; i2++) {
        valueTexts.push(this._values[i2].text);
      }
      var valuesText = valueTexts.join(", ");
      this.text = `mix(${valuesText})`;
    }
  };

  // src/3D/ShaderFactory/Program.js
  var Program = class {
    constructor() {
      this._header = [];
      this._vars = [];
      this._nodes = [];
    }
    get header() {
      return this._header;
    }
    get vars() {
      return this._vars;
    }
    get nodes() {
      return this._nodes;
    }
    addNode(node) {
      if (!node.canAddNode) {
        throw new GameLibCore2.Error("Cannot add a GameLib3D.ShaderFactory.Node that has canAddNode set to false!");
      }
      node._parent = this;
      this._nodes.push(node);
    }
    addVar(node) {
      if (!node.canAddVar) {
        throw new GameLibCore2.Error("Cannot add a GameLib3D.ShaderFactory.Node as a variable that has canAddVar set to false!");
      }
      node._parent = this;
      this._vars.push(node);
    }
    addHeader(node) {
      if (!node.canAddHeader) {
        throw new GameLibCore2.Error("Cannot add a GameLib3D.ShaderFactory.Node as a header that has canAddHeader set to false!");
      }
      node._parent = this;
      this._header.push(node);
    }
  };

  // src/3D/ShaderFactory/index.js
  var ShaderFactory = class {
    constructor() {
      throw new GameLibCore2.Error("Class GameLib3D.ShaderFactory may not be constructed!");
    }
    static Node = Node;
    static Modifiers = Modifiers;
    static FunctionParam = FunctionParam;
    static VariableTypes = VariableTypes;
    static PrecisionTypes = PrecisionTypes;
    static NodeTypes = NodeTypes;
    static Program = Program;
    static compileFactory(shaderFactoryProgram) {
      var headers = shaderFactoryProgram.header;
      var headerTexts = [];
      for (var i2 = 0; i2 < headers.length; i2++) {
        headerTexts.push(headers[i2].text);
      }
      var headersText = headerTexts.join("\n");
      var vars = shaderFactoryProgram.vars;
      var varTexts = [];
      for (var i2 = 0; i2 < vars.length; i2++) {
        varTexts.push(vars[i2].text);
      }
      var varsText = varTexts.join("\n");
      var nodes = shaderFactoryProgram.nodes;
      var nodeTexts = [];
      for (var i2 = 0; i2 < nodes.length; i2++) {
        nodeTexts.push(nodes[i2].text);
      }
      var nodesText = nodeTexts.join("\n");
      var result = `${headersText}
${varsText}
${nodesText}`;
      return result;
    }
  };

  // src/Shaders/UI/Vertex/GL1.glsl
  var GL1_default = "attribute vec2 aPosition;\nattribute vec4 aColor;\nuniform vec2 uResolution;\nvarying vec4 vColor;\nvoid main() {\n  vec2 clipPosition = (aPosition / uResolution) * 2.0 - 1.0;\n  clipPosition.y *= -1.0;\n  gl_Position = vec4(clipPosition, 0.0, 1.0);\n  vColor = aColor;\n}\n";

  // src/Shaders/UI/Fragment/GL1.glsl
  var GL1_default2 = "precision mediump float;\nvarying vec4 vColor;\nvoid main() {\n  gl_FragColor = vColor;\n}\n";

  // src/Shaders/UI/Vertex/GL2.glsl
  var GL2_default = "#version 300 es\nin vec2 aPosition;\nin vec4 aColor;\nuniform vec2 uResolution;\nout vec4 vColor;\nvoid main() {\n  vec2 clipPosition = (aPosition / uResolution) * 2.0 - 1.0;\n  clipPosition.y *= -1.0;\n  gl_Position = vec4(clipPosition, 0.0, 1.0);\n  vColor = aColor;\n}\n";

  // src/Shaders/UI/Fragment/GL2.glsl
  var GL2_default2 = "#version 300 es\nprecision mediump float;\nin vec4 vColor;\nout vec4 outColor;\nvoid main() {\n  outColor = vColor;\n}\n";

  // src/Shaders/UITexture/Vertex/GL1.glsl
  var GL1_default3 = "attribute vec2 aPosition;\nattribute vec2 aUV;\nuniform vec2 uResolution;\nvarying vec2 vUV;\nvoid main() {\n  vec2 clipPosition = (aPosition / uResolution) * 2.0 - 1.0;\n  clipPosition.y *= -1.0;\n  gl_Position = vec4(clipPosition, 0.0, 1.0);\n  vUV = aUV;\n}\n";

  // src/Shaders/UITexture/Fragment/GL1.glsl
  var GL1_default4 = "precision mediump float;\nvarying vec2 vUV;\nuniform sampler2D uTexture;\nvoid main() {\n  gl_FragColor = texture2D(uTexture, vUV);\n}\n";

  // src/Shaders/UITexture/Vertex/GL2.glsl
  var GL2_default3 = "#version 300 es\nin vec2 aPosition;\nin vec2 aUV;\nuniform vec2 uResolution;\nout vec2 vUV;\nvoid main() {\n  vec2 clipPosition = (aPosition / uResolution) * 2.0 - 1.0;\n  clipPosition.y *= -1.0;\n  gl_Position = vec4(clipPosition, 0.0, 1.0);\n  vUV = aUV;\n}\n";

  // src/Shaders/UITexture/Fragment/GL2.glsl
  var GL2_default4 = "#version 300 es\nprecision mediump float;\nin vec2 vUV;\nuniform sampler2D uTexture;\nout vec4 outColor;\nvoid main() {\n  outColor = texture(uTexture, vUV);\n}\n";

  // src/3D/UI/UIRenderer.js
  var UIRenderer = class {
    constructor(gameLib) {
      this._gameLib = gameLib;
      this._uiObjects = [];
      this._vertices = [];
      this._program = null;
      this._buffer = null;
      this._positionLocation = null;
      this._colorLocation = null;
      this._resolutionLocation = null;
      this._textureProgram = null;
      this._textureBuffer = null;
      this._texturePositionLocation = null;
      this._textureUVLocation = null;
      this._textureResolutionLocation = null;
      this._textureSamplerLocation = null;
    }
    _getVertexShaderSource(webgl2) {
      if (webgl2) {
        return GL2_default;
      } else {
        return GL1_default;
      }
    }
    _getFragmentShaderSource(webgl2) {
      if (webgl2) {
        return GL2_default2;
      } else {
        return GL1_default2;
      }
    }
    _getTextureVertexShaderSource(webgl2) {
      if (webgl2) {
        return GL2_default3;
      } else {
        return GL1_default3;
      }
    }
    _getTextureFragmentShaderSource(webgl2) {
      if (webgl2) {
        return GL2_default4;
      } else {
        return GL1_default4;
      }
    }
    _initializeTextureRenderer() {
      if (this._textureProgram) return true;
      var gl = this._gameLib.webgl;
      var webgl2 = !this._gameLib.options || this._gameLib.options.webGL2 !== false;
      var vertexSource = this._getTextureVertexShaderSource(webgl2);
      var fragmentSource = this._getTextureFragmentShaderSource(webgl2);
      var vertexShader = this._gameLib.compileShader(gl.VERTEX_SHADER, vertexSource);
      var fragmentShader = this._gameLib.compileShader(gl.FRAGMENT_SHADER, fragmentSource);
      if (!vertexShader || !fragmentShader) return false;
      this._textureProgram = this._gameLib.createProgram(vertexShader, fragmentShader);
      if (!this._textureProgram) return false;
      this._textureBuffer = gl.createBuffer();
      this._texturePositionLocation = gl.getAttribLocation(this._textureProgram, "aPosition");
      this._textureUVLocation = gl.getAttribLocation(this._textureProgram, "aUV");
      this._textureResolutionLocation = gl.getUniformLocation(this._textureProgram, "uResolution");
      this._textureSamplerLocation = gl.getUniformLocation(this._textureProgram, "uTexture");
      return Boolean(this._textureBuffer);
    }
    _renderTexturedObject(object) {
      var gl = this._gameLib.webgl;
      var source = object.source;
      if (!source || !this._initializeTextureRenderer()) return;
      if (!this._textureProgram || !this._textureBuffer) return;
      if (!object._glTexture) {
        object._glTexture = gl.createTexture();
        object.textureDirty = true;
        gl.bindTexture(gl.TEXTURE_2D, object._glTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, object._glTexture);
      if (object.textureDirty && source.complete !== false) {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        object.textureDirty = false;
      }
      var x = object.x;
      var y = object.y;
      var right = x + object.width;
      var bottom = y + object.height;
      var vertices = new Float32Array([
        x,
        y,
        0,
        0,
        right,
        y,
        1,
        0,
        x,
        bottom,
        0,
        1,
        x,
        bottom,
        0,
        1,
        right,
        y,
        1,
        0,
        right,
        bottom,
        1,
        1
      ]);
      gl.useProgram(this._textureProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._textureBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
      var stride = 4 * Float32Array.BYTES_PER_ELEMENT;
      gl.enableVertexAttribArray(this._texturePositionLocation);
      gl.vertexAttribPointer(this._texturePositionLocation, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this._textureUVLocation);
      gl.vertexAttribPointer(this._textureUVLocation, 2, gl.FLOAT, false, stride, 2 * Float32Array.BYTES_PER_ELEMENT);
      gl.uniform2f(this._textureResolutionLocation, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform1i(this._textureSamplerLocation, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
    }
    addObject(object) {
      object.id = GameLibCore2.Utils.UUID();
      this._uiObjects.push(object);
      return object.id;
    }
    getObjects() {
      return this._uiObjects;
    }
    removeObject(id) {
      this._uiObjects = this._uiObjects.filter((object) => object.id !== id || object._noRemove);
    }
    _initialize() {
      if (this._program) return true;
      var gl = this._gameLib.webgl;
      var isWebGL2 = !this._gameLib.options || this._gameLib.options.webGL2 !== false;
      var vertexSource = this._getVertexShaderSource(isWebGL2);
      var fragmentSource = this._getFragmentShaderSource(isWebGL2);
      var vertexShader = this._gameLib.compileShader(gl.VERTEX_SHADER, vertexSource);
      var fragmentShader = this._gameLib.compileShader(gl.FRAGMENT_SHADER, fragmentSource);
      if (!vertexShader || !fragmentShader) return false;
      this._program = this._gameLib.createProgram(vertexShader, fragmentShader);
      if (!this._program) return false;
      this._buffer = gl.createBuffer();
      this._positionLocation = gl.getAttribLocation(this._program, "aPosition");
      this._colorLocation = gl.getAttribLocation(this._program, "aColor");
      this._resolutionLocation = gl.getUniformLocation(this._program, "uResolution");
      return Boolean(this._buffer);
    }
    _flushSolidObjects() {
      if (this._vertices.length === 0) return;
      var vertices = new Float32Array(this._vertices);
      this._vertices = [];
      if (!this._initialize()) return;
      var gl = this._gameLib.webgl;
      var bytesPerFloat = Float32Array.BYTES_PER_ELEMENT;
      var vertexStride = 6 * bytesPerFloat;
      gl.useProgram(this._program);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(this._positionLocation);
      gl.vertexAttribPointer(this._positionLocation, 2, gl.FLOAT, false, vertexStride, 0);
      gl.enableVertexAttribArray(this._colorLocation);
      gl.vertexAttribPointer(this._colorLocation, 4, gl.FLOAT, false, vertexStride, 2 * bytesPerFloat);
      gl.uniform2f(this._resolutionLocation, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
    }
    render(scene) {
      this._vertices = [];
      for (var i2 = 0; i2 < this._uiObjects.length; i2++) {
        var object = this._uiObjects[i2];
        if (object.scene === scene && object.visible !== false) {
          if (object.update && typeof object.update === "function") object.update();
          this.renderObject(object);
        }
      }
      this._flushSolidObjects();
    }
    renderObject(object) {
      if (object.isTexturedUI) {
        this._flushSolidObjects();
        return this._renderTexturedObject(object);
      }
      var x = object.x;
      var y = object.y;
      var width = object.width;
      var height = object.height;
      var color = object.color || [1, 1, 1, 1];
      var r = color[0];
      var g = color[1];
      var b = color[2];
      var a = color[3];
      var addVertex = (px, py) => {
        this._vertices.push(px, py, r, g, b, a);
      };
      addVertex(x, y);
      addVertex(x + width, y);
      addVertex(x, y + height);
      addVertex(x, y + height);
      addVertex(x + width, y);
      addVertex(x + width, y + height);
    }
  };

  // src/3D/UI/UIObject.js
  var UIObject = class {
    constructor(gameLib, scene, x, y, width, height, color) {
      this._noRemove = false;
      this._gameLib = gameLib;
      this.scene = scene;
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.color = color;
      this.visible = true;
    }
    update() {
    }
  };

  // src/3D/UI/UILoading.js
  var UILoading = class extends UIObject {
    constructor(gameLib) {
      var x = 0;
      var y = 0;
      var width = gameLib._canvas.width;
      var height = gameLib._canvas.height;
      super(gameLib, "loading", x, y, width, height, [1, 1, 1, 1]);
      this._noRemove = true;
      this.isTexturedUI = true;
      this.source = document.createElement("canvas");
      this.source.width = width;
      this.source.height = height;
      this.textureDirty = true;
      this.config = {};
      this.setConfig(this.config);
      this.update();
    }
    setConfig(config) {
      this.config = config;
    }
    update() {
      Loading.render(this.source, this.source.getContext("2d"), this.config);
      this.textureDirty = true;
      if (this.width !== this._gameLib._canvas.width) {
        this.width = this._gameLib._canvas.width;
      }
      if (this.height !== this._gameLib._canvas.height) {
        this.height = this._gameLib._canvas.height;
      }
      if (this.source.width !== this.width) {
        this.source.width = this.width;
      }
      if (this.source.height !== this.height) {
        this.source.height = this.height;
      }
    }
  };

  // src/3D/Position.js
  var Position = class {
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    translate(dx, dy, dz) {
      this.x += dx;
      this.y += dy;
      this.z += dz;
    }
  };

  // src/3D/Rotation.js
  var Rotation2 = class {
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    static d2r(deg) {
      return deg * Math.PI / 180;
    }
    static r2d(rad) {
      return rad * (180 / Math.PI);
    }
    rotate(rx, ry, rz) {
      this.x += rx;
      this.y += ry;
      this.z += rz;
    }
  };

  // src/3D/Scale.js
  var Scale = class {
    constructor(x = 1, y = 1, z = 1) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
  };

  // src/3D/Transform.js
  var Transform = class _Transform {
    constructor(position = new Position(), rotation = new Rotation2(), scale = new Scale()) {
      this.position = position;
      this.rotation = rotation;
      this.scale = scale;
      this.group = null;
    }
    clone() {
      var newPosition = new Position(this.position.x, this.position.y, this.position.z);
      var newRotation = new Rotation2(this.rotation.x, this.rotation.y, this.rotation.z);
      var newScale = new Scale(this.scale.x, this.scale.y, this.scale.z);
      var newTransform = new _Transform(newPosition, newRotation, newScale);
      return newTransform;
    }
    setGroup(group) {
      this.group = group;
    }
    getGroupTransform() {
      if (!this.group) return null;
      return this.group.transform;
    }
    translate(x, y, z) {
      this.position.translate(x, y, z);
    }
    rotate(x, y, z) {
      this.rotation.rotate(x, y, z);
    }
    getModelMatrix() {
      var matrix = mat4.create();
      mat4.translate(matrix, matrix, [this.position.x, this.position.y, this.position.z]);
      mat4.rotateX(matrix, matrix, this.rotation.x);
      mat4.rotateY(matrix, matrix, this.rotation.y);
      mat4.rotateZ(matrix, matrix, this.rotation.z);
      mat4.scale(matrix, matrix, [this.scale.x, this.scale.y, this.scale.z]);
      var groupTransform = this.getGroupTransform();
      if (groupTransform) {
        var groupMatrix = groupTransform.getModelMatrix();
        var combinedMatrix = mat4.create();
        mat4.multiply(combinedMatrix, groupMatrix, matrix);
        return combinedMatrix;
      }
      return matrix;
    }
    getNormalMatrix(modelViewMatrix) {
      var normalMatrix = mat4.create();
      mat4.invert(normalMatrix, modelViewMatrix);
      mat4.transpose(normalMatrix, normalMatrix);
      return normalMatrix;
    }
  };

  // src/3D/Group.js
  var Group = class _Group {
    constructor(gameLib, scene) {
      this._gameLib = gameLib;
      this.scene = scene;
      this._objects = [];
      this.transform = new Transform();
    }
    addObject(object) {
      if (object instanceof Object2 || object instanceof _Group) {
        if (object.scene !== this.scene) {
          throw new GameLibCore2.Error("Object being added to Group must be in same scene as group!");
        } else {
          object.group = this;
          object.id = GameLibCore2.Utils.UUID();
          if (object.transform) {
            object.transform.setGroup(this);
          }
          this._objects.push(object);
          return object.id;
        }
      } else {
        throw new GameLibCore2.Error("Group.addObject(object) must be passed an Object or Group!");
      }
    }
    getObjects() {
      return this._objects;
    }
    removeObject(id) {
      this._objects = this._objects.filter((object) => object.id !== id);
    }
    setup() {
      for (var i2 = 0; i2 < this._objects.length; i2++) {
        this._objects[i2].setup();
      }
    }
    update(camera) {
      for (var i2 = 0; i2 < this._objects.length; i2++) {
        this._objects[i2].update(camera);
      }
    }
    draw(camera) {
      for (var i2 = 0; i2 < this._objects.length; i2++) {
        this._objects[i2].draw(camera);
      }
    }
  };

  // src/3D/Physics/utils.js
  var number2 = function(value, fallback) {
    return typeof value === "number" && Number.isFinite(value) ? value : fallback;
  };
  var positionOf2 = function(body) {
    if (body && body.position) return body.position;
    if (body && body.transform && body.transform.position) return body.transform.position;
    return targetPositionOf(body && body.target);
  };
  var targetPositionOf = function(target) {
    if (target && target.transform && target.transform.position) return target.transform.position;
    if (target && target.position) return target.position;
    return { x: 0, y: 0, z: 0 };
  };
  var scaleOf = function(target) {
    var scale = target && target.transform && target.transform.scale;
    return {
      x: scale ? number2(scale.x, 1) : 1,
      y: scale ? number2(scale.y, 1) : 1,
      z: scale ? number2(scale.z, 1) : 1
    };
  };

  // src/3D/Physics/Collider.js
  var Collider2 = class {
    constructor(target = null, options = {}) {
      this.target = target;
      this.offset = options.offset || {};
      this.offsetX = number2(this.offset.x, number2(options.offsetX, 0));
      this.offsetY = number2(this.offset.y, number2(options.offsetY, 0));
      this.offsetZ = number2(this.offset.z, number2(options.offsetZ, 0));
      this.isTrigger = options.isTrigger === true;
    }
    getCenter() {
      var position = positionOf2(this.target);
      return { x: position.x + this.offsetX, y: position.y + this.offsetY, z: position.z + this.offsetZ };
    }
    getBounds() {
      var center = this.getCenter();
      return { min: { x: center.x, y: center.y, z: center.z }, max: { x: center.x, y: center.y, z: center.z } };
    }
    contains(x, y, z) {
      var bounds = this.getBounds();
      return x >= bounds.min.x && x <= bounds.max.x && y >= bounds.min.y && y <= bounds.max.y && z >= bounds.min.z && z <= bounds.max.z;
    }
  };

  // src/3D/Physics/BoxCollider.js
  var BoxCollider2 = class extends Collider2 {
    constructor(target = null, options = {}) {
      super(target, options);
      this.size = options.size || {};
      this.width = options.width != null ? options.width : this.size.x;
      this.height = options.height != null ? options.height : this.size.y;
      this.depth = options.depth != null ? options.depth : this.size.z;
    }
    getBounds() {
      var center = this.getCenter();
      var target = this.target && this.target.target ? this.target.target : this.target;
      var scale = scaleOf(target);
      var width = this.width != null ? this.width : 1 * Math.abs(scale.x);
      var height = this.height != null ? this.height : 1 * Math.abs(scale.y);
      var depth = this.depth != null ? this.depth : 1 * Math.abs(scale.z);
      return {
        min: { x: center.x - width / 2, y: center.y - height / 2, z: center.z - depth / 2 },
        max: { x: center.x + width / 2, y: center.y + height / 2, z: center.z + depth / 2 }
      };
    }
    getAxes() {
      var rotation = this.target && this.target.rotation || { x: 0, y: 0, z: 0 };
      var rotate = function(vector2) {
        var cosX = Math.cos(rotation.x), sinX = Math.sin(rotation.x);
        var cosY = Math.cos(rotation.y), sinY = Math.sin(rotation.y);
        var cosZ = Math.cos(rotation.z), sinZ = Math.sin(rotation.z);
        var zRotated = {
          x: vector2.x * cosZ - vector2.y * sinZ,
          y: vector2.x * sinZ + vector2.y * cosZ,
          z: vector2.z
        };
        var yRotated = {
          x: zRotated.x * cosY + zRotated.z * sinY,
          y: zRotated.y,
          z: -zRotated.x * sinY + zRotated.z * cosY
        };
        return {
          x: yRotated.x,
          y: yRotated.y * cosX - yRotated.z * sinX,
          z: yRotated.y * sinX + yRotated.z * cosX
        };
      };
      return [
        rotate({ x: 1, y: 0, z: 0 }),
        rotate({ x: 0, y: 1, z: 0 }),
        rotate({ x: 0, y: 0, z: 1 })
      ];
    }
    getVertices() {
      var bounds = this.getBounds();
      var center = this.getCenter();
      var axes = this.getAxes();
      var half = {
        x: (bounds.max.x - bounds.min.x) / 2,
        y: (bounds.max.y - bounds.min.y) / 2,
        z: (bounds.max.z - bounds.min.z) / 2
      };
      var vertices = [];
      for (var x of [-1, 1]) for (var y of [-1, 1]) for (var z of [-1, 1]) {
        vertices.push({
          x: center.x + axes[0].x * half.x * x + axes[1].x * half.y * y + axes[2].x * half.z * z,
          y: center.y + axes[0].y * half.x * x + axes[1].y * half.y * y + axes[2].y * half.z * z,
          z: center.z + axes[0].z * half.x * x + axes[1].z * half.y * y + axes[2].z * half.z * z
        });
      }
      return vertices;
    }
    contains(x, y, z) {
      var center = this.getCenter();
      var axes = this.getAxes();
      var bounds = this.getBounds();
      var dx = x - center.x, dy = y - center.y, dz = z - center.z;
      return Math.abs(dx * axes[0].x + dy * axes[0].y + dz * axes[0].z) <= (bounds.max.x - bounds.min.x) / 2 && Math.abs(dx * axes[1].x + dy * axes[1].y + dz * axes[1].z) <= (bounds.max.y - bounds.min.y) / 2 && Math.abs(dx * axes[2].x + dy * axes[2].y + dz * axes[2].z) <= (bounds.max.z - bounds.min.z) / 2;
    }
  };

  // src/3D/Physics/SphereCollider.js
  var SphereCollider = class extends Collider2 {
    constructor(target = null, options = {}) {
      super(target, options);
      this.radius = number2(options.radius, 0);
    }
    getRadius() {
      if (this.radius > 0) return this.radius;
      var target = this.target && this.target.target ? this.target.target : this.target;
      var scale = scaleOf(target);
      return Math.max(Math.abs(scale.x), Math.abs(scale.y), Math.abs(scale.z));
    }
    getBounds() {
      var center = this.getCenter();
      var radius = this.getRadius();
      return {
        min: { x: center.x - radius, y: center.y - radius, z: center.z - radius },
        max: { x: center.x + radius, y: center.y + radius, z: center.z + radius }
      };
    }
    contains(x, y, z) {
      var center = this.getCenter();
      var radius = this.getRadius();
      return Math.hypot(x - center.x, y - center.y, z - center.z) <= radius;
    }
  };

  // src/3D/Physics/PhysicsMaterial.js
  var PhysicsMaterial2 = class {
    constructor(options = {}) {
      this.friction = options.friction;
    }
    get friction() {
      return this._friction;
    }
    set friction(value) {
      this._friction = Math.max(0, number2(value, 0));
    }
  };

  // src/3D/Physics/RigidBody.js
  var RigidBody2 = class {
    constructor(targetOrOptions = null, maybeOptions = {}) {
      var options = targetOrOptions && typeof targetOrOptions === "object" && (targetOrOptions.position || targetOrOptions.velocity || targetOrOptions.collider || targetOrOptions.target || targetOrOptions.mass != null || targetOrOptions.isStatic != null || targetOrOptions.isTrigger != null) ? targetOrOptions : maybeOptions;
      this.target = options.target || (targetOrOptions && typeof targetOrOptions === "object" && targetOrOptions.transform ? targetOrOptions : null);
      var initial = positionOf2(this.target);
      var suppliedPosition = options.position;
      this.position = {
        x: number2(suppliedPosition && suppliedPosition.x, initial.x),
        y: number2(suppliedPosition && suppliedPosition.y, initial.y),
        z: number2(suppliedPosition && suppliedPosition.z, initial.z)
      };
      var velocity = options.velocity || {};
      var acceleration = options.acceleration || {};
      this.velocity = { x: number2(velocity.x, 0), y: number2(velocity.y, 0), z: number2(velocity.z, 0) };
      this.acceleration = { x: number2(acceleration.x, 0), y: number2(acceleration.y, 0), z: number2(acceleration.z, 0) };
      this.mass = number2(options.mass, 1);
      if (this.mass <= 0) this.mass = 1;
      this.isStatic = options.isStatic === true;
      this.isTrigger = options.isTrigger === true;
      this.inverseMass = this.isStatic ? 0 : 1 / this.mass;
      this.restitution = Math.max(0, Math.min(1, number2(options.restitution, 0)));
      this.material = options.material instanceof PhysicsMaterial2 ? options.material : new PhysicsMaterial2(options.material || { friction: options.friction });
      var targetRotation = this.target && this.target.transform && this.target.transform.rotation;
      this.rotation = {
        x: number2(options.rotation && options.rotation.x, number2(targetRotation && targetRotation.x, 0)),
        y: number2(options.rotation && options.rotation.y, number2(targetRotation && targetRotation.y, 0)),
        z: number2(options.rotation && options.rotation.z, number2(targetRotation && targetRotation.z, 0))
      };
      var angularVelocity = options.angularVelocity || {};
      this.angularVelocity = {
        x: number2(angularVelocity.x, 0),
        y: number2(angularVelocity.y, 0),
        z: number2(angularVelocity.z, 0)
      };
      this.colliders = [];
      this.onCollision = options.onCollision;
      if (options.collider) this.addCollider(options.collider);
      else {
        var colliderOptions = { isTrigger: this.isTrigger };
        if (options.offset != null) colliderOptions.offset = options.offset;
        if (options.offsetX != null) colliderOptions.offsetX = options.offsetX;
        if (options.offsetY != null) colliderOptions.offsetY = options.offsetY;
        if (options.offsetZ != null) colliderOptions.offsetZ = options.offsetZ;
        if (options.shape === "sphere") {
          if (options.radius != null) colliderOptions.radius = options.radius;
          this.addCollider(new SphereCollider(this, colliderOptions));
        } else {
          if (options.size != null) colliderOptions.size = options.size;
          if (options.width != null) colliderOptions.width = options.width;
          if (options.height != null) colliderOptions.height = options.height;
          if (options.depth != null) colliderOptions.depth = options.depth;
          this.addCollider(new BoxCollider2(this, colliderOptions));
        }
      }
      var defaultInertia = this._calculateInertia();
      var inertia = options.inertia;
      if (typeof inertia === "number") inertia = { x: inertia, y: inertia, z: inertia };
      inertia = inertia || defaultInertia;
      this.inertia = {
        x: this.isStatic ? Infinity : Math.max(number2(inertia.x, defaultInertia.x), 1e-8),
        y: this.isStatic ? Infinity : Math.max(number2(inertia.y, defaultInertia.y), 1e-8),
        z: this.isStatic ? Infinity : Math.max(number2(inertia.z, defaultInertia.z), 1e-8)
      };
      this.inverseInertia = {
        x: this.isStatic ? 0 : 1 / this.inertia.x,
        y: this.isStatic ? 0 : 1 / this.inertia.y,
        z: this.isStatic ? 0 : 1 / this.inertia.z
      };
    }
    addCollider(collider) {
      collider.target = this;
      this.colliders.push(collider);
      return collider;
    }
    setPosition(x, y, z) {
      this.position.x = x;
      this.position.y = y;
      this.position.z = z;
      this.syncTarget();
    }
    applyForce(fx, fy, fz) {
      if (this.isStatic) return;
      this.velocity.x += fx * this.inverseMass;
      this.velocity.y += fy * this.inverseMass;
      this.velocity.z += fz * this.inverseMass;
    }
    applyImpulse(ix, iy, iz) {
      if (this.isStatic) return;
      this.velocity.x += ix * this.inverseMass;
      this.velocity.y += iy * this.inverseMass;
      this.velocity.z += iz * this.inverseMass;
    }
    applyAngularImpulse(ix, iy, iz) {
      if (this.isStatic) return;
      this.angularVelocity.x += ix * this.inverseInertia.x;
      this.angularVelocity.y += iy * this.inverseInertia.y;
      this.angularVelocity.z += iz * this.inverseInertia.z;
    }
    get friction() {
      return this.material.friction;
    }
    set friction(value) {
      this.material.friction = Math.max(0, number2(value, 0));
    }
    getCenter() {
      var collider = this.colliders[0];
      return collider ? collider.getCenter() : this.position;
    }
    _calculateInertia() {
      var collider = this.colliders[0];
      if (collider instanceof SphereCollider) {
        var sphereInertia = 0.4 * this.mass * collider.getRadius() * collider.getRadius();
        return { x: sphereInertia, y: sphereInertia, z: sphereInertia };
      }
      if (collider instanceof BoxCollider2) {
        var bounds = collider.getBounds();
        var width = bounds.max.x - bounds.min.x;
        var height = bounds.max.y - bounds.min.y;
        var depth = bounds.max.z - bounds.min.z;
        return {
          x: this.mass * (height * height + depth * depth) / 12,
          y: this.mass * (width * width + depth * depth) / 12,
          z: this.mass * (width * width + height * height) / 12
        };
      }
      return { x: this.mass, y: this.mass, z: this.mass };
    }
    syncPositionFromTarget() {
      var target = this.target;
      if (!target || !(target.transform && target.transform.position) && !target.position) return;
      var position = targetPositionOf(target);
      this.position.x = number2(position.x, this.position.x);
      this.position.y = number2(position.y, this.position.y);
      this.position.z = number2(position.z, this.position.z);
    }
    syncRotationFromTarget() {
      var targetRotation = this.target && this.target.transform && this.target.transform.rotation;
      if (!targetRotation) return;
      this.rotation.x = number2(targetRotation.x, this.rotation.x);
      this.rotation.y = number2(targetRotation.y, this.rotation.y);
      this.rotation.z = number2(targetRotation.z, this.rotation.z);
    }
    syncTarget() {
      var target = this.target;
      if (!target) return;
      if (target.transform && target.transform.position) {
        target.transform.position.x = this.position.x;
        target.transform.position.y = this.position.y;
        target.transform.position.z = this.position.z;
      } else if (target.position) {
        target.position.x = this.position.x;
        target.position.y = this.position.y;
        target.position.z = this.position.z;
      }
      if (target.transform && target.transform.rotation) {
        target.transform.rotation.x = this.rotation.x;
        target.transform.rotation.y = this.rotation.y;
        target.transform.rotation.z = this.rotation.z;
      }
    }
  };

  // src/3D/Physics/Collision.js
  var boxBox2 = function(a, b) {
    var verticesA = a.getVertices();
    var verticesB = b.getVertices();
    var centerA = a.getCenter();
    var centerB = b.getCenter();
    var axesA = a.getAxes();
    var axesB = b.getAxes();
    var axes = axesA.concat(axesB);
    var cross2 = function(left, right) {
      return {
        x: left.y * right.z - left.z * right.y,
        y: left.z * right.x - left.x * right.z,
        z: left.x * right.y - left.y * right.x
      };
    };
    for (var axisA of axesA) for (var axisB of axesB) {
      var crossAxis = cross2(axisA, axisB);
      var length = Math.hypot(crossAxis.x, crossAxis.y, crossAxis.z);
      if (length > 1e-8) axes.push({ x: crossAxis.x / length, y: crossAxis.y / length, z: crossAxis.z / length });
    }
    var minimumOverlap = Infinity;
    var normal = null;
    for (var axis of axes) {
      var minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity;
      for (var vertex of verticesA) {
        var projection = vertex.x * axis.x + vertex.y * axis.y + vertex.z * axis.z;
        minA = Math.min(minA, projection);
        maxA = Math.max(maxA, projection);
      }
      for (var vertex of verticesB) {
        var projection = vertex.x * axis.x + vertex.y * axis.y + vertex.z * axis.z;
        minB = Math.min(minB, projection);
        maxB = Math.max(maxB, projection);
      }
      var overlap = Math.min(maxA - minB, maxB - minA);
      if (overlap <= 0) return null;
      if (overlap < minimumOverlap) {
        minimumOverlap = overlap;
        var direction = (centerA.x - centerB.x) * axis.x + (centerA.y - centerB.y) * axis.y + (centerA.z - centerB.z) * axis.z;
        normal = direction < 0 ? { x: -axis.x, y: -axis.y, z: -axis.z } : { x: axis.x, y: axis.y, z: axis.z };
      }
    }
    var supportFeature = function(vertices, direction2) {
      var extreme = -Infinity;
      for (var vertex2 of vertices) extreme = Math.max(extreme, vertex2.x * direction2.x + vertex2.y * direction2.y + vertex2.z * direction2.z);
      return vertices.filter((vertex3) => extreme - (vertex3.x * direction2.x + vertex3.y * direction2.y + vertex3.z * direction2.z) < 1e-8);
    };
    var featureA = supportFeature(verticesA, { x: -normal.x, y: -normal.y, z: -normal.z });
    var featureB = supportFeature(verticesB, normal);
    var length = function(vector2) {
      return Math.hypot(vector2.x, vector2.y, vector2.z);
    };
    var cross2 = function(left, right) {
      return {
        x: left.y * right.z - left.z * right.y,
        y: left.z * right.x - left.x * right.z,
        z: left.x * right.y - left.y * right.x
      };
    };
    var reference = Math.abs(normal.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
    var tangentA = cross2(normal, reference);
    var tangentLength = length(tangentA);
    tangentA.x /= tangentLength;
    tangentA.y /= tangentLength;
    tangentA.z /= tangentLength;
    var tangentB = cross2(normal, tangentA);
    var interval = function(vertices, axis2) {
      var projections = vertices.map((vertex2) => vertex2.x * axis2.x + vertex2.y * axis2.y + vertex2.z * axis2.z);
      return { min: Math.min(...projections), max: Math.max(...projections) };
    };
    var featureA1 = interval(featureA, tangentA);
    var featureB1 = interval(featureB, tangentA);
    var featureA2 = interval(featureA, tangentB);
    var featureB2 = interval(featureB, tangentB);
    var overlapCenter = function(first, second) {
      var min = Math.max(first.min, second.min);
      var max = Math.min(first.max, second.max);
      return min <= max ? (min + max) / 2 : (first.min + first.max + second.min + second.max) / 4;
    };
    var position1 = overlapCenter(featureA1, featureB1);
    var position2 = overlapCenter(featureA2, featureB2);
    var planeA = Math.min(...verticesA.map((vertex2) => vertex2.x * normal.x + vertex2.y * normal.y + vertex2.z * normal.z));
    var planeB = Math.max(...verticesB.map((vertex2) => vertex2.x * normal.x + vertex2.y * normal.y + vertex2.z * normal.z));
    var planePosition = (planeA + planeB) / 2;
    return {
      normal,
      penetration: minimumOverlap,
      point: {
        x: normal.x * planePosition + tangentA.x * position1 + tangentB.x * position2,
        y: normal.y * planePosition + tangentA.y * position1 + tangentB.y * position2,
        z: normal.z * planePosition + tangentA.z * position1 + tangentB.z * position2
      }
    };
  };
  var sphereSphere = function(a, b) {
    var ac = a.getCenter();
    var bc = b.getCenter();
    var dx = ac.x - bc.x;
    var dy = ac.y - bc.y;
    var dz = ac.z - bc.z;
    var distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    var radius = a.getRadius() + b.getRadius();
    if (distance >= radius) return null;
    var normal = distance === 0 ? { x: 1, y: 0, z: 0 } : { x: dx / distance, y: dy / distance, z: dz / distance };
    return { normal, penetration: radius - distance, point: { x: ac.x - normal.x * a.getRadius(), y: ac.y - normal.y * a.getRadius(), z: ac.z - normal.z * a.getRadius() } };
  };
  var boxSphere = function(box, sphere) {
    var bounds = box.getBounds();
    var boxCenter = box.getCenter();
    var axes = box.getAxes();
    var center = sphere.getCenter();
    var half = {
      x: (bounds.max.x - bounds.min.x) / 2,
      y: (bounds.max.y - bounds.min.y) / 2,
      z: (bounds.max.z - bounds.min.z) / 2
    };
    var delta = { x: center.x - boxCenter.x, y: center.y - boxCenter.y, z: center.z - boxCenter.z };
    var local = {
      x: delta.x * axes[0].x + delta.y * axes[0].y + delta.z * axes[0].z,
      y: delta.x * axes[1].x + delta.y * axes[1].y + delta.z * axes[1].z,
      z: delta.x * axes[2].x + delta.y * axes[2].y + delta.z * axes[2].z
    };
    var inside = Math.abs(local.x) <= half.x && Math.abs(local.y) <= half.y && Math.abs(local.z) <= half.z;
    var toWorld = function(point) {
      return {
        x: boxCenter.x + axes[0].x * point.x + axes[1].x * point.y + axes[2].x * point.z,
        y: boxCenter.y + axes[0].y * point.x + axes[1].y * point.y + axes[2].y * point.z,
        z: boxCenter.z + axes[0].z * point.x + axes[1].z * point.y + axes[2].z * point.z
      };
    };
    if (inside) {
      var faces = [
        { distance: local.x + half.x, normal: { x: -1, y: 0, z: 0 } },
        { distance: half.x - local.x, normal: { x: 1, y: 0, z: 0 } },
        { distance: local.y + half.y, normal: { x: 0, y: -1, z: 0 } },
        { distance: half.y - local.y, normal: { x: 0, y: 1, z: 0 } },
        { distance: local.z + half.z, normal: { x: 0, y: 0, z: -1 } },
        { distance: half.z - local.z, normal: { x: 0, y: 0, z: 1 } }
      ];
      var face = faces[0];
      for (var i2 = 1; i2 < faces.length; i2++) if (faces[i2].distance < face.distance) face = faces[i2];
      var faceIndex = Math.abs(face.normal.x) ? 0 : Math.abs(face.normal.y) ? 1 : 2;
      var worldNormal = axes[faceIndex];
      if (face.normal.x + face.normal.y + face.normal.z < 0) {
        worldNormal = { x: -worldNormal.x, y: -worldNormal.y, z: -worldNormal.z };
      }
      var localPoint = { x: 0, y: 0, z: 0 };
      localPoint[faceIndex === 0 ? "x" : faceIndex === 1 ? "y" : "z"] = face.normal.x + face.normal.y + face.normal.z < 0 ? -half[faceIndex === 0 ? "x" : faceIndex === 1 ? "y" : "z"] : half[faceIndex === 0 ? "x" : faceIndex === 1 ? "y" : "z"];
      return {
        normal: worldNormal,
        penetration: sphere.getRadius() + face.distance,
        point: toWorld(localPoint)
      };
    }
    var closestLocal = {
      x: Math.max(-half.x, Math.min(local.x, half.x)),
      y: Math.max(-half.y, Math.min(local.y, half.y)),
      z: Math.max(-half.z, Math.min(local.z, half.z))
    };
    var closest = toWorld(closestLocal);
    var dx = center.x - closest.x;
    var dy = center.y - closest.y;
    var dz = center.z - closest.z;
    var distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (distance > sphere.getRadius()) return null;
    var normal = distance === 0 ? { x: 0, y: 1, z: 0 } : { x: dx / distance, y: dy / distance, z: dz / distance };
    return { normal, penetration: sphere.getRadius() - distance, point: closest };
  };
  var collidersCollide2 = function(a, b) {
    if (a instanceof BoxCollider2 && b instanceof BoxCollider2) return boxBox2(a, b);
    if (a instanceof SphereCollider && b instanceof SphereCollider) return sphereSphere(a, b);
    if (a instanceof BoxCollider2 && b instanceof SphereCollider) {
      var result = boxSphere(a, b);
      if (result) result.normal = { x: -result.normal.x, y: -result.normal.y, z: -result.normal.z };
      return result;
    }
    if (a instanceof SphereCollider && b instanceof BoxCollider2) return boxSphere(b, a);
    var ab = a.getBounds();
    var bb = b.getBounds();
    return ab.max.x >= bb.min.x && ab.min.x <= bb.max.x && ab.max.y >= bb.min.y && ab.min.y <= bb.max.y && ab.max.z >= bb.min.z && ab.min.z <= bb.max.z ? { normal: { x: 1, y: 0, z: 0 }, penetration: 0 } : null;
  };

  // src/3D/Physics/World.js
  var World2 = class {
    constructor(options = {}) {
      var gravity = options.gravity || {};
      this.gravity = { x: number2(gravity.x, 0), y: number2(gravity.y, 0), z: number2(gravity.z, 0) };
      this.bodies = [];
      this.collisions = [];
      this._previousContacts = /* @__PURE__ */ new Map();
      this.listeners = { collision: [], collisionenter: [], collisionstay: [], collisionexit: [] };
    }
    addBody(body) {
      if (!(body instanceof RigidBody2)) body = new RigidBody2(body);
      if (!this.bodies.includes(body)) {
        body._worldId = this.bodies.length;
        this.bodies.push(body);
      }
      return body;
    }
    removeBody(body) {
      this.bodies = this.bodies.filter((existing) => existing !== body);
    }
    add(body) {
      return this.addBody(body);
    }
    remove(body) {
      return this.removeBody(body);
    }
    on(type, callback) {
      var key2 = String(type).toLowerCase();
      if (this.listeners[key2]) this.listeners[key2].push(callback);
      return this;
    }
    onCollision(callback) {
      this.listeners.collision.push(callback);
      return this;
    }
    onCollisionEnter(callback) {
      this.listeners.collisionenter.push(callback);
      return this;
    }
    onCollisionStay(callback) {
      this.listeners.collisionstay.push(callback);
      return this;
    }
    onCollisionExit(callback) {
      this.listeners.collisionexit.push(callback);
      return this;
    }
    _emit(type, event) {
      var names = type === "enter" ? ["collisionenter", "collision"] : type === "stay" ? ["collisionstay", "collision"] : ["collisionexit"];
      for (var name of names) for (var callback of this.listeners[name]) callback(event);
    }
    step(deltaTime) {
      var dt = number2(deltaTime, 1 / 60);
      if (dt > 1) dt = 1;
      if (dt <= 0) dt = 1 / 60;
      for (var body of this.bodies) {
        if (body.isStatic) {
          body.syncPositionFromTarget();
          body.syncRotationFromTarget();
          continue;
        }
        body.velocity.x += (this.gravity.x + body.acceleration.x) * dt;
        body.velocity.y += (this.gravity.y + body.acceleration.y) * dt;
        body.velocity.z += (this.gravity.z + body.acceleration.z) * dt;
        body.position.x += body.velocity.x * dt;
        body.position.y += body.velocity.y * dt;
        body.position.z += body.velocity.z * dt;
        body.rotation.x += body.angularVelocity.x * dt;
        body.rotation.y += body.angularVelocity.y * dt;
        body.rotation.z += body.angularVelocity.z * dt;
        body.syncTarget();
      }
      var contacts = /* @__PURE__ */ new Map();
      var currentCollisions = [];
      for (var i2 = 0; i2 < this.bodies.length; i2++) {
        for (var j = i2 + 1; j < this.bodies.length; j++) {
          var bodyA = this.bodies[i2];
          var bodyB = this.bodies[j];
          for (var a = 0; a < bodyA.colliders.length; a++) for (var b = 0; b < bodyB.colliders.length; b++) {
            var colliderA = bodyA.colliders[a];
            var colliderB = bodyB.colliders[b];
            var result = collidersCollide2(colliderA, colliderB);
            if (!result) continue;
            var event = { bodyA, bodyB, colliderA, colliderB, normal: result.normal, penetration: result.penetration };
            currentCollisions.push(event);
            var key2 = bodyA._worldId + ":" + bodyB._worldId + ":" + a + ":" + b;
            contacts.set(key2, event);
            if (!colliderA.isTrigger && !colliderB.isTrigger && !bodyA.isTrigger && !bodyB.isTrigger) this._resolve(bodyA, bodyB, result);
          }
        }
      }
      this.collisions = currentCollisions;
      for (var [key2, event] of contacts) {
        if (typeof event.bodyA.onCollision === "function") event.bodyA.onCollision(event);
        if (typeof event.bodyB.onCollision === "function") event.bodyB.onCollision(event);
        if (this._previousContacts.has(key2)) this._emit("stay", event);
        else this._emit("enter", event);
      }
      for (var [key2, event] of this._previousContacts) if (!contacts.has(key2)) this._emit("exit", event);
      this._previousContacts = contacts;
      return currentCollisions;
    }
    _resolve(bodyA, bodyB, result) {
      var invA = bodyA.inverseMass;
      var invB = bodyB.inverseMass;
      var inverseSum = invA + invB;
      if (inverseSum === 0) return;
      var correctionA = invA / inverseSum * (result.penetration + 1e-3);
      var correctionB = invB / inverseSum * (result.penetration + 1e-3);
      bodyA.position.x += result.normal.x * correctionA;
      bodyA.position.y += result.normal.y * correctionA;
      bodyA.position.z += result.normal.z * correctionA;
      bodyB.position.x -= result.normal.x * correctionB;
      bodyB.position.y -= result.normal.y * correctionB;
      bodyB.position.z -= result.normal.z * correctionB;
      bodyA.syncTarget();
      bodyB.syncTarget();
      var centerA = bodyA.getCenter();
      var centerB = bodyB.getCenter();
      var point = result.point || {
        x: (centerA.x + centerB.x) / 2,
        y: (centerA.y + centerB.y) / 2,
        z: (centerA.z + centerB.z) / 2
      };
      var rA = { x: point.x - centerA.x, y: point.y - centerA.y, z: point.z - centerA.z };
      var rB = { x: point.x - centerB.x, y: point.y - centerB.y, z: point.z - centerB.z };
      var cross2 = function(a, b) {
        return {
          x: a.y * b.z - a.z * b.y,
          y: a.z * b.x - a.x * b.z,
          z: a.x * b.y - a.y * b.x
        };
      };
      var angularTerm = function(radius, direction, inverseInertia) {
        var arm = cross2(radius, direction);
        return arm.x * arm.x * inverseInertia.x + arm.y * arm.y * inverseInertia.y + arm.z * arm.z * inverseInertia.z;
      };
      var contactVelocity = function(body, radius) {
        var angular = cross2(body.angularVelocity, radius);
        return { x: body.velocity.x + angular.x, y: body.velocity.y + angular.y, z: body.velocity.z + angular.z };
      };
      var velocityA = contactVelocity(bodyA, rA);
      var velocityB = contactVelocity(bodyB, rB);
      var rvx = velocityB.x - velocityA.x;
      var rvy = velocityB.y - velocityA.y;
      var rvz = velocityB.z - velocityA.z;
      var velocityAlongNormal = rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z;
      if (velocityAlongNormal < 0) return;
      var restitution = Math.min(bodyA.restitution, bodyB.restitution);
      var normalDenominator = inverseSum + angularTerm(rA, result.normal, bodyA.inverseInertia) + angularTerm(rB, result.normal, bodyB.inverseInertia);
      var normalImpulse = (1 + restitution) * velocityAlongNormal / normalDenominator;
      var impulse = {
        x: normalImpulse * result.normal.x,
        y: normalImpulse * result.normal.y,
        z: normalImpulse * result.normal.z
      };
      var torqueA = cross2(rA, impulse);
      var torqueB = cross2(rB, impulse);
      bodyA.velocity.x += impulse.x * invA;
      bodyA.velocity.y += impulse.y * invA;
      bodyA.velocity.z += impulse.z * invA;
      bodyA.angularVelocity.x += torqueA.x * bodyA.inverseInertia.x;
      bodyA.angularVelocity.y += torqueA.y * bodyA.inverseInertia.y;
      bodyA.angularVelocity.z += torqueA.z * bodyA.inverseInertia.z;
      bodyB.velocity.x -= impulse.x * invB;
      bodyB.velocity.y -= impulse.y * invB;
      bodyB.velocity.z -= impulse.z * invB;
      bodyB.angularVelocity.x -= torqueB.x * bodyB.inverseInertia.x;
      bodyB.angularVelocity.y -= torqueB.y * bodyB.inverseInertia.y;
      bodyB.angularVelocity.z -= torqueB.z * bodyB.inverseInertia.z;
      velocityA = contactVelocity(bodyA, rA);
      velocityB = contactVelocity(bodyB, rB);
      rvx = velocityB.x - velocityA.x;
      rvy = velocityB.y - velocityA.y;
      rvz = velocityB.z - velocityA.z;
      var tangent = {
        x: rvx - (rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z) * result.normal.x,
        y: rvy - (rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z) * result.normal.y,
        z: rvz - (rvx * result.normal.x + rvy * result.normal.y + rvz * result.normal.z) * result.normal.z
      };
      var tangentLength = Math.sqrt(tangent.x * tangent.x + tangent.y * tangent.y + tangent.z * tangent.z);
      if (tangentLength === 0 || normalImpulse === 0) return;
      tangent.x /= tangentLength;
      tangent.y /= tangentLength;
      tangent.z /= tangentLength;
      var tangentDenominator = inverseSum + angularTerm(rA, tangent, bodyA.inverseInertia) + angularTerm(rB, tangent, bodyB.inverseInertia);
      var frictionImpulse = (rvx * tangent.x + rvy * tangent.y + rvz * tangent.z) / tangentDenominator;
      var friction = Math.sqrt(bodyA.friction * bodyB.friction);
      frictionImpulse = Math.max(-normalImpulse * friction, Math.min(normalImpulse * friction, frictionImpulse));
      var frictionVector = {
        x: frictionImpulse * tangent.x,
        y: frictionImpulse * tangent.y,
        z: frictionImpulse * tangent.z
      };
      torqueA = cross2(rA, frictionVector);
      torqueB = cross2(rB, frictionVector);
      bodyA.velocity.x += frictionVector.x * invA;
      bodyA.velocity.y += frictionVector.y * invA;
      bodyA.velocity.z += frictionVector.z * invA;
      bodyA.angularVelocity.x += torqueA.x * bodyA.inverseInertia.x;
      bodyA.angularVelocity.y += torqueA.y * bodyA.inverseInertia.y;
      bodyA.angularVelocity.z += torqueA.z * bodyA.inverseInertia.z;
      bodyB.velocity.x -= frictionVector.x * invB;
      bodyB.velocity.y -= frictionVector.y * invB;
      bodyB.velocity.z -= frictionVector.z * invB;
      bodyB.angularVelocity.x -= torqueB.x * bodyB.inverseInertia.x;
      bodyB.angularVelocity.y -= torqueB.y * bodyB.inverseInertia.y;
      bodyB.angularVelocity.z -= torqueB.z * bodyB.inverseInertia.z;
    }
    overlap(colliderOrPoint, y, z) {
      if (typeof colliderOrPoint === "number") {
        return this.bodies.filter((body) => body.colliders.some((collider) => collider.contains(colliderOrPoint, y, z)));
      }
      var queryCollider = colliderOrPoint;
      return this.bodies.filter((body) => body.colliders.some((collider) => collidersCollide2(collider, queryCollider)));
    }
    queryPoint(x, y, z) {
      return this.overlap(x, y, z);
    }
    checkCollision(a, b) {
      var colliderA = a instanceof RigidBody2 ? a.colliders[0] : a;
      var colliderB = b instanceof RigidBody2 ? b.colliders[0] : b;
      return colliderA && colliderB ? collidersCollide2(colliderA, colliderB) != null : false;
    }
    raycast(origin, direction, maxDistance = Infinity) {
      var start = origin || {};
      var dir = direction || {};
      var ox = number2(start.x, 0), oy = number2(start.y, 0), oz = number2(start.z, 0);
      var dx = number2(dir.x, 0), dy = number2(dir.y, 0), dz = number2(dir.z, 0);
      var length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (length === 0) return null;
      dx /= length;
      dy /= length;
      dz /= length;
      var closest = null;
      for (var body of this.bodies) for (var collider of body.colliders) {
        var bounds = collider.getBounds();
        var tMin = 0;
        var tMax = maxDistance;
        var axes = [
          { origin: ox, direction: dx, min: bounds.min.x, max: bounds.max.x },
          { origin: oy, direction: dy, min: bounds.min.y, max: bounds.max.y },
          { origin: oz, direction: dz, min: bounds.min.z, max: bounds.max.z }
        ];
        for (var axis of axes) {
          if (Math.abs(axis.direction) < 1e-8) {
            if (axis.origin < axis.min || axis.origin > axis.max) {
              tMin = Infinity;
              break;
            }
          } else {
            var inv = 1 / axis.direction;
            var a = (axis.min - axis.origin) * inv;
            var b = (axis.max - axis.origin) * inv;
            if (a > b) {
              var temp = a;
              a = b;
              b = temp;
            }
            tMin = Math.max(tMin, a);
            tMax = Math.min(tMax, b);
            if (tMin > tMax) {
              tMin = Infinity;
              break;
            }
          }
        }
        if (tMin !== Infinity && (!closest || tMin < closest.distance)) {
          closest = { body, collider, distance: tMin, point: { x: ox + dx * tMin, y: oy + dy * tMin, z: oz + dz * tMin } };
        }
      }
      return closest;
    }
  };

  // src/3D/Physics/index.js
  var Physics2 = class {
    constructor() {
      throw new GameLibCore2.Error("Class Physics may not be constructed!");
    }
    static World = World2;
    static RigidBody = RigidBody2;
    static Collider = Collider2;
    static BoxCollider = BoxCollider2;
    static SphereCollider = SphereCollider;
    static PhysicsMaterial = PhysicsMaterial2;
    static CircleCollider = SphereCollider;
    static createWorld(options) {
      return new World2(options);
    }
    static createRigidBody(targetOrOptions, options) {
      return new RigidBody2(targetOrOptions, options);
    }
    static checkCollision(a, b) {
      return new World2().checkCollision(a, b);
    }
  };

  // src/3D/GameLib.js
  var GameLib2 = class extends GameLibCore2.GameLibBase {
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
        this._clearColor = [0, 0, 0, 1];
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
        this._lastTimestamp = GameLibCore2.Utils.getPreciseTimestamp();
        this._lastTimestampMS = Date.now();
        this._deltaTime = 0;
        this.fps = 0;
        this.physics = new Physics2.World();
        this.physicsWorld = this.physics;
        this.analytics = new GameLibCore2.Analytics(options?.analytics !== false);
        this.inputManager = new GameLibCore2.InputManager();
        this.fullscreenManager = new GameLibCore2.FullscreenManager();
        this.registerMainloop();
        this._gl.clearColor(...this._clearColor);
        GameLib3D.GameLib._instance = this;
      }
    }
    static destroy() {
      GameLib3D.GameLib._instance = void 0;
    }
    updateFPS() {
      var currentTime = GameLibCore2.Utils.getPreciseTimestamp();
      var deltaTime = currentTime - this._lastTimestamp;
      this.fps = 1e3 / deltaTime;
      var currentMS = Date.now();
      this._deltaTime = currentMS - this._lastTimestampMS;
      this._lastTimestampMS = currentMS;
      this._lastTimestamp = currentTime;
    }
    normalizeSpeed(speed, expectedFramerate = 60) {
      var framerateMultiplier = expectedFramerate / this.fps;
      return speed * framerateMultiplier;
    }
    setSkybox(skybox) {
      this._skybox = skybox;
    }
    setFog(fogOrMode, options = {}) {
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
    enableFog(fogOrMode, options = {}) {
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
    static getContext(canvas, webgl2 = true) {
      if (webgl2) {
        return canvas.getContext("webgl2");
      } else {
        return canvas.getContext("webgl");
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
      if (typeof type == "string") {
        if (type == "vertex") {
          type = this._gl.VERTEX_SHADER;
        }
        if (type == "fragment") {
          type = this._gl.FRAGMENT_SHADER;
        }
      }
      var shader = this._gl.createShader(type);
      this._gl.shaderSource(shader, source);
      this._gl.compileShader(shader);
      if (!this._gl.getShaderParameter(shader, this._gl.COMPILE_STATUS)) {
        console.warn("[GameLib] Shader compilation failed:", this._gl.getShaderInfoLog(shader));
        this._gl.deleteShader(shader);
        return null;
      }
      return shader;
    }
    createProgram(...shaders) {
      var program = this._gl.createProgram();
      for (var i2 = 0; i2 < shaders.length; i2++) {
        this._gl.attachShader(program, shaders[i2]);
      }
      this._gl.linkProgram(program);
      if (!this._gl.getProgramParameter(program, this._gl.LINK_STATUS)) {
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
    getAttributeLocation(program, name, forceMode = null) {
      var location;
      if (!forceMode && name.startsWith("a") || forceMode == "attribute") {
        location = this._gl.getAttribLocation(program, name);
      }
      if (!forceMode && name.startsWith("u") || forceMode == "uniform") {
        location = this._gl.getUniformLocation(program, name);
      }
      return location;
    }
    setProgramAttribute(program, name, buffer, num, type, normalize2 = false, stride = 0, offset = 0, forceMode = null) {
      if (!type) type = this._gl.FLOAT;
      var location = this.getAttributeLocation(program, name, forceMode);
      if (location === null || location === -1) {
        return;
      }
      this._gl.bindBuffer(this._gl.ARRAY_BUFFER, buffer);
      this._gl.vertexAttribPointer(location, num, type, normalize2, stride, offset);
      this._gl.enableVertexAttribArray(location);
    }
    addObject(object) {
      if (object instanceof Object2 || object instanceof Group) {
        object.id = GameLibCore2.Utils.UUID();
        object.setup();
        this._objects.push(object);
        return object.id;
      } else {
        throw new GameLibCore2.Error("GameLib3D.GameLib.addObject(object) must be passed an instance of Object!");
      }
    }
    getObjects() {
      return this._objects;
    }
    removeObject(data) {
      if (typeof data === "string") {
        this._objects = this._objects.filter((object) => object.id !== data);
      } else if (typeof data === "object" && typeof data?.id === "string") {
        this.removeObject(data.id);
      }
    }
    update() {
      if (!this._active) return;
      this.callHook("pre-update");
      this.physics.step(this._deltaTime > 0 ? this._deltaTime / 1e3 : 1 / 60);
      if (this._camera) {
        var cameraDelta = this._deltaTime > 0 ? this._deltaTime / 1e3 : 1 / 60;
        if (this._camera._firstPersonControl) this._camera._firstPersonControl.update(cameraDelta);
        if (this._camera._thirdPersonControl) this._camera._thirdPersonControl.update(cameraDelta);
      }
      for (var i2 = 0; i2 < this._objects.length; i2++) {
        if (this._objects[i2]?._disposed) {
          this.removeObject(this._objects[i2].id);
        } else {
          this._objects[i2].update(this._camera);
        }
      }
      if (this._skybox && typeof this._skybox.update === "function") {
        this._skybox.update(this._deltaTime);
      }
      this.callHook("post-update");
    }
    clearCanvas() {
      this._gl.clearColor(...this._clearColor);
      this._gl.clearDepth(1);
      this._gl.enable(this._gl.DEPTH_TEST);
      this._gl.depthFunc(this._gl.LEQUAL);
      this._gl.enable(this._gl.BLEND);
      this._gl.blendFunc(this._gl.SRC_ALPHA, this._gl.ONE_MINUS_SRC_ALPHA);
      this._gl.clear(this._gl.COLOR_BUFFER_BIT | this._gl.DEPTH_BUFFER_BIT);
    }
    draw() {
      if (!this._rendering) return;
      this._renderLightCache = /* @__PURE__ */ new Map();
      try {
        this.clearCanvas();
        this.callHook("pre-render");
        for (var i2 = 0; i2 < this._objects.length; i2++) {
          if (this._objects[i2].scene === this._scene) {
            this._objects[i2].draw(this._camera);
          }
        }
        if (this._skybox !== null) {
          var aspectRatio = this._canvas.width / this._canvas.height;
          this._skybox.render(this._camera.getProjectionMatrix(aspectRatio), this._camera.getViewMatrix());
        }
        this._uiRenderer.render(this._scene);
        this.callHook("post-render");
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
      if (!this._listeners[type]) this._listeners[type] = [];
      this._listeners[type].push(callback);
    }
    _fire(type) {
      if (!this._listeners[type]) return;
      for (var i2 = 0; i2 < this._listeners[type].length; i2++) {
        var listener = this._listeners[type][i2];
        if (listener && typeof listener === "function") {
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
      this._fire("resize");
    }
    fillWindow() {
      window.addEventListener("resize", this.resizeToWindow.bind(this), false);
      this.resizeToWindow();
    }
    getLights(scene) {
      if (!scene) scene = this._scene;
      return this._objects.filter((object) => object.isLight && object.scene === scene);
    }
    _getLightsForRender(scene) {
      if (!this._renderLightCache) return this.getLights(scene);
      if (!this._renderLightCache.has(scene)) {
        this._renderLightCache.set(scene, this.getLights(scene));
      }
      return this._renderLightCache.get(scene);
    }
  };

  // src/3D/Camera/FirstPersonCameraControl.js
  var MAX_FIRST_PERSON_PITCH = 85 * Math.PI / 180;
  var ACTIONS = ["forward", "backward", "left", "right", "up", "down", "sprint"];
  var FirstPersonCameraControl = class {
    constructor(camera, gameLib, options = {}) {
      this.camera = camera;
      this._gameLib = gameLib;
      this._fullscreenManager = gameLib?.fullscreenManager || null;
      this._inputManager = gameLib?.inputManager || new InputManager();
      this.enabled = false;
      this.sensitivity = 22e-4;
      this.dragSensitivity = 32e-4;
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
      this._registeredBindings = /* @__PURE__ */ new Set();
      this._pressedKeys = /* @__PURE__ */ new Set();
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
          for (let i2 = 0; i2 < keyIds.length; i2++) {
            this._registerKeyIdWithInputManager(action, keyIds[i2]);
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
      for (let i2 = 0; i2 < keyIds.length; i2++) {
        const keyId = keyIds[i2];
        if (this._pressedKeys.has(keyId) || im && im.isKeyDown(keyId)) return true;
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
    setMoveOnGround(enabled) {
      this.moveOnGround = Boolean(enabled);
      return this;
    }
    setSensitivity(value) {
      this.sensitivity = Number(value) || 0;
      return this;
    }
    setSmoothing(value) {
      this.smoothing = Math.max(0, Number(value) || 0);
      return this;
    }
    setMoveSpeed(value) {
      this.moveSpeed = Math.max(0, Number(value) || 0);
      return this;
    }
    setEnabled(enabled) {
      return enabled ? this.enable() : this.disable();
    }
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
    toggle() {
      return this.enabled ? this.disable() : this.enable();
    }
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
    resetRoll() {
      this.camera.transform.rotation.z = 0;
      return this;
    }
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
    moveForward(distance) {
      return this.move(distance, 0, 0);
    }
    moveRight(distance) {
      return this.move(0, distance, 0);
    }
    translateInView(forward = 0, right = 0, up = 0) {
      return this.move(forward, right, up);
    }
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
      const dt = Math.min(0.1, Math.max(1e-4, deltaTime > 5 ? deltaTime / 1e3 : deltaTime));
      const factor = this.smoothing > 0 ? 1 - Math.exp(-this.smoothing * dt) : 1;
      this.yaw += (this.targetYaw - this.yaw) * factor;
      this.pitch += (this.targetPitch - this.pitch) * factor;
      this.camera.transform.rotation.y = this.yaw;
      this.camera.transform.rotation.x = this.pitch;
      this.camera.transform.rotation.z = 0;
      if (this.moveWithKeyboard && this.moveSpeed > 0) {
        const forward = (this._isActionPressed("forward") ? 1 : 0) - (this._isActionPressed("backward") ? 1 : 0);
        const right = (this._isActionPressed("right") ? 1 : 0) - (this._isActionPressed("left") ? 1 : 0);
        const up = this.moveOnGround ? 0 : (this._isActionPressed("up") ? 1 : 0) - (this._isActionPressed("down") ? 1 : 0);
        if (forward !== 0 || right !== 0 || up !== 0) {
          const usePitch = this.flyWithPitch && !this.moveOnGround;
          const { forward: fwd, right: rgt } = this._getBasis(usePitch);
          let mx = fwd[0] * forward + rgt[0] * right;
          let my = (usePitch ? fwd[1] * forward : 0) + up;
          let mz = fwd[2] * forward + rgt[2] * right;
          const len = Math.hypot(mx, my, mz);
          if (len > 0) {
            mx /= len;
            my /= len;
            mz /= len;
          }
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
  };

  // src/3D/Camera/ThirdPersonCameraControl.js
  var ThirdPersonCameraControl = class {
    constructor(camera, gameLib, target, options = {}) {
      this.camera = camera;
      this._gameLib = gameLib;
      this._fullscreenManager = this._gameLib.fullscreenManager;
      this.target = target;
      this.enabled = false;
      this.distance = options.distance ?? 5;
      this.minDistance = options.minDistance ?? 1;
      this.maxDistance = options.maxDistance ?? 20;
      this.yaw = options.yaw ?? 0;
      this.pitch = options.pitch ?? 0.35;
      this.height = options.height ?? 1.5;
      this.sensitivity = options.sensitivity ?? 2e-3;
      this.smoothing = options.smoothing ?? 12;
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.targetDistance = this.distance;
      this._boundMouseMove = this._mouseMove.bind(this);
      this._boundWheel = this._wheel.bind(this);
    }
    configure(options = {}) {
      if (options.distance != null) {
        this.distance = options.distance;
        this.targetDistance = options.distance;
      }
      if (options.minDistance != null) this.minDistance = options.minDistance;
      if (options.maxDistance != null) this.maxDistance = options.maxDistance;
      if (options.yaw != null) {
        this.yaw = options.yaw;
        this.targetYaw = options.yaw;
      }
      if (options.pitch != null) this.pitch = options.pitch;
      if (options.height != null) this.height = options.height;
      if (options.sensitivity != null) this.sensitivity = options.sensitivity;
      if (options.smoothing != null) this.smoothing = options.smoothing;
    }
    setTarget(target) {
      this.target = target;
      return this;
    }
    setDistance(distance) {
      this.targetDistance = Math.max(this.minDistance, Math.min(this.maxDistance, distance));
      return this;
    }
    setEnabled(enabled) {
      return enabled ? this.enable() : this.disable();
    }
    enable() {
      if (this.enabled) return this;
      this.enabled = true;
      document.addEventListener("mousemove", this._boundMouseMove);
      document.addEventListener("wheel", this._boundWheel, { passive: true });
      return this;
    }
    disable() {
      this.enabled = false;
      document.removeEventListener("mousemove", this._boundMouseMove);
      document.removeEventListener("wheel", this._boundWheel);
      return this;
    }
    look(yawDelta = 0, pitchDelta = 0) {
      this.targetYaw += yawDelta;
      this.targetPitch = Math.max(-1.4, Math.min(1.4, this.targetPitch + pitchDelta));
    }
    resetRoll() {
      this.camera.transform.rotation.z = 0;
      return this;
    }
    _mouseMove(event) {
      if (!this.enabled || !this._fullscreenManager.hasPointerLock()) return;
      var movementX = event.movementX ?? event.mozMovementX ?? event.webkitMovementX ?? 0;
      var movementY = event.movementY ?? event.mozMovementY ?? event.webkitMovementY ?? 0;
      this.look(-movementX * this.sensitivity, -movementY * this.sensitivity);
    }
    _wheel(event) {
      if (!this.enabled) return;
      this.setDistance(this.targetDistance + event.deltaY * 0.01);
    }
    _getTargetPosition() {
      if (!this.target) return [0, 0, 0];
      if (typeof this.target.x === "number" && typeof this.target.y === "number" && typeof this.target.z === "number") return [this.target.x, this.target.y, this.target.z];
      if (this.target.position) {
        var position = this.target.position;
        return [position.x ?? 0, position.y ?? 0, position.z ?? 0];
      }
      if (this.target.transform && this.target.transform.position) {
        var transformPosition = this.target.transform.position;
        return [transformPosition.x ?? 0, transformPosition.y ?? 0, transformPosition.z ?? 0];
      }
      return [0, 0, 0];
    }
    update(deltaTime = 1 / 60) {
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
  };

  // src/3D/Camera/index.js
  function normalize(vector2) {
    var length = Math.hypot(vector2[0], vector2[1], vector2[2]);
    if (length === 0) return [0, 0, 0];
    return [vector2[0] / length, vector2[1] / length, vector2[2] / length];
  }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  var Camera = class {
    constructor(gameLib, fovDegrees = 45, near = 0.1, far = 100) {
      this._gameLib = gameLib;
      this.transform = new Transform(new Position(0, 0, 0));
      this.transform.rotation.z = 0;
      this.fov = Rotation2.d2r(fovDegrees);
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
    move(direction, speed = 1, deltaTime = 1) {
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
    setCanvas(canvas) {
      this._canvas = canvas;
      return this;
    }
    enableFirstPersonControl(options = {}) {
      if (!this._firstPersonControl) this._firstPersonControl = new FirstPersonCameraControl(this, this._gameLib, options);
      else this._firstPersonControl.configure(options);
      this._firstPersonControl.enable();
      return this._firstPersonControl;
    }
    disableFirstPersonControl() {
      if (this._firstPersonControl) this._firstPersonControl.disable();
      return this;
    }
    enableThirdPersonControl(target, options = {}) {
      if (!this._thirdPersonControl) this._thirdPersonControl = new ThirdPersonCameraControl(this, this._gameLib, target, options);
      else {
        this._thirdPersonControl.setTarget(target);
        this._thirdPersonControl.configure(options);
      }
      this._thirdPersonControl.enable();
      return this._thirdPersonControl;
    }
    disableThirdPersonControl() {
      if (this._thirdPersonControl) this._thirdPersonControl.disable();
      return this;
    }
  };

  // src/3D/Geometry/Box.js
  var Box3 = class {
    constructor(width = 1, height = 1, depth = 1) {
      var w = width / 2;
      var h = height / 2;
      var d = depth / 2;
      var positions = [
        -w,
        -h,
        d,
        w,
        -h,
        d,
        w,
        h,
        d,
        -w,
        h,
        d,
        -w,
        -h,
        -d,
        -w,
        h,
        -d,
        w,
        h,
        -d,
        w,
        -h,
        -d,
        -w,
        h,
        -d,
        -w,
        h,
        d,
        w,
        h,
        d,
        w,
        h,
        -d,
        -w,
        -h,
        -d,
        w,
        -h,
        -d,
        w,
        -h,
        d,
        -w,
        -h,
        d,
        w,
        -h,
        -d,
        w,
        h,
        -d,
        w,
        h,
        d,
        w,
        -h,
        d,
        -w,
        -h,
        -d,
        -w,
        -h,
        d,
        -w,
        h,
        d,
        -w,
        h,
        -d
      ];
      var normals = [
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        0,
        -1,
        0,
        0
      ];
      var uv = [];
      for (var i2 = 0; i2 < 6; i2++) {
        uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      }
      var indices = [];
      for (var i2 = 0; i2 < 6; i2++) {
        var offset = i2 * 4;
        indices.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3);
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/3D/Geometry/Capsule.js
  var Capsule = class {
    constructor(radius = 0.3, height = 1, capSegments = 8, radialSegments = 24) {
      var positions = [];
      var normals = [];
      var uv = [];
      var indices = [];
      var cylHeight = Math.max(0, height - 2 * radius);
      var halfCyl = cylHeight / 2;
      var totalHeight = cylHeight + 2 * radius;
      var totalRings = capSegments * 2 + 1;
      for (var ring = 0; ring <= totalRings; ring++) {
        var isTop = ring <= capSegments;
        var lat = isTop ? ring : ring - 1;
        var theta = lat * Math.PI / (capSegments * 2);
        var sinTheta = Math.sin(theta);
        var cosTheta = Math.cos(theta);
        var yOffset = isTop ? halfCyl : -halfCyl;
        var y = radius * cosTheta + yOffset;
        var v = 1 - (y + totalHeight / 2) / totalHeight;
        for (var lon = 0; lon <= radialSegments; lon++) {
          var phi = lon * 2 * Math.PI / radialSegments;
          var nx = Math.cos(phi) * sinTheta;
          var ny = cosTheta;
          var nz = Math.sin(phi) * sinTheta;
          normals.push(nx, ny, nz);
          uv.push(1 - lon / radialSegments, v);
          positions.push(radius * nx, y, radius * nz);
        }
      }
      var row = radialSegments + 1;
      for (var ring = 0; ring < totalRings; ring++) {
        for (var lon = 0; lon < radialSegments; lon++) {
          var first = ring * row + lon;
          var second = first + row;
          indices.push(first, first + 1, second);
          indices.push(second, first + 1, second + 1);
        }
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/3D/Geometry/Cylinder.js
  var Cylinder = class {
    constructor(radius = 0.5, height = 1, segments = 24) {
      var positions = [];
      var normals = [];
      var uv = [];
      var indices = [];
      var halfH = height / 2;
      for (var i2 = 0; i2 <= segments; i2++) {
        var angle = i2 * 2 * Math.PI / segments;
        var x = Math.sin(angle);
        var z = Math.cos(angle);
        var u = i2 / segments;
        positions.push(radius * x, halfH, radius * z);
        normals.push(x, 0, z);
        uv.push(u, 1);
        positions.push(radius * x, -halfH, radius * z);
        normals.push(x, 0, z);
        uv.push(u, 0);
      }
      for (var i2 = 0; i2 < segments; i2++) {
        var t0 = i2 * 2;
        var b0 = t0 + 1;
        var t1 = t0 + 2;
        var b1 = t0 + 3;
        indices.push(t0, b0, t1, t1, b0, b1);
      }
      var topCenterIdx = positions.length / 3;
      positions.push(0, halfH, 0);
      normals.push(0, 1, 0);
      uv.push(0.5, 0.5);
      var topStartIdx = positions.length / 3;
      for (var i2 = 0; i2 <= segments; i2++) {
        var angle = i2 * 2 * Math.PI / segments;
        var cos = Math.cos(angle);
        var sin = Math.sin(angle);
        positions.push(radius * cos, halfH, radius * sin);
        normals.push(0, 1, 0);
        uv.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
      }
      for (var i2 = 0; i2 < segments; i2++) {
        indices.push(topCenterIdx, topStartIdx + i2 + 1, topStartIdx + i2);
      }
      var baseCenterIdx = positions.length / 3;
      positions.push(0, -halfH, 0);
      normals.push(0, -1, 0);
      uv.push(0.5, 0.5);
      var baseStartIdx = positions.length / 3;
      for (var i2 = 0; i2 <= segments; i2++) {
        var angle = i2 * 2 * Math.PI / segments;
        var cos = Math.cos(angle);
        var sin = Math.sin(angle);
        positions.push(radius * cos, -halfH, radius * sin);
        normals.push(0, -1, 0);
        uv.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
      }
      for (var i2 = 0; i2 < segments; i2++) {
        indices.push(baseCenterIdx, baseStartIdx + i2, baseStartIdx + i2 + 1);
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/3D/Geometry/Plane.js
  var Plane = class {
    constructor(width = 1, height = 1, widthSegments = 1, heightSegments = 1) {
      var positions = [];
      var normals = [];
      var uv = [];
      var indices = [];
      var segX = Math.max(1, Math.floor(widthSegments));
      var segY = Math.max(1, Math.floor(heightSegments));
      var halfW = width / 2;
      var halfH = height / 2;
      for (var iy = 0; iy <= segY; iy++) {
        var v = iy / segY;
        var y = v * height - halfH;
        for (var ix = 0; ix <= segX; ix++) {
          var u = ix / segX;
          var x = u * width - halfW;
          positions.push(x, y, 0);
          normals.push(0, 0, 1);
          uv.push(u, v);
        }
      }
      var row = segX + 1;
      for (var iy = 0; iy < segY; iy++) {
        for (var ix = 0; ix < segX; ix++) {
          var a = iy * row + ix;
          var b = a + 1;
          var c = a + row + 1;
          var d = a + row;
          indices.push(a, b, c, a, c, d);
        }
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/3D/Geometry/Torus.js
  var Torus = class {
    constructor(radius = 0.35, tube = 0.15, radialSegments = 16, tubularSegments = 24) {
      var positions = [];
      var normals = [];
      var uv = [];
      var indices = [];
      for (var j = 0; j <= tubularSegments; j++) {
        var u = j / tubularSegments;
        var theta = u * 2 * Math.PI;
        var cosTheta = Math.cos(theta);
        var sinTheta = Math.sin(theta);
        for (var i2 = 0; i2 <= radialSegments; i2++) {
          var v = i2 / radialSegments;
          var phi = v * 2 * Math.PI;
          var cosPhi = Math.cos(phi);
          var sinPhi = Math.sin(phi);
          var x = (radius + tube * cosPhi) * cosTheta;
          var y = (radius + tube * cosPhi) * sinTheta;
          var z = tube * sinPhi;
          positions.push(x, y, z);
          normals.push(cosPhi * cosTheta, cosPhi * sinTheta, sinPhi);
          uv.push(u, v);
        }
      }
      var row = radialSegments + 1;
      for (var j = 0; j < tubularSegments; j++) {
        for (var i2 = 0; i2 < radialSegments; i2++) {
          var a = j * row + i2;
          var b = (j + 1) * row + i2;
          var c = (j + 1) * row + (i2 + 1);
          var d = j * row + (i2 + 1);
          indices.push(a, b, d);
          indices.push(b, c, d);
        }
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/3D/Geometry/Sphere.js
  var Sphere = class {
    constructor(radius = 1, latBands = 24, longBands = 24) {
      var positions = [];
      var normals = [];
      var uv = [];
      var indices = [];
      for (var lat = 0; lat <= latBands; lat++) {
        var theta = lat * Math.PI / latBands;
        var sinTheta = Math.sin(theta);
        var cosTheta = Math.cos(theta);
        for (var lon = 0; lon <= longBands; lon++) {
          var phi = lon * 2 * Math.PI / longBands;
          var x = Math.cos(phi) * sinTheta;
          var y = cosTheta;
          var z = Math.sin(phi) * sinTheta;
          normals.push(x, y, z);
          uv.push(1 - lon / longBands, 1 - lat / latBands);
          positions.push(radius * x, radius * y, radius * z);
        }
      }
      for (var lat = 0; lat < latBands; lat++) {
        for (var lon = 0; lon < longBands; lon++) {
          var first = lat * (longBands + 1) + lon;
          var second = first + longBands + 1;
          indices.push(first, first + 1, second);
          indices.push(second, first + 1, second + 1);
        }
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/3D/Geometry/Cone.js
  var Cone = class {
    constructor(radius = 1, height = 2, segments = 24) {
      var positions = [];
      var normals = [];
      var uv = [];
      var indices = [];
      var halfH = height / 2;
      positions.push(0, halfH, 0);
      normals.push(0, 1, 0);
      uv.push(0.5, 1);
      for (var i2 = 0; i2 <= segments; i2++) {
        var angle = i2 * 2 * Math.PI / segments;
        var x = Math.sin(angle);
        var z = Math.cos(angle);
        positions.push(radius * x, -halfH, radius * z);
        var slantLen = Math.sqrt(radius * radius + height * height);
        normals.push(height / slantLen * x, radius / slantLen, height / slantLen * z);
        uv.push(i2 / segments, 0);
      }
      for (var i2 = 0; i2 <= segments; i2++) {
        indices.push(0, i2, i2 + 1);
      }
      var baseCenterIdx = positions.length / 3;
      positions.push(0, -halfH, 0);
      normals.push(0, -1, 0);
      uv.push(0.5, 0.5);
      var baseStartIdx = positions.length / 3;
      for (var i2 = 0; i2 <= segments; i2++) {
        var angle = i2 * 2 * Math.PI / segments;
        positions.push(radius * Math.cos(angle), -halfH, radius * Math.sin(angle));
        normals.push(0, -1, 0);
        uv.push(0.5 + 0.5 * Math.cos(angle), 0.5 + 0.5 * Math.sin(angle));
      }
      for (var i2 = 0; i2 < segments; i2++) {
        indices.push(baseCenterIdx, baseStartIdx + i2 + 1, baseStartIdx + i2);
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/3D/Geometry/Pyramid.js
  var Pyramid = class {
    constructor(width = 1, height = 1, depth = 1, sides = 4) {
      height = height / 2;
      sides = Math.max(3, Math.floor(sides));
      var positions = [];
      var normals = [];
      var uv = [];
      var indices = [];
      var halfW = width / 2;
      var halfH = height / 2;
      var halfD = depth / 2;
      for (var i2 = 0; i2 < sides; i2++) {
        var angle0 = i2 * 2 * Math.PI / sides;
        var angle1 = (i2 + 1) * 2 * Math.PI / sides;
        var x0 = halfW * Math.cos(angle0);
        var z0 = halfD * Math.sin(angle0);
        var x1 = halfW * Math.cos(angle1);
        var z1 = halfD * Math.sin(angle1);
        var centerX = (x0 + x1) / 2;
        var centerZ = (z0 + z1) / 2;
        var normalLength = Math.hypot(height * centerX, halfH * (z0 - z1));
        var nx = height * centerX / normalLength;
        var ny = halfH * (z0 - z1) / normalLength;
        var nz = halfH * (x1 - x0) / normalLength;
        var offset = positions.length / 3;
        positions.push(x0, -halfH, z0, x1, -halfH, z1, 0, halfH, 0);
        for (var vertex = 0; vertex < 3; vertex++) {
          normals.push(nx, ny, nz);
        }
        uv.push(0, 0, 1, 0, 0.5, 1);
        indices.push(offset, offset + 1, offset + 2);
      }
      var baseCenter = positions.length / 3;
      positions.push(0, -halfH, 0);
      normals.push(0, -1, 0);
      uv.push(0.5, 0.5);
      var baseStart = positions.length / 3;
      for (var j = 0; j < sides; j++) {
        var baseAngle = j * 2 * Math.PI / sides;
        positions.push(halfW * Math.cos(baseAngle), -halfH, halfD * Math.sin(baseAngle));
        normals.push(0, -1, 0);
        uv.push(0.5 + 0.5 * Math.cos(baseAngle), 0.5 + 0.5 * Math.sin(baseAngle));
      }
      for (var k = 0; k < sides; k++) {
        indices.push(baseCenter, baseStart + (k + 1) % sides, baseStart + k);
      }
      this.positions = positions;
      this.normals = normals;
      this.uv = uv;
      this.indices = indices;
    }
  };

  // src/Shaders/Material/Vertex/GL1.glsl
  var GL1_default5 = "attribute vec3 aVertexPosition;\nattribute vec3 aVertexNormal;\nattribute vec4 aVertexColor;\nattribute vec2 aTextureCoord;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uModelViewMatrix;\nuniform mat4 uNormalMatrix;\nvarying vec4 vColor;\nvarying vec2 vUV;\nvarying vec3 vNormal;\nvarying vec3 vViewPosition;\nvoid main() {\n  vec4 viewPosition = uModelViewMatrix * vec4(aVertexPosition, 1.0);\n  vColor = aVertexColor;\n  vUV = aTextureCoord;\n  vNormal = normalize((uNormalMatrix * vec4(aVertexNormal, 0.0)).xyz);\n  vViewPosition = viewPosition.xyz;\n  gl_Position = uProjectionMatrix * viewPosition;\n}\n";

  // src/Shaders/Material/Fragment/GL1.glsl
  var GL1_default6 = "precision mediump float;\n#define MAX_LIGHTS 8\nvarying vec4 vColor;\nvarying vec2 vUV;\nvarying vec3 vNormal;\nvarying vec3 vViewPosition;\nuniform sampler2D uTexture;\nuniform bool uUseTexture;\nuniform int uLightCount;\nuniform int uLightType[MAX_LIGHTS];\nuniform vec3 uLightColor[MAX_LIGHTS];\nuniform vec3 uLightVector[MAX_LIGHTS];\nuniform vec3 uClearColor;\nuniform float uLightIntensity[MAX_LIGHTS];\nuniform float uLightRange[MAX_LIGHTS];\nuniform float uRoughness;\nuniform float uMetallic;\nuniform vec4 uEmissive;\nuniform vec4 uSpecular;\nuniform float uShininess;\nuniform samplerCube uEnvironmentMap;\nuniform int uSkyMode;\nuniform mat4 uInverseViewMatrix;\nuniform vec3 uZenithColor;\nuniform vec3 uHorizonColor;\nuniform vec3 uGroundColor;\nuniform vec3 uSunDirection;\nuniform vec3 uSunColor;\nuniform float uSunExponent;\nuniform int uFogEnabled;\nuniform int uFogMode;\nuniform vec3 uFogColor;\nuniform float uFogStart;\nuniform float uFogEnd;\nvec3 sampleEnvironment(vec3 reflectDirWorld) {\n  if (uSkyMode == 1) {\n    return textureCube(uEnvironmentMap, reflectDirWorld).rgb;\n  } else if (uSkyMode == 2) {\n    float len = length(reflectDirWorld);\n    vec3 dir = len > 0.0001 ? reflectDirWorld / len : vec3(0.0, 1.0, 0.0);\n    float y = dir.y;\n    vec3 skyColor;\n    if (y > 0.0) {\n      skyColor = mix(uHorizonColor, uZenithColor, pow(max(y, 0.0), 0.6));\n    } else {\n      skyColor = mix(uHorizonColor, uGroundColor, pow(max(-y, 0.0), 0.6));\n    }\n    float sunLen = length(uSunDirection);\n    vec3 sunDir = sunLen > 0.0001 ? uSunDirection / sunLen : vec3(0.0, 1.0, 0.0);\n    float sunDot = max(dot(dir, sunDir), 0.0);\n    float sunGlow = sunDot > 0.0 ? pow(sunDot, max(uSunExponent, 1.0)) : 0.0;\n    return skyColor + uSunColor * sunGlow;\n  }\n  return vec3(0.0);\n}\nvoid calculateLighting(out vec3 ambient, out vec3 diffuse, out vec3 specular, vec3 baseColor) {\n  vec3 normal = normalize(vNormal);\n  vec3 viewDir = normalize(-vViewPosition);\n  ambient = vec3(0.0);\n  diffuse = vec3(0.0);\n  specular = vec3(0.0);\n  float specPower = mix(uShininess, 2.0, uRoughness);\n  vec3 specColor = mix(uSpecular.rgb, baseColor, uMetallic);\n  for (int i = 0; i < MAX_LIGHTS; i++) {\n    if (i >= uLightCount) {\n      break;\n    }\n    if (uLightType[i] == 0) {\n      ambient += uLightColor[i] * uLightIntensity[i];\n    } else {\n      vec3 toLight;\n      float attenuation = 1.0;\n      if (uLightType[i] == 1) {\n        toLight = normalize(uLightVector[i]);\n      } else {\n        vec3 delta = uLightVector[i] - vViewPosition;\n        float distanceToLight = length(delta);\n        toLight = normalize(delta);\n        float ratio = distanceToLight / max(uLightRange[i], 0.0001);\n        attenuation = 1.0 / (1.0 + ratio * ratio);\n      }\n      float diff = max(dot(normal, toLight), 0.0);\n      diffuse += uLightColor[i] * uLightIntensity[i] * diff * attenuation;\n      vec3 halfVector = normalize(toLight + viewDir);\n      float specAngle = max(dot(normal, halfVector), 0.0);\n      float spec = specAngle > 0.0 ? pow(specAngle, specPower) * (1.0 - uRoughness) : 0.0;\n      specular += uLightColor[i] * specColor * spec * uLightIntensity[i] * attenuation;\n    }\n  }\n}\nvoid main() {\n  vec4 color = vColor;\n  if (color.a == 0.0 && color.rgb == vec3(0.0)) {\n    color = vec4(1.0);\n  }\n  if (uUseTexture) {\n    color *= texture2D(uTexture, vUV);\n  }\n  vec3 envReflection = vec3(0.0);\n  if (uSkyMode > 0) {\n    vec3 viewDir = normalize(-vViewPosition);\n    vec3 normal = normalize(vNormal);\n    vec3 reflectDirView = reflect(-viewDir, normal);\n    vec3 reflectDirWorld = (uInverseViewMatrix * vec4(reflectDirView, 0.0)).xyz;\n    envReflection = sampleEnvironment(reflectDirWorld);\n  }\n  vec3 ambientLight, diffuseLight, specularLight;\n  calculateLighting(ambientLight, diffuseLight, specularLight, color.rgb);\n  float ambIntensity = max(ambientLight.r, max(ambientLight.g, ambientLight.b));\n  float ambFactor = clamp(sqrt(ambIntensity), 0.0, 1.0);\n  vec3 ambientBase = mix(uClearColor, color.rgb * ambientLight, ambFactor);\n  vec3 metalSpecColor = mix(uSpecular.rgb, color.rgb, uMetallic);\n  vec3 reflectionComponent = envReflection * metalSpecColor * (1.0 - uRoughness * 0.8);\n  vec3 diffuseComponent = color.rgb * diffuseLight * (1.0 - uMetallic);\n  vec3 litRGB = ambientBase + diffuseComponent + specularLight + mix(vec3(0.0), reflectionComponent, uMetallic) + uEmissive.rgb;\n  if (uFogEnabled == 1 && uFogMode == 0) {\n    float fogDepth = length(vViewPosition);\n    float fogFactor = smoothstep(uFogStart, uFogEnd, fogDepth);\n    litRGB = mix(litRGB, uFogColor, fogFactor);\n  }\n  gl_FragColor = vec4(litRGB, color.a);\n}\n";

  // src/Shaders/Material/Vertex/GL2.glsl
  var GL2_default5 = "#version 300 es\nin vec3 aVertexPosition;\nin vec3 aVertexNormal;\nin vec4 aVertexColor;\nin vec2 aTextureCoord;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uModelViewMatrix;\nuniform mat4 uNormalMatrix;\nout vec4 vColor;\nout vec2 vUV;\nout vec3 vNormal;\nout vec3 vViewPosition;\nvoid main() {\n  vec4 viewPosition = uModelViewMatrix * vec4(aVertexPosition, 1.0);\n  vColor = aVertexColor;\n  vUV = aTextureCoord;\n  vNormal = normalize((uNormalMatrix * vec4(aVertexNormal, 0.0)).xyz);\n  vViewPosition = viewPosition.xyz;\n  gl_Position = uProjectionMatrix * viewPosition;\n}\n";

  // src/Shaders/Material/Fragment/GL2.glsl
  var GL2_default6 = "#version 300 es\nprecision mediump float;\n#define MAX_LIGHTS 8\nin vec4 vColor;\nin vec2 vUV;\nin vec3 vNormal;\nin vec3 vViewPosition;\nuniform sampler2D uTexture;\nuniform bool uUseTexture;\nuniform int uLightCount;\nuniform int uLightType[MAX_LIGHTS];\nuniform vec3 uLightColor[MAX_LIGHTS];\nuniform vec3 uLightVector[MAX_LIGHTS];\nuniform vec3 uClearColor;\nuniform float uLightIntensity[MAX_LIGHTS];\nuniform float uLightRange[MAX_LIGHTS];\nuniform float uRoughness;\nuniform float uMetallic;\nuniform vec4 uEmissive;\nuniform vec4 uSpecular;\nuniform float uShininess;\nuniform samplerCube uEnvironmentMap;\nuniform int uSkyMode;\nuniform mat4 uInverseViewMatrix;\nuniform vec3 uZenithColor;\nuniform vec3 uHorizonColor;\nuniform vec3 uGroundColor;\nuniform vec3 uSunDirection;\nuniform vec3 uSunColor;\nuniform float uSunExponent;\nuniform int uFogEnabled;\nuniform int uFogMode;\nuniform vec3 uFogColor;\nuniform float uFogStart;\nuniform float uFogEnd;\nout vec4 outColor;\nvec3 sampleEnvironment(vec3 reflectDirWorld) {\n  if (uSkyMode == 1) {\n    return texture(uEnvironmentMap, reflectDirWorld).rgb;\n  } else if (uSkyMode == 2) {\n    float len = length(reflectDirWorld);\n    vec3 dir = len > 0.0001 ? reflectDirWorld / len : vec3(0.0, 1.0, 0.0);\n    float y = dir.y;\n    vec3 skyColor;\n    if (y > 0.0) {\n      skyColor = mix(uHorizonColor, uZenithColor, pow(max(y, 0.0), 0.6));\n    } else {\n      skyColor = mix(uHorizonColor, uGroundColor, pow(max(-y, 0.0), 0.6));\n    }\n    float sunLen = length(uSunDirection);\n    vec3 sunDir = sunLen > 0.0001 ? uSunDirection / sunLen : vec3(0.0, 1.0, 0.0);\n    float sunDot = max(dot(dir, sunDir), 0.0);\n    float sunGlow = sunDot > 0.0 ? pow(sunDot, max(uSunExponent, 1.0)) : 0.0;\n    return skyColor + uSunColor * sunGlow;\n  }\n  return vec3(0.0);\n}\nvoid calculateLighting(out vec3 ambient, out vec3 diffuse, out vec3 specular, vec3 baseColor) {\n  vec3 normal = normalize(vNormal);\n  vec3 viewDir = normalize(-vViewPosition);\n  ambient = vec3(0.0);\n  diffuse = vec3(0.0);\n  specular = vec3(0.0);\n  float specPower = mix(uShininess, 2.0, uRoughness);\n  vec3 specColor = mix(uSpecular.rgb, baseColor, uMetallic);\n  for (int i = 0; i < MAX_LIGHTS; i++) {\n    if (i >= uLightCount) {\n      break;\n    }\n    if (uLightType[i] == 0) {\n      ambient += uLightColor[i] * uLightIntensity[i];\n    } else {\n      vec3 toLight;\n      float attenuation = 1.0;\n      if (uLightType[i] == 1) {\n        toLight = normalize(uLightVector[i]);\n      } else {\n        vec3 delta = uLightVector[i] - vViewPosition;\n        float distanceToLight = length(delta);\n        toLight = normalize(delta);\n        float ratio = distanceToLight / max(uLightRange[i], 0.0001);\n        attenuation = 1.0 / (1.0 + ratio * ratio);\n      }\n      float diff = max(dot(normal, toLight), 0.0);\n      diffuse += uLightColor[i] * uLightIntensity[i] * diff * attenuation;\n      vec3 halfVector = normalize(toLight + viewDir);\n      float specAngle = max(dot(normal, halfVector), 0.0);\n      float spec = specAngle > 0.0 ? pow(specAngle, specPower) * (1.0 - uRoughness) : 0.0;\n      specular += uLightColor[i] * specColor * spec * uLightIntensity[i] * attenuation;\n    }\n  }\n}\nvoid main() {\n  vec4 color = vColor;\n  if (color.a == 0.0 && color.rgb == vec3(0.0)) {\n    color = vec4(1.0);\n  }\n  if (uUseTexture) {\n    color *= texture(uTexture, vUV);\n  }\n  vec3 envReflection = vec3(0.0);\n  if (uSkyMode > 0) {\n    vec3 viewDir = normalize(-vViewPosition);\n    vec3 normal = normalize(vNormal);\n    vec3 reflectDirView = reflect(-viewDir, normal);\n    vec3 reflectDirWorld = (uInverseViewMatrix * vec4(reflectDirView, 0.0)).xyz;\n    envReflection = sampleEnvironment(reflectDirWorld);\n  }\n  vec3 ambientLight, diffuseLight, specularLight;\n  calculateLighting(ambientLight, diffuseLight, specularLight, color.rgb);\n  float ambIntensity = max(ambientLight.r, max(ambientLight.g, ambientLight.b));\n  float ambFactor = clamp(sqrt(ambIntensity), 0.0, 1.0);\n  vec3 ambientBase = mix(uClearColor, color.rgb * ambientLight, ambFactor);\n  vec3 metalSpecColor = mix(uSpecular.rgb, color.rgb, uMetallic);\n  vec3 reflectionComponent = envReflection * metalSpecColor * (1.0 - uRoughness * 0.8);\n  vec3 diffuseComponent = color.rgb * diffuseLight * (1.0 - uMetallic);\n  vec3 litRGB = ambientBase + diffuseComponent + specularLight + mix(vec3(0.0), reflectionComponent, uMetallic) + uEmissive.rgb;\n  if (uFogEnabled == 1 && uFogMode == 0) {\n    float fogDepth = length(vViewPosition);\n    float fogFactor = smoothstep(uFogStart, uFogEnd, fogDepth);\n    litRGB = mix(litRGB, uFogColor, fogFactor);\n  }\n  outColor = vec4(litRGB, color.a);\n}\n";

  // src/3D/Material.js
  var _materialUniformCache = /* @__PURE__ */ new WeakMap();
  function _getCachedUniformLoc(gl, program, name) {
    let map = _materialUniformCache.get(program);
    if (!map) {
      map = /* @__PURE__ */ new Map();
      _materialUniformCache.set(program, map);
    }
    if (!map.has(name)) {
      map.set(name, gl.getUniformLocation(program, name));
    }
    return map.get(name);
  }
  var Material = class _Material {
    constructor(gameLib, shader = null) {
      if (!gameLib) {
        throw new GameLibCore2.Error("Constructing a Material requires a GameLib instance.");
      }
      this.gameLib = gameLib;
      this.program = shader;
      this.hasColor = false;
      this.color = null;
      this.gradient = null;
      this.texture = null;
      this.textureUnit = 0;
      this.uniforms = {};
      this._roughness = 0.5;
      this._metallic = 0;
      this._emissive = [0, 0, 0, 0];
      this._specular = [1, 1, 1, 1];
      this._shininess = 32;
    }
    setRoughness(roughness) {
      this._roughness = _Material.normalizeNumber(roughness, 0);
      return this;
    }
    setMetallic(metallic) {
      this._metallic = _Material.normalizeNumber(metallic, 0);
      return this;
    }
    setEmissive(color) {
      this._emissive = _Material.normalizeColor(color);
      return this;
    }
    setSpecular(color, shininess = this._shininess) {
      this._specular = _Material.normalizeColor(color);
      this._shininess = _Material.normalizeNumber(shininess, 32, 32);
      return this;
    }
    bindUniforms(gl, program, camera = null) {
      var uTextureLoc = _getCachedUniformLoc(gl, program, "uTexture");
      if (uTextureLoc !== null) gl.uniform1i(uTextureLoc, 0);
      var uEnvMapLoc = _getCachedUniformLoc(gl, program, "uEnvironmentMap");
      if (uEnvMapLoc !== null) gl.uniform1i(uEnvMapLoc, 1);
      if (this.texture) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture.texture);
      }
      var uRoughness = _getCachedUniformLoc(gl, program, "uRoughness");
      var uMetallic = _getCachedUniformLoc(gl, program, "uMetallic");
      var uEmissive = _getCachedUniformLoc(gl, program, "uEmissive");
      var uSpecular = _getCachedUniformLoc(gl, program, "uSpecular");
      var uShininess = _getCachedUniformLoc(gl, program, "uShininess");
      if (uRoughness !== null) gl.uniform1f(uRoughness, this._roughness);
      if (uMetallic !== null) gl.uniform1f(uMetallic, this._metallic);
      if (uEmissive !== null) gl.uniform4fv(uEmissive, this._emissive);
      if (uSpecular !== null) gl.uniform4fv(uSpecular, this._specular);
      if (uShininess !== null) gl.uniform1f(uShininess, this._shininess);
      var activeSkybox = this.gameLib ? this.gameLib.getSkybox() : null;
      var uSkyModeLoc = _getCachedUniformLoc(gl, program, "uSkyMode");
      var skyMode = 0;
      if (activeSkybox) {
        if (activeSkybox.texture) {
          skyMode = 1;
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_CUBE_MAP, activeSkybox.texture);
        } else if (activeSkybox.zenithColor || activeSkybox.gradientParams) {
          skyMode = 2;
          var p = activeSkybox.gradientParams || activeSkybox;
          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uZenithColor"), p.zenithColor || [0.1, 0.35, 0.8]);
          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uHorizonColor"), p.horizonColor || [0.7, 0.85, 0.95]);
          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uGroundColor"), p.groundColor || [0.2, 0.2, 0.2]);
          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uSunDirection"), p.sunDirection || [0.5, 0.5, -0.5]);
          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uSunColor"), p.sunColor || [1, 0.9, 0.7]);
          gl.uniform1f(_getCachedUniformLoc(gl, program, "uSunExponent"), p.sunExponent ?? 256);
        }
      }
      if (uSkyModeLoc !== null) gl.uniform1i(uSkyModeLoc, skyMode);
      var uInvViewMatrixLoc = _getCachedUniformLoc(gl, program, "uInverseViewMatrix");
      if (uInvViewMatrixLoc !== null) {
        var identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
        var invView = camera && camera.inverseViewMatrix ? camera.inverseViewMatrix : identity;
        gl.uniformMatrix4fv(uInvViewMatrixLoc, false, invView);
      }
    }
    static webGL1VertexShader = GL1_default5;
    static webGL1FragmentShader = GL1_default6;
    static webGL2VertexShader = GL2_default5;
    static webGL2FragmentShader = GL2_default6;
    static get standardVertexShader() {
      return _Material.webGL1VertexShader;
    }
    static get standardFragmentShader() {
      return _Material.webGL1FragmentShader;
    }
    static normalizeNumber(num, backup, max = 1) {
      return Math.max(0, Math.min(max, Number(num) || backup));
    }
    static normalizeColor(color) {
      if (!Array.isArray(color)) {
        return [1, 1, 1, 1];
      }
      if (color.length === 3) {
        return [color[0], color[1], color[2], 1];
      }
      if (color.length >= 4) {
        return [color[0], color[1], color[2], color[3]];
      }
      return [1, 1, 1, 1];
    }
    static interpolate(a, b, t) {
      return a + (b - a) * t;
    }
    static createStandardProgram(gameLib) {
      if (!gameLib || !gameLib.webgl) {
        throw new GameLibCore2.Error("Material.createStandardProgram(gameLib) requires a GameLib instance with a WebGL context.");
      }
      var webgl = gameLib.webgl;
      var isWebGL2 = !gameLib.options || gameLib.options.webGL2 !== false;
      var vertexSource = isWebGL2 ? _Material.webGL2VertexShader : _Material.webGL1VertexShader;
      var fragmentSource = isWebGL2 ? _Material.webGL2FragmentShader : _Material.webGL1FragmentShader;
      var vertexShader = gameLib.compileShader(webgl.VERTEX_SHADER, vertexSource);
      var fragmentShader = gameLib.compileShader(webgl.FRAGMENT_SHADER, fragmentSource);
      if (!vertexShader || !fragmentShader) {
        console.warn("[GameLib] Standard material shader compilation failed.");
        return null;
      }
      var program = gameLib.createProgram(vertexShader, fragmentShader);
      if (!program) {
        console.warn("[GameLib] Standard material shader linking failed.");
        return null;
      }
      return program;
    }
    static getDefaultProgram(gameLib) {
      return _Material.createStandardProgram(gameLib);
    }
    ensureProgram(gameLib = this.gameLib) {
      if (!this.program && gameLib) {
        this.program = _Material.createStandardProgram(gameLib);
      }
      return this.program;
    }
    setColor(color) {
      this.color = _Material.normalizeColor(color);
      this.hasColor = true;
      this.gradient = null;
      return this;
    }
    setTexture(texture) {
      this.texture = texture;
      return this;
    }
    setGradient(stops, options = {}) {
      if (!Array.isArray(stops) || stops.length === 0) {
        this.gradient = null;
        return this;
      }
      this.gradient = {
        source: options.source || "uv",
        axis: options.axis || "y",
        stops: stops.map((stop) => {
          if (!Array.isArray(stop) || stop.length < 2) {
            return null;
          }
          return [Number(stop[0]), _Material.normalizeColor(stop[1])];
        }).filter(Boolean).sort((a, b) => a[0] - b[0])
      };
      if (this.gradient.stops.length === 0) {
        this.gradient = null;
        return this;
      }
      this.hasColor = true;
      this.color = null;
      return this;
    }
    interpolateGradient(value) {
      if (!this.gradient || this.gradient.stops.length === 0) {
        return [1, 1, 1, 1];
      }
      var stops = this.gradient.stops;
      if (value <= stops[0][0]) {
        return stops[0][1];
      }
      for (var i2 = 0; i2 < stops.length - 1; i2++) {
        var current = stops[i2];
        var next = stops[i2 + 1];
        if (value >= current[0] && value <= next[0]) {
          var t = (value - current[0]) / (next[0] - current[0] || 1);
          return [
            _Material.interpolate(current[1][0], next[1][0], t),
            _Material.interpolate(current[1][1], next[1][1], t),
            _Material.interpolate(current[1][2], next[1][2], t),
            _Material.interpolate(current[1][3], next[1][3], t)
          ];
        }
      }
      return stops[stops.length - 1][1];
    }
    getVertexColors(geometry) {
      var vertexCount = Math.max(1, Math.floor((geometry.positions?.length || 0) / 3));
      var colors = [];
      if (!this.hasColor && !this.gradient) {
        for (var i2 = 0; i2 < vertexCount; i2++) {
          colors.push(1, 1, 1, 1);
        }
        return new Float32Array(colors);
      }
      if (this.gradient) {
        var axis = (this.gradient.axis || "y").toLowerCase();
        var source = (this.gradient.source || "uv").toLowerCase();
        var axisIndex = axis === "x" ? 0 : axis === "z" ? 2 : 1;
        var coordinates = [];
        if (source === "position" && Array.isArray(geometry.positions)) {
          for (var i2 = 0; i2 < vertexCount; i2++) {
            coordinates.push(geometry.positions[i2 * 3 + axisIndex]);
          }
        } else if (Array.isArray(geometry.uv)) {
          var uvIndex = axis === "x" ? 0 : 1;
          for (var i2 = 0; i2 < vertexCount; i2++) {
            coordinates.push(geometry.uv[i2 * 2 + uvIndex] ?? 0.5);
          }
        } else if (Array.isArray(geometry.positions)) {
          for (var i2 = 0; i2 < vertexCount; i2++) {
            coordinates.push(geometry.positions[i2 * 3 + axisIndex]);
          }
        } else {
          for (var i2 = 0; i2 < vertexCount; i2++) {
            coordinates.push(0.5);
          }
        }
        for (var i2 = 0; i2 < vertexCount; i2++) {
          var color = this.interpolateGradient(coordinates[i2]);
          colors.push(color[0], color[1], color[2], color[3]);
        }
        return new Float32Array(colors);
      }
      var baseColor = _Material.normalizeColor(this.color || [1, 1, 1, 1]);
      for (var i2 = 0; i2 < vertexCount; i2++) {
        colors.push(baseColor[0], baseColor[1], baseColor[2], baseColor[3]);
      }
      return new Float32Array(colors);
    }
  };

  // src/3D/Mesh.js
  var Mesh = class extends Object2 {
    constructor(gameLib, scene, geometryData, material) {
      super(gameLib, scene);
      this.transform = new Transform();
      this.material = material;
      this.geometry = geometryData;
      this.buffers = {};
      this._lightTypes = new Int32Array(8);
      this._lightColors = new Float32Array(24);
      this._lightVectors = new Float32Array(24);
      this._lightIntensities = new Float32Array(8);
      this._lightRanges = new Float32Array(8);
      this._clearColorBuf = new Float32Array(3);
    }
    setup() {
      if (this._disposed) return;
      var webgl = this._gl;
      var program = this.material.ensureProgram(this._gameLib);
      if (program) {
        this._gameLib.useProgram(program);
      }
      this.buffers.position = webgl.createBuffer();
      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.position);
      webgl.bufferData(webgl.ARRAY_BUFFER, new Float32Array(this.geometry.positions), webgl.STATIC_DRAW);
      this.buffers.normal = webgl.createBuffer();
      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.normal);
      webgl.bufferData(webgl.ARRAY_BUFFER, new Float32Array(this.geometry.normals), webgl.STATIC_DRAW);
      this.buffers.uv = webgl.createBuffer();
      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.uv);
      webgl.bufferData(webgl.ARRAY_BUFFER, new Float32Array(this.geometry.uv || []), webgl.STATIC_DRAW);
      var colors = this.geometry.colors ? new Float32Array(this.geometry.colors) : this.material.getVertexColors ? this.material.getVertexColors(this.geometry) : new Float32Array([]);
      this.buffers.color = webgl.createBuffer();
      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.color);
      webgl.bufferData(webgl.ARRAY_BUFFER, colors, webgl.STATIC_DRAW);
      var isUint32 = this.geometry.indices instanceof Uint32Array || this.geometry.positions.length / 3 > 65535;
      var indexArray = isUint32 ? this.geometry.indices instanceof Uint32Array ? this.geometry.indices : new Uint32Array(this.geometry.indices) : this.geometry.indices instanceof Uint16Array ? this.geometry.indices : new Uint16Array(this.geometry.indices);
      this._indexType = isUint32 ? webgl.UNSIGNED_INT : webgl.UNSIGNED_SHORT;
      this.buffers.indices = webgl.createBuffer();
      webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);
      webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indexArray, webgl.STATIC_DRAW);
      this.indexCount = indexArray.length;
    }
    dispose() {
      if (this._disposed) return;
      var webgl = this._gl;
      if (webgl && typeof webgl.deleteBuffer === "function") {
        for (var buffer of globalThis.Object.values(this.buffers)) {
          if (buffer) webgl.deleteBuffer(buffer);
        }
      }
      this.buffers = {};
      this.indexCount = 0;
      this._disposed = true;
      if (this.group && this.id != null) this.group.removeObject(this.id);
      if (this._gameLib && this.id != null && typeof this._gameLib.removeObject === "function") {
        this._gameLib.removeObject(this.id);
      }
      if (typeof this.onDispose === "function") this.onDispose();
    }
    draw(camera) {
      if (this._disposed || !this.indexCount) return;
      var webgl = this._gl;
      var materialProgram = this.material && this.material.ensureProgram && this.material.ensureProgram(this._gameLib);
      if (!materialProgram) return;
      this._gameLib.useProgram(materialProgram);
      var aspect = webgl.canvas.clientWidth / webgl.canvas.clientHeight;
      var projectionMatrix = camera.getProjectionMatrix(aspect);
      var viewMatrix = camera.getViewMatrix();
      var modelMatrix = this.transform.getModelMatrix();
      var modelViewMatrix = mat4.create();
      mat4.multiply(modelViewMatrix, viewMatrix, modelMatrix);
      var normalMatrix = this.transform.getNormalMatrix(modelViewMatrix);
      var uniform = (name) => this._gameLib.getAttributeLocation(materialProgram, name, "uniform");
      this._gameLib.setProgramAttribute(materialProgram, "aVertexPosition", this.buffers.position, 3);
      this._gameLib.setProgramAttribute(materialProgram, "aVertexNormal", this.buffers.normal, 3);
      this._gameLib.setProgramAttribute(materialProgram, "aVertexColor", this.buffers.color, 4);
      this._gameLib.setProgramAttribute(materialProgram, "aTextureCoord", this.buffers.uv, 2);
      this.material.bindUniforms(webgl, materialProgram);
      var useTextureLocation = uniform("uUseTexture");
      if (useTextureLocation !== null) {
        webgl.uniform1i(useTextureLocation, this.material.texture ? 1 : 0);
      }
      if (this.material.texture) {
        var textureUnit = this.material.textureUnit || 0;
        this.material.texture.bind(textureUnit);
        var textureLocation = uniform("uTexture");
        if (textureLocation !== null) {
          webgl.uniform1i(textureLocation, textureUnit);
        }
      }
      var projectionLocation = uniform("uProjectionMatrix");
      if (projectionLocation !== null) {
        webgl.uniformMatrix4fv(projectionLocation, false, projectionMatrix);
      }
      var modelViewLocation = uniform("uModelViewMatrix");
      if (modelViewLocation !== null) {
        webgl.uniformMatrix4fv(modelViewLocation, false, modelViewMatrix);
      }
      var normalLocation = uniform("uNormalMatrix");
      if (normalLocation !== null) {
        webgl.uniformMatrix4fv(normalLocation, false, normalMatrix);
      }
      var MAX_LIGHTS = 8;
      var lights = this._gameLib._getLightsForRender ? this._gameLib._getLightsForRender(this.scene).slice(0, MAX_LIGHTS) : this._gameLib.getLights(this.scene).slice(0, MAX_LIGHTS);
      var lightTypes = [];
      var lightColors = [];
      var lightVectors = [];
      var lightIntensities = [];
      var lightRanges = [];
      var getVector3 = (value) => {
        if (Array.isArray(value)) return [value[0] || 0, value[1] || 0, value[2] || 0];
        if (value && typeof value === "object") {
          if (typeof value.x !== "undefined" && typeof value.y !== "undefined" && typeof value.z !== "undefined") {
            return [value.x, value.y, value.z];
          }
        }
        return [0, 0, 0];
      };
      for (var light of lights) {
        var type = light.type === "ambient" ? 0 : light.type === "point" ? 2 : 1;
        lightTypes.push(type);
        var color = Array.isArray(light.color) ? light.color : [1, 1, 1];
        lightColors.push(color[0] || 0, color[1] || 0, color[2] || 0);
        lightIntensities.push(light.intensity || 0);
        lightRanges.push(light.range || 1);
        var source = type === 2 ? getVector3(light.position) : getVector3(light.direction || light.position);
        var x = source[0];
        var y = source[1];
        var z = source[2];
        if (type === 2) {
          lightVectors.push(viewMatrix[0] * x + viewMatrix[4] * y + viewMatrix[8] * z + viewMatrix[12], viewMatrix[1] * x + viewMatrix[5] * y + viewMatrix[9] * z + viewMatrix[13], viewMatrix[2] * x + viewMatrix[6] * y + viewMatrix[10] * z + viewMatrix[14]);
        } else {
          lightVectors.push(viewMatrix[0] * x + viewMatrix[4] * y + viewMatrix[8] * z, viewMatrix[1] * x + viewMatrix[5] * y + viewMatrix[9] * z, viewMatrix[2] * x + viewMatrix[6] * y + viewMatrix[10] * z);
        }
      }
      var lightCountLocation = uniform("uLightCount");
      if (lightCountLocation !== null) {
        webgl.uniform1i(lightCountLocation, lights.length);
      }
      if (lights.length > 0) {
        var typeLocation = uniform("uLightType[0]");
        if (typeLocation !== null) {
          webgl.uniform1iv(typeLocation, new Int32Array(lightTypes));
        }
        var colorLocation = uniform("uLightColor[0]");
        if (colorLocation !== null) {
          webgl.uniform3fv(colorLocation, new Float32Array(lightColors));
        }
        var vectorLocation = uniform("uLightVector[0]");
        if (vectorLocation !== null) {
          webgl.uniform3fv(vectorLocation, new Float32Array(lightVectors));
        }
        var intensityLocation = uniform("uLightIntensity[0]");
        if (intensityLocation !== null) {
          webgl.uniform1fv(intensityLocation, new Float32Array(lightIntensities));
        }
        var rangeLocation = uniform("uLightRange[0]");
        if (rangeLocation !== null) {
          webgl.uniform1fv(rangeLocation, new Float32Array(lightRanges));
        }
      }
      var clearColorLocation = uniform("uClearColor");
      if (clearColorLocation !== null) {
        webgl.uniform3fv(clearColorLocation, new Float32Array(this._gameLib.getOpaqueClearColor()));
      }
      var fog = this._gameLib.getFog ? this._gameLib.getFog() : null;
      if (fog) {
        fog.bind(webgl, materialProgram);
      }
      webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);
      webgl.drawElements(webgl.TRIANGLES, this.indexCount, this._indexType || webgl.UNSIGNED_SHORT, 0);
    }
  };

  // src/3D/Geometry/ModelLoaders/GMLLoader.js
  var GMLLoader = class _GMLLoader {
    constructor() {
      throw new GameLibCore2.Error("Class GMLLoader may not be constructed!");
    }
    static MAGIC = "GML1";
    static VERSION = 1;
    static async load(url, options = {}) {
      if (typeof fetch !== "function") {
        throw new GameLibCore2.Error("GMLLoader.load requires fetch support.");
      }
      const { gameLib, scene, ...fetchOptions } = options || {};
      const response = await fetch(url, fetchOptions);
      if (!response.ok) {
        throw new GameLibCore2.Error(`Failed to load model (${response.status} ${response.statusText}): ${url}`);
      }
      return _GMLLoader.parse(await response.arrayBuffer(), gameLib, scene);
    }
    static createGroup(gameLib, scene, model) {
      if (!model || !Array.isArray(model.meshes)) {
        throw new GameLibCore2.Error("GMLLoader.createGroup expects a parsed GML model.");
      }
      const group = new Group(gameLib, scene);
      const materials = /* @__PURE__ */ new Map();
      for (const meshData of model.meshes) {
        const color = Array.from(meshData.material?.color || [1, 1, 1, 1]);
        const materialKey = JSON.stringify(color);
        let material = materials.get(materialKey);
        if (!material) {
          material = new Material(gameLib);
          material.setColor(color);
          materials.set(materialKey, material);
        }
        const mesh = new Mesh(gameLib, scene, {
          positions: meshData.positions,
          normals: meshData.normals,
          uv: meshData.uv,
          indices: meshData.indices
        }, material);
        mesh.name = meshData.name;
        group.addObject(mesh);
      }
      return group;
    }
    static parse(input, gameLib, scene) {
      let buffer;
      if (input instanceof ArrayBuffer) {
        buffer = input;
      } else if (ArrayBuffer.isView(input)) {
        buffer = input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength);
      } else {
        throw new GameLibCore2.Error("GMLLoader.parse expects an ArrayBuffer or typed-array view.");
      }
      const view = new DataView(buffer);
      let offset = 0;
      const ensure = (byteLength) => {
        if (!Number.isSafeInteger(byteLength) || byteLength < 0 || offset + byteLength > view.byteLength) {
          throw new GameLibCore2.Error("Invalid or truncated GML1 model data.");
        }
      };
      const readUint16 = () => {
        ensure(2);
        const value = view.getUint16(offset, true);
        offset += 2;
        return value;
      };
      const readUint32 = () => {
        ensure(4);
        const value = view.getUint32(offset, true);
        offset += 4;
        return value;
      };
      const readFloat32Array = (length) => {
        const byteLength = length * 4;
        ensure(byteLength);
        const values = new Float32Array(length);
        for (let i2 = 0; i2 < length; i2++) {
          values[i2] = view.getFloat32(offset, true);
          offset += 4;
        }
        return values;
      };
      ensure(8);
      const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
      if (magic !== _GMLLoader.MAGIC) throw new GameLibCore2.Error(`Invalid native model signature: expected ${_GMLLoader.MAGIC}.`);
      offset = 4;
      const version = readUint16();
      if (version !== _GMLLoader.VERSION) throw new GameLibCore2.Error(`Unsupported GML1 model version: ${version}.`);
      const meshCount = readUint16(), decoder = new TextDecoder(), meshes = [];
      for (let meshIndex = 0; meshIndex < meshCount; meshIndex++) {
        const nameLength = readUint16();
        ensure(nameLength);
        const name = decoder.decode(new Uint8Array(buffer, offset, nameLength));
        offset += nameLength;
        const vertexCount = readUint32(), indexCount = readUint32();
        if (vertexCount === 0 || indexCount === 0 || indexCount % 3 !== 0) throw new GameLibCore2.Error(`Invalid vertex or triangle index count in GML1 mesh ${meshIndex}.`);
        const color = readFloat32Array(4), positions = readFloat32Array(vertexCount * 3), normals = readFloat32Array(vertexCount * 3), uv = readFloat32Array(vertexCount * 2);
        ensure(indexCount * 4);
        const indices = new Uint32Array(indexCount);
        for (let i2 = 0; i2 < indexCount; i2++) {
          const index = readUint32();
          if (index >= vertexCount) throw new GameLibCore2.Error(`GML1 mesh ${meshIndex} contains an out-of-range index.`);
          indices[i2] = index;
        }
        meshes.push({ name, positions, normals, uv, indices, material: { color } });
      }
      if (offset !== view.byteLength) throw new GameLibCore2.Error("Unexpected trailing bytes in GML1 model data.");
      const model = { format: _GMLLoader.MAGIC, version, meshes };
      return gameLib ? _GMLLoader.createGroup(gameLib, scene, model) : model;
    }
  };

  // src/3D/Geometry/ModelLoaders/GLBLoader.js
  var GLBLoader = class {
    constructor() {
      throw new GameLibCore2.Error("Class GLBLoader may not be constructed!");
    }
    static load(url, options = {}) {
      throw new GameLibCore2.Error("Loading GLB files is not yet implemented.");
    }
  };

  // src/3D/Geometry/ModelLoaders/GLTFLoader.js
  var GLTFLoader = class {
    constructor() {
      throw new GameLibCore2.Error("Class GLTFLoader may not be constructed!");
    }
    static load(url, options = {}) {
      throw new GameLibCore2.Error("Loading GLTF files is not yet implemented.");
    }
  };

  // src/3D/Geometry/ModelLoaders/OBJLoader.js
  var OBJLoader = class {
    constructor() {
      throw new GameLibCore2.Error("Class OBJLoader may not be constructed!");
    }
    static load(url, options = {}) {
      throw new GameLibCore2.Error("Loading OBJ files is not yet implemented.");
    }
  };

  // src/3D/Geometry/ModelLoaders/index.js
  var ModelLoaders = class {
    constructor() {
      throw new GameLibCore2.Error("Class ModelLoaders may not be constructed!");
    }
    static GMLLoader = GMLLoader;
    static GLBLoader = GLBLoader;
    static GLTFLoader = GLTFLoader;
    static OBJLoader = OBJLoader;
  };

  // src/3D/Geometry/index.js
  var Geometry = class {
    constructor() {
      throw new GameLibCore2.Error("Class Geometry may not be constructed!");
    }
    static Box = Box3;
    static Capsule = Capsule;
    static Cylinder = Cylinder;
    static Plane = Plane;
    static Torus = Torus;
    static Sphere = Sphere;
    static Cone = Cone;
    static Pyramid = Pyramid;
    static ModelLoaders = ModelLoaders;
    static createBatcher() {
      const buckets = /* @__PURE__ */ new Map();
      return {
        add(geometry, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
          const geom = geometry && geometry.geometry ? geometry.geometry : geometry;
          const srcPos = geom?.positions || geom?.vertices;
          const srcNorm = geom?.normals;
          const srcUv = geom?.uv || geom?.uvs;
          const srcColors = geom?.colors;
          const srcIdx = geom?.indices;
          if (!srcPos || !srcIdx) return this;
          let bucket = buckets.get(material);
          if (!bucket) {
            bucket = { material, pos: [], norm: [], uv: [], colors: [], hasColors: false, idx: [], vertOffset: 0 };
            buckets.set(material, bucket);
          }
          const cx = Math.cos(rx), sxr = Math.sin(rx);
          const cy = Math.cos(ry), syr = Math.sin(ry);
          const cz = Math.cos(rz), szr = Math.sin(rz);
          const m00 = cy * cz + syr * sxr * szr;
          const m01 = cz * syr * sxr - cy * szr;
          const m02 = cx * syr;
          const m10 = cx * szr;
          const m11 = cx * cz;
          const m12 = -sxr;
          const m20 = cy * sxr * szr - syr * cz;
          const m21 = syr * szr + cy * cz * sxr;
          const m22 = cx * cy;
          const vCount = srcPos.length / 3;
          if (srcColors && !bucket.hasColors) {
            bucket.hasColors = true;
            for (let k = 0; k < bucket.vertOffset; k++) bucket.colors.push(1, 1, 1, 1);
          }
          for (let i2 = 0; i2 < vCount; i2++) {
            const px = srcPos[i2 * 3] * sx;
            const py = srcPos[i2 * 3 + 1] * sy;
            const pz = srcPos[i2 * 3 + 2] * sz;
            bucket.pos.push(
              m00 * px + m01 * py + m02 * pz + x,
              m10 * px + m11 * py + m12 * pz + y,
              m20 * px + m21 * py + m22 * pz + z
            );
            if (srcNorm && srcNorm.length >= (i2 + 1) * 3) {
              const nx = srcNorm[i2 * 3];
              const ny = srcNorm[i2 * 3 + 1];
              const nz = srcNorm[i2 * 3 + 2];
              const rnx = m00 * nx + m01 * ny + m02 * nz;
              const rny = m10 * nx + m11 * ny + m12 * nz;
              const rnz = m20 * nx + m21 * ny + m22 * nz;
              const len = Math.hypot(rnx, rny, rnz) || 1;
              bucket.norm.push(rnx / len, rny / len, rnz / len);
            } else {
              bucket.norm.push(0, 1, 0);
            }
            if (srcUv && srcUv.length >= (i2 + 1) * 2) {
              bucket.uv.push(srcUv[i2 * 2], srcUv[i2 * 2 + 1]);
            } else {
              bucket.uv.push(0, 0);
            }
            if (bucket.hasColors) {
              if (srcColors && srcColors.length >= (i2 + 1) * 4) {
                bucket.colors.push(srcColors[i2 * 4], srcColors[i2 * 4 + 1], srcColors[i2 * 4 + 2], srcColors[i2 * 4 + 3]);
              } else {
                bucket.colors.push(1, 1, 1, 1);
              }
            }
          }
          const base = bucket.vertOffset;
          for (let i2 = 0; i2 < srcIdx.length; i2++) {
            bucket.idx.push(base + srcIdx[i2]);
          }
          bucket.vertOffset += vCount;
          return this;
        },
        build(gameLib, scene = "main", options = {}) {
          const meshes = [];
          for (const bucket of buckets.values()) {
            if (bucket.idx.length === 0) continue;
            const use32Bit = bucket.vertOffset > 65535;
            const geometry = {
              positions: new Float32Array(bucket.pos),
              normals: new Float32Array(bucket.norm),
              uv: new Float32Array(bucket.uv),
              indices: use32Bit ? new Uint32Array(bucket.idx) : new Uint16Array(bucket.idx)
            };
            if (bucket.hasColors) geometry.colors = new Float32Array(bucket.colors);
            const mesh = new Mesh(gameLib, scene, geometry, bucket.material);
            if (options.frustumCulled != null) mesh.frustumCulled = options.frustumCulled;
            gameLib.addObject(mesh);
            meshes.push(mesh);
          }
          return meshes;
        },
        clear() {
          buckets.clear();
          return this;
        }
      };
    }
    static merge(meshes) {
      if (!Array.isArray(meshes) || meshes.length === 0) {
        throw new GameLibCore2.Error("GameLib3D.Geometry.merge(meshes) requires a non-empty array.");
      }
      var sources = meshes.map((mesh) => {
        var geometry2 = mesh && mesh.geometry ? mesh.geometry : mesh;
        if (!geometry2 || !geometry2.positions || !geometry2.normals || !geometry2.indices || geometry2.positions.length % 3 !== 0 || geometry2.normals.length !== geometry2.positions.length) {
          throw new GameLibCore2.Error("GameLib3D.Geometry.merge requires geometries with matching positions, normals, and indices.");
        }
        return { geometry: geometry2, transform: mesh && mesh.geometry && mesh.transform ? mesh.transform : null };
      });
      var hasColors = sources.some((source) => source.geometry.colors);
      var positions = [], normals = [], uv = [], colors = [], indices = [];
      for (var { geometry, transform } of sources) {
        var vertexOffset = positions.length / 3;
        var modelMatrix = transform ? transform.getModelMatrix() : null;
        var normalMatrix = null;
        if (modelMatrix) {
          normalMatrix = mat4.create();
          if (!mat4.invert(normalMatrix, modelMatrix)) throw new GameLibCore2.Error("GameLib3D.Geometry.merge cannot merge a mesh with a singular transform.");
          mat4.transpose(normalMatrix, normalMatrix);
        }
        for (var i2 = 0; i2 < geometry.positions.length; i2 += 3) {
          var x = geometry.positions[i2], y = geometry.positions[i2 + 1], z = geometry.positions[i2 + 2];
          if (modelMatrix) {
            positions.push(
              modelMatrix[0] * x + modelMatrix[4] * y + modelMatrix[8] * z + modelMatrix[12],
              modelMatrix[1] * x + modelMatrix[5] * y + modelMatrix[9] * z + modelMatrix[13],
              modelMatrix[2] * x + modelMatrix[6] * y + modelMatrix[10] * z + modelMatrix[14]
            );
            var nx = geometry.normals[i2], ny = geometry.normals[i2 + 1], nz = geometry.normals[i2 + 2];
            var tx = normalMatrix[0] * nx + normalMatrix[4] * ny + normalMatrix[8] * nz;
            var ty = normalMatrix[1] * nx + normalMatrix[5] * ny + normalMatrix[9] * nz;
            var tz = normalMatrix[2] * nx + normalMatrix[6] * ny + normalMatrix[10] * nz;
            var length = Math.hypot(tx, ty, tz) || 1;
            normals.push(tx / length, ty / length, tz / length);
          } else {
            positions.push(x, y, z);
            normals.push(geometry.normals[i2], geometry.normals[i2 + 1], geometry.normals[i2 + 2]);
          }
        }
        if (geometry.uv) uv.push(...geometry.uv);
        else for (var i2 = 0; i2 < geometry.positions.length / 3; i2++) uv.push(0, 0);
        if (geometry.colors) colors.push(...geometry.colors);
        else if (hasColors) for (var i2 = 0; i2 < geometry.positions.length / 3; i2++) colors.push(1, 1, 1, 1);
        for (var index of geometry.indices) indices.push(index + vertexOffset);
      }
      if (positions.length / 3 > 65535) throw new GameLibCore2.Error("GameLib3D.Geometry.merge exceeds the 16-bit mesh index limit.");
      var merged = { positions, normals, uv, indices };
      if (hasColors) merged.colors = colors;
      return merged;
    }
  };

  // src/3D/Texture.js
  var Texture = class _Texture {
    constructor(gl, source = null, options = {}) {
      this.gl = gl;
      this.options = options;
      this.target = options.target || gl.TEXTURE_2D;
      this.texture = gl.createTexture();
      gl.bindTexture(this.target, this.texture);
      this.setParameters(options);
      if (source !== null) {
        this.update(source);
      }
    }
    setParameters(options = {}) {
      const gl = this.gl;
      const target = this.target;
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, options.wrapS || gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, options.wrapT || gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, options.minFilter || gl.LINEAR);
      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, options.magFilter || gl.LINEAR);
      return this;
    }
    update(source) {
      const gl = this.gl;
      gl.bindTexture(this.target, this.texture);
      if (this.options.flipY !== void 0) {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, this.options.flipY);
      }
      gl.texImage2D(
        this.target,
        0,
        this.options.internalFormat || gl.RGBA,
        this.options.format || gl.RGBA,
        this.options.type || gl.UNSIGNED_BYTE,
        source
      );
      if (this.options.generateMipmaps) {
        gl.generateMipmap(this.target);
      }
      return this;
    }
    bind(unit = 0) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(this.target, this.texture);
      return this;
    }
    static fromImage(gl, image, options = {}) {
      return new _Texture(gl, image, options);
    }
    static load(gl, url, options = {}) {
      return GameLibCore2.AssetManager.shared.loadImage(url, { crossOrigin: options.crossOrigin }).then((image) => _Texture.fromImage(gl, image, options));
    }
  };

  // src/3D/TextureFactory.js
  var TextureFactory = class {
    constructor() {
      throw new GameLibCore2.Error("Class TextureFactory may not be constructed!");
    }
    static create(gl, source, options = {}) {
      if (source instanceof Texture) {
        return source;
      }
      return new Texture(gl, source, options);
    }
    static fromImage(gl, image, options = {}) {
      return Texture.fromImage(gl, image, options);
    }
    static load(gl, url, options = {}) {
      return Texture.load(gl, url, options);
    }
  };

  // src/3D/UI/UIPath.js
  var UIPath = class extends UIObject {
    constructor(gameLib, scene, x, y, width, height, pathData, options = {}) {
      super(gameLib, scene, x, y, width, height, options.color);
      this.isTexturedUI = true;
      this.source = document.createElement("canvas");
      this.source.width = Math.max(1, Math.ceil(width));
      this.source.height = Math.max(1, Math.ceil(height));
      this.textureDirty = true;
      var ctx = this.source.getContext("2d");
      var path = new Path2D(pathData);
      if (options.fillStyle) {
        ctx.fillStyle = options.fillStyle;
        ctx.fill(path);
      }
      if (options.strokeStyle) {
        ctx.strokeStyle = options.strokeStyle;
        ctx.lineWidth = options.lineWidth || 1;
        ctx.stroke(path);
      }
    }
  };

  // src/3D/UI/UIImage.js
  var UIImage = class extends UIObject {
    constructor(gameLib, scene, x, y, width, height, url, options = {}) {
      super(gameLib, scene, x, y, width, height, options.color);
      this.isTexturedUI = true;
      this.source = null;
      this.textureDirty = true;
      var image = new Image();
      if (options.crossOrigin) {
        image.crossOrigin = options.crossOrigin;
      }
      image.onload = () => {
        this.source = image;
        this.textureDirty = true;
      };
      image.onerror = () => {
        console.warn(`[GameLib] Failed to load image: ${url}`);
      };
      image.src = url;
    }
  };

  // src/3D/UI/UIText.js
  var UIText = class extends UIObject {
    constructor(gameLib, scene, x, y, width, height, text, options = {}) {
      super(gameLib, scene, x, y, width, height, options.color);
      this.isTexturedUI = true;
      this.source = document.createElement("canvas");
      this.source.width = Math.max(1, Math.ceil(width));
      this.source.height = Math.max(1, Math.ceil(height));
      this.text = text;
      this.font = options.font || "24px sans-serif";
      this.fillStyle = options.fillStyle || "#ffffff";
      this.textAlign = options.textAlign || "left";
      this.textBaseline = options.textBaseline || "top";
      this.textureDirty = true;
      this._drawText();
    }
    setText(text) {
      this.text = text;
      this._drawText();
      return this;
    }
    _drawText() {
      var ctx = this.source.getContext("2d");
      ctx.clearRect(0, 0, this.source.width, this.source.height);
      ctx.font = this.font;
      ctx.fillStyle = this.fillStyle;
      ctx.textAlign = this.textAlign;
      ctx.textBaseline = this.textBaseline;
      var x = this.source.width / 2;
      if (this.textAlign === "left" || this.textAlign === "start") x = 0;
      if (this.textAlign === "right" || this.textAlign === "end") x = this.source.width;
      var y = 0;
      if (this.textBaseline === "middle") {
        y = this.source.height / 2;
      } else if (this.textBaseline === "alphabetic") {
        var metrics = ctx.measureText(this.text);
        var ascent = metrics.actualBoundingBoxAscent || metrics.fontBoundingBoxAscent || 0;
        var descent = metrics.actualBoundingBoxDescent || metrics.fontBoundingBoxDescent || 0;
        y = (this.source.height + ascent - descent) / 2;
      } else if (this.textBaseline === "ideographic" || this.textBaseline === "bottom") {
        y = this.source.height;
      }
      ctx.fillText(this.text, x, y, this.source.width);
      this.textureDirty = true;
    }
  };

  // src/3D/UI/index.js
  var UI2 = class {
    constructor() {
      throw new GameLibCore2.Error("Class UI may not be constructed!");
    }
    static UIRenderer = UIRenderer;
    static UIObject = UIObject;
    static Path = UIPath;
    static Image = UIImage;
    static Text = UIText;
  };

  // src/3D/Lighting/PointLight.js
  var PointLight = class extends Object2 {
    constructor(gameLib, scene, position, { color = [1, 1, 1], intensity = 1, direction = new Rotation2(0, -1, 0), range: range3 = 10 }) {
      super(gameLib, scene);
      this.isLight = true;
      this.type = "point";
      this.position = position;
      this.color = color;
      this.intensity = intensity;
      this.direction = direction;
      this.range = range3;
    }
  };

  // src/3D/Lighting/DirectionalLight.js
  var DirectionalLight = class extends Object2 {
    constructor(gameLib, scene, position, { color = [1, 1, 1], intensity = 1, direction = new Rotation2(0, -1, 0), range: range3 = 10 }) {
      super(gameLib, scene);
      this.isLight = true;
      this.type = "directional";
      this.position = position;
      this.color = color;
      this.intensity = intensity;
      this.direction = direction;
      this.range = range3;
    }
  };

  // src/3D/Lighting/AmbientLight.js
  var AmbientLight = class extends Object2 {
    constructor(gameLib, scene, position, { color = [1, 1, 1], intensity = 1, direction = new Rotation2(0, -1, 0), range: range3 = 10 }) {
      super(gameLib, scene);
      this.isLight = true;
      this.type = "ambient";
      this.position = position;
      this.color = color;
      this.intensity = intensity;
      this.direction = direction;
      this.range = range3;
    }
  };

  // src/3D/Lighting/index.js
  var Lighting = class {
    constructor() {
      throw new GameLibCore2.Error("Class Lighting may not be constructed!");
    }
    static PointLight = PointLight;
    static DirectionalLight = DirectionalLight;
    static AmbientLight = AmbientLight;
  };

  // src/3D/Sky/Skybox.js
  var Skybox = class {
    constructor(gameLib, vertexSource = null, fragmentSource = null) {
      if (!gameLib || !gameLib.webgl) {
        throw new GameLibCore2.Error("Class Skybox requires a valid GameLib3D instance!");
      }
      this._gameLib = gameLib;
      this._gl = this._gameLib.webgl;
      this._vbo = null;
      this._program = null;
      this._initBuffers();
      if (vertexSource && fragmentSource) {
        this._initProgram(vertexSource, fragmentSource);
      }
    }
    _initBuffers() {
      var gl = this._gl;
      var vertices = new Float32Array([
        -1,
        1,
        -1,
        -1,
        -1,
        -1,
        1,
        -1,
        -1,
        1,
        -1,
        -1,
        1,
        1,
        -1,
        -1,
        1,
        -1,
        -1,
        -1,
        1,
        -1,
        -1,
        -1,
        -1,
        1,
        -1,
        -1,
        1,
        -1,
        -1,
        1,
        1,
        -1,
        -1,
        1,
        1,
        -1,
        -1,
        1,
        -1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        -1,
        1,
        -1,
        -1,
        -1,
        -1,
        1,
        -1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        -1,
        1,
        -1,
        -1,
        1,
        -1,
        1,
        -1,
        1,
        1,
        -1,
        1,
        1,
        1,
        1,
        1,
        1,
        -1,
        1,
        1,
        -1,
        1,
        -1,
        -1,
        -1,
        -1,
        -1,
        -1,
        1,
        1,
        -1,
        -1,
        1,
        -1,
        -1,
        -1,
        -1,
        1,
        1,
        -1,
        1
      ]);
      this._vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this._vbo);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    }
    _initProgram(vsSource, fsSource) {
      var gl = this._gl;
      var vs = this._gameLib.compileShader(gl.VERTEX_SHADER, vsSource);
      var fs = this._gameLib.compileShader(gl.FRAGMENT_SHADER, fsSource);
      this._program = this._gameLib.createProgram(vs, fs);
    }
    _bindUniforms(projectionMatrix, viewNoTranslation) {
      var gl = this._gl;
      gl.uniformMatrix4fv(gl.getUniformLocation(this._program, "uProjectionMatrix"), false, projectionMatrix);
      gl.uniformMatrix4fv(gl.getUniformLocation(this._program, "uViewMatrix"), false, viewNoTranslation);
      var fog = this._gameLib.getFog ? this._gameLib.getFog() : null;
      var enabled = fog && fog.enabled && fog.mode === "skybox";
      var enabledLocation = gl.getUniformLocation(this._program, "uFogEnabled");
      var colorLocation = gl.getUniformLocation(this._program, "uFogColor");
      if (enabledLocation !== null) gl.uniform1i(enabledLocation, enabled ? 1 : 0);
      if (colorLocation !== null) gl.uniform3fv(colorLocation, enabled ? fog.color : [0, 0, 0]);
    }
    render(projectionMatrix, viewMatrix) {
      if (!this._program) return;
      var gl = this._gl;
      gl.depthFunc(gl.LEQUAL);
      gl.useProgram(this._program);
      var viewNoTranslation = new Float32Array(viewMatrix);
      viewNoTranslation[12] = 0;
      viewNoTranslation[13] = 0;
      viewNoTranslation[14] = 0;
      this._bindUniforms(projectionMatrix, viewNoTranslation);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._vbo);
      var aPosLoc = gl.getAttribLocation(this._program, "aPosition");
      gl.enableVertexAttribArray(aPosLoc);
      gl.vertexAttribPointer(aPosLoc, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 36);
      gl.depthFunc(gl.LESS);
    }
    getEnvironmentTexture() {
      return null;
    }
  };

  // src/Shaders/Sky/Cubemap/Vertex/GL1.glsl
  var GL1_default7 = "attribute vec3 aPosition;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uViewMatrix;\nvarying vec3 vTexCoords;\nvoid main() {\n  vTexCoords = aPosition;\n  vec4 pos = uProjectionMatrix * uViewMatrix * vec4(aPosition, 1.0);\n  gl_Position = pos.xyww;\n}\n";

  // src/Shaders/Sky/Cubemap/Vertex/GL2.glsl
  var GL2_default7 = "#version 300 es\nin vec3 aPosition;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uViewMatrix;\nout vec3 vTexCoords;\nvoid main() {\n  vTexCoords = aPosition;\n  vec4 pos = uProjectionMatrix * uViewMatrix * vec4(aPosition, 1.0);\n  gl_Position = pos.xyww;\n}\n";

  // src/Shaders/Sky/Cubemap/Fragment/GL1.glsl
  var GL1_default8 = "precision mediump float;\nvarying vec3 vTexCoords;\nuniform samplerCube uSkybox;\nuniform int uFogEnabled;\nuniform vec3 uFogColor;\nvoid main() {\n  vec3 skyColor = textureCube(uSkybox, vTexCoords).rgb;\n  if (uFogEnabled == 1) skyColor = uFogColor;\n  gl_FragColor = vec4(skyColor, 1.0);\n}\n";

  // src/Shaders/Sky/Cubemap/Fragment/GL2.glsl
  var GL2_default8 = "#version 300 es\nprecision mediump float;\nin vec3 vTexCoords;\nuniform samplerCube uSkybox;\nuniform int uFogEnabled;\nuniform vec3 uFogColor;\nout vec4 outColor;\nvoid main() {\n  vec3 skyColor = texture(uSkybox, vTexCoords).rgb;\n  if (uFogEnabled == 1) skyColor = uFogColor;\n  outColor = vec4(skyColor, 1.0);\n}\n";

  // src/3D/Sky/Cubemap.js
  var Cubemap = class extends Skybox {
    constructor(gameLib, faceUrls = null) {
      var webGL2 = gameLib.options && gameLib.options.webGL2 !== false;
      var vsSource = webGL2 ? GL2_default7 : GL1_default7;
      var fsSource = webGL2 ? GL2_default8 : GL1_default8;
      super(gameLib, vsSource, fsSource);
      this._texture = null;
      if (faceUrls) {
        this.loadCubemap(faceUrls);
      }
    }
    loadCubemap(faceUrls) {
      var gl = this._gl;
      if (this._texture) gl.deleteTexture(this._texture);
      this._texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, this._texture);
      var targets = [
        gl.TEXTURE_CUBE_MAP_POSITIVE_X,
        gl.TEXTURE_CUBE_MAP_NEGATIVE_X,
        gl.TEXTURE_CUBE_MAP_POSITIVE_Y,
        gl.TEXTURE_CUBE_MAP_NEGATIVE_Y,
        gl.TEXTURE_CUBE_MAP_POSITIVE_Z,
        gl.TEXTURE_CUBE_MAP_NEGATIVE_Z
      ];
      targets.forEach((target, i2) => {
        gl.texImage2D(target, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([50, 50, 50, 255]));
        GameLibCore2.AssetManager.shared.loadImage(faceUrls[i2]).then(() => {
          gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.texture);
          gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
        });
      });
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return this;
    }
    _bindUniforms(projectionMatrix, viewNoTranslation) {
      super._bindUniforms(projectionMatrix, viewNoTranslation);
      var gl = this._gl;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, this._texture);
      gl.uniform1i(gl.getUniformLocation(this._program, "uSkyboxCubemap"), 0);
    }
    getEnvironmentTexture() {
      return this._texture || null;
    }
  };

  // src/Shaders/Sky/Equirectangular/Vertex/GL1.glsl
  var GL1_default9 = "attribute vec3 aPosition;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uViewMatrix;\nvarying vec3 vTexCoords;\nvoid main() {\n  vTexCoords = aPosition;\n  vec4 pos = uProjectionMatrix * uViewMatrix * vec4(aPosition, 1.0);\n  gl_Position = pos.xyww;\n}\n";

  // src/Shaders/Sky/Equirectangular/Vertex/GL2.glsl
  var GL2_default9 = "#version 300 es\nin vec3 aPosition;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uViewMatrix;\nout vec3 vTexCoords;\nvoid main() {\n  vTexCoords = aPosition;\n  vec4 pos = uProjectionMatrix * uViewMatrix * vec4(aPosition, 1.0);\n  gl_Position = pos.xyww;\n}\n";

  // src/Shaders/Sky/Equirectangular/Fragment/GL1.glsl
  var GL1_default10 = "precision mediump float;\nvarying vec3 vTexCoords;\nuniform sampler2D uEquirectangularMap;\nconst vec2 invAtan = vec2(0.15915494, 0.31830988);\nvec2 sampleSphericalMap(vec3 dir) {\n  vec2 uv = vec2(atan(dir.z, dir.x), asin(clamp(dir.y, -1.0, 1.0)));\n  uv *= invAtan;\n  uv += 0.5;\n  return uv;\n}\nvoid main() {\n  vec3 dir = normalize(vTexCoords);\n  vec2 uv = sampleSphericalMap(dir);\n  gl_FragColor = texture2D(uEquirectangularMap, uv);\n}\n";

  // src/Shaders/Sky/Equirectangular/Fragment/GL2.glsl
  var GL2_default10 = "#version 300 es\nprecision mediump float;\nin vec3 vTexCoords;\nuniform sampler2D uEquirectangularMap;\nconst vec2 invAtan = vec2(0.15915494, 0.31830988);\nout vec4 outColor;\nvec2 sampleSphericalMap(vec3 dir) {\n  vec2 uv = vec2(atan(dir.z, dir.x), asin(clamp(dir.y, -1.0, 1.0)));\n  uv *= invAtan;\n  uv += 0.5;\n  return uv;\n}\nvoid main() {\n  vec3 dir = normalize(vTexCoords);\n  vec2 uv = sampleSphericalMap(dir);\n  outColor = texture(uEquirectangularMap, uv);\n}\n";

  // src/3D/Sky/Equirectangular.js
  var Equirectangular = class extends Skybox {
    constructor(gameLib, textureUrl = null) {
      var webGL2 = gameLib.options && gameLib.options.webGL2 !== false;
      var vsSource = webGL2 ? GL2_default9 : GL1_default9;
      var fsSource = webGL2 ? GL2_default10 : GL1_default10;
      super(gameLib, vsSource, fsSource);
      this._texture = null;
      if (textureUrl) {
        this.loadTexture(textureUrl);
      }
    }
    loadTexture(textureUrl) {
      var gl = this._gl;
      if (this._texture) gl.deleteTexture(this._texture);
      this._texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this._texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([50, 50, 50, 255]));
      GameLibCore2.AssetManager.loadImage(textureUrl).then(() => {
        gl.bindTexture(gl.TEXTURE_2D, this._texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      });
      return this;
    }
    _bindUniforms(projectionMatrix, viewNoTranslation) {
      super._bindUniforms(projectionMatrix, viewNoTranslation);
      var gl = this._gl;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this._texture);
      gl.uniform1i(gl.getUniformLocation(this._program, "uEquirectangularMap"), 0);
    }
    getEnvironmentTexture() {
      return this._texture || null;
    }
  };

  // src/Shaders/Sky/Gradient/Vertex/GL1.glsl
  var GL1_default11 = "attribute vec3 aPosition;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uViewMatrix;\nvarying vec3 vTexCoords;\nvoid main() {\n  vTexCoords = aPosition;\n  vec4 pos = uProjectionMatrix * uViewMatrix * vec4(aPosition, 1.0);\n  gl_Position = pos.xyww;\n}\n";

  // src/Shaders/Sky/Gradient/Vertex/GL2.glsl
  var GL2_default11 = "#version 300 es\nin vec3 aPosition;\nuniform mat4 uProjectionMatrix;\nuniform mat4 uViewMatrix;\nout vec3 vTexCoords;\nvoid main() {\n  vTexCoords = aPosition;\n  vec4 pos = uProjectionMatrix * uViewMatrix * vec4(aPosition, 1.0);\n  gl_Position = pos.xyww;\n}\n";

  // src/Shaders/Sky/Gradient/Fragment/GL1.glsl
  var GL1_default12 = "precision mediump float;\nvarying vec3 vTexCoords;\nuniform vec3 uZenithColor;\nuniform vec3 uHorizonColor;\nuniform vec3 uGroundColor;\nuniform vec3 uSunDirection;\nuniform vec3 uMoonDirection;\nuniform vec3 uSunColor;\nuniform float uSunExponent;\nuniform float uNightFactor;\nuniform int uFogEnabled;\nuniform vec3 uFogColor;\nfloat starHash(vec3 position) {\n  position = fract(position * 0.1031);\n  position += dot(position, position.yzx + 33.33);\n  return fract((position.x + position.y) * position.z);\n}\nvoid main() {\n  vec3 dir = normalize(vTexCoords);\n  float y = dir.y;\n  vec3 skyColor;\n  if (y > 0.0) {\n    skyColor = mix(uHorizonColor, uZenithColor, pow(max(y, 0.0), 0.6));\n  } else {\n    skyColor = mix(uHorizonColor, uGroundColor, pow(max(-y, 0.0), 0.6));\n  }\n\n  vec3 sunDir = normalize(uSunDirection);\n  float sunDot = max(dot(dir, sunDir), 0.0);\n  skyColor += uSunColor * pow(sunDot, uSunExponent);\n\n  // Render the moon as a shaded sphere rather than a single bright point.\n  vec3 moonDir = normalize(uMoonDirection);\n  float moonDot = dot(dir, moonDir);\n  const float moonRadius = 0.018;\n  const float moonEdge = 0.0007;\n  float moonMask = smoothstep(cos(moonRadius + moonEdge), cos(moonRadius - moonEdge), moonDot);\n  vec3 moonUpAxis = abs(moonDir.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);\n  vec3 moonRight = normalize(cross(moonDir, moonUpAxis));\n  vec3 moonUp = normalize(cross(moonRight, moonDir));\n  vec2 moonPosition = vec2(dot(dir, moonRight), dot(dir, moonUp)) / max(sin(moonRadius), 0.0001);\n  float moonDepth = sqrt(max(1.0 - dot(moonPosition, moonPosition), 0.0));\n  vec3 moonNormal = normalize(-moonDir * moonDepth + moonRight * moonPosition.x + moonUp * moonPosition.y);\n  float moonLight = max(dot(moonNormal, sunDir), 0.0);\n  float lunarMares = sin(moonPosition.x * 11.0 + sin(moonPosition.y * 7.0)) * sin(moonPosition.y * 9.0);\n  vec3 lunarColor = mix(vec3(0.34, 0.37, 0.43), vec3(0.68, 0.70, 0.73), 0.72 + lunarMares * 0.08);\n  lunarColor *= 0.28 + moonLight * 0.92;\n  float moonGlow = pow(max(moonDot, 0.0), 180.0) * 0.12;\n  skyColor += (lunarColor * moonMask + vec3(0.55, 0.65, 0.85) * moonGlow) * uNightFactor;\n\n  // Place randomized point-like stars on the celestial sphere. Measuring radial\n  // distance from each point keeps them round instead of aligning them to a grid.\n  vec3 starCell = floor(dir * 240.0);\n  float starRandom = starHash(starCell);\n  vec3 starOffset = vec3(\n    starHash(starCell + vec3(17.0, 3.0, 11.0)),\n    starHash(starCell + vec3(5.0, 19.0, 7.0)),\n    starHash(starCell + vec3(13.0, 23.0, 29.0))\n  ) * 0.7 + 0.15;\n  vec3 starCenter = normalize((starCell + starOffset) / 240.0);\n  float starRadius = mix(0.10, 0.24, starHash(starCell + vec3(31.0, 7.0, 19.0)));\n  float starDistance = length(dir - starCenter) * 240.0;\n  float starShape = 1.0 - smoothstep(starRadius - 0.035, starRadius + 0.035, starDistance);\n  float stars = step(0.992, starRandom) * starShape * uNightFactor;\n  stars *= smoothstep(-0.12, 0.12, y);\n  skyColor += vec3(stars);\n  if (uFogEnabled == 1) skyColor = uFogColor;\n  gl_FragColor = vec4(skyColor, 1.0);\n}\n";

  // src/Shaders/Sky/Gradient/Fragment/GL2.glsl
  var GL2_default12 = "#version 300 es\nprecision mediump float;\nin vec3 vTexCoords;\nout vec4 outColor;\nuniform vec3 uZenithColor;\nuniform vec3 uHorizonColor;\nuniform vec3 uGroundColor;\nuniform vec3 uSunDirection;\nuniform vec3 uMoonDirection;\nuniform vec3 uSunColor;\nuniform float uSunExponent;\nuniform float uNightFactor;\nuniform int uFogEnabled;\nuniform vec3 uFogColor;\nfloat starHash(vec3 position) {\n  position = fract(position * 0.1031);\n  position += dot(position, position.yzx + 33.33);\n  return fract((position.x + position.y) * position.z);\n}\nvoid main() {\n  vec3 dir = normalize(vTexCoords);\n  float y = dir.y;\n  vec3 skyColor;\n  if (y > 0.0) {\n    skyColor = mix(uHorizonColor, uZenithColor, pow(max(y, 0.0), 0.6));\n  } else {\n    skyColor = mix(uHorizonColor, uGroundColor, pow(max(-y, 0.0), 0.6));\n  }\n\n  vec3 sunDir = normalize(uSunDirection);\n  float sunDot = max(dot(dir, sunDir), 0.0);\n  skyColor += uSunColor * pow(sunDot, uSunExponent);\n\n  // Render the moon as a shaded sphere rather than a single bright point.\n  vec3 moonDir = normalize(uMoonDirection);\n  float moonDot = dot(dir, moonDir);\n  const float moonRadius = 0.018;\n  const float moonEdge = 0.0007;\n  float moonMask = smoothstep(cos(moonRadius + moonEdge), cos(moonRadius - moonEdge), moonDot);\n  vec3 moonUpAxis = abs(moonDir.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);\n  vec3 moonRight = normalize(cross(moonDir, moonUpAxis));\n  vec3 moonUp = normalize(cross(moonRight, moonDir));\n  vec2 moonPosition = vec2(dot(dir, moonRight), dot(dir, moonUp)) / max(sin(moonRadius), 0.0001);\n  float moonDepth = sqrt(max(1.0 - dot(moonPosition, moonPosition), 0.0));\n  vec3 moonNormal = normalize(-moonDir * moonDepth + moonRight * moonPosition.x + moonUp * moonPosition.y);\n  float moonLight = max(dot(moonNormal, sunDir), 0.0);\n  float lunarMares = sin(moonPosition.x * 11.0 + sin(moonPosition.y * 7.0)) * sin(moonPosition.y * 9.0);\n  vec3 lunarColor = mix(vec3(0.34, 0.37, 0.43), vec3(0.68, 0.70, 0.73), 0.72 + lunarMares * 0.08);\n  lunarColor *= 0.28 + moonLight * 0.92;\n  float moonGlow = pow(max(moonDot, 0.0), 180.0) * 0.12;\n  skyColor += (lunarColor * moonMask + vec3(0.55, 0.65, 0.85) * moonGlow) * uNightFactor;\n\n  // Place randomized point-like stars on the celestial sphere. Measuring radial\n  // distance from each point keeps them round instead of aligning them to a grid.\n  vec3 starCell = floor(dir * 240.0);\n  float starRandom = starHash(starCell);\n  vec3 starOffset = vec3(\n    starHash(starCell + vec3(17.0, 3.0, 11.0)),\n    starHash(starCell + vec3(5.0, 19.0, 7.0)),\n    starHash(starCell + vec3(13.0, 23.0, 29.0))\n  ) * 0.7 + 0.15;\n  vec3 starCenter = normalize((starCell + starOffset) / 240.0);\n  float starRadius = mix(0.10, 0.24, starHash(starCell + vec3(31.0, 7.0, 19.0)));\n  float starDistance = length(dir - starCenter) * 240.0;\n  float starShape = 1.0 - smoothstep(starRadius - 0.035, starRadius + 0.035, starDistance);\n  float stars = step(0.992, starRandom) * starShape * uNightFactor;\n  stars *= smoothstep(-0.12, 0.12, y);\n  skyColor += vec3(stars);\n  if (uFogEnabled == 1) skyColor = uFogColor;\n  outColor = vec4(skyColor, 1.0);\n}\n";

  // src/3D/Sky/Gradient.js
  var Gradient = class extends Skybox {
    constructor(gameLib, options = {}) {
      var webGL2 = gameLib.options && gameLib.options.webGL2 !== false;
      super(
        gameLib,
        webGL2 ? GL2_default11 : GL1_default11,
        webGL2 ? GL2_default12 : GL1_default12
      );
      this.timeOfDay = options.timeOfDay ?? 12;
      this.timeScale = options.timeScale ?? 0;
      this.palettes = {
        day: this._normalizePalette(options.day, {
          zenith: [0.1, 0.35, 0.8],
          horizon: [0.7, 0.85, 0.95],
          ground: [0.2, 0.2, 0.2],
          sun: [1, 0.9, 0.7]
        }),
        sunrise: this._normalizePalette(options.sunrise, {
          zenith: [0.25, 0.45, 0.75],
          horizon: [1, 0.55, 0.35],
          ground: [0.2, 0.16, 0.14],
          sun: [1, 0.75, 0.45]
        }),
        sunset: this._normalizePalette(options.sunset, {
          zenith: [0.2, 0.28, 0.55],
          horizon: [1, 0.38, 0.22],
          ground: [0.18, 0.14, 0.12],
          sun: [1, 0.45, 0.25]
        }),
        night: this._normalizePalette(options.night, {
          zenith: [0.015, 0.025, 0.1],
          horizon: [0.05, 0.07, 0.16],
          ground: [0.015, 0.015, 0.025],
          sun: [0.05, 0.08, 0.15]
        })
      };
      this.setTimeOfDay(this.timeOfDay);
    }
    _normalizePalette(palette, defaults) {
      palette = palette || {};
      return {
        zenith: palette.zenith || defaults.zenith,
        horizon: palette.horizon || defaults.horizon,
        ground: palette.ground || defaults.ground,
        sun: palette.sun || palette.sunColor || defaults.sun
      };
    }
    setTimeOfDay(hour) {
      this.timeOfDay = ((Number(hour) || 0) % 24 + 24) % 24;
      var angle = (this.timeOfDay - 6) / 24 * Math.PI * 2;
      this.sunDirection = [
        Math.cos(angle),
        Math.sin(angle),
        -0.35
      ];
      this.moonDirection = [
        -this.sunDirection[0],
        -this.sunDirection[1],
        -this.sunDirection[2]
      ];
      var dayPhase = this.timeOfDay >= 6 && this.timeOfDay <= 18;
      var nightHeight = Math.sin(angle);
      this.nightFactor = Math.max(
        0,
        Math.min(1, (-nightHeight + 0.12) / 0.24)
      );
      var palette = this._getPaletteAtTime(this.timeOfDay);
      this.zenithColor = palette.zenith;
      this.horizonColor = palette.horizon;
      this.groundColor = palette.ground;
      this.sunColor = palette.sun;
      this.sunExponent = 256;
      this.starIntensity = this.nightFactor;
      this.gradientParams = this;
      return this;
    }
    setTimeScale(hoursPerSecond) {
      this.timeScale = hoursPerSecond;
      return this;
    }
    update(deltaMilliseconds) {
      if (this.timeScale !== 0) {
        this.setTimeOfDay(
          this.timeOfDay + deltaMilliseconds / 1e3 * this.timeScale
        );
      }
    }
    setColors({ zenith, horizon, ground }) {
      if (zenith) this.zenithColor = zenith;
      if (horizon) this.horizonColor = horizon;
      if (ground) this.groundColor = ground;
      return this;
    }
    setSun(direction, color = [1, 0.9, 0.7], exponent = 256) {
      this.sunDirection = direction;
      this.sunColor = color;
      this.sunExponent = exponent;
      return this;
    }
    setDayColors(palette) {
      this.palettes.day = this._normalizePalette(palette, this.palettes.day);
      return this.setTimeOfDay(this.timeOfDay);
    }
    setSunriseColors(palette) {
      this.palettes.sunrise = this._normalizePalette(palette, this.palettes.sunrise);
      return this.setTimeOfDay(this.timeOfDay);
    }
    setSunsetColors(palette) {
      this.palettes.sunset = this._normalizePalette(palette, this.palettes.sunset);
      return this.setTimeOfDay(this.timeOfDay);
    }
    setNightColors(palette) {
      this.palettes.night = this._normalizePalette(palette, this.palettes.night);
      return this.setTimeOfDay(this.timeOfDay);
    }
    _mix(a, b, t) {
      t = Math.max(0, Math.min(1, t));
      return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t
      ];
    }
    _mixPalette(a, b, t) {
      return {
        zenith: this._mix(a.zenith, b.zenith, t),
        horizon: this._mix(a.horizon, b.horizon, t),
        ground: this._mix(a.ground, b.ground, t),
        sun: this._mix(a.sun, b.sun, t)
      };
    }
    _getPaletteAtTime(hour) {
      var { night, sunrise, day, sunset } = this.palettes;
      if (hour < 5) return night;
      if (hour < 7) return this._mixPalette(night, sunrise, (hour - 5) / 2);
      if (hour < 9) return this._mixPalette(sunrise, day, (hour - 7) / 2);
      if (hour < 16) return day;
      if (hour < 18) return this._mixPalette(day, sunset, (hour - 16) / 2);
      if (hour < 20) return this._mixPalette(sunset, night, (hour - 18) / 2);
      return night;
    }
    _bindUniforms(projectionMatrix, viewNoTranslation) {
      super._bindUniforms(projectionMatrix, viewNoTranslation);
      var gl = this._gl;
      gl.uniform3fv(gl.getUniformLocation(this._program, "uZenithColor"), this.zenithColor);
      gl.uniform3fv(gl.getUniformLocation(this._program, "uHorizonColor"), this.horizonColor);
      gl.uniform3fv(gl.getUniformLocation(this._program, "uGroundColor"), this.groundColor);
      gl.uniform3fv(gl.getUniformLocation(this._program, "uSunDirection"), this.sunDirection);
      gl.uniform3fv(gl.getUniformLocation(this._program, "uMoonDirection"), this.moonDirection);
      gl.uniform3fv(gl.getUniformLocation(this._program, "uSunColor"), this.sunColor);
      gl.uniform1f(gl.getUniformLocation(this._program, "uSunExponent"), this.sunExponent);
      gl.uniform1f(gl.getUniformLocation(this._program, "uNightFactor"), this.nightFactor);
    }
    syncAtmosphere(sunLight = null, ambientLight = null, fog = null, options = {}) {
      const tint = options.fogTint || [1, 1, 1];
      const sunDir = this.sunDirection || [0.4, 0.8, -0.35];
      const sunHeight = Math.max(-0.2, sunDir[1]);
      const dayBrightness = Math.max(0.08, Math.min(1, (sunHeight + 0.15) * 1.15));
      const horizon = this.horizonColor || [0.7, 0.85, 0.95];
      if (sunLight) {
        sunLight.direction = { x: sunDir[0], y: Math.max(0.15, sunDir[1]), z: sunDir[2] };
        sunLight.color = this.sunColor || [1, 0.95, 0.85];
        sunLight.intensity = (options.minSunIntensity ?? 0.25) + dayBrightness * (options.sunIntensityRange ?? 0.95);
      }
      if (ambientLight) {
        ambientLight.color = [
          0.24 + horizon[0] * tint[0] * 0.55,
          0.26 + horizon[1] * tint[1] * 0.55,
          0.32 + horizon[2] * tint[2] * 0.55
        ];
        ambientLight.intensity = (options.minAmbientIntensity ?? 0.25) + dayBrightness * (options.ambientIntensityRange ?? 0.35);
      }
      if (fog && typeof fog.setColor === "function") {
        fog.setColor([
          horizon[0] * tint[0],
          horizon[1] * tint[1],
          horizon[2] * tint[2]
        ]);
      }
      return this;
    }
    getEnvironmentTexture() {
      return null;
    }
  };

  // src/3D/Sky/index.js
  var Sky = class {
    constructor() {
      throw new GameLibCore2.Error("Class Sky may not be constructed!");
    }
    static Skybox = Skybox;
    static Cubemap = Cubemap;
    static Equirectangular = Equirectangular;
    static Gradient = Gradient;
  };

  // src/3D/Particles/Particle.js
  var vec = (value, size) => Array.from({ length: size }, (_, i2) => Number(value?.[i2]) || 0);
  var range = (min, max) => min + Math.random() * (max - min);
  var lerp2 = (a, b, t) => a + (b - a) * t;
  var Particle2 = class {
    constructor(positionOrTransform = new Transform(), options = {}) {
      this.options = options;
      var position = positionOrTransform instanceof Transform ? positionOrTransform.position : positionOrTransform;
      this.transform = positionOrTransform instanceof Transform ? positionOrTransform : new Transform();
      if (!(positionOrTransform instanceof Transform)) {
        this.transform.position.x = Number(position?.[0]) || 0;
        this.transform.position.y = Number(position?.[1]) || 0;
        this.transform.position.z = Number(position?.[2]) || 0;
      }
      this.position = [this.transform.position.x, this.transform.position.y, this.transform.position.z];
      this.velocity = vec(options.velocity?.start, 3);
      this.age = 0;
      this.lifetime = Math.max(0, Number(options.lifetime) || 0) + range(-Math.abs(Number(options.lifetimeVariance) || 0), Math.abs(Number(options.lifetimeVariance) || 0));
      this.lifetime = Math.max(0, this.lifetime);
      this.alive = this.lifetime > 0;
      this.rotation = vec(options.rotation?.start, 3);
      this.angularVelocity = vec(options.angularVelocity, 3);
      var baseSize = Number(options.size?.start) || 0;
      var variance = Number(options.sizeVariance) || 0;
      this.size = baseSize + range(-Math.abs(variance), Math.abs(variance));
      this.opacity = Number(options.opacity?.start ?? 1);
      this.color = [...options.color?.start || [1, 1, 1]];
      this.shape = String(options.shape || "circle").toLowerCase();
      this.outline = {
        width: Number(options.outline?.width) || 0,
        color: Array.isArray(options.outline?.color) ? [...options.outline.color] : [0, 0, 0, 1]
      };
      this.outline.color = Array.from({ length: 4 }, (_, i2) => Number(this.outline.color?.[i2] ?? (i2 === 3 ? 1 : 0)));
    }
    update(deltaMs) {
      if (!this.alive || deltaMs <= 0) return;
      var dt = deltaMs / 1e3;
      this.age += deltaMs;
      var t = Math.min(1, this.age / this.lifetime);
      var options = this.options;
      var acceleration = vec(options.acceleration, 3);
      acceleration[1] -= 9.81 * (Number(options.gravityScale) || 0);
      var drag = Math.max(0, Number(options.drag) || 0);
      for (var i2 = 0; i2 < 3; i2++) {
        var target = lerp2(Number(options.velocity?.start?.[i2]) || 0, Number(options.velocity?.end?.[i2]) || 0, t);
        this.velocity[i2] += (acceleration[i2] + (target - this.velocity[i2]) * Math.min(1, dt)) * dt;
        this.velocity[i2] *= Math.max(0, 1 - drag * dt);
        this.position[i2] += this.velocity[i2] * dt;
        this.rotation[i2] = lerp2(Number(options.rotation?.start?.[i2]) || 0, Number(options.rotation?.end?.[i2]) || 0, t);
        this.rotation[i2] += (this.angularVelocity[i2] + (Number(options.angularAcceleration?.[i2]) || 0) * dt) * dt;
      }
      this.transform.position.x = this.position[0];
      this.transform.position.y = this.position[1];
      this.transform.position.z = this.position[2];
      this.transform.rotation.x = this.rotation[0];
      this.transform.rotation.y = this.rotation[1];
      this.transform.rotation.z = this.rotation[2];
      this.size = Math.max(0, lerp2(Number(options.size?.start) || 0, Number(options.size?.end) || 0, t));
      if (Number(options.sizeVariance) > 0) this.size += range(-Math.abs(Number(options.sizeVariance) || 0), Math.abs(Number(options.sizeVariance) || 0)) * (1 - t);
      this.opacity = lerp2(Number(options.opacity?.start ?? 1), Number(options.opacity?.end ?? 0), t);
      this.color = Array.from({ length: 3 }, (_, i3) => lerp2(Number(options.color?.start?.[i3]) || 0, Number(options.color?.end?.[i3]) || 0, t));
      this.shape = String(options.shape || this.shape || "circle").toLowerCase();
      this.outline = {
        width: Number(options.outline?.width) || 0,
        color: Array.isArray(options.outline?.color) ? [...options.outline.color] : [0, 0, 0, 1]
      };
      this.outline.color = Array.from({ length: 4 }, (_, i3) => Number(this.outline.color?.[i3] ?? (i3 === 3 ? 1 : 0)));
      if (options.collision && this.position[1] < 0 && this.velocity[1] < 0) {
        this.position[1] = 0;
        this.velocity[1] *= -Math.max(0, Number(options.restitution) || 0);
      }
      if (this.age >= this.lifetime) this.alive = false;
    }
  };

  // src/3D/Particles/ParticleOptions.js
  var ParticleOptions2 = class {
    constructor() {
      this.color = {
        start: [1, 1, 1],
        end: [0.5, 0.5, 0.5]
      };
      this.lifetime = 1e4;
      this.lifetimeVariance = 0;
      this.opacity = {
        start: 1,
        end: 0
      };
      this.size = {
        start: 4,
        end: 2
      };
      this.sizeVariance = 0;
      this.shape = "circle";
      this.outline = {
        width: 0,
        color: [0, 0, 0, 1]
      };
      this.velocity = {
        start: [0, 0, 0],
        end: [0, 0, 0]
      };
      this.acceleration = [0, 0, 0];
      this.gravityScale = 0;
      this.drag = 0;
      this.mass = 1;
      this.rotation = {
        start: [0, 0, 0],
        end: [0, 0, 0]
      };
      this.angularVelocity = [0, 0, 0];
      this.angularAcceleration = [0, 0, 0];
      this.texture = null;
      this.material = null;
      this.blendMode = "normal";
      this.renderOrder = 0;
      this.billboard = true;
      this.spriteSheet = {
        columns: 1,
        rows: 1,
        frameCount: 1,
        frameRate: 0,
        loop: true
      };
      this.collision = false;
      this.restitution = 0;
      this.friction = 0;
      this.updateOptions = null;
    }
  };

  // src/3D/Particles/EmitterOptions.js
  var EmitterOptions2 = class {
    constructor() {
      this.particleOptions = new ParticleOptions2();
      this.emitDelay = 1;
      this.maxParticles = 100;
      this.playOnAwake = true;
      this.loop = true;
      this.duration = Infinity;
      this.emissionRate = 1;
      this.burstCount = 0;
      this.bursts = [];
      this.prewarm = false;
      this.timeScale = 1;
      this.shape = "point";
      this.shapeOptions = {
        radius: 1,
        size: [1, 1, 1],
        arc: Math.PI * 2
      };
      this.positionOffset = [0, 0, 0];
      this.positionVariance = [0, 0, 0];
      this.direction = [0, 1, 0];
      this.directionVariance = [0, 0, 0];
      this.speed = {
        min: 0,
        max: 0
      };
      this.velocityInheritance = 0;
      this.simulationSpace = "local";
      this.randomSeed = null;
      this.active = true;
      this.updateOptions = null;
    }
  };

  // src/Shaders/Particle/Vertex/GL1.glsl
  var GL1_default13 = "attribute vec3 aPosition;\nattribute vec4 aColor;\nattribute float aSize;\nattribute vec4 aOutlineColor;\nattribute float aOutlineWidth;\nuniform mat4 uViewProjection;\nuniform float uShape;\nuniform vec4 uOutlineColor;\nuniform float uOutlineWidth;\nvarying vec4 vColor;\nvarying vec4 vOutlineColor;\nvarying float vOutlineWidth;\nvoid main() {\n  gl_Position = uViewProjection * vec4(aPosition, 1.0);\n  gl_PointSize = max(1.0, aSize);\n  vColor = aColor;\n  vOutlineColor = aOutlineColor;\n  vOutlineWidth = aOutlineWidth;\n}\n";

  // src/Shaders/Particle/Vertex/GL2.glsl
  var GL2_default13 = "#version 300 es\nprecision mediump float;\nin vec3 aPosition;\nin vec4 aColor;\nin float aSize;\nin vec4 aOutlineColor;\nin float aOutlineWidth;\nuniform mat4 uViewProjection;\nuniform float uShape;\nuniform vec4 uOutlineColor;\nuniform float uOutlineWidth;\nout vec4 vColor;\nout vec4 vOutlineColor;\nout float vOutlineWidth;\nvoid main() {\n  gl_Position = uViewProjection * vec4(aPosition, 1.0);\n  gl_PointSize = max(1.0, aSize);\n  vColor = aColor;\n  vOutlineColor = aOutlineColor;\n  vOutlineWidth = aOutlineWidth;\n}\n";

  // src/Shaders/Particle/Fragment/GL1.glsl
  var GL1_default14 = "precision mediump float;\nvarying vec4 vColor;\nvarying vec4 vOutlineColor;\nvarying float vOutlineWidth;\nuniform float uShape;\nuniform vec4 uOutlineColor;\nuniform float uOutlineWidth;\nfloat shapeMask(float id, vec2 p) {\n  if (id < 0.5) return 1.0 - step(1.0, length(p));\n  if (id < 1.5) return 1.0 - step(1.0, max(abs(p.x), abs(p.y)));\n  if (id < 2.5) {\n    float h = 1.0 - abs(p.y);\n    float tri = 1.0 - step(1.0, max(abs(p.x) * 1.25, h));\n    return tri;\n  }\n  if (id < 3.5) return 1.0 - step(1.0, max(abs(p.x), abs(p.y)) * 0.8 + 0.2);\n  if (id < 4.5) return 1.0 - step(1.0, max(abs(p.x) * 0.75, abs(p.y) * 1.5));\n  if (id < 5.5) {\n    vec2 q = abs(p);\n    float x = 5.0 * q.x;\n    float y = 5.0 * q.y;\n    float star = 1.0 - step(1.0, (x * x + y * y) * 0.12 + abs(x - y) * 0.25);\n    return star;\n  }\n  if (id < 6.5) {\n    vec2 q = abs(p);\n    float heart = 1.0 - step(1.0, max(q.x * 0.75 + q.y * 0.9, q.x * 0.9 + q.y * 0.75));\n    return heart;\n  }\n  if (id < 7.5) return 1.0 - step(1.0, max(abs(p.x), abs(p.y)) * 0.9);\n  return 1.0 - step(1.0, length(p));\n}\nvoid main() {\n  vec2 p = gl_PointCoord * 2.0 - vec2(1.0);\n  float mask = shapeMask(uShape, p);\n  if (mask <= 0.0) discard;\n  vec4 color = vColor;\n  if (vOutlineWidth > 0.0) {\n    float edge = 1.0 - smoothstep(1.0 - vOutlineWidth, 1.0, max(abs(p.x), abs(p.y)));\n    color = mix(color, vOutlineColor, edge * 0.9);\n  }\n  gl_FragColor = color;\n}\n";

  // src/Shaders/Particle/Fragment/GL2.glsl
  var GL2_default14 = "#version 300 es\nprecision mediump float;\nin vec4 vColor;\nin vec4 vOutlineColor;\nin float vOutlineWidth;\nout vec4 outColor;\nuniform float uShape;\nuniform vec4 uOutlineColor;\nuniform float uOutlineWidth;\nfloat shapeMask(float id, vec2 p) {\n  if (id < 0.5) return 1.0 - step(1.0, length(p));\n  if (id < 1.5) return 1.0 - step(1.0, max(abs(p.x), abs(p.y)));\n  if (id < 2.5) {\n    float h = 1.0 - abs(p.y);\n    float tri = 1.0 - step(1.0, max(abs(p.x) * 1.25, h));\n    return tri;\n  }\n  if (id < 3.5) return 1.0 - step(1.0, max(abs(p.x), abs(p.y)) * 0.8 + 0.2);\n  if (id < 4.5) return 1.0 - step(1.0, max(abs(p.x) * 0.75, abs(p.y) * 1.5));\n  if (id < 5.5) {\n    vec2 q = abs(p);\n    float x = 5.0 * q.x;\n    float y = 5.0 * q.y;\n    float star = 1.0 - step(1.0, (x * x + y * y) * 0.12 + abs(x - y) * 0.25);\n    return star;\n  }\n  if (id < 6.5) {\n    vec2 q = abs(p);\n    float heart = 1.0 - step(1.0, max(q.x * 0.75 + q.y * 0.9, q.x * 0.9 + q.y * 0.75));\n    return heart;\n  }\n  if (id < 7.5) return 1.0 - step(1.0, max(abs(p.x), abs(p.y)) * 0.9);\n  return 1.0 - step(1.0, length(p));\n}\nvoid main() {\n  vec2 p = gl_PointCoord * 2.0 - vec2(1.0);\n  float mask = shapeMask(uShape, p);\n  if (mask <= 0.0) discard;\n  vec4 color = vColor;\n  if (vOutlineWidth > 0.0) {\n    float edge = 1.0 - smoothstep(1.0 - vOutlineWidth, 1.0, max(abs(p.x), abs(p.y)));\n    color = mix(color, vOutlineColor, edge * 0.9);\n  }\n  outColor = color;\n}\n";

  // src/3D/Particles/Emitter.js
  var vec2 = (value, size) => Array.from({ length: size }, (_, i2) => Number(value?.[i2]) || 0);
  var range2 = (min, max) => min + Math.random() * (max - min);
  var clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  var Emitter2 = class extends Object2 {
    constructor(gameLib, scene, transform = new Transform(), options = new EmitterOptions2()) {
      super(gameLib, scene);
      if (transform && !(transform instanceof Transform) && transform.particleOptions) {
        options = transform;
        transform = new Transform();
      }
      if (options == null) options = new EmitterOptions2();
      this.transform = transform;
      this.options = options;
      this._particles = [];
      this._emitAccumulator = 0;
      this._elapsed = 0;
      this._lastTime = null;
      this._playing = Boolean(options.playOnAwake && options.active);
      if (options.burstCount > 0 && this._playing) this.emit(options.burstCount);
      if (options.prewarm && this._playing) {
        var duration = Number(options.duration);
        var warmDuration = Number.isFinite(duration) ? duration * 1e3 : 1e3;
        var warmSteps = Math.min(120, Math.max(1, Math.ceil(warmDuration / (1e3 / 60))));
        for (var i2 = 0; i2 < warmSteps; i2++) this.update(warmDuration / warmSteps);
      }
      this._program = null;
      this._buffer = null;
    }
    get particles() {
      return this._particles;
    }
    get isPlaying() {
      return this._playing;
    }
    play() {
      this._playing = true;
      this._elapsed = 0;
      return this;
    }
    pause() {
      this._playing = false;
      return this;
    }
    stop(clear = false) {
      this._playing = false;
      this._emitAccumulator = 0;
      if (clear) this.clearParticles();
      return this;
    }
    clearParticles() {
      this._particles.length = 0;
    }
    _resolveParticleShape(shape) {
      var value = String(shape || "circle").toLowerCase();
      var aliases = {
        point: 0,
        circle: 0,
        dot: 0,
        square: 1,
        rectangle: 1,
        triangle: 2,
        diamond: 3,
        hex: 4,
        star: 5,
        start: 5,
        heart: 6,
        plus: 7,
        cross: 7,
        line: 8
      };
      return aliases[value] ?? 0;
    }
    _spawnPosition() {
      var options = this.options;
      var offset = vec2(options.positionOffset, 3);
      var variance = vec2(options.positionVariance, 3);
      var position = [this.transform.position.x, this.transform.position.y, this.transform.position.z];
      for (var i2 = 0; i2 < 3; i2++) position[i2] += offset[i2] + range2(-Math.abs(variance[i2]), Math.abs(variance[i2]));
      var shape = options.shapeOptions || {};
      if (options.shape === "sphere" || options.shape === "circle") {
        var u = Math.random() * 2 - 1;
        var angle = Math.random() * (shape.arc || Math.PI * 2);
        var radius = Math.cbrt(Math.random()) * (shape.radius || 1);
        position[0] += radius * Math.sqrt(1 - u * u) * Math.cos(angle);
        position[1] += radius * u;
        position[2] += radius * Math.sqrt(1 - u * u) * Math.sin(angle);
      } else if (options.shape === "box" || options.shape === "rectangle") {
        for (var i2 = 0; i2 < 3; i2++) position[i2] += range2(-0.5, 0.5) * (shape.size?.[i2] || 0);
      } else if (options.shape === "line") {
        var t = Math.random() - 0.5;
        for (var i2 = 0; i2 < 3; i2++) position[i2] += t * (shape.size?.[i2] || 0);
      }
      return position;
    }
    emit(count = 1) {
      for (var n = 0; n < Math.max(0, Math.floor(count)) && this._particles.length < this.options.maxParticles; n++) {
        var updateOptions = this.options?.particleOptions?.updateOptions || this.options?.updateOptions;
        if (typeof updateOptions === "function") updateOptions.call(this, this.options);
        var particleOptions = this.options.particleOptions;
        var direction = vec2(this.options.direction, 3).map((value, axis) => value + range2(-Math.abs(this.options.directionVariance?.[axis] || 0), Math.abs(this.options.directionVariance?.[axis] || 0)));
        var length = Math.hypot(...direction) || 1;
        var speed = range2(Number(this.options.speed?.min) || 0, Number(this.options.speed?.max) || 0);
        var velocity = particleOptions.velocity || {};
        var startVelocity = vec2(velocity.start, 3).map((value, axis) => value + direction[axis] / length * speed);
        var options = { ...particleOptions, velocity: { ...velocity, start: startVelocity } };
        this._particles.push(new Particle2(this._spawnPosition(), options));
      }
      return this._particles;
    }
    update(deltaMs = 1e3 / 60) {
      var dtMs = Math.max(0, Number(deltaMs) || 0) * Math.max(0, Number(this.options.timeScale) || 0);
      this._particles.forEach((particle) => particle.update(dtMs));
      this._particles = this._particles.filter((particle) => particle.alive);
      if (!this._playing || !this.options.active) return this._particles;
      this._elapsed += dtMs;
      var durationMs = Number(this.options.duration) * 1e3;
      if (Number.isFinite(durationMs) && this._elapsed >= durationMs) {
        if (this.options.loop) this._elapsed %= Math.max(1, durationMs);
        else {
          this._playing = false;
          return this._particles;
        }
      }
      var rate = Number(this.options.emissionRate);
      if (rate > 0) {
        this._emitAccumulator += dtMs * rate / 1e3;
        var count = Math.floor(this._emitAccumulator);
        if (count) {
          this._emitAccumulator -= count;
          this.emit(count);
        }
      } else if (this.options.emitDelay > 0) {
        this._emitAccumulator += dtMs;
        while (this._emitAccumulator >= this.options.emitDelay) {
          this._emitAccumulator -= this.options.emitDelay;
          this.emit();
        }
      }
      for (var burst of this.options.bursts || []) {
        var at = Number(burst.time) * 1e3;
        if (Number.isFinite(at) && this._elapsed - dtMs < at && this._elapsed >= at) this.emit(burst.count || 1);
      }
      return this._particles;
    }
    _initialize() {
      if (this._program) return true;
      var gl = this._gl;
      var webGL2 = typeof gl.texStorage2D === "function";
      var compile = (type, source) => {
        var shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.warn("[GameLib] Particle shader compilation failed:", gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };
      var vertex = compile(gl.VERTEX_SHADER, webGL2 ? GL2_default13 : GL1_default13);
      var fragment = compile(gl.FRAGMENT_SHADER, webGL2 ? GL2_default14 : GL1_default14);
      if (!vertex || !fragment) return false;
      var program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn("[GameLib] Particle shader program linking failed:", gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        return false;
      }
      this._program = program;
      this._buffer = gl.createBuffer();
      this._positionLocation = gl.getAttribLocation(program, "aPosition");
      this._colorLocation = gl.getAttribLocation(program, "aColor");
      this._sizeLocation = gl.getAttribLocation(program, "aSize");
      this._outlineColorLocation = gl.getAttribLocation(program, "aOutlineColor");
      this._outlineWidthLocation = gl.getAttribLocation(program, "aOutlineWidth");
      this._matrixLocation = gl.getUniformLocation(program, "uViewProjection");
      this._shapeLocation = gl.getUniformLocation(program, "uShape");
      this._outlineColorUniformLocation = gl.getUniformLocation(program, "uOutlineColor");
      this._outlineWidthUniformLocation = gl.getUniformLocation(program, "uOutlineWidth");
      return Boolean(this._buffer);
    }
    draw(camera) {
      var now = typeof performance !== "undefined" ? performance.now() : Date.now();
      if (this._lastTime !== null) this.update(now - this._lastTime);
      this._lastTime = now;
      if (!this._particles.length || !camera || !this._initialize()) return;
      var gl = this._gl;
      var width = gl.canvas.clientWidth || gl.canvas.width;
      var height = gl.canvas.clientHeight || gl.canvas.height;
      var aspect = width / height;
      var projection = camera.getProjectionMatrix(aspect);
      var view = camera.getViewMatrix();
      var matrix = mat4.create();
      mat4.multiply(matrix, projection, view);
      var shape = this._resolveParticleShape(this.options.particleOptions?.shape || "circle");
      var outline = this.options.particleOptions?.outline || { width: 0, color: [0, 0, 0, 1] };
      var outlineWidth = clamp(Number(outline.width) || 0, 0, 1);
      var outlineColor = Array.from({ length: 4 }, (_, i2) => Number(outline.color?.[i2] ?? (i2 === 3 ? 1 : 0)));
      var data = [];
      for (var particle of this._particles) {
        var particleOutline = particle.outline || { width: 0, color: [0, 0, 0, 1] };
        var particleOutlineColor = Array.from({ length: 4 }, (_, i2) => Number(particleOutline.color?.[i2] ?? (i2 === 3 ? 1 : 0)));
        var particleSize = Math.max(0, Number(particle.size) || 0);
        data.push(
          ...particle.position,
          ...particle.color || [1, 1, 1],
          Math.max(0, Math.min(1, Number(particle.opacity) || 0)),
          particleSize,
          ...particleOutlineColor,
          clamp(Number(particleOutline.width) || 0, 0, 1)
        );
      }
      gl.useProgram(this._program);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      var stride = (3 + 4 + 1 + 1 + 4 + 1) * Float32Array.BYTES_PER_ELEMENT;
      gl.enableVertexAttribArray(this._positionLocation);
      gl.vertexAttribPointer(this._positionLocation, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this._colorLocation);
      gl.vertexAttribPointer(this._colorLocation, 4, gl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);
      gl.enableVertexAttribArray(this._sizeLocation);
      gl.vertexAttribPointer(this._sizeLocation, 1, gl.FLOAT, false, stride, (3 + 4) * Float32Array.BYTES_PER_ELEMENT);
      gl.enableVertexAttribArray(this._outlineColorLocation);
      gl.vertexAttribPointer(this._outlineColorLocation, 4, gl.FLOAT, false, stride, (3 + 4 + 1) * Float32Array.BYTES_PER_ELEMENT);
      gl.enableVertexAttribArray(this._outlineWidthLocation);
      gl.vertexAttribPointer(this._outlineWidthLocation, 1, gl.FLOAT, false, stride, (3 + 4 + 1 + 4) * Float32Array.BYTES_PER_ELEMENT);
      gl.uniformMatrix4fv(this._matrixLocation, false, matrix);
      gl.uniform1f(this._shapeLocation, shape);
      gl.uniform4fv(this._outlineColorUniformLocation, new Float32Array(outlineColor));
      gl.uniform1f(this._outlineWidthUniformLocation, outlineWidth);
      gl.enable(gl.BLEND);
      var blendMode = String(this.options.particleOptions?.blendMode || this.options.blendMode || "normal").toLowerCase();
      if (blendMode === "additive") gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      else if (blendMode === "multiply") gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA);
      else if (blendMode === "screen") gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.POINTS, 0, this._particles.length);
    }
  };

  // src/3D/Particles/index.js
  var Particles2 = class {
    constructor() {
      throw new GameLibCore2.Error("Class Particles may not be constructed!");
    }
    static Emitter = Emitter2;
    static Particle = Particle2;
    static EmitterOptions = EmitterOptions2;
    static ParticleOptions = ParticleOptions2;
  };

  // src/3D/Fog.js
  var Fog = class {
    constructor(mode = "objects", options = {}) {
      if (typeof mode === "object" && mode !== null) {
        options = mode;
        mode = options.mode || "objects";
      }
      this.mode = mode === "skybox" || mode === "sky" || mode === "obscure" ? "skybox" : "objects";
      this.enabled = options.enabled !== false;
      this.color = this._normalizeColor(options.color || [0.7, 0.8, 0.9]);
      this.start = options.start ?? options.near ?? 10;
      this.end = Math.max(this.start + 1e-4, options.end ?? options.far ?? 50);
    }
    _normalizeColor(color) {
      if (!Array.isArray(color)) return [0.7, 0.8, 0.9];
      if (color.length === 3) return [color[0], color[1], color[2]];
      if (color.length >= 4) return [color[0], color[1], color[2]];
      return [0.7, 0.8, 0.9];
    }
    setMode(mode) {
      this.mode = mode === "skybox" || mode === "sky" || mode === "obscure" ? "skybox" : "objects";
      return this;
    }
    setColor(color) {
      this.color = this._normalizeColor(color);
      return this;
    }
    setRange(start, end) {
      this.start = start;
      this.end = Math.max(start + 1e-4, end);
      return this;
    }
    enable() {
      this.enabled = true;
      return this;
    }
    disable() {
      this.enabled = false;
      return this;
    }
    bind(gl, program) {
      var enabledLocation = gl.getUniformLocation(program, "uFogEnabled");
      var modeLocation = gl.getUniformLocation(program, "uFogMode");
      var colorLocation = gl.getUniformLocation(program, "uFogColor");
      var startLocation = gl.getUniformLocation(program, "uFogStart");
      var endLocation = gl.getUniformLocation(program, "uFogEnd");
      if (enabledLocation !== null) gl.uniform1i(enabledLocation, this.enabled ? 1 : 0);
      if (modeLocation !== null) gl.uniform1i(modeLocation, this.mode === "skybox" ? 1 : 0);
      if (colorLocation !== null) gl.uniform3fv(colorLocation, new Float32Array(this.color));
      if (startLocation !== null) gl.uniform1f(startLocation, this.start);
      if (endLocation !== null) gl.uniform1f(endLocation, this.end);
    }
    apply(gl, program) {
      this.bind(gl, program);
    }
    setRangeForChunkRadius(radius, chunkSize = 32) {
      const maxVisibleDist = (radius + 0.35) * chunkSize;
      const start = Math.max(24, maxVisibleDist * 0.42);
      const end = Math.max(start + 24, maxVisibleDist * 0.92);
      return this.setRange(start, end);
    }
  };

  // src/3D/Terrain/ProceduralTerrain.js
  var DEFAULT_PALETTE = {
    water: [0.08, 0.26, 0.42, 1],
    sand: [0.72, 0.62, 0.4, 1],
    grass: [0.24, 0.48, 0.2, 1],
    rock: [0.38, 0.36, 0.34, 1],
    snow: [0.88, 0.91, 0.94, 1]
  };
  var HEIGHT_SHAPES = {
    terrain: (broad) => broad * 2 - 1,
    mountains: (broad) => {
      var value = broad * 2 - 1;
      return value * value * (value < 0 ? -1 : 1) * 1.5;
    },
    plains: (broad) => (broad * 2 - 1) * 0.35,
    desert: (broad) => broad * 0.6 - 0.15,
    hills: (broad) => (broad * 2 - 1) * 0.75
  };
  var ProceduralTerrain2 = class {
    constructor(options = {}) {
      this.seed = options.seed ?? 0;
      this.scale = options.scale ?? 0.05;
      this.terrainScale = options.terrainScale ?? options.worldScale ?? options.scaleMultiplier ?? 1;
      this.terrainScale = Math.max(0.01, Number(this.terrainScale) || 1);
      this.heightScale = options.heightScale ?? 8;
      this.octaves = options.octaves ?? 5;
      this.chunkSize = options.chunkSize ?? 32;
      this.segmentSize = options.segmentSize ?? options.segments ?? 32;
      this.lodSegments = options.lodLevels || options.lodSegments || [
        this.segmentSize,
        Math.max(1, Math.floor(this.segmentSize / 2)),
        Math.max(1, Math.floor(this.segmentSize / 4)),
        Math.max(1, Math.floor(this.segmentSize / 8))
      ];
      this._hasSizeConstraints = null;
      this.lodLevels = this.lodSegments;
      this.lodDistances = options.lodDistances || (options.lodLevels ? this._defaultLODDistances(this.lodLevels.length) : [this.chunkSize * 1.5, this.chunkSize * 3, this.chunkSize * 6]);
      this.landscape = options.landscape || options.biome || "terrain";
      this.noise = options.noise || new ProceduralNoise(this.seed);
      this.featureGenerator = options.featureGenerator || options.features || null;
      this.materials = options.materials || options.biomeMaterials || {};
      this.palette = options.palette || options.biomePalette || {};
      this.elevationThresholds = options.elevationThresholds || options.biomeThresholds || {};
      this.waterLevel = options.waterLevel ?? options.water?.level ?? -1.5;
      this.water = { enabled: false, level: this.waterLevel, color: DEFAULT_PALETTE.water, ...options.water || {} };
      this.noiseMode = options.noiseMode || options.terrainMode || "fbm";
      this.domainWarp = options.domainWarp || false;
      this.terrace = options.terrace || options.terracing || false;
      this.smoothing = options.smoothing ?? options.smoothTerrain ?? true;
      this.flatAreaRemoval = options.flatAreaRemoval ?? options.removeFlatAreas ?? true;
      this.macroBasin = options.macroBasin || options.basinMasking || false;
      this.spawnRules = options.spawnRules ?? options.spawns ?? null;
      this.spawnDensity = { ...options.spawnDensity || {} };
      this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;
      this.spawnLocations = options.spawnLocations || options.spawnWhere || null;
      this.chunks = /* @__PURE__ */ new Map();
      this.waterMaterials = /* @__PURE__ */ new Map();
      this.waterMeshes = /* @__PURE__ */ new Map();
      this.biomeSizeScale = Math.max(0.01, Number(options.biomeSizeScale ?? 1) || 1);
      this._biomeCellCache = /* @__PURE__ */ new Map();
      this.defaultMaterials = /* @__PURE__ */ new Map();
      this.streamedChunks = /* @__PURE__ */ new Map();
      this.biomeRegistry = /* @__PURE__ */ new Map([
        ["terrain", { heightShape: "terrain" }],
        ["mountains", { heightShape: "mountains" }],
        ["plains", { heightShape: "plains" }],
        ["desert", { heightShape: "desert" }],
        ["hills", { heightShape: "hills" }],
        ["archipelago", { heightShape: "terrain", macroBasin: true }]
      ]);
      for (var [name, config] of Object.entries(options.biomes || {})) {
        this.biomeRegistry.set(name, { ...this.biomeRegistry.get(name) || { preset: "terrain" }, ...config });
      }
      this._paletteCache = null;
      this.ridgeMix = Math.max(0, Math.min(1, Number(options.ridgeMix ?? 0) || 0));
      this.offsetY = Number(options.offsetY ?? 0) || 0;
      this.islandRadius = Math.max(0, Number(options.islandRadius ?? 0) || 0);
      this.minHeight = options.minHeight ?? -Infinity;
      this.maxHeight = options.maxHeight ?? Infinity;
      this.multiBiome = Boolean(options.multiBiome);
      this.biomeScale = options.biomeScale ?? 22e-4 / this.terrainScale;
      this.biomeBlend = options.biomeBlend ?? 0.14;
      this.activeBiomes = options.activeBiomes || null;
      this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);
      this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource ?? options.spawnLocations);
      this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource ?? options.spawnRules);
      const fgAst = this._normalizeScript(options.featureGeneratorSource ?? options.featureGenerator);
      if (fgAst) {
        this.featureGeneratorSource = fgAst;
        this.featureGenerator = this.runTerrainScript.bind(this, this.featureGeneratorSource);
      }
      for (const [name2, config2] of this.biomeRegistry.entries()) {
        const hAst = this._normalizeScript(config2.heightFnSource ?? config2.heightFn);
        if (hAst) {
          config2.heightFnSource = hAst;
          config2.heightFn = null;
        }
        if (config2.conditions) {
          const wAst = this._normalizeScript(config2.conditions.whereSource ?? config2.conditions.where);
          if (wAst) {
            config2.conditions.whereSource = wAst;
            config2.conditions.where = null;
          }
        }
      }
    }
    _normalizeScript(source) {
      if (!source) return null;
      if (typeof source === "string") {
        try {
          source = JSON.parse(source);
        } catch (e) {
          throw new GameLibError(`Invalid terrain script JSON: ${e.message}`);
        }
      }
      if (typeof source === "object" && Array.isArray(source.params) && Array.isArray(source.body)) {
        return source;
      }
      return null;
    }
    runTerrainScript(source, ...args) {
      const script = this._normalizeScript(source);
      if (!script) {
        throw new GameLibError("Invalid terrain script AST: expected { params, body }.");
      }
      return TerrainFunctions.execute(this, script, args);
    }
    get type() {
      return "3d";
    }
    configure(options = {}) {
      this._hasSizeConstraints = null;
      var previousLandscape = this.landscape;
      if (options.seed != null) {
        this.seed = options.seed;
        this.noise = options.noise || new ProceduralNoise(this.seed);
      }
      if (options.noise != null) this.noise = options.noise;
      if (options.scale != null) this.scale = options.scale;
      if (options.terrainScale != null) this.terrainScale = Math.max(0.01, Number(options.terrainScale) || 1);
      if (options.worldScale != null) this.terrainScale = Math.max(0.01, Number(options.worldScale) || 1);
      if (options.scaleMultiplier != null) this.terrainScale = Math.max(0.01, Number(options.scaleMultiplier) || 1);
      if (options.heightScale != null) this.heightScale = options.heightScale;
      if (options.octaves != null) this.octaves = options.octaves;
      if (options.chunkSize != null) this.chunkSize = options.chunkSize;
      if (options.segmentSize != null) this.segmentSize = options.segmentSize;
      if (options.segments != null) this.segmentSize = options.segments;
      if (options.lodDistances != null) this.lodDistances = options.lodDistances;
      if (options.lodSegments != null || options.lodLevels != null) {
        this.lodSegments = options.lodLevels ?? options.lodSegments;
        this.lodLevels = this.lodSegments;
        if (options.lodLevels != null && options.lodDistances == null) this.lodDistances = this._defaultLODDistances(this.lodLevels.length);
      }
      if (options.landscape != null) this.landscape = options.landscape;
      if (options.biome != null) this.landscape = options.biome;
      if (options.featureGenerator != null) this.featureGenerator = options.featureGenerator;
      if (options.features != null) this.featureGenerator = options.features;
      if (options.materials != null) this.materials = options.materials;
      if (options.biomeMaterials != null) this.materials = options.biomeMaterials;
      if (options.palette != null) {
        this.palette = options.palette;
        this._paletteCache = null;
      }
      if (options.biomePalette != null) {
        this.palette = options.biomePalette;
        this._paletteCache = null;
      }
      if (options.elevationThresholds != null) this.elevationThresholds = options.elevationThresholds;
      if (options.biomeThresholds != null) this.elevationThresholds = options.biomeThresholds;
      if (options.waterLevel != null) {
        this.waterLevel = options.waterLevel;
        if (options.water?.level == null) this.water.level = options.waterLevel;
      }
      if (options.water != null) {
        this.water = { ...this.water, ...options.water };
        if (options.water.level != null) this.waterLevel = options.water.level;
      }
      if (options.noiseMode != null) this.noiseMode = options.noiseMode;
      if (options.terrainMode != null) this.noiseMode = options.terrainMode;
      if (options.domainWarp != null) this.domainWarp = options.domainWarp;
      if (options.terrace != null) this.terrace = options.terrace;
      if (options.terracing != null) this.terrace = options.terracing;
      if (options.smoothing != null) this.smoothing = Boolean(options.smoothing);
      if (options.smoothTerrain != null) this.smoothing = Boolean(options.smoothTerrain);
      if (options.flatAreaRemoval != null) this.flatAreaRemoval = Boolean(options.flatAreaRemoval);
      if (options.removeFlatAreas != null) this.flatAreaRemoval = Boolean(options.removeFlatAreas);
      if (options.macroBasin != null) this.macroBasin = options.macroBasin;
      if (options.basinMasking != null) this.macroBasin = options.basinMasking;
      if (options.spawnRules != null) this.spawnRules = options.spawnRules;
      if (options.spawns != null) this.spawnRules = options.spawns;
      if (options.spawnDensity != null) this.spawnDensity = { ...options.spawnDensity };
      if (options.spawnScale != null) this.spawnScale = options.spawnScale;
      if (options.featureScale != null) this.spawnScale = options.featureScale;
      if (options.spawnLocations != null) this.spawnLocations = options.spawnLocations;
      if (options.spawnWhere != null) this.spawnLocations = options.spawnWhere;
      if (options.multiBiome != null) this.multiBiome = Boolean(options.multiBiome);
      if (options.biomeScale != null) this.biomeScale = Number(options.biomeScale);
      if (options.biomeBlend != null) this.biomeBlend = Number(options.biomeBlend);
      if (options.activeBiomes != null) this.activeBiomes = options.activeBiomes;
      if (options.heightFnSource != null || options.heightFn != null) {
        this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);
      }
      if (options.spawnLocationsSource != null) {
        this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource);
      }
      if (options.spawnRulesSource != null) {
        this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource);
      }
      if (options.featureGeneratorSource != null) {
        this.featureGeneratorSource = this._normalizeScript(options.featureGeneratorSource);
        this.featureGenerator = this.featureGeneratorSource ? this.runTerrainScript.bind(this, this.featureGeneratorSource) : null;
      } else if (options.featureGenerator != null) {
        const fgAst = this._normalizeScript(options.featureGenerator);
        this.featureGeneratorSource = fgAst;
        this.featureGenerator = fgAst ? this.runTerrainScript.bind(this, fgAst) : options.featureGenerator;
      }
      if (options.biomeSizeScale != null) this.biomeSizeScale = Math.max(0.01, Number(options.biomeSizeScale) || 1);
      this.clearChunks();
      if (this.landscape !== previousLandscape || options.water != null || options.waterLevel != null) this._disposeWaterMeshes();
      if (this.landscape !== previousLandscape) this._paletteCache = null;
      return this;
    }
    setFeatureGenerator(generator) {
      const fgAst = this._normalizeScript(generator);
      if (fgAst) {
        this.featureGeneratorSource = fgAst;
        this.featureGenerator = this.runTerrainScript.bind(this, fgAst);
      } else {
        this.featureGeneratorSource = null;
        this.featureGenerator = generator || null;
      }
      this.clearChunks();
      return this;
    }
    _removeEngineObject(gameLib, mesh) {
      if (!mesh) return;
      const targetLib = gameLib || mesh._gameLib || this.gameLib;
      if (targetLib && typeof targetLib.removeObject === "function") {
        if (mesh.id != null) targetLib.removeObject(mesh.id);
        targetLib.removeObject(mesh);
      }
      if (mesh.scene && typeof mesh.scene.removeObject === "function") {
        if (mesh.id != null) mesh.scene.removeObject(mesh.id);
        mesh.scene.removeObject(mesh);
      }
    }
    _disposeChunkFeatures(chunk, gameLib = this.gameLib) {
      if (!chunk || !Array.isArray(chunk.featureMeshes)) return;
      for (const fMesh of chunk.featureMeshes) {
        this._removeEngineObject(gameLib, fMesh);
        if (fMesh && typeof fMesh.dispose === "function") fMesh.dispose();
      }
      chunk.featureMeshes = null;
    }
    _hasBiomeSizeConstraints() {
      if (this._hasSizeConstraints !== null) return this._hasSizeConstraints;
      for (const [name, config] of this.biomeRegistry.entries()) {
        if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;
        if (!config || config.enabled === false) continue;
        if ((config.minSize ?? 0) > 0 || Number.isFinite(config.maxSize)) {
          this._hasSizeConstraints = true;
          return true;
        }
      }
      this._hasSizeConstraints = false;
      return false;
    }
    registerBiome(name, config = {}) {
      this._hasSizeConstraints = null;
      const existing = this.biomeRegistry.get(name) || {};
      const rawMin = config.minSize ?? (Array.isArray(config.size) ? config.size[0] : config.size?.min) ?? existing.minSize ?? 0;
      const rawMax = config.maxSize ?? (Array.isArray(config.size) ? config.size[1] : config.size?.max) ?? existing.maxSize ?? Infinity;
      const rawHeight = config.heightFnSource ?? config.heightFn ?? existing.heightFnSource ?? existing.heightFn ?? null;
      const heightAst = this._normalizeScript(rawHeight);
      const conditions = config.conditions || existing.conditions || null;
      if (conditions) {
        const whereAst = this._normalizeScript(conditions.whereSource ?? conditions.where);
        if (whereAst) {
          conditions.whereSource = whereAst;
          conditions.where = null;
        }
      }
      const entry = {
        ...existing,
        ...config,
        name,
        conditions,
        heightFn: heightAst ? null : typeof rawHeight === "function" ? rawHeight : null,
        heightFnSource: heightAst,
        heightScale: Number.isFinite(config.heightScale) ? config.heightScale : existing.heightScale ?? this.heightScale,
        octaves: Number.isFinite(config.octaves) ? config.octaves : existing.octaves ?? this.octaves,
        scale: Number.isFinite(config.scale) ? config.scale : existing.scale ?? this.scale,
        waterLevel: Number.isFinite(config.waterLevel) ? config.waterLevel : existing.waterLevel ?? this.waterLevel,
        palette: config.palette || existing.palette || this.palette,
        elevationThresholds: config.elevationThresholds || existing.elevationThresholds || this.elevationThresholds,
        propDensity: Number.isFinite(config.propDensity) ? config.propDensity : existing.propDensity ?? 0,
        propStyle: config.propStyle || existing.propStyle || "tree",
        minSize: Math.max(0, Number(rawMin) || 0),
        maxSize: rawMax === Infinity || rawMax == null ? Infinity : Math.max(0, Number(rawMax) || 0)
      };
      this._biomeCellCache?.clear();
      this.biomeRegistry.set(name, entry);
      this._paletteCache = null;
      return this;
    }
    _scoreBiomesAtPoint(x, z) {
      const climate = this.sampleClimate(x, z);
      const margin = Math.max(0.08, this.biomeBlend);
      const candidates = [];
      for (const [name, config] of this.biomeRegistry.entries()) {
        if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;
        if (!config || config.enabled === false) continue;
        const cond = config.conditions;
        if (!cond && !this.activeBiomes) continue;
        let score = config.weight ?? 1;
        if (cond) {
          if (cond.temperature) score *= this._conditionScore(climate.temperature, cond.temperature, cond.blendMargin ?? margin);
          if (cond.moisture) score *= this._conditionScore(climate.moisture, cond.moisture, cond.blendMargin ?? margin);
          if (cond.continentalness) score *= this._conditionScore(climate.continentalness, cond.continentalness, cond.blendMargin ?? margin);
          const whereAst = this._normalizeScript(cond.whereSource ?? cond.where);
          if (whereAst) {
            const custom = this.runTerrainScript(whereAst, x, z, climate, this.noise);
            if (custom === false || custom <= 0) score = 0;
            else if (typeof custom === "number") score *= custom;
          } else if (typeof cond.where === "function") {
            const custom = cond.where(x, z, climate, this.noise);
            if (custom === false || custom <= 0) score = 0;
            else if (typeof custom === "number") score *= custom;
          }
        }
        if (score > 1e-4) {
          candidates.push({ name, config, score });
        }
      }
      candidates.sort((a, b) => b.score - a.score);
      return candidates;
    }
    _canBiomeExpandToMin(name, config, seedX, seedZ, minRadius) {
      if (minRadius <= 0) return true;
      const cond = config.conditions;
      if (!cond) return true;
      const margin = Math.max(0.08, cond.blendMargin ?? this.biomeBlend);
      const samples = 8;
      let validCount = 0;
      for (let i2 = 0; i2 < samples; i2++) {
        const angle = i2 / samples * Math.PI * 2;
        const px = seedX + Math.cos(angle) * minRadius;
        const pz = seedZ + Math.sin(angle) * minRadius;
        const climate = this.sampleClimate(px, pz);
        let ok = true;
        if (cond.temperature && this._conditionScore(climate.temperature, cond.temperature, margin) <= 0.15) ok = false;
        if (ok && cond.moisture && this._conditionScore(climate.moisture, cond.moisture, margin) <= 0.15) ok = false;
        if (ok && cond.continentalness && this._conditionScore(climate.continentalness, cond.continentalness, margin) <= 0.15) ok = false;
        const whereAst = this._normalizeScript(cond.whereSource ?? cond.where);
        if (ok && whereAst && this.runTerrainScript(whereAst, px, pz, climate, this.noise) === false) ok = false;
        else if (ok && typeof cond.where === "function" && cond.where(px, pz, climate, this.noise) === false) ok = false;
        if (ok) validCount++;
      }
      return validCount >= 6;
    }
    _getCellSeed(cellX, cellZ, baseCellSize) {
      const jx = this.noise.hash(cellX * 73 + 11, cellZ * 137 + 29);
      const jz = this.noise.hash(cellX * 193 + 53, cellZ * 97 + 71);
      return {
        seedX: (cellX + 0.2 + jx * 0.6) * baseCellSize,
        seedZ: (cellZ + 0.2 + jz * 0.6) * baseCellSize,
        sizeRoll: this.noise.hash(cellX * 311 + 7, cellZ * 257 + 19)
      };
    }
    _resolveBiomeCell(cellX, cellZ, baseCellSize) {
      const key2 = (cellX + 1048576) * 2097152 + (cellZ + 1048576);
      const cached = this._biomeCellCache.get(key2);
      if (cached) return cached;
      const globalScale = this.getEffectiveBiomeScale();
      const { seedX, seedZ, sizeRoll } = this._getCellSeed(cellX, cellZ, baseCellSize);
      const candidates = this._scoreBiomesAtPoint(seedX, seedZ);
      let chosen = null;
      for (const cand of candidates) {
        const effMin = (cand.config.minSize ?? 0) * globalScale;
        const effMax = Number.isFinite(cand.config.maxSize) ? cand.config.maxSize * globalScale : Infinity;
        if (effMin > effMax) continue;
        const minRadius = effMin * 0.5;
        const maxRadius = Number.isFinite(effMax) ? effMax * 0.5 : Infinity;
        if (!this._canBiomeExpandToMin(cand.name, cand.config, seedX, seedZ, minRadius)) {
          continue;
        }
        let availableRadius = maxRadius;
        let squeezedOut = false;
        if (minRadius > 0) {
          for (let dz = -1; dz <= 1 && !squeezedOut; dz++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dz === 0) continue;
              const nSeed = this._getCellSeed(cellX + dx, cellZ + dz, baseCellSize);
              const nTop = this._scoreBiomesAtPoint(nSeed.seedX, nSeed.seedZ)[0];
              if (!nTop || nTop.name === cand.name) continue;
              if (nTop.score > cand.score * 1.15) {
                const nMinRadius = (nTop.config.minSize ?? 0) * globalScale * 0.5;
                const dist = Math.hypot(seedX - nSeed.seedX, seedZ - nSeed.seedZ);
                const maxAllowed = dist - nMinRadius;
                if (maxAllowed < minRadius) {
                  squeezedOut = true;
                  break;
                }
                availableRadius = Math.min(availableRadius, maxAllowed);
              }
            }
          }
        }
        if (squeezedOut) continue;
        const rawDiameter = baseCellSize * (0.9 + sizeRoll * 0.5);
        const adjustedDiameter = Math.max(effMin, Math.min(rawDiameter, effMax, availableRadius * 2));
        if (adjustedDiameter + 1e-4 < effMin) continue;
        chosen = {
          seedX,
          seedZ,
          radius: adjustedDiameter * 0.5,
          name: cand.name,
          config: cand.config
        };
        break;
      }
      if (!chosen) {
        let fallbackName = this.landscape;
        let fallbackConfig = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };
        if ((fallbackConfig.minSize ?? 0) > 0) {
          for (const [name, config] of this.biomeRegistry.entries()) {
            if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;
            if ((config.minSize ?? 0) === 0) {
              fallbackName = name;
              fallbackConfig = config;
              break;
            }
          }
        }
        chosen = {
          seedX,
          seedZ,
          radius: baseCellSize * 0.75,
          name: fallbackName,
          config: fallbackConfig
        };
      }
      if (this._biomeCellCache.size > 2048) this._biomeCellCache.clear();
      this._biomeCellCache.set(key2, chosen);
      this._biomeCellCache.set(key2, chosen);
      return chosen;
    }
    _sampleHeightAt(x, z) {
      return this.getHeight(x, z);
    }
    _serializeWorkerConfig() {
      const builtInPresets = /* @__PURE__ */ new Set(["terrain", "mountains", "plains", "desert", "hills", "archipelago"]);
      const serializedBiomes = {};
      const customBiomeKeys = [];
      if (this.biomeRegistry instanceof Map) {
        for (const [key2, b] of this.biomeRegistry.entries()) {
          if (!builtInPresets.has(key2) || b.conditions || b.palette || b.heightFn || b.heightFnSource) {
            customBiomeKeys.push(key2);
          }
          serializedBiomes[key2] = {
            ...b,
            name: key2,
            heightFnSource: b.heightFnSource,
            conditions: b.conditions ? {
              ...b.conditions,
              whereSource: b.conditions.whereSource
            } : null,
            heightScale: b.heightScale ?? this.heightScale,
            octaves: b.octaves ?? this.octaves,
            scale: b.scale ?? this.scale,
            waterLevel: b.waterLevel ?? this.waterLevel,
            palette: b.palette,
            elevationThresholds: b.elevationThresholds
          };
        }
      }
      return {
        seed: this.seed,
        scale: this.scale,
        terrainScale: this.terrainScale,
        heightScale: this.heightScale,
        octaves: this.octaves,
        chunkSize: this.chunkSize,
        segmentSize: this.segmentSize,
        landscape: this.landscape,
        multiBiome: Boolean(this.multiBiome),
        biomeScale: this.biomeScale ?? 22e-4,
        biomeBlend: this.biomeBlend ?? 0.14,
        activeBiomes: this.activeBiomes || (customBiomeKeys.length > 0 ? customBiomeKeys : null),
        waterLevel: this.waterLevel,
        water: { enabled: this.water.enabled, level: this.water.level, color: this.water.color, depthColor: this.water.depthColor, depthRange: this.water.depthRange },
        noiseMode: this.noiseMode,
        domainWarp: this.domainWarp,
        terrace: this.terrace,
        smoothing: this.smoothing,
        flatAreaRemoval: this.flatAreaRemoval,
        macroBasin: this.macroBasin,
        palette: this.palette,
        elevationThresholds: this.elevationThresholds,
        spawnRules: typeof this.spawnRules === "function" ? null : this.spawnRules,
        spawnDensity: this.spawnDensity,
        spawnScale: this.spawnScale,
        spawnLocations: typeof this.spawnLocations === "function" ? null : this.spawnLocations,
        featureGeneratorSource: this.featureGeneratorSource || null,
        heightFnSource: this.heightFnSource || null,
        biomes: serializedBiomes
      };
    }
    setScale(scale) {
      this.scale = Number(scale);
      this.clearChunks();
      return this;
    }
    setTerrainScale(scale) {
      this.terrainScale = Math.max(0.01, Number(scale) || 1);
      this.clearChunks();
      return this;
    }
    setWorldScale(scale) {
      return this.setTerrainScale(scale);
    }
    setSmoothing(enabled) {
      this.smoothing = Boolean(enabled);
      this.clearChunks();
      return this;
    }
    setSmoothTerrain(enabled) {
      return this.setSmoothing(enabled);
    }
    setTerracing(options = true) {
      this.terrace = options;
      this.clearChunks();
      return this;
    }
    setTerrace(options = true) {
      return this.setTerracing(options);
    }
    setBiomeScale(scale) {
      this.biomeScale = Math.max(1e-5, Number(scale) || 22e-4);
      this.clearChunks();
      return this;
    }
    setHeightScale(heightScale) {
      this.heightScale = Number(heightScale);
      this.clearChunks();
      return this;
    }
    setLandscape(landscape) {
      this.landscape = landscape;
      this.clearChunks();
      this._disposeWaterMeshes();
      this._paletteCache = null;
      return this;
    }
    setBiome(landscape) {
      return this.setLandscape(landscape);
    }
    setMaterials(materials) {
      this.materials = materials || {};
      this.clearChunks();
      return this;
    }
    setBiomeMaterials(materials) {
      return this.setMaterials(materials);
    }
    setPalette(palette) {
      this.palette = palette || {};
      this._paletteCache = null;
      this.clearChunks();
      return this;
    }
    setElevationThresholds(thresholds) {
      this.elevationThresholds = thresholds || {};
      this.clearChunks();
      return this;
    }
    setWater(options = {}) {
      const prevEnabled = this.water.enabled;
      const prevLevel = this.getWaterLevel();
      this.water = { ...this.water, ...options };
      if (options.level != null) this.waterLevel = options.level;
      if (!this.water.enabled) {
        this._disposeWaterMeshes();
      } else {
        for (const mesh of this.waterMeshes.values()) {
          this._syncWaterMeshState(mesh);
        }
      }
      if (prevEnabled !== this.water.enabled || prevLevel !== this.getWaterLevel()) {
        this.clearChunks();
      }
      return this;
    }
    setSpawnRules(rules) {
      this.spawnRules = rules || null;
      this.clearChunks();
      return this;
    }
    setSpawns(rules) {
      return this.setSpawnRules(rules);
    }
    setSpawnDensity(type, density) {
      this.spawnDensity[type] = Math.max(0, Math.min(1, Number(density) || 0));
      this.clearChunks();
      return this;
    }
    setSpawnScale(scale) {
      this.spawnScale = Math.max(0.01, Number(scale) || 1);
      this.clearChunks();
      return this;
    }
    setFeatureScale(scale) {
      return this.setSpawnScale(scale);
    }
    setSpawnLocations(locations) {
      this.spawnLocations = locations || null;
      this.clearChunks();
      return this;
    }
    setSpawnWhere(locations) {
      return this.setSpawnLocations(locations);
    }
    setFeatureGenerator(generator) {
      this.featureGenerator = generator || null;
      this.clearChunks();
      return this;
    }
    setLODOptions(options = {}) {
      this.lodDistances = options.distances ?? this.lodDistances;
      this.lodSegments = options.levels ?? options.segments ?? this.lodSegments;
      this.lodLevels = this.lodSegments;
      if ((options.levels != null || options.segments != null) && options.distances == null) {
        this.lodDistances = this._defaultLODDistances(this.lodLevels.length);
      }
      this.clearChunks();
      return this;
    }
    getEffectiveBiomeScale() {
      return this.terrainScale * this.biomeSizeScale;
    }
    setBiomeSizeScale(scale) {
      this.biomeSizeScale = Math.max(0.01, Number(scale) || 1);
      this.clearChunks();
      return this;
    }
    clearChunks() {
      if (this._biomeCellCache) this._biomeCellCache.clear();
      for (var chunk of this.chunks.values()) {
        this._disposeChunkFeatures(chunk);
        if (chunk.mesh) {
          this._removeEngineObject(this.gameLib, chunk.mesh);
          chunk.mesh.dispose();
        }
      }
      this.chunks.clear();
      this.streamedChunks.clear();
      return this;
    }
    _disposeWaterMeshes() {
      for (var [gameLib, mesh] of this.waterMeshes.entries()) {
        if (gameLib && typeof gameLib.removeObject === "function") {
          gameLib.removeObject(mesh);
        }
        if (mesh && typeof mesh.dispose === "function") {
          mesh.dispose();
        }
      }
      this.waterMeshes.clear();
    }
    _syncWaterMeshState(mesh) {
      if (!mesh || mesh._disposed) return;
      const mat = mesh.material;
      const color = this._getWaterColor();
      const alpha = color[3] ?? 0.85;
      const rgba = [color[0] ?? 0.08, color[1] ?? 0.26, color[2] ?? 0.42, alpha];
      if (mat) {
        mat.setColor(rgba);
        if (this.water.roughness != null) mat.setRoughness(this.water.roughness);
        if (this.water.metallic != null) mat.setMetallic(this.water.metallic);
        if (this.water.emissive != null) mat.setEmissive(this.water.emissive);
        if (this.water.specular != null) mat.setSpecular(this.water.specular, this.water.shininess ?? 48);
      }
      mesh.transform.position.y = this.getWaterLevel() + 0.03;
      const webgl = mesh._gl;
      if (webgl && mesh.buffers?.color && mesh.geometry?.positions && mat?.getVertexColors) {
        const vertexColors = mat.getVertexColors(mesh.geometry);
        webgl.bindBuffer(webgl.ARRAY_BUFFER, mesh.buffers.color);
        webgl.bufferData(webgl.ARRAY_BUFFER, vertexColors, webgl.STATIC_DRAW);
      }
    }
    getLODLevel(distance) {
      for (var level = 0; level < this.lodDistances.length; level++) {
        if (distance <= this.lodDistances[level]) return level;
      }
      return this.lodDistances.length;
    }
    _defaultLODDistances(levelCount) {
      return Array.from({ length: Math.max(0, levelCount - 1) }, (_, index) => this.chunkSize * 1.5 * (index + 1));
    }
    getLODForPosition(x, z) {
      var centerChunkX = Math.floor(x / this.chunkSize), centerChunkZ = Math.floor(z / this.chunkSize);
      var dx = x - (centerChunkX + 0.5) * this.chunkSize;
      var dz = z - (centerChunkZ + 0.5) * this.chunkSize;
      return this.getLODLevel(Math.sqrt(dx * dx + dz * dz));
    }
    getWaterLevel() {
      return this.water.level ?? this.waterLevel ?? this.biomeRegistry.get(this.landscape)?.waterLevel ?? -1.5;
    }
    _getWaterMaterial(gameLib) {
      let mat = this.waterMaterials.get(gameLib);
      if (!mat) {
        mat = new Material(gameLib);
        this.waterMaterials.set(gameLib, mat);
      }
      return mat;
    }
    _getBiomePalette() {
      if (this._paletteCache?.landscape === this.landscape && this._paletteCache.base === this.palette) return this._paletteCache.value;
      var biomePalette = this.biomeRegistry.get(this.landscape)?.palette || {};
      var palette = { ...this.palette, ...biomePalette };
      var waterColor = this.biomeRegistry.get(this.landscape)?.waterColor;
      if (waterColor && biomePalette.water == null) palette.water = waterColor;
      this._paletteCache = { landscape: this.landscape, base: this.palette, value: palette };
      return palette;
    }
    _getWaterColor() {
      var biome = this.biomeRegistry.get(this.landscape);
      return biome?.waterColor || biome?.palette?.water || this.water.color || DEFAULT_PALETTE.water;
    }
    _slopeToDegrees(value) {
      var slope = Number(value);
      return Math.abs(slope) <= Math.PI / 2 ? slope * 180 / Math.PI : slope;
    }
    _sampleFbm(x, z, octaves = this.octaves) {
      if (typeof this.noise.fbm2D === "function") return this.noise.fbm2D(x, z, octaves);
      return this.noise.fbm(x, z, octaves);
    }
    _smoothstep(a, b, value) {
      var t = Math.max(0, Math.min(1, (value - a) / (b - a || 1)));
      return t * t * (3 - 2 * t);
    }
    _evaluateBiomeHeight(biomeName, biomeConfig, x, z) {
      const minH = (biomeConfig?.minHeight ?? this.minHeight) * this.terrainScale;
      const maxH = (biomeConfig?.maxHeight ?? this.maxHeight) * this.terrainScale;
      const clampHeight = (v) => Math.max(minH, Math.min(maxH, v));
      const heightAst = this._normalizeScript(biomeConfig?.heightFnSource ?? biomeConfig?.heightFn ?? this.heightFnSource);
      if (heightAst || typeof biomeConfig?.heightFn === "function") {
        const args = [
          x / this.terrainScale,
          z / this.terrainScale,
          this.noise,
          biomeConfig?.heightScale ?? this.heightScale,
          biomeConfig?.octaves ?? this.octaves
        ];
        const customHeight = heightAst ? this.runTerrainScript(heightAst, ...args) : biomeConfig.heightFn(...args);
        if (!Number.isFinite(customHeight)) {
          throw new GameLibError(`Biome "${biomeName}" heightFn must return a finite number.`);
        }
        let height2 = customHeight * this.terrainScale;
        const terrace2 = biomeConfig?.terrace ?? (this.terrace || this.noiseMode === "terraced" || this.noiseMode === "terrace");
        if (terrace2) {
          const terraceOptions = typeof terrace2 === "object" ? terrace2 : {};
          const step = Math.max(1e-3, terraceOptions.step ?? (biomeConfig?.heightScale ?? this.heightScale) * this.terrainScale / 8);
          const amount = Math.max(0, Math.min(1, terraceOptions.strength ?? 1));
          height2 += (Math.round(height2 / step) * step - height2) * amount;
        }
        if (this.flatAreaRemoval) {
          const detailScale = Math.max(Math.abs(biomeConfig?.heightScale ?? this.heightScale) * this.terrainScale * 0.012, 0.01);
          height2 += (this._sampleFbm(x / this.terrainScale * this.scale * 5.5 + 181.1, z / this.terrainScale * this.scale * 5.5 + 337.7, 3) - 0.5) * detailScale * 2;
        }
        return clampHeight(height2);
      }
      const scale = (biomeConfig?.scale ?? this.scale) / this.terrainScale;
      const baseHeightScale = biomeConfig?.heightScale ?? this.heightScale;
      const heightScale = baseHeightScale * this.terrainScale;
      let sampleX = x * scale, sampleZ = z * scale;
      const warp = biomeConfig?.domainWarp ?? this.domainWarp;
      if (warp && warp.enabled !== false) {
        const warpOptions = typeof warp === "number" ? { amplitude: warp } : warp;
        const amplitude = warpOptions.amplitude ?? warpOptions.strength ?? 1;
        const frequency = warpOptions.frequency ?? 0.5;
        sampleX += (this._sampleFbm(x * frequency + 31.7, z * frequency + 17.3) - 0.5) * amplitude;
        sampleZ += (this._sampleFbm(x * frequency + 73.1, z * frequency + 43.9) - 0.5) * amplitude;
      }
      const mode = biomeConfig?.noiseMode ?? this.noiseMode;
      let broad = mode === "ridged" && typeof this.noise.ridged2D === "function" ? this.noise.ridged2D(sampleX, sampleZ, this.octaves) : this._sampleFbm(sampleX, sampleZ);
      if (this.smoothing) {
        const neighborOffset = 0.18;
        const xNeighbor = this._sampleFbm(sampleX - neighborOffset, sampleZ, this.octaves);
        const zNeighbor = this._sampleFbm(sampleX, sampleZ - neighborOffset, this.octaves);
        broad = broad * 0.5 + xNeighbor * 0.25 + zNeighbor * 0.25;
      }
      const ridgeMix = Math.max(0, Math.min(1, Number(biomeConfig?.ridgeMix ?? this.ridgeMix ?? 0)));
      const heightShape = HEIGHT_SHAPES[biomeConfig?.heightShape] || HEIGHT_SHAPES.terrain;
      let height;
      if (ridgeMix > 0) {
        const ridgeRaw = 1 - Math.abs(this._sampleFbm(sampleX * 1.4 + 19.1, sampleZ * 1.4 + 47.3, Math.max(1, this.octaves - 1)) * 2 - 1);
        const mixed = heightShape(broad) * (1 - ridgeMix) + (Math.pow(Math.max(0, ridgeRaw), 1.8) * 2 - 0.7) * ridgeMix;
        height = mixed * heightScale;
      } else {
        height = heightShape(broad) * heightScale;
      }
      height += (biomeConfig?.offsetY ?? this.offsetY) * this.terrainScale;
      const basin = biomeConfig?.macroBasin ?? (this.macroBasin || mode === "archipelago");
      if (basin) {
        const basinOptions = typeof basin === "object" ? basin : {};
        const frequency = basinOptions.frequency ?? scale * 0.2;
        const threshold = basinOptions.threshold ?? 0.38;
        const falloff = basinOptions.falloff ?? 0.2;
        const mask = this._smoothstep(threshold - falloff, threshold + falloff, this._sampleFbm(x * frequency + 97.3, z * frequency + 59.1, 3));
        const seaLevel = basinOptions.seaLevel ?? this.getWaterLevel() - Math.max(1, Math.abs(heightScale) * 0.2);
        height = seaLevel + (height - seaLevel) * mask;
      }
      const terrace = biomeConfig?.terrace ?? (this.terrace || mode === "terraced" || mode === "terrace");
      if (terrace) {
        const terraceOptions = typeof terrace === "object" ? terrace : {};
        const step = Math.max(1e-3, terraceOptions.step ?? heightScale / 8);
        const amount = Math.max(0, Math.min(1, terraceOptions.strength ?? 1));
        const quantized = Math.round(height / step) * step;
        height += (quantized - height) * amount;
      }
      if (this.flatAreaRemoval) {
        const detailScale = Math.max(heightScale * 0.012, 0.01);
        const detail = (this._sampleFbm(x * scale * 5.5 + 181.1, z * scale * 5.5 + 337.7, 3) - 0.5) * detailScale * 2;
        height += detail;
      }
      const islandRadius = (biomeConfig?.islandRadius ?? this.islandRadius) * this.terrainScale;
      if (islandRadius > 0) {
        const dist = Math.hypot(x, z);
        const mask = Math.max(0, Math.min(1, 1 - dist / islandRadius));
        const smooth = mask * mask * (3 - 2 * mask);
        const seaFloor = this.getWaterLevel() - 4 * this.terrainScale;
        height = seaFloor + (height - seaFloor) * smooth;
      }
      return clampHeight(height);
    }
    getHeight(x, z) {
      if (!this.multiBiome) {
        return this._evaluateBiomeHeight(this.landscape, this.biomeRegistry.get(this.landscape), x, z);
      }
      const weights = this.getBiomeWeights(x, z);
      let blendedHeight = 0;
      for (const entry of weights) {
        blendedHeight += this._evaluateBiomeHeight(entry.name, entry.config, x, z) * entry.weight;
      }
      return blendedHeight;
    }
    getBiomeThresholds() {
      return {
        water: this.elevationThresholds.water ?? this.getWaterLevel(),
        sand: this.elevationThresholds.sand ?? 0,
        rock: this.elevationThresholds.rock ?? this.heightScale * 0.42,
        snow: this.elevationThresholds.snow ?? this.heightScale * 0.65
      };
    }
    getBiome(x, z) {
      var height = this.getHeight(x, z);
      var thresholds = this.getBiomeThresholds();
      if (height < thresholds.water) return "water";
      if (height < thresholds.sand) return "sand";
      if (height > thresholds.snow) return "snow";
      if (height > thresholds.rock) return "rock";
      return "grass";
    }
    getMaterial(biome) {
      return this.materials && this.materials[biome] != null ? this.materials[biome] : null;
    }
    getBiomeMaterial(biome) {
      return this.getMaterial(biome);
    }
    getSurfaceNormal(x, z, spacing = this.chunkSize / this.segmentSize) {
      var left = this.getHeight(x - spacing, z), right = this.getHeight(x + spacing, z);
      var back = this.getHeight(x, z - spacing), front = this.getHeight(x, z + spacing);
      var nx = left - right, ny = 2 * spacing, nz = back - front;
      var length = Math.hypot(nx, ny, nz) || 1;
      return [nx / length, ny / length, nz / length];
    }
    getSlopeAngle(x, z) {
      return Math.acos(Math.max(-1, Math.min(1, this.getSurfaceNormal(x, z)[1]))) * 180 / Math.PI;
    }
    _locationAllows(x, z) {
      if (!this.spawnLocations) return true;
      if (typeof this.spawnLocations === "function") return this.spawnLocations(x, z) !== false;
      if (Array.isArray(this.spawnLocations)) return this.spawnLocations.some((location2) => {
        if (typeof location2 === "function") return location2(x, z);
        var dx = x - (location2.x ?? 0), dz = z - (location2.z ?? location2.y ?? 0);
        var radius = location2.radius ?? 0;
        return dx * dx + dz * dz <= radius * radius;
      });
      var location = this.spawnLocations;
      if (location.xMin != null && x < location.xMin) return false;
      if (location.xMax != null && x > location.xMax) return false;
      if (location.zMin != null && z < location.zMin) return false;
      if (location.yMin != null && z < location.yMin) return false;
      if (location.zMax != null && z > location.zMax) return false;
      if (location.yMax != null && z > location.yMax) return false;
      return true;
    }
    _spawnAllows(biome, x, z, slope = 0) {
      if (!this._locationAllows(x, z)) return false;
      if (!this.spawnRules || Array.isArray(this.spawnRules)) return true;
      if (typeof this.spawnRules === "function") return this.spawnRules(biome, x, z, slope) !== false;
      var rule = this.spawnRules[biome] ?? this.spawnRules.types?.[biome] ?? this.spawnRules;
      if (rule === false) return false;
      if (rule == null) return true;
      if (typeof rule === "number") return this.noise.hash(Math.floor(x), Math.floor(z)) < rule;
      if (typeof rule === "object") {
        if (rule.enabled === false) return false;
        if (rule.probability != null && this.noise.hash(Math.floor(x), Math.floor(z)) >= rule.probability) return false;
        if (rule.minSlope != null && slope < rule.minSlope) return false;
        if (rule.maxSlope != null && slope > rule.maxSlope) return false;
        if (typeof rule.where === "function" && rule.where(x, z, slope) === false) return false;
      }
      return true;
    }
    _customSpawnRules() {
      var biomeRules = this.biomeRegistry.get(this.landscape)?.spawns;
      var globalRules = Array.isArray(this.spawnRules) ? this.spawnRules : this.spawnRules?.rules;
      if (Array.isArray(biomeRules) && Array.isArray(globalRules)) return [...biomeRules, ...globalRules];
      if (Array.isArray(biomeRules)) return biomeRules;
      if (Array.isArray(globalRules)) return globalRules;
      return null;
    }
    _colorForSingleBiome(biomeConfig, elevationBand, height, normal, x, z) {
      const palette = { ...DEFAULT_PALETTE, ...this.palette, ...biomeConfig?.palette || {} };
      const color = palette[elevationBand] || DEFAULT_PALETTE[elevationBand] || DEFAULT_PALETTE.grass;
      const result = [color[0] ?? 1, color[1] ?? 1, color[2] ?? 1, color[3] ?? 1];
      const slope = Math.acos(Math.max(-1, Math.min(1, normal[1]))) * 180 / Math.PI;
      const rockStart = biomeConfig?.slopeRockThreshold != null ? this._slopeToDegrees(biomeConfig.slopeRockThreshold) : this._slopeToDegrees(palette.slopeRockStart ?? 35);
      const rockEnd = this._slopeToDegrees(palette.slopeRockEnd ?? (biomeConfig?.slopeRockThreshold != null ? biomeConfig.slopeRockThreshold + 0.35 : 55));
      if (slope > rockStart) {
        const rock = palette.rock || DEFAULT_PALETTE.rock;
        const blend = this._smoothstep(rockStart, rockEnd, slope);
        for (let c = 0; c < 3; c++) result[c] += (rock[c] - result[c]) * blend;
      }
      return result;
    }
    _featureColor(elevationBand, height, normal, x, z) {
      let result = [0, 0, 0, 1];
      if (!this.multiBiome) {
        result = this._colorForSingleBiome(this.biomeRegistry.get(this.landscape), elevationBand, height, normal, x, z);
      } else {
        const weights = this.getBiomeWeights(x, z);
        for (const entry of weights) {
          const thresholds = entry.config?.elevationThresholds || this.elevationThresholds || {};
          const wl = entry.config?.waterLevel ?? this.getWaterLevel();
          const sandT = thresholds.sand ?? 0;
          const rockT = thresholds.rock ?? this.heightScale * 0.42;
          const snowT = thresholds.snow ?? this.heightScale * 0.65;
          let band = "grass";
          if (height < wl) band = "water";
          else if (height < sandT) band = "sand";
          else if (height > snowT) band = "snow";
          else if (height > rockT) band = "rock";
          const col = this._colorForSingleBiome(entry.config, band, height, normal, x, z);
          result[0] += col[0] * entry.weight;
          result[1] += col[1] * entry.weight;
          result[2] += col[2] * entry.weight;
        }
      }
      if (this.water.enabled && height < this.getWaterLevel()) {
        const depthColor = this.water.depthColor || [0.025, 0.12, 0.2, 1];
        const depthRange = Math.max(1e-3, this.water.depthRange ?? Math.abs(this.heightScale) * 0.25);
        const blend = this._smoothstep(this.waterLevel, this.waterLevel - depthRange, height);
        for (let c = 0; c < 3; c++) result[c] += (depthColor[c] - result[c]) * blend;
      }
      const variation = 0.96 + this.noise.hash(Math.floor(x * 13.7), Math.floor(z * 13.7)) * 0.08;
      for (let c = 0; c < 3; c++) result[c] *= variation;
      return result;
    }
    _getSegments(level) {
      return Math.max(1, Math.floor(this.lodSegments[level] ?? this.segmentSize / Math.pow(2, level)));
    }
    _stitchEdgesFromNeighbors(chunkX, chunkZ, level) {
      var edges = {}, edgeSegments = {};
      for (var [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {
        var neighbor = this.chunks.get(chunkX + dx + ":" + (chunkZ + dz));
        if (neighbor && neighbor.lodLevel > level) {
          edges[name] = true;
          edgeSegments[name] = neighbor.segments;
        }
      }
      return { edges, edgeSegments };
    }
    generateChunk(chunkX = 0, chunkZ = 0, lodLevel = 0, stitching = null) {
      var key2 = chunkX + ":" + chunkZ;
      var level = Math.max(0, Math.floor(lodLevel));
      var segments = this._getSegments(level);
      var neighborStitch = stitching || this._stitchEdgesFromNeighbors(chunkX, chunkZ, level);
      var stitchEdges = neighborStitch.stitchEdges || neighborStitch.edges || {};
      var edgeSegments = neighborStitch.edgeSegments || {};
      var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);
      var cached = this.chunks.get(key2);
      if (cached?.mesh) cached.mesh.dispose();
      var positions = [], normals = [], uv = [], indices = [], colors = [];
      var originX = chunkX * this.chunkSize, originZ = chunkZ * this.chunkSize;
      var spacing = this.chunkSize / segments;
      for (var z = 0; z <= segments; z++) {
        for (var x = 0; x <= segments; x++) {
          var worldX = originX + x / segments * this.chunkSize;
          var worldZ = originZ + z / segments * this.chunkSize;
          if (z === 0 && stitchEdges.north) {
            var edgeSpacingX = this.chunkSize / Math.max(1, edgeSegments.north || segments);
            worldX = Math.round(worldX / edgeSpacingX) * edgeSpacingX;
          } else if (z === segments && stitchEdges.south) {
            var edgeSpacingX = this.chunkSize / Math.max(1, edgeSegments.south || segments);
            worldX = Math.round(worldX / edgeSpacingX) * edgeSpacingX;
          }
          if (x === 0 && stitchEdges.west) {
            var edgeSpacingZ = this.chunkSize / Math.max(1, edgeSegments.west || segments);
            worldZ = Math.round(worldZ / edgeSpacingZ) * edgeSpacingZ;
          } else if (x === segments && stitchEdges.east) {
            var edgeSpacingZ = this.chunkSize / Math.max(1, edgeSegments.east || segments);
            worldZ = Math.round(worldZ / edgeSpacingZ) * edgeSpacingZ;
          }
          var y = this.getHeight(worldX, worldZ);
          positions.push(worldX, y, worldZ);
          uv.push(x / segments, z / segments);
          var normal = this.getSurfaceNormal(worldX, worldZ, spacing);
          normals.push(normal[0], normal[1], normal[2]);
          var color = this._featureColor(this.getBiome(worldX, worldZ), y, normal, worldX, worldZ);
          colors.push(color[0], color[1], color[2], color[3]);
        }
      }
      var row = segments + 1;
      for (var z = 0; z < segments; z++) for (var x = 0; x < segments; x++) {
        var i2 = z * row + x;
        indices.push(i2, i2 + row, i2 + 1, i2 + 1, i2 + row, i2 + row + 1);
      }
      var features = [];
      var customRules = this._customSpawnRules();
      var step = Math.max(1, Math.round(4 / this.spawnScale));
      for (var fz = 0; fz < segments; fz += step) for (var fx = 0; fx < segments; fx += step) {
        var worldX = originX + fx / segments * this.chunkSize;
        var worldZ = originZ + fz / segments * this.chunkSize;
        var ix = Math.floor(worldX), iz = Math.floor(worldZ);
        var dominant = this.getDominantBiome(worldX, worldZ);
        var regionalBiome = dominant.name;
        var elevationBand = this.getBiome(worldX, worldZ);
        var biomeSpawns = Array.isArray(dominant.config?.spawns) ? dominant.config.spawns : null;
        var activeRules = biomeSpawns || customRules;
        var y = this.getHeight(worldX, worldZ);
        var biome = elevationBand;
        var slope = this.getSlopeAngle(worldX, worldZ);
        var feature = this.featureGenerator ? this.featureGenerator(this, worldX, y, worldZ, regionalBiome) : null;
        if (feature && this._spawnAllows(feature.biome || regionalBiome, worldX, worldZ, slope)) {
          features.push({ ...feature, x: feature.x ?? worldX, y: feature.y ?? y, z: feature.z ?? worldZ, biome: regionalBiome, band: elevationBand, slope });
        } else if (activeRules && activeRules.length > 0) {
          for (var rule of activeRules) {
            if (!rule || rule.enabled === false) continue;
            var ruleBiomes = rule.biomes || (rule.biome != null ? [rule.biome] : null);
            if (ruleBiomes && !ruleBiomes.includes(elevationBand) && !ruleBiomes.includes(regionalBiome)) continue;
            if (rule.minHeight != null && y < rule.minHeight) continue;
            if (rule.maxHeight != null && y > rule.maxHeight) continue;
            if (rule.minSlope != null && slope < this._slopeToDegrees(rule.minSlope)) continue;
            if (rule.maxSlope != null && slope > this._slopeToDegrees(rule.maxSlope)) continue;
            if (typeof rule.where === "function" && rule.where(worldX, y, worldZ, regionalBiome, slope) === false) continue;
            var type = rule.type || "prop";
            var probability = Math.max(0, Math.min(1, (rule.probability ?? rule.density ?? 1) * (this.spawnDensity[type] ?? 1)));
            if (this.noise.hash(ix + type.length * 17, iz + type.length * 31) < probability) {
              features.push({ type, x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
            }
          }
        } else if (!feature && dominant.config?.propDensity > 0 && this._spawnAllows(regionalBiome, worldX, worldZ, slope)) {
          var propType = dominant.config.propStyle || "tree";
          var density = Math.max(0, Math.min(1, dominant.config.propDensity * (this.spawnDensity[propType] ?? 1)));
          if (y > this.getWaterLevel() && slope < 55 && this.noise.hash(ix + 19, iz + 47) < density * 0.25) {
            features.push({ type: propType, x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
          }
        } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "grass" && this.noise.hash(ix, iz) > 0.985) {
          features.push({ type: "tree", x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
        } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "water" && this.noise.hash(ix + 17, iz + 31) > 0.994) {
          features.push({ type: "river", x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });
        }
      }
      var featureBatches = {};
      for (var feature of features) (featureBatches[feature.type] ||= []).push(feature);
      var chunk = {
        key: key2,
        chunkX,
        chunkZ,
        originX,
        originZ,
        lodLevel: level,
        segments,
        stitchEdges,
        edgeSegments,
        stitchSignature,
        positions,
        normals,
        uv,
        colors,
        indices,
        features,
        featureBatches,
        geometry: { positions, normals, uv, colors, indices }
      };
      this.chunks.set(key2, chunk);
      return chunk;
    }
    generate(chunkX = 0, chunkZ = 0, lodLevel = 0) {
      return this.generateChunk(chunkX, chunkZ, lodLevel).geometry;
    }
    generateGrid(chunkX = 0, chunkZ = 0, lodLevel = 0) {
      return this.generateChunk(chunkX, chunkZ, lodLevel).geometry;
    }
    generateChunkMesh(gameLib, scene, chunkX = 0, chunkZ = 0, options = {}) {
      options ||= {};
      if (options && typeof options.ensureProgram === "function") options = { material: options };
      if (!gameLib || typeof gameLib.addObject !== "function") {
        throw new GameLibError("ProceduralTerrain.generateChunkMesh requires a GameLib instance.");
      }
      this.gameLib = gameLib;
      var material = options.material || this.getMaterial(this.getBiome((chunkX + 0.5) * this.chunkSize, (chunkZ + 0.5) * this.chunkSize));
      if (material && typeof material.ensureProgram !== "function") {
        if (options.material) throw new GameLibError("ProceduralTerrain.generateChunkMesh options.material must be a Material.");
        material = null;
      }
      if (!material) material = this._getDefaultMaterial(gameLib);
      var lodLevel = options.lodLevel ?? 0;
      var key2 = chunkX + ":" + chunkZ;
      var cached = this.chunks.get(key2);
      var prevMesh = cached && cached.mesh || this.streamedChunks.get(key2)?.mesh || null;
      var stitching = options.stitchEdges || options.edges ? options : cached && cached.lodLevel === Math.max(0, Math.floor(lodLevel)) ? { stitchEdges: cached.stitchEdges, edgeSegments: cached.edgeSegments } : null;
      var level = Math.max(0, Math.floor(lodLevel));
      var chunk = cached && cached.lodLevel === level && !options.forceRebuild ? cached : this.generateChunk(chunkX, chunkZ, level, stitching);
      if (prevMesh && prevMesh !== chunk.mesh) {
        this._removeEngineObject(gameLib, prevMesh);
        if (typeof prevMesh.dispose === "function") prevMesh.dispose();
      }
      if (cached && cached !== chunk) {
        this._disposeChunkFeatures(cached, gameLib);
      }
      if (chunk.mesh && chunk.mesh !== prevMesh && !chunk.mesh._disposed) {
        this._removeEngineObject(gameLib, chunk.mesh);
        if (typeof chunk.mesh.dispose === "function") chunk.mesh.dispose();
      }
      var mesh = new Mesh(gameLib, scene, chunk.geometry, material);
      mesh.terrainChunk = chunk;
      mesh.onDispose = () => {
        if (chunk.mesh === mesh) chunk.mesh = null;
        var s = this.streamedChunks.get(key2);
        if (s && s.mesh === mesh) s.mesh = null;
      };
      gameLib.addObject(mesh);
      chunk.mesh = mesh;
      var streamed = this.streamedChunks.get(key2);
      if (streamed) streamed.mesh = mesh;
      if (this.water.enabled) this.createWaterMesh(gameLib, scene, options.waterMaterial);
      return mesh;
    }
    createFeatureMeshes(gameLib, scene, chunk, prototypes) {
      if (!gameLib || typeof gameLib.addObject !== "function") {
        throw new GameLibError("ProceduralTerrain.createFeatureMeshes requires a GameLib instance.");
      }
      this._disposeChunkFeatures(chunk, gameLib);
      var meshes = [];
      for (var [type, features] of Object.entries(chunk.featureBatches || {})) {
        var prototype = prototypes[type];
        if (!prototype) continue;
        var template = prototype.geometry;
        if (!template || !template.positions || !template.normals || !template.indices || typeof prototype.material?.ensureProgram !== "function") {
          throw new GameLibError(`Feature prototype "${type}" requires positions, normals, indices, and a material.`);
        }
        var positions = [], normals = [], uv = [], colors = [], indices = [];
        var hasColors = Boolean(template.colors);
        for (var feature of features) {
          var vertexOffset = positions.length / 3;
          var fs = Number.isFinite(feature.scale) ? feature.scale : 1;
          var featurePosition = [feature.x || 0, feature.y || 0, feature.z || 0];
          for (var i2 = 0; i2 < template.positions.length; i2 += 3) {
            positions.push(
              template.positions[i2] * fs + featurePosition[0],
              template.positions[i2 + 1] * fs + featurePosition[1],
              template.positions[i2 + 2] * fs + featurePosition[2]
            );
          }
          normals.push(...template.normals);
          if (template.uv) uv.push(...template.uv);
          else for (var i2 = 0; i2 < template.positions.length / 3; i2++) uv.push(0, 0);
          if (template.colors) colors.push(...template.colors);
          else if (hasColors) for (var i2 = 0; i2 < template.positions.length / 3; i2++) colors.push(1, 1, 1, 1);
          for (var index of template.indices) indices.push(index + vertexOffset);
        }
        if (positions.length / 3 > 65535) throw new GameLibError(`Feature batch "${type}" exceeds the 16-bit mesh index limit.`);
        var geometry = { positions, normals, uv, indices };
        if (hasColors) geometry.colors = colors;
        var mesh = new Mesh(gameLib, scene, geometry, prototype.material);
        gameLib.addObject(mesh);
        meshes.push(mesh);
      }
      chunk.featureMeshes = meshes;
      return meshes;
    }
    createChunkMesh(gameLib, scene, chunkX = 0, chunkZ = 0, material, lodLevel = 0) {
      return this.generateChunkMesh(gameLib, scene, chunkX, chunkZ, { material, lodLevel });
    }
    _getDefaultMaterial(gameLib) {
      var material = this.defaultMaterials.get(gameLib);
      if (!material) {
        material = new Material(gameLib);
        this.defaultMaterials.set(gameLib, material);
      }
      return material;
    }
    createWaterMesh(gameLib, scene, material = null) {
      if (!this.water.enabled) return null;
      if (!gameLib || typeof gameLib.addObject !== "function") {
        throw new GameLibError("ProceduralTerrain.createWaterMesh requires a GameLib instance.");
      }
      const existing = this.waterMeshes.get(gameLib);
      if (existing && !existing._disposed && existing.scene === scene) {
        existing.transform.position.y = this.getWaterLevel() + 0.03;
        this._removeEngineObject(gameLib, existing);
        gameLib.addObject(existing);
        return existing;
      }
      if (existing && !existing._disposed) {
        gameLib.removeObject?.(existing);
        existing.dispose();
      }
      const waterMaterial = material || this.water.material || this._getWaterMaterial(gameLib);
      if (typeof waterMaterial.ensureProgram !== "function") {
        throw new GameLibError("ProceduralTerrain.createWaterMesh requires a Material.");
      }
      const size = Math.max(1, this.water.size ?? this.chunkSize * 20);
      const segs = 64;
      const positions = [], normals = [], uv = [], indices = [];
      for (let gz = 0; gz <= segs; gz++) {
        for (let gx = 0; gx <= segs; gx++) {
          const u = gx / segs;
          const v = gz / segs;
          positions.push((u - 0.5) * size, 0, (v - 0.5) * size);
          normals.push(0, 1, 0);
          uv.push(u, v);
        }
      }
      const row = segs + 1;
      for (let gz = 0; gz < segs; gz++) {
        for (let gx = 0; gx < segs; gx++) {
          const i2 = gz * row + gx;
          indices.push(i2, i2 + row, i2 + 1, i2 + 1, i2 + row, i2 + row + 1);
        }
      }
      const mesh = new Mesh(gameLib, scene, { positions, normals, uv, indices }, waterMaterial);
      this._syncWaterMeshState(mesh);
      mesh.update = (camera) => {
        if (camera?.transform?.position) {
          const snap = Math.max(8, this.chunkSize / 4);
          mesh.transform.position.x = Math.round(camera.transform.position.x / snap) * snap;
          mesh.transform.position.z = Math.round(camera.transform.position.z / snap) * snap;
        }
      };
      mesh.onDispose = () => {
        if (this.waterMeshes.get(gameLib) === mesh) this.waterMeshes.delete(gameLib);
      };
      gameLib.addObject(mesh);
      this.waterMeshes.set(gameLib, mesh);
      return mesh;
    }
    updateChunks(centerX, centerZ, radius = 1) {
      var centerChunkX = Math.floor(centerX / this.chunkSize), centerChunkZ = Math.floor(centerZ / this.chunkSize);
      var desired = /* @__PURE__ */ new Map();
      for (var z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) {
        for (var x = centerChunkX - radius; x <= centerChunkX + radius; x++) {
          var chunkCenterX = (x + 0.5) * this.chunkSize, chunkCenterZ = (z + 0.5) * this.chunkSize;
          var level = this.getLODLevel(Math.hypot(centerX - chunkCenterX, centerZ - chunkCenterZ));
          desired.set(x + ":" + z, { x, z, level });
        }
      }
      var changed = true;
      while (changed) {
        changed = false;
        for (var entry of desired.values()) {
          for (var [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            var neighbor = desired.get(entry.x + dx + ":" + (entry.z + dz));
            if (!neighbor) continue;
            if (entry.level > neighbor.level + 1) {
              entry.level = neighbor.level + 1;
              changed = true;
            }
            if (neighbor.level > entry.level + 1) {
              neighbor.level = entry.level + 1;
              changed = true;
            }
          }
        }
      }
      var chunks = [];
      for (var entry of desired.values()) {
        var key2 = entry.x + ":" + entry.z;
        var stitchEdges = {}, edgeSegments = {};
        for (var [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {
          var neighbor = desired.get(entry.x + dx + ":" + (entry.z + dz));
          if (neighbor && neighbor.level > entry.level) {
            stitchEdges[name] = true;
            edgeSegments[name] = this._getSegments(neighbor.level);
          }
        }
        var level = Math.max(0, Math.floor(entry.level));
        var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);
        var cached = this.chunks.get(key2);
        if (cached && cached.lodLevel === level && cached.stitchSignature === stitchSignature) {
          chunks.push(cached);
        } else {
          chunks.push(this.generateChunk(entry.x, entry.z, level, { stitchEdges, edgeSegments }));
        }
      }
      return chunks;
    }
    stream(gameLib, scene, position, radius = 1) {
      var cameraPosition = position?.transform?.position || position?.position || position;
      var x = cameraPosition && Number(cameraPosition.x), z = cameraPosition && Number(cameraPosition.z);
      if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibError("ProceduralTerrain.stream requires a GameLib instance.");
      if (!Number.isFinite(x) || !Number.isFinite(z)) throw new GameLibError("ProceduralTerrain.stream position must contain finite x and z values.");
      if (!Number.isInteger(radius) || radius < 0) throw new GameLibError("ProceduralTerrain.stream radius must be a non-negative integer.");
      var chunks = this.updateChunks(x, z, radius);
      var activeKeys = new Set(chunks.map((chunk2) => chunk2.key));
      for (var chunk of chunks) {
        if (chunk.mesh && (chunk.mesh._disposed || chunk.mesh.scene !== scene)) chunk.mesh.dispose();
        if (!chunk.mesh) this.generateChunkMesh(gameLib, scene, chunk.chunkX, chunk.chunkZ, { lodLevel: chunk.lodLevel });
        this.streamedChunks.set(chunk.key, chunk);
      }
      for (var key2 of this.streamedChunks.keys()) {
        if (!activeKeys.has(key2)) this.unloadChunk(...key2.split(":").map(Number));
      }
      return chunks.map((chunk2) => chunk2.mesh);
    }
    streamAroundCamera(gameLib, scene, camera, radius = 1) {
      return this.stream(gameLib, scene, camera, radius);
    }
    unloadChunk(chunkX, chunkZ) {
      var key2 = chunkX + ":" + chunkZ;
      var chunk = this.chunks.get(key2);
      var streamed = this.streamedChunks.get(key2);
      this._disposeChunkFeatures(chunk);
      if (streamed && streamed !== chunk) this._disposeChunkFeatures(streamed);
      var mesh = chunk && chunk.mesh || streamed && streamed.mesh || null;
      if (mesh) {
        this._removeEngineObject(this.gameLib, mesh);
        if (typeof mesh.dispose === "function") mesh.dispose();
      }
      if (chunk) chunk.mesh = null;
      if (streamed) streamed.mesh = null;
      this.chunks.delete(key2);
      this.streamedChunks.delete(key2);
      return chunk || streamed || null;
    }
    sampleClimate(x, z) {
      const stretch = (v) => {
        const t = Math.max(0, Math.min(1, (v - 0.5) * 1.65 + 0.5));
        return t * t * (3 - 2 * t);
      };
      const s = this.biomeScale;
      const temperature = stretch(this._sampleFbm(x * s + 11.3, z * s + 29.7, 3));
      const moisture = stretch(this._sampleFbm(x * s * 1.15 + 71.9, z * s * 1.15 + 43.1, 3));
      const continentalness = stretch(this._sampleFbm(x * s * 0.75 + 131.5, z * s * 0.75 + 89.3, 3));
      return { temperature, moisture, continentalness };
    }
    _conditionScore(value, range3, margin) {
      if (!Array.isArray(range3) || range3.length < 2) return 1;
      const [min, max] = range3;
      if (value >= min && value <= max) return 1;
      const dist = value < min ? min - value : value - max;
      if (dist >= margin) return 0;
      return 1 - this._smoothstep(0, margin, dist);
    }
    getBiomeWeights(x, z) {
      if (!this.multiBiome) {
        return [{ name: this.landscape, config: this.biomeRegistry.get(this.landscape) || {}, weight: 1 }];
      }
      if (this._hasBiomeSizeConstraints()) {
        const globalScale = this.getEffectiveBiomeScale();
        const baseCellSize = Math.max(48, 0.45 / Math.max(1e-4, this.biomeScale) * globalScale);
        const cx = Math.floor(x / baseCellSize);
        const cz = Math.floor(z / baseCellSize);
        const accum = /* @__PURE__ */ new Map();
        let rawCellSum = 0;
        let peakCellWeight = 0;
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            const cell = this._resolveBiomeCell(cx + dx, cz + dz, baseCellSize);
            const blendSpan = Math.min(baseCellSize * 0.45, Math.max(32, cell.radius * Math.max(0.35, this.biomeBlend * 2.5)));
            const outerLimit = cell.radius + blendSpan;
            const ddx = x - cell.seedX;
            const ddz = z - cell.seedZ;
            const distSq = ddx * ddx + ddz * ddz;
            if (distSq >= outerLimit * outerLimit) continue;
            const dist = Math.sqrt(distSq);
            const w = dist <= cell.radius ? 1 : 1 - this._smoothstep(cell.radius, outerLimit, dist);
            if (w > 1e-4) {
              const prev = accum.get(cell.name);
              if (prev) prev.weight += w;
              else accum.set(cell.name, { name: cell.name, config: cell.config, weight: w });
              rawCellSum += w;
              if (w > peakCellWeight) peakCellWeight = w;
            }
          }
        }
        if (rawCellSum > 0) {
          const cellCoverage = Math.min(1, Math.max(peakCellWeight, rawCellSum));
          const bgCoverage = 1 - cellCoverage;
          if (bgCoverage <= 1e-4) {
            const results2 = Array.from(accum.values());
            for (const entry of results2) entry.weight /= rawCellSum;
            results2.sort((a, b) => b.weight - a.weight);
            return results2;
          }
          const candidates2 = this._scoreBiomesAtPoint(x, z);
          const fallbackConfig = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };
          let climateTotal = 0;
          for (const c of candidates2) climateTotal += c.score;
          const climateWeights = candidates2.length > 0 ? candidates2.map((c) => ({ name: c.name, config: c.config, weight: c.score / climateTotal })) : [{ name: this.landscape, config: fallbackConfig, weight: 1 }];
          const merged = /* @__PURE__ */ new Map();
          for (const entry of accum.values()) {
            merged.set(entry.name, {
              name: entry.name,
              config: entry.config,
              weight: entry.weight / rawCellSum * cellCoverage
            });
          }
          for (const bg of climateWeights) {
            const existing = merged.get(bg.name);
            if (existing) existing.weight += bg.weight * bgCoverage;
            else merged.set(bg.name, { name: bg.name, config: bg.config, weight: bg.weight * bgCoverage });
          }
          const results = Array.from(merged.values());
          results.sort((a, b) => b.weight - a.weight);
          return results;
        }
      }
      const candidates = this._scoreBiomesAtPoint(x, z);
      if (candidates.length === 0) {
        const fallback = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };
        return [{ name: this.landscape, config: fallback, weight: 1 }];
      }
      let total = 0;
      for (const c of candidates) total += c.score;
      return candidates.map((c) => ({ name: c.name, config: c.config, weight: c.score / total }));
    }
    getDominantBiome(x, z) {
      return this.getBiomeWeights(x, z)[0];
    }
    findBiome(biomeName, startX = 0, startZ = 0, maxRadius = 8e3, step = 48) {
      let best = null;
      const angleOffset = Math.random() * Math.PI * 2;
      for (let r = step; r <= maxRadius; r += step) {
        const samples = Math.max(12, Math.round(2 * Math.PI * r / step));
        for (let i2 = 0; i2 < samples; i2++) {
          const angle = angleOffset + i2 / samples * Math.PI * 2;
          const x = startX + Math.cos(angle) * r;
          const z = startZ + Math.sin(angle) * r;
          const weights = this.getBiomeWeights(x, z);
          const match = weights.find((w) => w.name === biomeName);
          if (match && match.weight > 0.25 && (!best || match.weight > best.weight)) {
            best = { x, z, y: this.getHeight(x, z), weight: match.weight, biome: biomeName };
            if (best.weight >= 0.8) return best;
          }
        }
      }
      return best;
    }
  };
  var LandscapeGenerator2 = class extends ProceduralTerrain2 {
  };

  // inline-terrain-worker:/home/runner/work/GameLib/GameLib/src/3D/Terrain/ProceduralTerrain.worker.js
  var ProceduralTerrain_worker_default = '(() => {\n  // src/Core/Error.js\n  var GameLibError = class extends Error {\n    constructor(message, options) {\n      super(message);\n      this.name = "GameLibError";\n    }\n  };\n\n  // src/Core/ProceduralNoise.js\n  var ProceduralNoise = class {\n    constructor(seed = 0) {\n      this.seed = Number(seed) || 0;\n    }\n    hash(x, y = 0) {\n      var value = Math.imul(x ^ x >>> 16 ^ this.seed, 374761393);\n      value = Math.imul(value ^ value >>> 13 ^ y, 1274126177);\n      value ^= value >>> 16;\n      return (value >>> 0) / 4294967295;\n    }\n    smooth(t) {\n      return t * t * (3 - 2 * t);\n    }\n    valueNoise(x, y = 0) {\n      var x0 = Math.floor(x), y0 = Math.floor(y);\n      var tx = this.smooth(x - x0), ty = this.smooth(y - y0);\n      var a = this.hash(x0, y0), b = this.hash(x0 + 1, y0);\n      var c = this.hash(x0, y0 + 1), d = this.hash(x0 + 1, y0 + 1);\n      var top = a + (b - a) * tx, bottom = c + (d - c) * tx;\n      return top + (bottom - top) * ty;\n    }\n    fbm(x, y = 0, octaves = 4, lacunarity = 2, persistence = 0.5) {\n      var result = 0, amplitude = 1, frequency = 1, total = 0;\n      for (var i = 0; i < octaves; i++) {\n        result += this.valueNoise(x * frequency, y * frequency) * amplitude;\n        total += amplitude;\n        amplitude *= persistence;\n        frequency *= lacunarity;\n      }\n      return total ? result / total : 0;\n    }\n    fbm2D(x, y = 0, octaves = 4, lacunarity = 2, persistence = 0.5) {\n      return this.fbm(x, y, octaves, lacunarity, persistence);\n    }\n    ridged2D(x, y = 0, octaves = 4, lacunarity = 2, persistence = 0.5) {\n      var result = 0, amplitude = 1, frequency = 1, total = 0, weight = 1;\n      for (var i = 0; i < octaves; i++) {\n        var signal = 1 - Math.abs(2 * this.valueNoise(x * frequency, y * frequency) - 1);\n        signal *= signal;\n        signal *= weight;\n        weight = Math.max(0, Math.min(1, signal * 2));\n        result += signal * amplitude;\n        total += amplitude;\n        amplitude *= persistence;\n        frequency *= lacunarity;\n      }\n      return total ? result / total : 0;\n    }\n    range(x, y = 0, octaves = 4) {\n      return this.fbm2D(x, y, octaves) * 2 - 1;\n    }\n  };\n\n  // src/Core/ScriptError.js\n  var ScriptError = class extends GameLibError {\n    constructor(message, options) {\n      super(message);\n      this.name = "ScriptError";\n    }\n  };\n\n  // src/Core/TerrainFunctions.js\n  var TerrainFunctions = class _TerrainFunctions {\n    constructor(terrain) {\n      this.terrain = terrain;\n      this.state = {\n        variables: new Object()\n      };\n    }\n    static execute(terrain, script, params) {\n      if (!terrain || !terrain.type || !script || !script.params || !script.body) {\n        throw new GameLibError("Invalid parameters for TerrainFunctions.parse!");\n      }\n      if (terrain.type === "2d" || terrain.type === "3d") {\n        var instance = new _TerrainFunctions(terrain);\n        return instance._parseCode(script, params);\n      } else {\n        throw new GameLibError("Invalid terrain type!");\n      }\n    }\n    static _NODES = {\n      "add": function(ref, node) {\n        return ref._getValue(node["value_1"]) + ref._getValue(node["value_2"]);\n      },\n      "subtract": function(ref, node) {\n        return ref._getValue(node["value_1"]) - ref._getValue(node["value_2"]);\n      },\n      "multiply": function(ref, node) {\n        return ref._getValue(node["value_1"]) * ref._getValue(node["value_2"]);\n      },\n      "divide": function(ref, node) {\n        return ref._getValue(node["value_1"]) / ref._getValue(node["value_2"]);\n      },\n      "return": "return",\n      "if": "if",\n      "get": function(ref, node) {\n        return ref.state.variables[node["name"]];\n      },\n      "set": function(ref, node) {\n        ref.state.variables[node["name"]] = ref._getValue(node["value"]);\n      },\n      "object": function(ref, node) {\n        var obj = {};\n        for (var key in node) {\n          if (key !== "type") {\n            obj[key] = ref._getValue(node[key]);\n          }\n        }\n        return obj;\n      },\n      "random": function(ref, node) {\n        return Math.random();\n      },\n      "floor": function(ref, node) {\n        return Math.floor(ref._getValue(node["value"]));\n      },\n      "left_shift": function(ref, node) {\n        return ref._getValue(node["value_1"]) << ref._getValue(node["value_2"]);\n      },\n      "right_shift": function(ref, node) {\n        return ref._getValue(node["value_1"]) >> ref._getValue(node["value_2"]);\n      },\n      "remainder": function(ref, node) {\n        return ref._getValue(node["value_1"]) % ref._getValue(node["value_2"]);\n      },\n      "equals": function(ref, node) {\n        return ref._getValue(node["value_1"]) === ref._getValue(node["value_2"]);\n      },\n      "fbm": function(ref, node) {\n        return ref.terrain.noise.fbm(\n          ref._getValue(node["value_1"]),\n          ref._getValue(node["value_2"]),\n          ref._getValue(node["value_3"])\n        );\n      },\n      "noise_hash": function(ref, node) {\n        return ref.terrain.noise.hash(\n          ref._getValue(node["value_1"]),\n          ref._getValue(node["value_2"])\n        );\n      },\n      "and": function(ref, node) {\n        return ref._getValue(node["value_1"]) && ref._getValue(node["value_2"]);\n      },\n      "or": function(ref, node) {\n        return ref._getValue(node["value_1"]) || ref._getValue(node["value_2"]);\n      },\n      "not": function(ref, node) {\n        return !ref._getValue(node["value"]);\n      },\n      "biome_weights": function(ref, node) {\n        return ref.terrain.getBiomeWeights(\n          ref._getValue(node["value_1"]),\n          ref._getValue(node["value_2"])\n        );\n      },\n      "height": function(ref, node) {\n        return ref.terrain.getHeight(\n          ref._getValue(node["value_1"]),\n          ref._getValue(node["value_2"])\n        );\n      },\n      "for": function(ref, node) {\n        var varName = node["variable"];\n        var start = ref._getValue(node["start"]);\n        var end = ref._getValue(node["end"]);\n        var step = node["step"] !== void 0 ? ref._getValue(node["step"]) : 1;\n        if (step > 0) {\n          for (var i = start; i < end; i += step) {\n            ref.state.variables[varName] = i;\n            var res = ref._runBlock(node["body"]);\n            if (res.returned) return res;\n          }\n        } else if (step < 0) {\n          for (var i = start; i > end; i += step) {\n            ref.state.variables[varName] = i;\n            var res = ref._runBlock(node["body"]);\n            if (res.returned) return res;\n          }\n        }\n      },\n      "iterate": function(ref, node) {\n        var list = ref.state.variables[node["list"]];\n        var varName = node["variable"];\n        for (var item of list) {\n          ref.state.variables[varName] = item;\n          var res = ref._runBlock(node["body"]);\n          if (res.returned) return res;\n        }\n      },\n      "while": function(ref, node) {\n        while (ref._getValue(node["condition"])) {\n          var res = ref._runBlock(node["body"]);\n          if (res.returned) return res;\n        }\n      },\n      "try": function(ref, node) {\n        try {\n          return ref._runBlock(node["body"]);\n        } catch (err) {\n          ref.state.variables[node["error"]] = err;\n          return ref._runBlock(node["catch"]);\n        }\n      },\n      "slope_angle": function(ref, node) {\n        return ref.terrain.getSlopeAngle(\n          ref._getValue(node["value_1"]),\n          ref._getValue(node["value_2"])\n        );\n      },\n      "pow": function(ref, node) {\n        return Math.pow(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));\n      },\n      "abs": function(ref, node) {\n        return Math.abs(ref._getValue(node["value"]));\n      },\n      "round": function(ref, node) {\n        return Math.round(ref._getValue(node["value"]));\n      },\n      "sin": function(ref, node) {\n        return Math.sin(ref._getValue(node["value"]));\n      },\n      "cos": function(ref, node) {\n        return Math.cos(ref._getValue(node["value"]));\n      },\n      "tan": function(ref, node) {\n        return Math.tan(ref._getValue(node["value"]));\n      },\n      "hypot": function(ref, node) {\n        return Math.hypot(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));\n      },\n      "atan2": function(ref, node) {\n        return Math.atan2(ref._getValue(node["value_1"]), ref._getValue(node["value_2"]));\n      },\n      "exp": function(ref, node) {\n        return Math.exp(ref._getValue(node["value"]));\n      },\n      "tanh": function(ref, node) {\n        return Math.tanh(ref._getValue(node["value"]));\n      },\n      "less": function(ref, node) {\n        return ref._getValue(node["value_1"]) < ref._getValue(node["value_2"]);\n      },\n      "greater": function(ref, node) {\n        return ref._getValue(node["value_1"]) > ref._getValue(node["value_2"]);\n      },\n      "less_equal": function(ref, node) {\n        return ref._getValue(node["value_1"]) <= ref._getValue(node["value_2"]);\n      },\n      "greater_equal": function(ref, node) {\n        return ref._getValue(node["value_1"]) >= ref._getValue(node["value_2"]);\n      },\n      "prop": function(ref, node) {\n        var obj = ref._getValue(node["object"]);\n        return obj != null ? obj[node["name"]] : void 0;\n      },\n      "coalesce": function(ref, node) {\n        var val = ref._getValue(node["value_1"]);\n        return val !== null && val !== void 0 ? val : ref._getValue(node["value_2"]);\n      },\n      "object": function(ref, node) {\n        var obj = {};\n        var source = node["props"] || node;\n        for (var key in source) {\n          if (node["props"] || key !== "type" && key !== "props") {\n            obj[key] = ref._getValue(source[key]);\n          }\n        }\n        return obj;\n      }\n    };\n    _getValue(node) {\n      if (node !== null && typeof node === "object" && typeof node.type === "string") {\n        return this._parseNode(node, false);\n      }\n      return node;\n    }\n    _parseNode(node, asStatement = false) {\n      if (!node || typeof node.type !== "string") {\n        throw new Error("Missing node or node type");\n      }\n      var nodeFunction = _TerrainFunctions._NODES[node.type];\n      if (!nodeFunction) {\n        throw new Error(`Invalid node type: ${node.type}`);\n      }\n      if (nodeFunction === "return") {\n        var retVal = this._getValue(node["value"]);\n        return asStatement ? { returned: true, value: retVal } : retVal;\n      }\n      if (nodeFunction === "if") {\n        var branch = this._getValue(node["condition"]) ? node["body"] : node["else"];\n        if (branch === void 0) {\n          return asStatement ? { returned: false, value: void 0 } : void 0;\n        }\n        if (Array.isArray(branch)) {\n          var blockRes = this._runBlock(branch);\n          return asStatement ? blockRes : blockRes.value;\n        }\n        var exprVal = this._getValue(branch);\n        return asStatement ? { returned: false, value: exprVal } : exprVal;\n      }\n      var result = nodeFunction(this, node);\n      if (result && typeof result === "object" && typeof result.returned === "boolean") {\n        return asStatement ? result : result.value;\n      }\n      return asStatement ? { returned: false, value: result } : result;\n    }\n    _runBlock(nodes) {\n      if (!nodes) return { returned: false, value: void 0 };\n      for (var i = 0; i < nodes.length; i++) {\n        var result = this._parseNode(nodes[i], true);\n        if (result.returned === true) return result;\n      }\n      return { returned: false, value: null };\n    }\n    _parseCode(script, params) {\n      var paramNames = script.params;\n      for (var i = 0; i < paramNames.length; i++) {\n        this.state.variables[paramNames[i]] = params[i];\n      }\n      try {\n        return this._runBlock(script.body).value;\n      } catch (err) {\n        throw new ScriptError(err);\n      }\n    }\n  };\n\n  // src/3D/Object.js\n  var Object2 = class {\n    constructor(gameLib, scene) {\n      this._gameLib = gameLib;\n      this._gl = this._gameLib.webgl;\n      this.scene = scene;\n      this.group = null;\n    }\n    setup() {\n    }\n    update(camera) {\n    }\n    draw(camera) {\n    }\n  };\n\n  // src/3D/Position.js\n  var Position = class {\n    constructor(x = 0, y = 0, z = 0) {\n      this.x = x;\n      this.y = y;\n      this.z = z;\n    }\n    translate(dx, dy, dz) {\n      this.x += dx;\n      this.y += dy;\n      this.z += dz;\n    }\n  };\n\n  // src/3D/Rotation.js\n  var Rotation = class {\n    constructor(x = 0, y = 0, z = 0) {\n      this.x = x;\n      this.y = y;\n      this.z = z;\n    }\n    static d2r(deg) {\n      return deg * Math.PI / 180;\n    }\n    static r2d(rad) {\n      return rad * (180 / Math.PI);\n    }\n    rotate(rx, ry, rz) {\n      this.x += rx;\n      this.y += ry;\n      this.z += rz;\n    }\n  };\n\n  // src/3D/Scale.js\n  var Scale = class {\n    constructor(x = 1, y = 1, z = 1) {\n      this.x = x;\n      this.y = y;\n      this.z = z;\n    }\n  };\n\n  // src/Core/Matrix/mat4.js\n  var mat4 = class _mat4 {\n    constructor() {\n      throw new GameLibError("Class mat4 may not be varructed!");\n    }\n    static EPSILON = 1e-6;\n    static blank() {\n      return new Float32Array(16);\n    }\n    static create(out = _mat4.blank()) {\n      out[0] = 1;\n      out[1] = 0;\n      out[2] = 0;\n      out[3] = 0;\n      out[4] = 0;\n      out[5] = 1;\n      out[6] = 0;\n      out[7] = 0;\n      out[8] = 0;\n      out[9] = 0;\n      out[10] = 1;\n      out[11] = 0;\n      out[12] = 0;\n      out[13] = 0;\n      out[14] = 0;\n      out[15] = 1;\n      return out;\n    }\n    static multiply(out, a, b) {\n      var aCopy = Array.from(a);\n      var bCopy = Array.from(b);\n      for (var col = 0; col < 4; col++) {\n        for (var row = 0; row < 4; row++) {\n          var sum = 0;\n          for (var k = 0; k < 4; k++) {\n            sum += aCopy[k * 4 + row] * bCopy[col * 4 + k];\n          }\n          out[col * 4 + row] = sum;\n        }\n      }\n      return out;\n    }\n    static translate(out, a, v) {\n      var x = v[0], y = v[1], z = v[2];\n      if (out !== a) {\n        for (var i = 0; i < 12; i++) out[i] = a[i];\n      }\n      out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];\n      out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];\n      out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];\n      out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];\n      return out;\n    }\n    static rotateX(out, a, rad) {\n      var s = Math.sin(rad);\n      var c = Math.cos(rad);\n      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];\n      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];\n      if (out !== a) {\n        out[0] = a[0];\n        out[1] = a[1];\n        out[2] = a[2];\n        out[3] = a[3];\n        out[12] = a[12];\n        out[13] = a[13];\n        out[14] = a[14];\n        out[15] = a[15];\n      }\n      out[4] = a10 * c + a20 * s;\n      out[5] = a11 * c + a21 * s;\n      out[6] = a12 * c + a22 * s;\n      out[7] = a13 * c + a23 * s;\n      out[8] = a20 * c - a10 * s;\n      out[9] = a21 * c - a11 * s;\n      out[10] = a22 * c - a12 * s;\n      out[11] = a23 * c - a13 * s;\n      return out;\n    }\n    static rotateY(out, a, rad) {\n      var s = Math.sin(rad);\n      var c = Math.cos(rad);\n      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];\n      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];\n      if (out !== a) {\n        out[4] = a[4];\n        out[5] = a[5];\n        out[6] = a[6];\n        out[7] = a[7];\n        out[12] = a[12];\n        out[13] = a[13];\n        out[14] = a[14];\n        out[15] = a[15];\n      }\n      out[0] = a00 * c - a20 * s;\n      out[1] = a01 * c - a21 * s;\n      out[2] = a02 * c - a22 * s;\n      out[3] = a03 * c - a23 * s;\n      out[8] = a00 * s + a20 * c;\n      out[9] = a01 * s + a21 * c;\n      out[10] = a02 * s + a22 * c;\n      out[11] = a03 * s + a23 * c;\n      return out;\n    }\n    static rotateZ(out, a, rad) {\n      var s = Math.sin(rad);\n      var c = Math.cos(rad);\n      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];\n      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];\n      if (out !== a) {\n        out[8] = a[8];\n        out[9] = a[9];\n        out[10] = a[10];\n        out[11] = a[11];\n        out[12] = a[12];\n        out[13] = a[13];\n        out[14] = a[14];\n        out[15] = a[15];\n      }\n      out[0] = a00 * c + a10 * s;\n      out[1] = a01 * c + a11 * s;\n      out[2] = a02 * c + a12 * s;\n      out[3] = a03 * c + a13 * s;\n      out[4] = a10 * c - a00 * s;\n      out[5] = a11 * c - a01 * s;\n      out[6] = a12 * c - a02 * s;\n      out[7] = a13 * c - a03 * s;\n      return out;\n    }\n    static scale(out, a, v) {\n      var x = v[0], y = v[1], z = v[2];\n      out[0] = a[0] * x;\n      out[1] = a[1] * x;\n      out[2] = a[2] * x;\n      out[3] = a[3] * x;\n      out[4] = a[4] * y;\n      out[5] = a[5] * y;\n      out[6] = a[6] * y;\n      out[7] = a[7] * y;\n      out[8] = a[8] * z;\n      out[9] = a[9] * z;\n      out[10] = a[10] * z;\n      out[11] = a[11] * z;\n      out[12] = a[12];\n      out[13] = a[13];\n      out[14] = a[14];\n      out[15] = a[15];\n      return out;\n    }\n    static transpose(out, a) {\n      var values = Array.from(a);\n      for (var col = 0; col < 4; col++) {\n        for (var row = 0; row < 4; row++) {\n          out[col * 4 + row] = values[row * 4 + col];\n        }\n      }\n      return out;\n    }\n    static invert(out, a) {\n      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];\n      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];\n      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];\n      var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];\n      var b00 = a00 * a11 - a01 * a10;\n      var b01 = a00 * a12 - a02 * a10;\n      var b02 = a00 * a13 - a03 * a10;\n      var b03 = a01 * a12 - a02 * a11;\n      var b04 = a01 * a13 - a03 * a11;\n      var b05 = a02 * a13 - a03 * a12;\n      var b06 = a20 * a31 - a21 * a30;\n      var b07 = a20 * a32 - a22 * a30;\n      var b08 = a20 * a33 - a23 * a30;\n      var b09 = a21 * a32 - a22 * a31;\n      var b10 = a21 * a33 - a23 * a31;\n      var b11 = a22 * a33 - a23 * a32;\n      var det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;\n      if (det === 0) return null;\n      det = 1 / det;\n      out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;\n      out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;\n      out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;\n      out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;\n      out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;\n      out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;\n      out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;\n      out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;\n      out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;\n      out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;\n      out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;\n      out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;\n      out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;\n      out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;\n      out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;\n      out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;\n      return out;\n    }\n    static perspective(out, fovy, aspect, near, far) {\n      var f = 1 / Math.tan(fovy / 2);\n      out[0] = f / aspect;\n      out[1] = 0;\n      out[2] = 0;\n      out[3] = 0;\n      out[4] = 0;\n      out[5] = f;\n      out[6] = 0;\n      out[7] = 0;\n      out[8] = 0;\n      out[9] = 0;\n      out[11] = -1;\n      out[12] = 0;\n      out[13] = 0;\n      out[15] = 0;\n      if (far == null || far === Infinity) {\n        out[10] = -1;\n        out[14] = -2 * near;\n      } else {\n        var nf = 1 / (near - far);\n        out[10] = (far + near) * nf;\n        out[14] = 2 * far * near * nf;\n      }\n      return out;\n    }\n  };\n\n  // src/3D/Transform.js\n  var Transform = class _Transform {\n    constructor(position = new Position(), rotation = new Rotation(), scale = new Scale()) {\n      this.position = position;\n      this.rotation = rotation;\n      this.scale = scale;\n      this.group = null;\n    }\n    clone() {\n      var newPosition = new Position(this.position.x, this.position.y, this.position.z);\n      var newRotation = new Rotation(this.rotation.x, this.rotation.y, this.rotation.z);\n      var newScale = new Scale(this.scale.x, this.scale.y, this.scale.z);\n      var newTransform = new _Transform(newPosition, newRotation, newScale);\n      return newTransform;\n    }\n    setGroup(group) {\n      this.group = group;\n    }\n    getGroupTransform() {\n      if (!this.group) return null;\n      return this.group.transform;\n    }\n    translate(x, y, z) {\n      this.position.translate(x, y, z);\n    }\n    rotate(x, y, z) {\n      this.rotation.rotate(x, y, z);\n    }\n    getModelMatrix() {\n      var matrix = mat4.create();\n      mat4.translate(matrix, matrix, [this.position.x, this.position.y, this.position.z]);\n      mat4.rotateX(matrix, matrix, this.rotation.x);\n      mat4.rotateY(matrix, matrix, this.rotation.y);\n      mat4.rotateZ(matrix, matrix, this.rotation.z);\n      mat4.scale(matrix, matrix, [this.scale.x, this.scale.y, this.scale.z]);\n      var groupTransform = this.getGroupTransform();\n      if (groupTransform) {\n        var groupMatrix = groupTransform.getModelMatrix();\n        var combinedMatrix = mat4.create();\n        mat4.multiply(combinedMatrix, groupMatrix, matrix);\n        return combinedMatrix;\n      }\n      return matrix;\n    }\n    getNormalMatrix(modelViewMatrix) {\n      var normalMatrix = mat4.create();\n      mat4.invert(normalMatrix, modelViewMatrix);\n      mat4.transpose(normalMatrix, normalMatrix);\n      return normalMatrix;\n    }\n  };\n\n  // src/3D/Mesh.js\n  var Mesh = class extends Object2 {\n    constructor(gameLib, scene, geometryData, material) {\n      super(gameLib, scene);\n      this.transform = new Transform();\n      this.material = material;\n      this.geometry = geometryData;\n      this.buffers = {};\n      this._lightTypes = new Int32Array(8);\n      this._lightColors = new Float32Array(24);\n      this._lightVectors = new Float32Array(24);\n      this._lightIntensities = new Float32Array(8);\n      this._lightRanges = new Float32Array(8);\n      this._clearColorBuf = new Float32Array(3);\n    }\n    setup() {\n      if (this._disposed) return;\n      var webgl = this._gl;\n      var program = this.material.ensureProgram(this._gameLib);\n      if (program) {\n        this._gameLib.useProgram(program);\n      }\n      this.buffers.position = webgl.createBuffer();\n      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.position);\n      webgl.bufferData(webgl.ARRAY_BUFFER, new Float32Array(this.geometry.positions), webgl.STATIC_DRAW);\n      this.buffers.normal = webgl.createBuffer();\n      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.normal);\n      webgl.bufferData(webgl.ARRAY_BUFFER, new Float32Array(this.geometry.normals), webgl.STATIC_DRAW);\n      this.buffers.uv = webgl.createBuffer();\n      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.uv);\n      webgl.bufferData(webgl.ARRAY_BUFFER, new Float32Array(this.geometry.uv || []), webgl.STATIC_DRAW);\n      var colors = this.geometry.colors ? new Float32Array(this.geometry.colors) : this.material.getVertexColors ? this.material.getVertexColors(this.geometry) : new Float32Array([]);\n      this.buffers.color = webgl.createBuffer();\n      webgl.bindBuffer(webgl.ARRAY_BUFFER, this.buffers.color);\n      webgl.bufferData(webgl.ARRAY_BUFFER, colors, webgl.STATIC_DRAW);\n      var isUint32 = this.geometry.indices instanceof Uint32Array || this.geometry.positions.length / 3 > 65535;\n      var indexArray = isUint32 ? this.geometry.indices instanceof Uint32Array ? this.geometry.indices : new Uint32Array(this.geometry.indices) : this.geometry.indices instanceof Uint16Array ? this.geometry.indices : new Uint16Array(this.geometry.indices);\n      this._indexType = isUint32 ? webgl.UNSIGNED_INT : webgl.UNSIGNED_SHORT;\n      this.buffers.indices = webgl.createBuffer();\n      webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);\n      webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indexArray, webgl.STATIC_DRAW);\n      this.indexCount = indexArray.length;\n    }\n    dispose() {\n      if (this._disposed) return;\n      var webgl = this._gl;\n      if (webgl && typeof webgl.deleteBuffer === "function") {\n        for (var buffer of globalThis.Object.values(this.buffers)) {\n          if (buffer) webgl.deleteBuffer(buffer);\n        }\n      }\n      this.buffers = {};\n      this.indexCount = 0;\n      this._disposed = true;\n      if (this.group && this.id != null) this.group.removeObject(this.id);\n      if (this._gameLib && this.id != null && typeof this._gameLib.removeObject === "function") {\n        this._gameLib.removeObject(this.id);\n      }\n      if (typeof this.onDispose === "function") this.onDispose();\n    }\n    draw(camera) {\n      if (this._disposed || !this.indexCount) return;\n      var webgl = this._gl;\n      var materialProgram = this.material && this.material.ensureProgram && this.material.ensureProgram(this._gameLib);\n      if (!materialProgram) return;\n      this._gameLib.useProgram(materialProgram);\n      var aspect = webgl.canvas.clientWidth / webgl.canvas.clientHeight;\n      var projectionMatrix = camera.getProjectionMatrix(aspect);\n      var viewMatrix = camera.getViewMatrix();\n      var modelMatrix = this.transform.getModelMatrix();\n      var modelViewMatrix = mat4.create();\n      mat4.multiply(modelViewMatrix, viewMatrix, modelMatrix);\n      var normalMatrix = this.transform.getNormalMatrix(modelViewMatrix);\n      var uniform = (name) => this._gameLib.getAttributeLocation(materialProgram, name, "uniform");\n      this._gameLib.setProgramAttribute(materialProgram, "aVertexPosition", this.buffers.position, 3);\n      this._gameLib.setProgramAttribute(materialProgram, "aVertexNormal", this.buffers.normal, 3);\n      this._gameLib.setProgramAttribute(materialProgram, "aVertexColor", this.buffers.color, 4);\n      this._gameLib.setProgramAttribute(materialProgram, "aTextureCoord", this.buffers.uv, 2);\n      this.material.bindUniforms(webgl, materialProgram);\n      var useTextureLocation = uniform("uUseTexture");\n      if (useTextureLocation !== null) {\n        webgl.uniform1i(useTextureLocation, this.material.texture ? 1 : 0);\n      }\n      if (this.material.texture) {\n        var textureUnit = this.material.textureUnit || 0;\n        this.material.texture.bind(textureUnit);\n        var textureLocation = uniform("uTexture");\n        if (textureLocation !== null) {\n          webgl.uniform1i(textureLocation, textureUnit);\n        }\n      }\n      var projectionLocation = uniform("uProjectionMatrix");\n      if (projectionLocation !== null) {\n        webgl.uniformMatrix4fv(projectionLocation, false, projectionMatrix);\n      }\n      var modelViewLocation = uniform("uModelViewMatrix");\n      if (modelViewLocation !== null) {\n        webgl.uniformMatrix4fv(modelViewLocation, false, modelViewMatrix);\n      }\n      var normalLocation = uniform("uNormalMatrix");\n      if (normalLocation !== null) {\n        webgl.uniformMatrix4fv(normalLocation, false, normalMatrix);\n      }\n      var MAX_LIGHTS = 8;\n      var lights = this._gameLib._getLightsForRender ? this._gameLib._getLightsForRender(this.scene).slice(0, MAX_LIGHTS) : this._gameLib.getLights(this.scene).slice(0, MAX_LIGHTS);\n      var lightTypes = [];\n      var lightColors = [];\n      var lightVectors = [];\n      var lightIntensities = [];\n      var lightRanges = [];\n      var getVector3 = (value) => {\n        if (Array.isArray(value)) return [value[0] || 0, value[1] || 0, value[2] || 0];\n        if (value && typeof value === "object") {\n          if (typeof value.x !== "undefined" && typeof value.y !== "undefined" && typeof value.z !== "undefined") {\n            return [value.x, value.y, value.z];\n          }\n        }\n        return [0, 0, 0];\n      };\n      for (var light of lights) {\n        var type = light.type === "ambient" ? 0 : light.type === "point" ? 2 : 1;\n        lightTypes.push(type);\n        var color = Array.isArray(light.color) ? light.color : [1, 1, 1];\n        lightColors.push(color[0] || 0, color[1] || 0, color[2] || 0);\n        lightIntensities.push(light.intensity || 0);\n        lightRanges.push(light.range || 1);\n        var source = type === 2 ? getVector3(light.position) : getVector3(light.direction || light.position);\n        var x = source[0];\n        var y = source[1];\n        var z = source[2];\n        if (type === 2) {\n          lightVectors.push(viewMatrix[0] * x + viewMatrix[4] * y + viewMatrix[8] * z + viewMatrix[12], viewMatrix[1] * x + viewMatrix[5] * y + viewMatrix[9] * z + viewMatrix[13], viewMatrix[2] * x + viewMatrix[6] * y + viewMatrix[10] * z + viewMatrix[14]);\n        } else {\n          lightVectors.push(viewMatrix[0] * x + viewMatrix[4] * y + viewMatrix[8] * z, viewMatrix[1] * x + viewMatrix[5] * y + viewMatrix[9] * z, viewMatrix[2] * x + viewMatrix[6] * y + viewMatrix[10] * z);\n        }\n      }\n      var lightCountLocation = uniform("uLightCount");\n      if (lightCountLocation !== null) {\n        webgl.uniform1i(lightCountLocation, lights.length);\n      }\n      if (lights.length > 0) {\n        var typeLocation = uniform("uLightType[0]");\n        if (typeLocation !== null) {\n          webgl.uniform1iv(typeLocation, new Int32Array(lightTypes));\n        }\n        var colorLocation = uniform("uLightColor[0]");\n        if (colorLocation !== null) {\n          webgl.uniform3fv(colorLocation, new Float32Array(lightColors));\n        }\n        var vectorLocation = uniform("uLightVector[0]");\n        if (vectorLocation !== null) {\n          webgl.uniform3fv(vectorLocation, new Float32Array(lightVectors));\n        }\n        var intensityLocation = uniform("uLightIntensity[0]");\n        if (intensityLocation !== null) {\n          webgl.uniform1fv(intensityLocation, new Float32Array(lightIntensities));\n        }\n        var rangeLocation = uniform("uLightRange[0]");\n        if (rangeLocation !== null) {\n          webgl.uniform1fv(rangeLocation, new Float32Array(lightRanges));\n        }\n      }\n      var clearColorLocation = uniform("uClearColor");\n      if (clearColorLocation !== null) {\n        webgl.uniform3fv(clearColorLocation, new Float32Array(this._gameLib.getOpaqueClearColor()));\n      }\n      var fog = this._gameLib.getFog ? this._gameLib.getFog() : null;\n      if (fog) {\n        fog.bind(webgl, materialProgram);\n      }\n      webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);\n      webgl.drawElements(webgl.TRIANGLES, this.indexCount, this._indexType || webgl.UNSIGNED_SHORT, 0);\n    }\n  };\n\n  // src/Core/InputManager.js\n  var InputManager = class {\n    constructor() {\n      if (GameLibCore.InputManager._instance) {\n        return GameLibCore.InputManager._instance;\n      } else {\n        console.log("[GameLib] No InputManager instance found. Creating new instance...");\n        this._keys = [];\n        this._keyBinds = {};\n        this._keyBindCallbacks = {};\n        this._active = false;\n        this._mouseX = -1;\n        this._mouseY = -1;\n        this._mouseListeners = [];\n        this.bindEvents();\n        GameLibCore.InputManager._instance = this;\n      }\n    }\n    static KEYS = {\n      "ESCAPE": 27,\n      "BACKTICK": 192,\n      "ONE": 49,\n      "TWO": 50,\n      "THREE": 51,\n      "FOUR": 52,\n      "FIVE": 53,\n      "SIX": 54,\n      "SEVEN": 55,\n      "EIGHT": 56,\n      "NINE": 57,\n      "ZERO": 48,\n      "MINUS": 189,\n      "EQUALS": 187,\n      "TAB": 9,\n      "LEFTBRACKET": 219,\n      "RIGHTBRACKET": 221,\n      "BACKSLASH": 220,\n      "META": 91,\n      "SEMICOLON": 186,\n      "APOSTROPE": 222,\n      "ENTER": 13,\n      "SHIFT": 16,\n      "COMMA": 188,\n      "PERIOD": 190,\n      "SLASH": 191,\n      "CONTROL": 17,\n      "ALT": 18,\n      "UP": 38,\n      "DOWN": 40,\n      "LEFT": 37,\n      "RIGHT": 39,\n      "SPACE": 32,\n      "A": 65,\n      "B": 66,\n      "C": 67,\n      "D": 68,\n      "E": 69,\n      "F": 70,\n      "G": 71,\n      "H": 72,\n      "I": 73,\n      "J": 74,\n      "K": 75,\n      "L": 76,\n      "M": 77,\n      "N": 78,\n      "O": 79,\n      "P": 80,\n      "Q": 81,\n      "R": 82,\n      "S": 83,\n      "W": 87,\n      "X": 88,\n      "Y": 89,\n      "Z": 90\n    };\n    get keys() {\n      return this._keys;\n    }\n    setActive(active) {\n      this._active = active;\n    }\n    clearKeys() {\n      this._keys = [];\n    }\n    keyUp(evt) {\n      if (!this._active) {\n        return;\n      }\n      this._keys = this._keys.filter((key) => key != evt.keyCode);\n      this._triggerKeyBind(evt.keyCode, "up");\n    }\n    keyDown(evt) {\n      if (!this._active) {\n        return;\n      }\n      if (this._keys.indexOf(evt.keyCode) == -1) {\n        this._keys.push(evt.keyCode);\n      }\n      this._triggerKeyBind(evt.keyCode, "down");\n    }\n    _fireMouseListener(type) {\n      for (var i = 0; i < this._mouseListeners.length; i++) {\n        var listener = this._mouseListeners[i];\n        if (listener.type === type) {\n          if (listener.callback && typeof listener.callback === "function") {\n            listener.callback();\n          }\n        }\n      }\n    }\n    mouseMove(evt) {\n      this._mouseX = evt.clientX;\n      this._mouseY = evt.clientY;\n      this._fireMouseListener("move");\n    }\n    mouseDown(evt) {\n      this._mouseX = evt.clientX;\n      this._mouseY = evt.clientY;\n      this._fireMouseListener("down");\n    }\n    mouseUp(evt) {\n      this._mouseX = evt.clientX;\n      this._mouseY = evt.clientY;\n      this._fireMouseListener("up");\n    }\n    click(evt) {\n      this._mouseX = evt.clientX;\n      this._mouseY = evt.clientY;\n      this._fireMouseListener("click");\n    }\n    getMousePos() {\n      return [this._mouseX, this._mouseY];\n    }\n    getCanvasMousePos(canvas) {\n      var boundingRect = canvas.getBoundingClientRect();\n      return [this._mouseX - boundingRect.x, this._mouseY - boundingRect.y];\n    }\n    _callBind(keyBindName) {\n      if (this._keyBindCallbacks[keyBindName]) {\n        for (var i = 0; i < this._keyBindCallbacks[keyBindName].length; i++) {\n          var bindCallback = this._keyBindCallbacks[keyBindName][i];\n          if (bindCallback && typeof bindCallback === "function") bindCallback();\n        }\n      }\n    }\n    _triggerKeyBind(key, type) {\n      if (this._keyBinds[key]) {\n        for (var i = 0; i < this._keyBinds.length; i++) {\n          var keyBind = this._keyBinds[i];\n          if (keyBind.type === type) {\n            this.__callBind(this._keyBinds[i].name);\n          }\n        }\n      }\n    }\n    isKeyDown(key) {\n      return this._keys.indexOf(key) != -1;\n    }\n    bindKey(key, type, name) {\n      if (!this._keyBinds[key]) this._keyBinds[key] = [];\n      this._keyBinds[key].push({\n        name,\n        type\n      });\n    }\n    registerKeyBindCallback(name, callback) {\n      if (!this._keyBindCallbacks[name]) this._keyBindCallbacks[name] = [];\n      this._keyBindCallbacks[name].push({ callback });\n    }\n    static isKeyDown(key) {\n      if (GameLibCore.InputManager._instance != null) {\n        return GameLibCore.InputManager._instance._keys.indexOf(key) != -1;\n      } else {\n        throw new GameLibCore.Error("An InputManager instance must exist to use GameLibCore.InputManager.isKeyDown(key)!");\n      }\n    }\n    addMouseListener(type, callback) {\n      this._mouseListeners.push({\n        type,\n        callback\n      });\n    }\n    bindEvents() {\n      window.addEventListener("keyup", this.keyUp.bind(this), false);\n      window.addEventListener("keydown", this.keyDown.bind(this), false);\n      window.addEventListener("mousemove", this.mouseMove.bind(this), false);\n      window.addEventListener("mousedown", this.mouseDown.bind(this), false);\n      window.addEventListener("mouseup", this.mouseUp.bind(this), false);\n      window.addEventListener("click", this.click.bind(this), false);\n    }\n  };\n\n  // src/Core/AudioManager.js\n  var AudioManager = class {\n    constructor() {\n      if (GameLibCore.AudioManager._instance) {\n        return GameLibCore.AudioManager._instance;\n      } else {\n        console.log("[GameLib] No AudioManager instance found. Creating new instance...");\n        this._musicPool = [];\n        this._loopingSoundPool = {};\n        this._sfxPool = {};\n        this._activeLoopingSoundPool = {};\n        this._currentMusic = null;\n        this._musicPaused = true;\n        this._musicSource = null;\n        this._musicOffset = 0;\n        this._musicStartedAt = 0;\n        this._audioCtx = new AudioContext();\n        this.bindEvents();\n        GameLibCore.AudioManager._instance = this;\n      }\n    }\n    bindEvents() {\n      window.addEventListener("click", this.resumeMusic.bind(this), false);\n      document.addEventListener("visibilitychange", this.visibilityChange.bind(this), false);\n    }\n    visibilityChange() {\n      if (document.visibilityState != "visible") {\n        this._audioCtx.suspend();\n      } else {\n        this._audioCtx.resume();\n      }\n    }\n    async loadLoopingSound(name, url) {\n      var data = await GameLibCore.AssetManager.shared.loadArrayBuffer(url);\n      this._loopingSoundPool[name] = await this._audioCtx.decodeAudioData(data.slice(0));\n    }\n    playLoopingSound(name) {\n      if (this._loopingSoundPool[name] != null) {\n        var source = this._audioCtx.createBufferSource();\n        source.loop = true;\n        source.buffer = this._loopingSoundPool[name];\n        source.connect(this._audioCtx.destination);\n        this._activeLoopingSoundPool[name] = source;\n        source.start(0);\n      } else {\n        console.warn("[GameLib] Attempted to play a looping sound that does not exist!");\n      }\n    }\n    stopLoopingSound(name) {\n      if (this._activeLoopingSoundPool[name] != null) {\n        this._activeLoopingSoundPool[name].stop();\n        delete this._activeLoopingSoundPool[name];\n      }\n    }\n    async addSong(url) {\n      var data = await GameLibCore.AssetManager.shared.loadArrayBuffer(url);\n      var buffer = await this._audioCtx.decodeAudioData(data.slice(0));\n      this._musicPool.push(buffer);\n    }\n    stopCurrentMusicSource() {\n      if (this._musicSource != null) {\n        this._musicSource.onended = null;\n        try {\n          this._musicSource.stop();\n        } catch (error) {\n        }\n        this._musicSource.disconnect();\n        this._musicSource = null;\n      }\n    }\n    startCurrentMusic() {\n      if (this._currentMusic == null || this._musicPaused || this._musicSource != null) {\n        return;\n      }\n      var source = this._audioCtx.createBufferSource();\n      source.buffer = this._currentMusic;\n      source.connect(this._audioCtx.destination);\n      source.onended = () => {\n        if (this._musicSource === source) {\n          this._musicSource = null;\n          this._musicOffset = 0;\n          if (!this._musicPaused) {\n            this.nextSong();\n          }\n        }\n      };\n      this._musicSource = source;\n      this._musicStartedAt = this._audioCtx.currentTime;\n      source.start(0, this._musicOffset);\n    }\n    nextSong() {\n      if (this._musicPool.length <= 0) {\n        throw new GameLibCore.Error("Music Pool is empty!");\n      }\n      this.stopCurrentMusicSource();\n      this._currentMusic = GameLibCore.Utils.getRandomListItem(this._musicPool);\n      this._musicOffset = 0;\n      this.startCurrentMusic();\n    }\n    async playMusic() {\n      this._musicPaused = false;\n      if (this._currentMusic == null) {\n        if (this._musicPool.length <= 0) {\n          this._musicPaused = true;\n          throw new GameLibCore.Error("Music Pool is empty!");\n        }\n        this._currentMusic = GameLibCore.Utils.getRandomListItem(this._musicPool);\n        this._musicOffset = 0;\n      }\n      if (this._audioCtx.state === "suspended") {\n        await this._audioCtx.resume();\n      }\n      this.startCurrentMusic();\n    }\n    async resumeMusic() {\n      if (this._audioCtx.state === "suspended") {\n        await this._audioCtx.resume();\n      }\n      if (!this._musicPaused) {\n        this.startCurrentMusic();\n      }\n    }\n    pauseMusic() {\n      this._musicPaused = true;\n      if (this._musicSource != null) {\n        this._musicOffset += this._audioCtx.currentTime - this._musicStartedAt;\n        this._musicOffset %= this._currentMusic.duration;\n        this.stopCurrentMusicSource();\n      }\n    }\n    async loadSfx(name, url) {\n      var data = await GameLibCore.AssetManager.shared.loadArrayBuffer(url);\n      this._sfxPool[name] = await this._audioCtx.decodeAudioData(data.slice(0));\n    }\n    playSfx(name, speed = 1, gain = 1.5) {\n      if (this._sfxPool[name]) {\n        var source = this._audioCtx.createBufferSource();\n        source.buffer = this._sfxPool[name];\n        source.playbackRate.value = speed;\n        var gainNode = this._audioCtx.createGain();\n        gainNode.gain.setValueAtTime(gain, 0);\n        gainNode.connect(this._audioCtx.destination);\n        source.connect(gainNode);\n        source.start(0);\n      } else {\n        console.warn("[GameLib] Attempted to play SFX that does not exist!");\n      }\n    }\n  };\n\n  // src/Core/Utils.js\n  var Utils = class _Utils {\n    constructor() {\n      throw new GameLibCore.Error("Class Utils may not be constructed!");\n    }\n    static getPreciseTimestamp() {\n      try {\n        return performance.now() || Date.now();\n      } catch (err) {\n        return Date.now();\n      }\n    }\n    static createCanvas(width, height) {\n      var element = document.createElement("canvas");\n      element.width = width;\n      element.height = height;\n      return element;\n    }\n    static getRandomListItem(list) {\n      var index = Math.floor(Math.random() * list.length);\n      return list[index];\n    }\n    static getRandomInt(min, max) {\n      return Math.floor(Math.random() * (max - min)) + min;\n    }\n    static getRandomDigits(numberOfDigits) {\n      var digits = "0123456789";\n      var resultString = "";\n      for (var i = 0; i < numberOfDigits; i++) {\n        var randomNumber = _Utils.getRandomInt(0, digits.length);\n        var newDigit = digits.substring(randomNumber, randomNumber + 1);\n        resultString += newDigit;\n      }\n      return resultString;\n    }\n    static UUID() {\n      return crypto.randomUUID();\n    }\n    static getGraphicsSupport() {\n      const canvas = document.createElement("canvas");\n      var hasContext = (type) => {\n        try {\n          return !!(canvas.getContext && canvas.getContext(type));\n        } catch (e) {\n          return false;\n        }\n      };\n      return {\n        canvas2d: hasContext("2d"),\n        webgl1: !!window.WebGLRenderingContext && (hasContext("webgl") || hasContext("experimental-webgl")),\n        webgl2: !!window.WebGL2RenderingContext && hasContext("webgl2"),\n        offscreenCanvas: typeof OffscreenCanvas !== "undefined",\n        webgpu: "gpu" in navigator,\n        htmlInCanvas: "content" in canvas && typeof canvas.drawElementImage === "function"\n      };\n    }\n    static getRandomValues(length) {\n      var values = new Uint32Array(length);\n      crypto.getRandomValues(values);\n      return Array.from(values);\n    }\n    static getRandomString(length) {\n      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";\n      const charLen = chars.length;\n      const maxValidByte = 256 - 256 % charLen;\n      let result = "";\n      const buffer = new Uint8Array(length);\n      while (result.length < length) {\n        crypto.getRandomValues(buffer);\n        for (let i = 0; i < buffer.length && result.length < length; i++) {\n          if (buffer[i] < maxValidByte) {\n            result += chars[buffer[i] % charLen];\n          }\n        }\n      }\n      return result;\n    }\n  };\n\n  // src/Core/GameLibBase.js\n  var GameLibBase = class {\n    constructor() {\n      this._active = true;\n      this._rendering = true;\n      this._hooks = {};\n    }\n    setActive(active) {\n      this._active = active;\n    }\n    setRendering(rendering) {\n      this._rendering = rendering;\n    }\n    addHook(event, hook) {\n      if (!this._hooks[event]) {\n        this._hooks[event] = [];\n      }\n      this._hooks[event].push(hook);\n    }\n    callHook(type) {\n      if (!this._hooks[type]) return;\n      var hooks = this._hooks[type];\n      for (var i = 0; i < hooks.length; i++) {\n        hooks[i]();\n      }\n    }\n  };\n\n  // src/Core/Storage.js\n  var Storage = class {\n    constructor(name, ...stores) {\n      this._idb = indexedDB.open(name, 1);\n      this._name = name;\n      this._storeList = stores;\n      this._stores = {};\n      this._storeList.forEach((function(store) {\n        this._stores[store.name] = store;\n        store.setStorage(this);\n      }).bind(this));\n      this.onload = null;\n      this._idb.onupgradeneeded = (function(evt) {\n        this._storeList.forEach((function(store) {\n          var objStore = evt.currentTarget.result.createObjectStore(store.name, { "keyPath": "key", "autoIncrement": false });\n          objStore.createIndex("key", "key", { "unique": true });\n          store.indexes.forEach((function(index) {\n            objStore.createIndex(index, index, { "unique": false });\n          }).bind(this));\n        }).bind(this));\n      }).bind(this);\n      this._db = null;\n      this._idb.onsuccess = (function(evt) {\n        this._db = evt.target.result;\n        this._storeList.forEach((function(store) {\n          store.setGet(function(storeName) {\n            var tx = this._storage._db.transaction(storeName, "readwrite");\n            return tx.objectStore(storeName);\n          });\n        }));\n        console.log("[GameLib] Initialized Database: " + this._name);\n        if (this.onload) {\n          this.onload();\n        }\n      }).bind(this);\n    }\n    delete() {\n      indexedDB.deleteDatabase(this._name);\n    }\n    getStore(storeName) {\n      return this._stores[storeName];\n    }\n  };\n\n  // src/Core/Store.js\n  var Store = class {\n    constructor(name, ...indexes) {\n      this._name = name;\n      this._indexes = indexes;\n      this._get = null;\n      this._storage = null;\n    }\n    get name() {\n      return this._name;\n    }\n    get indexes() {\n      return this._indexes;\n    }\n    setStorage(storage) {\n      this._storage = storage;\n    }\n    setGet(func) {\n      this._get = func;\n    }\n    set(json) {\n      this._get(this._name).put(json);\n    }\n    delete(key) {\n      this._get(this._name).delete(key);\n    }\n    add(json) {\n      this._get(this._name).add(json);\n    }\n    get(key) {\n      return new Promise((function(resolve, reject) {\n        this._get(this._name).get(key).onsuccess = function(evt) {\n          if (evt.target.result) {\n            if (!evt.target.result.value) throw new GameLibCore.Error(\'IndexedDB get() result is missing "value" property!\');\n            resolve(evt.target.result.value);\n          } else {\n            resolve(null);\n          }\n        };\n      }).bind(this));\n    }\n  };\n\n  // src/Core/FullscreenManager.js\n  var FullscreenManager = class {\n    constructor() {\n      this._fullscreen = 0;\n      this._pointerLocked = false;\n      this.bindEvents();\n    }\n    bindEvents() {\n      window.addEventListener("click", this.fullscreen.bind(this), false);\n    }\n    async fullscreen() {\n      if (this._pointerLocked && document.pointerLockElement == null) {\n        document.documentElement.requestPointerLock().catch(function(err) {\n        });\n      }\n      if (this._fullscreen > 0 && document.fullscreenElement == null) {\n        document.documentElement.requestFullscreen().catch(function(err) {\n        });\n      }\n      if (this._fullscreen == 2 && document.fullscreenElement == null) {\n        try {\n          await navigator.keyboard.lock(["Escape"]);\n        } catch (err) {\n        }\n      }\n    }\n    setFullscreen(isFullscreen, locked = false) {\n      if (isFullscreen) {\n        document.documentElement.requestFullscreen();\n        if (locked) {\n          this._fullscreen = 2;\n          navigator.keyboard.lock(["Escape"]);\n        } else {\n          this._fullscreen = 1;\n        }\n      } else {\n        this._fullscreen = 0;\n        document.exitFullscreen();\n      }\n    }\n    setPointerLocked(isLocked) {\n      if (isLocked == true) {\n        this._pointerLocked = true;\n        document.documentElement.requestPointerLock();\n      } else {\n        this._pointerLocked = false;\n        document.exitPointerLock();\n      }\n    }\n    hasPointerLock() {\n      return document.pointerLockElement != null;\n    }\n  };\n\n  // src/Core/Network/PeerNetwork.js\n  var DEFAULT_CONFIG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };\n  var SIGNALING_VERSION = "1.5.5";\n  var CLOSE_PACKET = JSON.stringify({ __peerData: { type: "close" } });\n  var PeerNetwork = class _PeerNetwork {\n    constructor(options = {}) {\n      this.options = options;\n      this.id = options.id || _PeerNetwork._makeId();\n      this.token = options.token || _PeerNetwork._makeToken();\n      this.socket = null;\n      this.peers = /* @__PURE__ */ new Map();\n      this.links = /* @__PURE__ */ new Map();\n      this.listeners = /* @__PURE__ */ new Map();\n      this.candidates = /* @__PURE__ */ new Map();\n      this.state = "idle";\n      this._ready = null;\n      this._rejectReady = null;\n      this._heartbeat = null;\n      this._closed = false;\n    }\n    on(event, listener) {\n      if (typeof listener !== "function") throw new TypeError("listener must be a function");\n      if (!this.listeners.has(event)) this.listeners.set(event, /* @__PURE__ */ new Set());\n      this.listeners.get(event).add(listener);\n      return this;\n    }\n    off(event, listener) {\n      if (this.listeners.has(event)) this.listeners.get(event).delete(listener);\n      return this;\n    }\n    start() {\n      if (this._closed) return Promise.reject(new Error("Network has been closed"));\n      if (this.state === "ready") return Promise.resolve(this.id);\n      if (this._ready) return this._ready;\n      var WebSocketType = this.options.WebSocket || globalThis.WebSocket;\n      if (!WebSocketType) return Promise.reject(new Error("WebSocket is unavailable"));\n      this.state = "connecting";\n      var self2 = this;\n      this._ready = new Promise(function(resolve, reject) {\n        var settled = false;\n        try {\n          self2.socket = new WebSocketType(self2._brokerUrl());\n        } catch (error) {\n          self2.state = "idle";\n          self2._ready = null;\n          reject(error);\n          return;\n        }\n        var socket = self2.socket;\n        self2._rejectReady = function(error) {\n          if (settled) return;\n          settled = true;\n          self2.state = "idle";\n          self2._ready = null;\n          self2._rejectReady = null;\n          reject(error);\n          socket.close();\n        };\n        socket.onopen = function() {\n          self2._heartbeat = setInterval(function() {\n            self2._signal({ type: "HEARTBEAT" });\n          }, self2.options.heartbeatInterval || 5e3);\n        };\n        socket.onmessage = function(event) {\n          var message;\n          try {\n            message = JSON.parse(event.data);\n          } catch (error) {\n            self2._emit("error", new Error("Invalid broker message"));\n            return;\n          }\n          if (message.type === "OPEN") {\n            if (settled) return;\n            settled = true;\n            self2.state = "ready";\n            self2._ready = null;\n            self2._rejectReady = null;\n            self2._emit("ready", self2.id);\n            resolve(self2.id);\n            return;\n          }\n          if (!settled && ["ERROR", "INVALID-KEY", "ID-TAKEN"].includes(message.type)) {\n            self2._rejectReady(new Error(message.payload?.msg || message.type));\n            self2._emit("error", new Error(message.payload?.msg || message.type));\n            return;\n          }\n          self2._route(message);\n        };\n        socket.onerror = function(error) {\n          self2._emit("error", error);\n          if (!settled) self2._rejectReady(error instanceof Error ? error : new Error("Could not connect to signaling server"));\n        };\n        socket.onclose = function(event) {\n          clearInterval(self2._heartbeat);\n          self2._heartbeat = null;\n          if (self2.socket === socket) self2.socket = null;\n          var wasReady = self2.state === "ready";\n          self2.state = self2._closed ? "closed" : "idle";\n          if (!settled) {\n            settled = true;\n            self2._ready = null;\n            self2._rejectReady = null;\n            reject(new Error("Signaling socket closed before registration (" + (event.code || "closed") + ")"));\n          }\n          if (wasReady && !self2._closed) self2._emit("serverclose", event);\n        };\n      });\n      return this._ready;\n    }\n    async connect(peerId, options = {}) {\n      if (!peerId) throw new TypeError("peerId is required");\n      if (this._closed) throw new Error("Network has been closed");\n      await this.start();\n      var id = options.connectionId || "dc_" + _PeerNetwork._makeToken();\n      var link = this._newLink(peerId, id, options);\n      link.channel = link.pc.createDataChannel(options.label || id, {\n        ordered: options.reliable !== false,\n        ...options.maxRetransmits == null ? {} : { maxRetransmits: options.maxRetransmits }\n      });\n      this._watchChannel(link);\n      var opened = new Promise(function(resolve, reject) {\n        link.once("open", function() {\n          resolve(link);\n        });\n        link.once("error", reject);\n        link.once("close", function() {\n          reject(new Error("Connection to " + peerId + " closed before opening"));\n        });\n      });\n      try {\n        var offer = await link.pc.createOffer();\n        await link.pc.setLocalDescription(offer);\n        this._signal({\n          type: "OFFER",\n          dst: peerId,\n          payload: {\n            type: "data",\n            connectionId: id,\n            sdp: link.pc.localDescription,\n            label: link.label,\n            reliable: link.reliable,\n            serialization: link.serialization,\n            metadata: link.metadata\n          }\n        });\n      } catch (error) {\n        this._fail(link, error);\n        throw error;\n      }\n      return opened;\n    }\n    getConnectedIds() {\n      return Array.from(this.peers.keys());\n    }\n    send(peerId, data) {\n      var link = this.peers.get(peerId);\n      if (!link || !link.open) return false;\n      link.send(data);\n      return true;\n    }\n    broadcast(data) {\n      var delivered = 0;\n      this.peers.forEach(function(link) {\n        if (link.open) {\n          link.send(data);\n          delivered++;\n        }\n      });\n      return delivered;\n    }\n    close(peerId) {\n      if (peerId == null) {\n        Array.from(this.links.values()).forEach((link) => this._end(link, true));\n      } else {\n        this.links.forEach((link) => {\n          if (link.peerId === peerId) this._end(link, true);\n        });\n      }\n      return this;\n    }\n    destroy() {\n      if (this._closed) return this;\n      this._closed = true;\n      if (this._rejectReady) this._rejectReady(new Error("Network has been closed"));\n      this.close();\n      clearInterval(this._heartbeat);\n      this._heartbeat = null;\n      var socket = this.socket;\n      this.socket = null;\n      if (socket) {\n        socket.onopen = socket.onmessage = socket.onerror = socket.onclose = null;\n        if (socket.readyState < 2) socket.close();\n      }\n      this.state = "closed";\n      this._emit("close");\n      this.listeners.clear();\n      return this;\n    }\n    _brokerUrl() {\n      var location = globalThis.location;\n      var host = this.options.host || location?.hostname || "0.peerjs.com";\n      var secure = this.options.secure ?? (host === "0.peerjs.com" || location?.protocol === "https:");\n      var port = this.options.port ?? (secure ? 443 : 9e3);\n      var path = this.options.path || "/";\n      if (!path.startsWith("/")) path = "/" + path;\n      if (!path.endsWith("/")) path += "/";\n      var url = new URL((secure ? "wss:" : "ws:") + "//" + host + ":" + port + path + "peerjs");\n      url.searchParams.set("key", this.options.key || "peerjs");\n      url.searchParams.set("id", this.id);\n      url.searchParams.set("token", this.token);\n      url.searchParams.set("version", SIGNALING_VERSION);\n      return url.href;\n    }\n    _signal(message) {\n      if (this.socket && this.socket.readyState === 1) this.socket.send(JSON.stringify(message));\n    }\n    _route(message) {\n      var payload = message.payload || {};\n      switch (message.type) {\n        case "OFFER":\n          if (payload.type === "data") this._acceptOffer(message.src, payload);\n          break;\n        case "ANSWER":\n          this._acceptAnswer(payload);\n          break;\n        case "CANDIDATE":\n          this._acceptCandidate(payload);\n          break;\n        case "LEAVE":\n          Array.from(this.links.values()).forEach((link) => {\n            if (link.peerId === message.src) this._end(link, false);\n          });\n          break;\n        case "EXPIRE":\n          this._emit("error", new Error("Peer unavailable: " + (message.src || "unknown")));\n          break;\n        case "ID-TAKEN":\n        case "INVALID-KEY":\n        case "ERROR":\n          this._emit("error", new Error(payload.msg || message.type));\n          break;\n        default:\n          this._emit("signal", message);\n      }\n    }\n    _newLink(peerId, connectionId, options = {}) {\n      var RTCPeerConnectionType = this.options.RTCPeerConnection || globalThis.RTCPeerConnection;\n      if (!RTCPeerConnectionType) throw new Error("WebRTC is unavailable");\n      var pc = new RTCPeerConnectionType(options.config || this.options.config || DEFAULT_CONFIG);\n      var listeners = /* @__PURE__ */ new Map();\n      var self2 = this;\n      var link = {\n        peerId,\n        connectionId,\n        label: options.label || connectionId,\n        metadata: options.metadata,\n        serialization: options.serialization || "json",\n        reliable: options.reliable !== false,\n        pc,\n        channel: null,\n        open: false,\n        on: function(name, callback) {\n          if (!listeners.has(name)) listeners.set(name, /* @__PURE__ */ new Set());\n          listeners.get(name).add(callback);\n          return this;\n        },\n        once: function(name, callback) {\n          var onceCallback = function() {\n            this.off(name, onceCallback);\n            callback.apply(null, arguments);\n          }.bind(this);\n          return this.on(name, onceCallback);\n        },\n        off: function(name, callback) {\n          if (listeners.has(name)) listeners.get(name).delete(callback);\n          return this;\n        },\n        emit: function(name) {\n          var args = Array.prototype.slice.call(arguments, 1);\n          Array.from(listeners.get(name) || []).forEach(function(callback) {\n            callback.apply(null, args);\n          });\n        },\n        send: function(data) {\n          if (!this.open || !this.channel || this.channel.readyState !== "open") throw new Error("Connection is not open");\n          this.channel.send(this.serialization === "json" ? JSON.stringify(data) : data);\n        },\n        close: function() {\n          self2._end(link, true);\n        }\n      };\n      this.links.set(connectionId, link);\n      pc.onicecandidate = function(event) {\n        if (event.candidate && event.candidate.candidate) {\n          self2._signal({ type: "CANDIDATE", dst: peerId, payload: { type: "data", connectionId, candidate: event.candidate } });\n        }\n      };\n      pc.ondatachannel = function(event) {\n        link.channel = event.channel;\n        link.label = event.channel.label;\n        self2._watchChannel(link);\n      };\n      pc.onconnectionstatechange = function() {\n        if (pc.connectionState === "failed") self2._fail(link, new Error("WebRTC connection failed"));\n        else if (pc.connectionState === "closed") self2._end(link, false);\n      };\n      return link;\n    }\n    _watchChannel(link) {\n      var channel = link.channel;\n      channel.onopen = () => {\n        if (link.open || link._ended) return;\n        link.open = true;\n        this.peers.set(link.peerId, link);\n        link.emit("open", link);\n        this._emit("connection", link);\n      };\n      channel.onmessage = (event) => {\n        var packet = event.data;\n        if (link.serialization === "json" && typeof packet === "string") {\n          try {\n            packet = JSON.parse(packet);\n          } catch (error) {\n          }\n        }\n        if (packet && packet.__peerData && packet.__peerData.type === "close") {\n          this._end(link, false);\n          return;\n        }\n        link.emit("data", packet);\n        this._emit("data", packet, link);\n      };\n      channel.onerror = (error) => this._fail(link, error);\n      channel.onclose = () => this._end(link, false);\n    }\n    async _acceptOffer(peerId, payload) {\n      if (!peerId || !payload.connectionId || !payload.sdp) return;\n      var previous = this.links.get(payload.connectionId);\n      if (previous) this._end(previous, false);\n      var link = this._newLink(peerId, payload.connectionId, payload);\n      link.label = payload.label || payload.connectionId;\n      link.metadata = payload.metadata;\n      link.serialization = payload.serialization || "json";\n      link.reliable = payload.reliable !== false;\n      try {\n        await link.pc.setRemoteDescription(payload.sdp);\n        await this._drainCandidates(link);\n        var answer = await link.pc.createAnswer();\n        await link.pc.setLocalDescription(answer);\n        this._signal({ type: "ANSWER", dst: peerId, payload: { type: "data", connectionId: link.connectionId, sdp: link.pc.localDescription } });\n      } catch (error) {\n        this._fail(link, error);\n      }\n    }\n    async _acceptAnswer(payload) {\n      var link = this.links.get(payload.connectionId);\n      if (!link || !payload.sdp) return;\n      try {\n        await link.pc.setRemoteDescription(payload.sdp);\n        await this._drainCandidates(link);\n      } catch (error) {\n        this._fail(link, error);\n      }\n    }\n    async _acceptCandidate(payload) {\n      if (!payload.connectionId || !payload.candidate) return;\n      var link = this.links.get(payload.connectionId);\n      if (!link || !link.pc.remoteDescription) {\n        if (!this.candidates.has(payload.connectionId)) this.candidates.set(payload.connectionId, []);\n        this.candidates.get(payload.connectionId).push(payload.candidate);\n        return;\n      }\n      try {\n        await link.pc.addIceCandidate(payload.candidate);\n      } catch (error) {\n        this._emit("error", error, link);\n      }\n    }\n    async _drainCandidates(link) {\n      var queued = this.candidates.get(link.connectionId) || [];\n      this.candidates.delete(link.connectionId);\n      for (var i = 0; i < queued.length; i++) await link.pc.addIceCandidate(queued[i]);\n    }\n    _fail(link, error) {\n      link.emit("error", error);\n      this._emit("error", error, link);\n      this._end(link, false);\n    }\n    _end(link, notifyPeer) {\n      if (!link || link._ended) return;\n      link._ended = true;\n      if (notifyPeer && link.channel && link.channel.readyState === "open") {\n        try {\n          link.channel.send(CLOSE_PACKET);\n        } catch (error) {\n        }\n      }\n      link.open = false;\n      if (link.channel && link.channel.readyState !== "closed") {\n        link.channel.onopen = link.channel.onmessage = link.channel.onerror = link.channel.onclose = null;\n        try {\n          link.channel.close();\n        } catch (error) {\n        }\n      }\n      if (link.pc.signalingState !== "closed") {\n        link.pc.onicecandidate = link.pc.ondatachannel = link.pc.onconnectionstatechange = null;\n        try {\n          link.pc.close();\n        } catch (error) {\n        }\n      }\n      this.links.delete(link.connectionId);\n      if (this.peers.get(link.peerId) === link) this.peers.delete(link.peerId);\n      this.candidates.delete(link.connectionId);\n      link.emit("close");\n      this._emit("connectionclose", link);\n    }\n    _emit(event) {\n      var args = Array.prototype.slice.call(arguments, 1);\n      Array.from(this.listeners.get(event) || []).forEach(function(callback) {\n        try {\n          callback.apply(null, args);\n        } catch (error) {\n          setTimeout(function() {\n            throw error;\n          }, 0);\n        }\n      });\n    }\n    static _makeId() {\n      return String(Math.floor(1e5 + Math.random() * 9e5));\n    }\n    static _makeToken() {\n      if (globalThis.crypto && globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID().replace(/-/g, "");\n      return Date.now().toString(36) + Math.random().toString(36).slice(2);\n    }\n  };\n\n  // src/Core/Multiplayer.js\n  var Multiplayer = class {\n    constructor(options = {}) {\n      this.network = new PeerNetwork(options);\n    }\n    getPeerId() {\n      return this.network.id;\n    }\n    getConnectedIds() {\n      return this.network.getConnectedIds();\n    }\n    bindDataCallback(callback) {\n      this.network.off("data", this._dataListener);\n      this._dataListener = (data, connection) => callback(data, connection);\n      this.network.on("data", this._dataListener);\n      return this;\n    }\n    setConnectPeerCallback(callback) {\n      this.network.off("connection", this._connectListener);\n      this._connectListener = (connection) => callback(connection);\n      this.network.on("connection", this._connectListener);\n      return this;\n    }\n    setPeerCloseCallback(callback) {\n      this.network.off("connectionclose", this._closeListener);\n      this._closeListener = (connection) => callback(connection);\n      this.network.on("connectionclose", this._closeListener);\n      return this;\n    }\n    createPeer(peerOptions = {}) {\n      this.network.options = Object.assign({}, this.network.options, peerOptions);\n      return this.network.start();\n    }\n    connectPeer(peerId, peerOptions = {}) {\n      this.network.options = Object.assign({}, this.network.options, peerOptions);\n      return this.network.connect(peerId);\n    }\n    sendToAll(data) {\n      return this.network.broadcast(data);\n    }\n    sendToPeer(data, peerId) {\n      return peerId == null ? this.network.broadcast(data) : this.network.send(peerId, data);\n    }\n    closePeer(peerId) {\n      return this.network.close(peerId);\n    }\n    isPeerDisconnected() {\n      return this.network.state !== "ready";\n    }\n    destroy() {\n      return this.network.destroy();\n    }\n  };\n\n  // src/Core/AssetManager.js\n  var AssetManager = class _AssetManager {\n    static _shared = null;\n    static get shared() {\n      if (!_AssetManager._shared) {\n        _AssetManager._shared = new _AssetManager();\n      }\n      return _AssetManager._shared;\n    }\n    constructor() {\n      this._cache = /* @__PURE__ */ new Map();\n      this._loaders = /* @__PURE__ */ new Map();\n      this.registerLoader("image", (url, options = {}) => {\n        return new Promise((resolve, reject) => {\n          const image = new Image();\n          if (options.crossOrigin !== void 0) {\n            image.crossOrigin = options.crossOrigin;\n          }\n          image.onload = () => resolve(image);\n          image.onerror = () => reject(new GameLibError(`Failed to load image: ${url}`));\n          image.src = url;\n        });\n      });\n      this.registerLoader("json", async (url, options = {}) => {\n        const response = await fetch(url, options.fetchOptions);\n        if (!response.ok) {\n          throw new GameLibError(`Failed to load JSON "${url}": ${response.status}`);\n        }\n        return response.json();\n      });\n      this.registerLoader("text", async (url, options = {}) => {\n        const response = await fetch(url, options.fetchOptions);\n        if (!response.ok) {\n          throw new GameLibError(`Failed to load text "${url}": ${response.status}`);\n        }\n        return response.text();\n      });\n      this.registerLoader("arrayBuffer", async (url, options = {}) => {\n        const response = await fetch(url, options.fetchOptions);\n        if (!response.ok) {\n          throw new GameLibError(`Failed to load data "${url}": ${response.status}`);\n        }\n        return response.arrayBuffer();\n      });\n    }\n    registerLoader(type, loader) {\n      if (typeof loader !== "function") {\n        throw new TypeError("Asset loader must be a function");\n      }\n      this._loaders.set(type, loader);\n      return this;\n    }\n    load(type, url, options = {}) {\n      const loader = this._loaders.get(type);\n      if (!loader) {\n        return Promise.reject(new GameLibError(`No asset loader registered for type "${type}"`));\n      }\n      const key = `${type}:${url}`;\n      if (this._cache.has(key)) {\n        return this._cache.get(key);\n      }\n      const promise = Promise.resolve().then(() => loader(url, options)).catch((error) => {\n        this._cache.delete(key);\n        throw error;\n      });\n      this._cache.set(key, promise);\n      return promise;\n    }\n    loadImage(url, options) {\n      return this.load("image", url, options);\n    }\n    loadJSON(url, options) {\n      return this.load("json", url, options);\n    }\n    loadText(url, options) {\n      return this.load("text", url, options);\n    }\n    loadArrayBuffer(url, options) {\n      return this.load("arrayBuffer", url, options);\n    }\n    async loadBatch(manifest, onProgress = null) {\n      const total = manifest.length;\n      let completed = 0;\n      const entries = await Promise.all(manifest.map(async (asset) => {\n        try {\n          const value = await this.load(asset.type, asset.url, asset.options);\n          return [asset.name, value];\n        } finally {\n          completed++;\n          if (onProgress) {\n            onProgress({\n              completed,\n              total,\n              progress: total === 0 ? 1 : completed / total,\n              asset\n            });\n          }\n        }\n      }));\n      return Object.fromEntries(entries);\n    }\n    has(type, url) {\n      return this._cache.has(`${type}:${url}`);\n    }\n    unload(type, url) {\n      return this._cache.delete(`${type}:${url}`);\n    }\n    clear() {\n      this._cache.clear();\n    }\n  };\n\n  // src/Core/Matrix/index.js\n  var Matrix = class {\n    constructor() {\n      throw new GameLibError("Class Matrix may not be constructed!");\n    }\n    static mat4 = mat4;\n  };\n\n  // src/Core/Analytics/GlobalCollector.js\n  var SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";\n  var MAX_QUEUE_SIZE = 200;\n  var GlobalCollector = class {\n    constructor(sessionId) {\n      this._sessionId = sessionId;\n      this._socket = null;\n      this._eventQueue = [];\n      this._closed = false;\n      this._retryDelay = 1e3;\n    }\n    get sessionId() {\n      return this._sessionId;\n    }\n    _setConfig(config) {\n      this._config = config;\n    }\n    _connect() {\n      if (this._closed || this._eventQueue.length === 0 || this._reconnectTimer || typeof WebSocket !== "function") return;\n      if (this._socket) {\n        const readyState = this._socket.readyState;\n        if (readyState === void 0 || readyState === null || readyState !== 3) return;\n        this._socket = null;\n      }\n      try {\n        const socket = new WebSocket(SOCKET_URL);\n        this._socket = socket;\n        socket.addEventListener("open", () => {\n          this._retryDelay = 1e3;\n          while (this._eventQueue.length && socket.readyState === WebSocket.OPEN) {\n            try {\n              socket.send(this._eventQueue[0]);\n              this._eventQueue.shift();\n            } catch (error) {\n              try {\n                socket.close();\n              } catch (closeError) {\n              }\n              break;\n            }\n          }\n        });\n        socket.addEventListener("close", () => {\n          if (this._socket === socket) this._socket = null;\n          this._scheduleReconnect();\n        });\n        socket.addEventListener("error", () => {\n          if (this._socket === socket) this._socket = null;\n          try {\n            socket.close();\n          } catch (error) {\n          }\n          this._scheduleReconnect();\n        });\n      } catch (error) {\n        this._scheduleReconnect();\n      }\n    }\n    _scheduleReconnect() {\n      if (this._closed || this._eventQueue.length === 0 || this._reconnectTimer) return;\n      const delay = this._retryDelay;\n      this._retryDelay = Math.min(this._retryDelay * 2, 3e4);\n      this._reconnectTimer = setTimeout(() => {\n        this._reconnectTimer = null;\n        this._connect();\n      }, delay);\n    }\n    send(event) {\n      try {\n        const message = JSON.stringify({ type: "EVENT", data: event });\n        if (this._socket && this._socket.readyState === WebSocket.OPEN) {\n          try {\n            this._socket.send(message);\n            return;\n          } catch (error) {\n          }\n        }\n        if (this._eventQueue.length < MAX_QUEUE_SIZE) {\n          this._eventQueue.push(message);\n          this._connect();\n        }\n      } catch (error) {\n      }\n    }\n    close() {\n      this._closed = true;\n      if (this._reconnectTimer) clearTimeout(this._reconnectTimer);\n      this._reconnectTimer = null;\n      this._eventQueue.length = 0;\n      const socket = this._socket;\n      this._socket = null;\n      if (socket) socket.close();\n    }\n  };\n\n  // src/Core/Analytics/Event.js\n  function getBrowserFamily(userAgent) {\n    const ua = userAgent || "";\n    if (/Edg\\//.test(ua)) return "Edge";\n    if (/Firefox\\//.test(ua)) return "Firefox";\n    if (/Chrome\\//.test(ua) && !/Chromium\\//.test(ua)) return "Chrome";\n    if (/Chromium\\//.test(ua)) return "Chromium";\n    if (/Safari\\//.test(ua) && !/Chrome\\//.test(ua)) return "Safari";\n    return "Other";\n  }\n  function getOSFamily(userAgent) {\n    const ua = userAgent || "";\n    if (/Android/i.test(ua)) return "Android";\n    if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";\n    if (/Windows/i.test(ua)) return "Windows";\n    if (/Mac OS/i.test(ua)) return "macOS";\n    if (/Linux/i.test(ua)) return "Linux";\n    return "Other";\n  }\n  function getDeviceClass(userAgent) {\n    const ua = userAgent || "";\n    if (/iPad|Tablet/i.test(ua)) return "tablet";\n    if (/Mobi|iPhone|Android/i.test(ua)) return "mobile";\n    return "desktop";\n  }\n  var Event = class {\n    constructor(name, properties = {}) {\n      this.sessionId = null;\n      this.id = Utils.UUID();\n      this.name = name;\n      this.timestamp = Date.now();\n      const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";\n      this.runtime = {\n        gameLibVersion: "1.2.2",\n        browser: getBrowserFamily(ua),\n        os: getOSFamily(ua),\n        deviceClass: getDeviceClass(ua),\n        graphicsSupport: Utils.getGraphicsSupport()\n      };\n      Object.assign(this, properties);\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/CreateEngine.js\n  var CreateEngine = class extends Event {\n    constructor() {\n      super("CreateEngine");\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/LoadFinish.js\n  var LoadFinish = class extends Event {\n    constructor() {\n      super("LoadFinish");\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/LoadStart.js\n  var LoadStart = class extends Event {\n    constructor() {\n      super("LoadStart");\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/ConfigChanged.js\n  var ConfigChanged = class extends Event {\n    constructor() {\n      super("ConfigChanged", { customAnalyticsConfigured: true });\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/CustomEvent.js\n  var CustomEvent = class extends Event {\n    constructor(name, properties = {}) {\n      super("CustomEvent");\n      this.eventName = name;\n      this.properties = properties;\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/EngineError.js\n  var EngineError = class extends Event {\n    constructor(error, component = "engine") {\n      const errorType = error && typeof error.name === "string" ? error.name.slice(0, 80) : "Error";\n      const safeComponent = typeof component === "string" ? component.slice(0, 80) : "engine";\n      super("EngineError", { component: safeComponent, errorType });\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/FeatureUsed.js\n  var FeatureUsed = class extends Event {\n    constructor(feature) {\n      super("FeatureUsed", { feature });\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/PerformanceSummary.js\n  var PerformanceSummary = class extends Event {\n    constructor(sample) {\n      super("PerformanceSummary", sample);\n    }\n  };\n\n  // src/Core/Analytics/EventTypes/index.js\n  var EventTypes = class {\n    constructor() {\n      throw new GameLibError("Class EventTypes may not be constructed!");\n    }\n    static CreateEngine = CreateEngine;\n    static LoadFinish = LoadFinish;\n    static LoadStart = LoadStart;\n    static ConfigChanged = ConfigChanged;\n    static CustomEvent = CustomEvent;\n    static EngineError = EngineError;\n    static FeatureUsed = FeatureUsed;\n    static PerformanceSummary = PerformanceSummary;\n  };\n\n  // src/Core/Analytics/Config.js\n  var Config = class {\n    constructor(options = {}) {\n      if (typeof options === "string") options = { gameName: options };\n      const gameName = typeof options.gameName === "string" ? options.gameName.trim() : "";\n      const customServer = typeof options.customServer === "string" ? options.customServer.trim() : "";\n      if (!gameName) throw new TypeError("Analytics.Config requires a non-empty gameName.");\n      if (!customServer) throw new TypeError("Analytics.Config requires a customServer URL.");\n      let parsed;\n      try {\n        parsed = new URL(customServer);\n      } catch (error) {\n        throw new TypeError("Analytics.Config customServer must be a valid URL.");\n      }\n      if (parsed.protocol !== "ws:" && parsed.protocol !== "wss:") {\n        throw new TypeError("Analytics.Config customServer must use ws:// or wss://.");\n      }\n      if (parsed.username || parsed.password) throw new TypeError("Do not put credentials in customServer.");\n      this.gameName = gameName;\n      this.customServer = parsed.toString();\n    }\n  };\n\n  // src/Core/Analytics/CustomCollector.js\n  var CustomCollector = class {\n    constructor(config, sessionId) {\n      this._config = config;\n      this._sessionId = sessionId;\n      this._queue = [];\n      this._socket = null;\n      this._closed = false;\n      this._connect();\n    }\n    _connect() {\n      if (this._closed || typeof WebSocket !== "function") return;\n      if (this._socket) {\n        const readyState = this._socket.readyState;\n        if (readyState === void 0 || readyState === null || readyState !== 3) return;\n        this._socket = null;\n      }\n      try {\n        const socket = new WebSocket(this._config.customServer);\n        this._socket = socket;\n        socket.addEventListener("open", () => {\n          if (this._socket !== socket) return;\n          socket.send(JSON.stringify({ type: "CONNECT", protocol: "gamelib-analytics-v1", gameName: this._config.gameName, sessionId: this._sessionId }));\n          while (this._queue.length && socket.readyState === WebSocket.OPEN) socket.send(this._queue.shift());\n        });\n        socket.addEventListener("close", () => {\n          if (this._socket === socket) this._socket = null;\n        });\n        socket.addEventListener("error", () => {\n          if (this._socket === socket) this._socket = null;\n          try {\n            socket.close();\n          } catch (error) {\n          }\n        });\n      } catch (error) {\n        this._socket = null;\n      }\n    }\n    send(event) {\n      const message = JSON.stringify({ type: "EVENT", protocol: "gamelib-analytics-v1", gameName: this._config.gameName, sessionId: this._sessionId, data: event });\n      if (this._socket && this._socket.readyState === WebSocket.OPEN) {\n        try {\n          this._socket.send(message);\n          return true;\n        } catch (error) {\n        }\n      }\n      if (this._queue.length < 100) this._queue.push(message);\n      return false;\n    }\n    close() {\n      this._closed = true;\n      this._queue.length = 0;\n      const socket = this._socket;\n      this._socket = null;\n      if (socket) socket.close();\n    }\n  };\n\n  // src/Core/Analytics/GlobalHooks.js\n  var GlobalHooks = class {\n    constructor(collector) {\n      this._collector = collector;\n      this._loadStartedAt = null;\n      this._report(new EventTypes.CreateEngine());\n    }\n    _report(event) {\n      event.sessionId = this._collector.sessionId;\n      this._collector.send(event);\n    }\n    report(eventId) {\n      if (eventId === "loadFinished") {\n        const now = Date.now();\n        const durationMs = this._loadStartedAt === null ? null : Math.max(0, now - this._loadStartedAt);\n        this._loadStartedAt = null;\n        const event = new EventTypes.LoadFinish();\n        event.loadDurationMs = durationMs;\n        this._report(event);\n      } else if (eventId === "loadStarted") {\n        this._loadStartedAt = Date.now();\n        this._report(new EventTypes.LoadStart());\n      } else if (eventId instanceof EventTypes.ConfigChanged || eventId instanceof EventTypes.EngineError || eventId instanceof EventTypes.FeatureUsed || eventId instanceof EventTypes.PerformanceSummary) {\n        this._report(eventId);\n      }\n    }\n  };\n\n  // src/Core/Analytics/index.js\n  var PERFORMANCE_REPORT_INTERVAL_MS = 3e4;\n  var PERFORMANCE_SAMPLE_INTERVAL_MS = 1e3;\n  var Analytics = class {\n    constructor(enable, options = {}) {\n      this._sessionId = Utils.getRandomString(40);\n      this._config = null;\n      this.customCollector = null;\n      this._globalCollector = null;\n      this._globalHooks = null;\n      this._optedOut = false;\n      this._reportedFeatures = /* @__PURE__ */ new Set();\n      this._frameRates = [];\n      this._autoFrameRate = Boolean(options.autoFrameRate);\n      this._frameRateFrameCount = 0;\n      this._frameRateWindowStartedAt = 0;\n      this._lastFrameRateSampleAt = 0;\n      this._lastPerformanceReportAt = 0;\n      this._frameRateRequest = null;\n      if (!enable) this.setOptOut(true);\n      this._createCollectors();\n      if (this._autoFrameRate) this._startFrameRateMonitor();\n    }\n    _createCollectors() {\n      if (this._optedOut) return;\n      this._globalCollector = new GlobalCollector(this._sessionId);\n      this._globalHooks = new GlobalHooks(this._globalCollector);\n      if (this._config) {\n        this._globalCollector._setConfig(this._config);\n        this.customCollector = new CustomCollector(this._config, this._sessionId);\n      }\n    }\n    setOptOut(optedOut = true) {\n      const nextValue = Boolean(optedOut);\n      if (nextValue === this._optedOut) return this;\n      this._optedOut = nextValue;\n      this._frameRates = [];\n      this._frameRateFrameCount = 0;\n      this._frameRateWindowStartedAt = 0;\n      this._lastFrameRateSampleAt = 0;\n      this._lastPerformanceReportAt = 0;\n      if (this._optedOut) {\n        this._stopFrameRateMonitor();\n        if (this._globalCollector) this._globalCollector.close();\n        if (this.customCollector) this.customCollector.close();\n        this._globalCollector = null;\n        this._globalHooks = null;\n        this.customCollector = null;\n      } else {\n        this._createCollectors();\n        if (this._autoFrameRate) this._startFrameRateMonitor();\n      }\n      return this;\n    }\n    get optedOut() {\n      return this._optedOut;\n    }\n    setConfig(config) {\n      const validatedConfig = config instanceof Config ? config : new Config(config);\n      if (this.customCollector) this.customCollector.close();\n      this._config = validatedConfig;\n      if (!this._optedOut) {\n        this._globalCollector._setConfig(validatedConfig);\n        this.customCollector = new CustomCollector(validatedConfig, this._sessionId);\n        this._reportGlobalEvent(new EventTypes.ConfigChanged());\n      }\n      return this;\n    }\n    reportCustomEvent(name, properties = {}) {\n      if (this._optedOut) return false;\n      if (!this._config || !this.customCollector) throw new Error("Custom analytics requires setConfig({ gameName, customServer }) first.");\n      if (typeof name !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(name)) throw new TypeError("Invalid custom event name.");\n      if (!properties || typeof properties !== "object" || Array.isArray(properties)) throw new TypeError("Custom event properties must be an object.");\n      const event = new EventTypes.CustomEvent(name, properties);\n      event.sessionId = this._sessionId;\n      return this.customCollector.send(event);\n    }\n    reportEngineError(error, component = "engine") {\n      this._reportGlobalEvent(new EventTypes.EngineError(error, component));\n    }\n    reportFeatureUsed(feature) {\n      if (this._optedOut || typeof feature !== "string" || !/^[a-zA-Z0-9_.-]{1,80}$/.test(feature) || this._reportedFeatures.has(feature)) return;\n      this._reportedFeatures.add(feature);\n      this._reportGlobalEvent(new EventTypes.FeatureUsed(feature));\n    }\n    setAutoFrameRate(enabled = true) {\n      this._autoFrameRate = Boolean(enabled);\n      this._frameRates = [];\n      this._frameRateFrameCount = 0;\n      this._frameRateWindowStartedAt = 0;\n      this._lastFrameRateSampleAt = 0;\n      this._lastPerformanceReportAt = 0;\n      if (this._autoFrameRate && !this._optedOut) this._startFrameRateMonitor();\n      else this._stopFrameRateMonitor();\n      return this;\n    }\n    get autoFrameRate() {\n      return this._autoFrameRate;\n    }\n    _startFrameRateMonitor() {\n      if (this._frameRateRequest !== null || typeof requestAnimationFrame !== "function" || this._optedOut) return;\n      this._frameRateWindowStartedAt = 0;\n      const sampleFrame = (timestamp) => {\n        this._frameRateRequest = null;\n        if (!this._autoFrameRate || this._optedOut) return;\n        if (!this._frameRateWindowStartedAt) {\n          this._frameRateWindowStartedAt = timestamp;\n          this._lastFrameRateSampleAt = timestamp;\n        }\n        this._frameRateFrameCount++;\n        if (timestamp - this._lastFrameRateSampleAt >= PERFORMANCE_SAMPLE_INTERVAL_MS) {\n          const elapsed = timestamp - this._frameRateWindowStartedAt;\n          const fps = this._frameRateFrameCount * 1e3 / elapsed;\n          this._recordFrameRateSample(fps, Date.now());\n          this._frameRateFrameCount = 0;\n          this._frameRateWindowStartedAt = timestamp;\n          this._lastFrameRateSampleAt = timestamp;\n        }\n        this._frameRateRequest = requestAnimationFrame(sampleFrame);\n      };\n      this._frameRateRequest = requestAnimationFrame(sampleFrame);\n    }\n    _stopFrameRateMonitor() {\n      if (this._frameRateRequest !== null && typeof cancelAnimationFrame === "function") {\n        cancelAnimationFrame(this._frameRateRequest);\n      }\n      this._frameRateRequest = null;\n    }\n    recordFrameRate(fps) {\n      if (this._optedOut || !Number.isFinite(fps) || fps <= 0) return;\n      this._recordFrameRateSample(fps, Date.now());\n    }\n    _recordFrameRateSample(fps, now) {\n      this._frameRates.push(fps);\n      if (!this._lastPerformanceReportAt) this._lastPerformanceReportAt = now;\n      if (now - this._lastPerformanceReportAt < PERFORMANCE_REPORT_INTERVAL_MS) return;\n      const samples = this._frameRates;\n      if (!samples.length) return;\n      const sorted = samples.slice().sort((a, b) => a - b);\n      const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;\n      this._reportGlobalEvent(new EventTypes.PerformanceSummary({\n        sampleCount: samples.length,\n        averageFps: Math.round(average),\n        medianFps: Math.round(sorted[Math.floor(sorted.length / 2)]),\n        minFps: Math.round(sorted[0]),\n        maxFps: Math.round(sorted[sorted.length - 1])\n      }));\n      this._frameRates = [];\n      this._lastPerformanceReportAt = now;\n    }\n    _reportGlobalEvent(eventId) {\n      if (!this._optedOut && this._globalHooks) this._globalHooks.report(eventId);\n    }\n    close() {\n      this._stopFrameRateMonitor();\n      if (this._globalCollector) this._globalCollector.close();\n      if (this.customCollector) this.customCollector.close();\n      this._globalCollector = null;\n      this._globalHooks = null;\n      this.customCollector = null;\n    }\n    static GlobalCollector = GlobalCollector;\n    static Event = Event;\n    static EventTypes = EventTypes;\n    static Config = Config;\n    static CustomCollector = CustomCollector;\n    static GlobalHooks = GlobalHooks;\n  };\n\n  // src/Core/Loading.js\n  var Loading = class _Loading {\n    constructor() {\n      throw new GameLibCore.Error("Class Loading may not be constructed!");\n    }\n    static DEFAULT_CONFIG = {\n      background: "#10131c",\n      logo: null,\n      status: "Loading\\u2026",\n      progress: null,\n      textColor: "#ffffff",\n      mutedTextColor: "#aab3c5",\n      progressTrackColor: "#343b4d",\n      progressColor: "#78e0a3",\n      accentColor: "#78e0a3",\n      font: "16px sans-serif",\n      title: "LOADING",\n      titleFont: "bold 36px sans-serif",\n      progressWidth: 280,\n      progressHeight: 12,\n      logoWidth: 96,\n      logoHeight: 96,\n      padding: 24\n    };\n    static render(canvas, ctx, config = {}) {\n      if (!canvas || !ctx || typeof ctx.save !== "function") {\n        return;\n      }\n      const isDrawable = (img) => Boolean(img && img.complete !== false && (img.naturalWidth || img.width || 0) > 0);\n      const traceRoundRect = (x, y, w, h, r) => {\n        if (typeof ctx.roundRect === "function") {\n          ctx.roundRect(x, y, w, h, r);\n          return;\n        }\n        const rad = Math.max(0, Math.min(r, w / 2, h / 2));\n        ctx.moveTo(x + rad, y);\n        ctx.arcTo(x + w, y, x + w, y + h, rad);\n        ctx.arcTo(x + w, y + h, x, y + h, rad);\n        ctx.arcTo(x, y + h, x, y, rad);\n        ctx.arcTo(x, y, x + w, y, rad);\n        ctx.closePath();\n      };\n      const options = { ..._Loading.DEFAULT_CONFIG, ...config || {} };\n      const width = canvas.width;\n      const height = canvas.height;\n      const centerX = width / 2;\n      const centerY = height / 2;\n      const progressHeight = Math.max(1, Number(options.progressHeight) || _Loading.DEFAULT_CONFIG.progressHeight);\n      const percentageWidth = Number.isFinite(options.progress) ? 42 : 0;\n      const percentageGap = percentageWidth > 0 ? 12 : 0;\n      const maxBarWidth = Math.max(0, width - options.padding * 2 - percentageWidth - percentageGap);\n      const progressWidth = Math.min(Math.max(0, options.progressWidth), maxBarWidth);\n      const barX = centerX - progressWidth / 2;\n      const progressY = centerY + 36;\n      const radius = progressHeight / 2;\n      ctx.save();\n      try {\n        ctx.fillStyle = options.background || _Loading.DEFAULT_CONFIG.background;\n        ctx.fillRect(0, 0, width, height);\n        if (isDrawable(options.backgroundImage)) {\n          const rawOpacity = options.backgroundImageOpacity;\n          const opacity = rawOpacity == null ? 1 : Number(rawOpacity);\n          ctx.save();\n          try {\n            ctx.globalAlpha = Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 1;\n            ctx.drawImage(options.backgroundImage, 0, 0, width, height);\n          } finally {\n            ctx.restore();\n          }\n        }\n        let titleY = centerY - 30;\n        if (isDrawable(options.logo)) {\n          const logoWidth = Math.min(options.logoWidth, Math.max(0, width - options.padding * 2));\n          const logoHeight = Math.min(options.logoHeight, Math.max(0, height - options.padding * 2));\n          ctx.drawImage(options.logo, centerX - logoWidth / 2, centerY - 112, logoWidth, logoHeight);\n          titleY = centerY + 10;\n        }\n        if (options.title) {\n          ctx.fillStyle = options.textColor;\n          ctx.font = options.titleFont;\n          ctx.textAlign = "center";\n          ctx.textBaseline = "middle";\n          ctx.fillText(options.title, centerX, titleY);\n        }\n        ctx.fillStyle = options.progressTrackColor;\n        ctx.beginPath();\n        traceRoundRect(barX, progressY, progressWidth, progressHeight, radius);\n        ctx.fill();\n        if (Number.isFinite(options.progress)) {\n          const progress = Math.min(1, Math.max(0, options.progress));\n          const fillWidth = progressWidth * progress;\n          if (fillWidth > 0) {\n            ctx.fillStyle = options.progressColor;\n            ctx.beginPath();\n            traceRoundRect(barX, progressY, fillWidth, progressHeight, Math.min(radius, fillWidth / 2));\n            ctx.fill();\n          }\n          ctx.fillStyle = options.mutedTextColor;\n          ctx.font = "12px sans-serif";\n          ctx.textAlign = "left";\n          ctx.textBaseline = "middle";\n          ctx.fillText(`${Math.round(progress * 100)}%`, barX + progressWidth + percentageGap, progressY + progressHeight / 2);\n        } else {\n          const segmentWidth = Math.max(24, progressWidth * 0.28);\n          const travel = progressWidth + segmentWidth;\n          const offset = Date.now() / 8 % travel;\n          const segmentX = barX + offset - segmentWidth;\n          ctx.save();\n          try {\n            ctx.beginPath();\n            traceRoundRect(barX, progressY, progressWidth, progressHeight, radius);\n            ctx.clip();\n            ctx.fillStyle = options.progressColor;\n            ctx.beginPath();\n            traceRoundRect(segmentX, progressY, segmentWidth, progressHeight, radius);\n            ctx.fill();\n          } finally {\n            ctx.restore();\n          }\n        }\n        if (options.status) {\n          ctx.fillStyle = options.mutedTextColor;\n          ctx.font = options.font;\n          ctx.textAlign = "center";\n          ctx.textBaseline = "top";\n          ctx.fillText(options.status, centerX, progressY + progressHeight + 14);\n        }\n      } finally {\n        ctx.restore();\n      }\n    }\n  };\n\n  // src/Core/index.js\n  var GameLibCore = class {\n    constructor() {\n      throw new GameLibError("Class GameLibCore may not be constructed!");\n    }\n    static Error = GameLibError;\n    static Utils = Utils;\n    static InputManager = InputManager;\n    static AudioManager = AudioManager;\n    static GameLibBase = GameLibBase;\n    static Storage = Storage;\n    static Store = Store;\n    static FullscreenManager = FullscreenManager;\n    static Multiplayer = Multiplayer;\n    static AssetManager = AssetManager;\n    static Matrix = Matrix;\n    static Analytics = Analytics;\n    static ProceduralNoise = ProceduralNoise;\n    static ScriptError = ScriptError;\n    static TerrainFunctions = TerrainFunctions;\n    static Loading = Loading;\n  };\n\n  // src/Shaders/Material/Vertex/GL1.glsl\n  var GL1_default = "attribute vec3 aVertexPosition;\\nattribute vec3 aVertexNormal;\\nattribute vec4 aVertexColor;\\nattribute vec2 aTextureCoord;\\nuniform mat4 uProjectionMatrix;\\nuniform mat4 uModelViewMatrix;\\nuniform mat4 uNormalMatrix;\\nvarying vec4 vColor;\\nvarying vec2 vUV;\\nvarying vec3 vNormal;\\nvarying vec3 vViewPosition;\\nvoid main() {\\n  vec4 viewPosition = uModelViewMatrix * vec4(aVertexPosition, 1.0);\\n  vColor = aVertexColor;\\n  vUV = aTextureCoord;\\n  vNormal = normalize((uNormalMatrix * vec4(aVertexNormal, 0.0)).xyz);\\n  vViewPosition = viewPosition.xyz;\\n  gl_Position = uProjectionMatrix * viewPosition;\\n}\\n";\n\n  // src/Shaders/Material/Fragment/GL1.glsl\n  var GL1_default2 = "precision mediump float;\\n#define MAX_LIGHTS 8\\nvarying vec4 vColor;\\nvarying vec2 vUV;\\nvarying vec3 vNormal;\\nvarying vec3 vViewPosition;\\nuniform sampler2D uTexture;\\nuniform bool uUseTexture;\\nuniform int uLightCount;\\nuniform int uLightType[MAX_LIGHTS];\\nuniform vec3 uLightColor[MAX_LIGHTS];\\nuniform vec3 uLightVector[MAX_LIGHTS];\\nuniform vec3 uClearColor;\\nuniform float uLightIntensity[MAX_LIGHTS];\\nuniform float uLightRange[MAX_LIGHTS];\\nuniform float uRoughness;\\nuniform float uMetallic;\\nuniform vec4 uEmissive;\\nuniform vec4 uSpecular;\\nuniform float uShininess;\\nuniform samplerCube uEnvironmentMap;\\nuniform int uSkyMode;\\nuniform mat4 uInverseViewMatrix;\\nuniform vec3 uZenithColor;\\nuniform vec3 uHorizonColor;\\nuniform vec3 uGroundColor;\\nuniform vec3 uSunDirection;\\nuniform vec3 uSunColor;\\nuniform float uSunExponent;\\nuniform int uFogEnabled;\\nuniform int uFogMode;\\nuniform vec3 uFogColor;\\nuniform float uFogStart;\\nuniform float uFogEnd;\\nvec3 sampleEnvironment(vec3 reflectDirWorld) {\\n  if (uSkyMode == 1) {\\n    return textureCube(uEnvironmentMap, reflectDirWorld).rgb;\\n  } else if (uSkyMode == 2) {\\n    float len = length(reflectDirWorld);\\n    vec3 dir = len > 0.0001 ? reflectDirWorld / len : vec3(0.0, 1.0, 0.0);\\n    float y = dir.y;\\n    vec3 skyColor;\\n    if (y > 0.0) {\\n      skyColor = mix(uHorizonColor, uZenithColor, pow(max(y, 0.0), 0.6));\\n    } else {\\n      skyColor = mix(uHorizonColor, uGroundColor, pow(max(-y, 0.0), 0.6));\\n    }\\n    float sunLen = length(uSunDirection);\\n    vec3 sunDir = sunLen > 0.0001 ? uSunDirection / sunLen : vec3(0.0, 1.0, 0.0);\\n    float sunDot = max(dot(dir, sunDir), 0.0);\\n    float sunGlow = sunDot > 0.0 ? pow(sunDot, max(uSunExponent, 1.0)) : 0.0;\\n    return skyColor + uSunColor * sunGlow;\\n  }\\n  return vec3(0.0);\\n}\\nvoid calculateLighting(out vec3 ambient, out vec3 diffuse, out vec3 specular, vec3 baseColor) {\\n  vec3 normal = normalize(vNormal);\\n  vec3 viewDir = normalize(-vViewPosition);\\n  ambient = vec3(0.0);\\n  diffuse = vec3(0.0);\\n  specular = vec3(0.0);\\n  float specPower = mix(uShininess, 2.0, uRoughness);\\n  vec3 specColor = mix(uSpecular.rgb, baseColor, uMetallic);\\n  for (int i = 0; i < MAX_LIGHTS; i++) {\\n    if (i >= uLightCount) {\\n      break;\\n    }\\n    if (uLightType[i] == 0) {\\n      ambient += uLightColor[i] * uLightIntensity[i];\\n    } else {\\n      vec3 toLight;\\n      float attenuation = 1.0;\\n      if (uLightType[i] == 1) {\\n        toLight = normalize(uLightVector[i]);\\n      } else {\\n        vec3 delta = uLightVector[i] - vViewPosition;\\n        float distanceToLight = length(delta);\\n        toLight = normalize(delta);\\n        float ratio = distanceToLight / max(uLightRange[i], 0.0001);\\n        attenuation = 1.0 / (1.0 + ratio * ratio);\\n      }\\n      float diff = max(dot(normal, toLight), 0.0);\\n      diffuse += uLightColor[i] * uLightIntensity[i] * diff * attenuation;\\n      vec3 halfVector = normalize(toLight + viewDir);\\n      float specAngle = max(dot(normal, halfVector), 0.0);\\n      float spec = specAngle > 0.0 ? pow(specAngle, specPower) * (1.0 - uRoughness) : 0.0;\\n      specular += uLightColor[i] * specColor * spec * uLightIntensity[i] * attenuation;\\n    }\\n  }\\n}\\nvoid main() {\\n  vec4 color = vColor;\\n  if (color.a == 0.0 && color.rgb == vec3(0.0)) {\\n    color = vec4(1.0);\\n  }\\n  if (uUseTexture) {\\n    color *= texture2D(uTexture, vUV);\\n  }\\n  vec3 envReflection = vec3(0.0);\\n  if (uSkyMode > 0) {\\n    vec3 viewDir = normalize(-vViewPosition);\\n    vec3 normal = normalize(vNormal);\\n    vec3 reflectDirView = reflect(-viewDir, normal);\\n    vec3 reflectDirWorld = (uInverseViewMatrix * vec4(reflectDirView, 0.0)).xyz;\\n    envReflection = sampleEnvironment(reflectDirWorld);\\n  }\\n  vec3 ambientLight, diffuseLight, specularLight;\\n  calculateLighting(ambientLight, diffuseLight, specularLight, color.rgb);\\n  float ambIntensity = max(ambientLight.r, max(ambientLight.g, ambientLight.b));\\n  float ambFactor = clamp(sqrt(ambIntensity), 0.0, 1.0);\\n  vec3 ambientBase = mix(uClearColor, color.rgb * ambientLight, ambFactor);\\n  vec3 metalSpecColor = mix(uSpecular.rgb, color.rgb, uMetallic);\\n  vec3 reflectionComponent = envReflection * metalSpecColor * (1.0 - uRoughness * 0.8);\\n  vec3 diffuseComponent = color.rgb * diffuseLight * (1.0 - uMetallic);\\n  vec3 litRGB = ambientBase + diffuseComponent + specularLight + mix(vec3(0.0), reflectionComponent, uMetallic) + uEmissive.rgb;\\n  if (uFogEnabled == 1 && uFogMode == 0) {\\n    float fogDepth = length(vViewPosition);\\n    float fogFactor = smoothstep(uFogStart, uFogEnd, fogDepth);\\n    litRGB = mix(litRGB, uFogColor, fogFactor);\\n  }\\n  gl_FragColor = vec4(litRGB, color.a);\\n}\\n";\n\n  // src/Shaders/Material/Vertex/GL2.glsl\n  var GL2_default = "#version 300 es\\nin vec3 aVertexPosition;\\nin vec3 aVertexNormal;\\nin vec4 aVertexColor;\\nin vec2 aTextureCoord;\\nuniform mat4 uProjectionMatrix;\\nuniform mat4 uModelViewMatrix;\\nuniform mat4 uNormalMatrix;\\nout vec4 vColor;\\nout vec2 vUV;\\nout vec3 vNormal;\\nout vec3 vViewPosition;\\nvoid main() {\\n  vec4 viewPosition = uModelViewMatrix * vec4(aVertexPosition, 1.0);\\n  vColor = aVertexColor;\\n  vUV = aTextureCoord;\\n  vNormal = normalize((uNormalMatrix * vec4(aVertexNormal, 0.0)).xyz);\\n  vViewPosition = viewPosition.xyz;\\n  gl_Position = uProjectionMatrix * viewPosition;\\n}\\n";\n\n  // src/Shaders/Material/Fragment/GL2.glsl\n  var GL2_default2 = "#version 300 es\\nprecision mediump float;\\n#define MAX_LIGHTS 8\\nin vec4 vColor;\\nin vec2 vUV;\\nin vec3 vNormal;\\nin vec3 vViewPosition;\\nuniform sampler2D uTexture;\\nuniform bool uUseTexture;\\nuniform int uLightCount;\\nuniform int uLightType[MAX_LIGHTS];\\nuniform vec3 uLightColor[MAX_LIGHTS];\\nuniform vec3 uLightVector[MAX_LIGHTS];\\nuniform vec3 uClearColor;\\nuniform float uLightIntensity[MAX_LIGHTS];\\nuniform float uLightRange[MAX_LIGHTS];\\nuniform float uRoughness;\\nuniform float uMetallic;\\nuniform vec4 uEmissive;\\nuniform vec4 uSpecular;\\nuniform float uShininess;\\nuniform samplerCube uEnvironmentMap;\\nuniform int uSkyMode;\\nuniform mat4 uInverseViewMatrix;\\nuniform vec3 uZenithColor;\\nuniform vec3 uHorizonColor;\\nuniform vec3 uGroundColor;\\nuniform vec3 uSunDirection;\\nuniform vec3 uSunColor;\\nuniform float uSunExponent;\\nuniform int uFogEnabled;\\nuniform int uFogMode;\\nuniform vec3 uFogColor;\\nuniform float uFogStart;\\nuniform float uFogEnd;\\nout vec4 outColor;\\nvec3 sampleEnvironment(vec3 reflectDirWorld) {\\n  if (uSkyMode == 1) {\\n    return texture(uEnvironmentMap, reflectDirWorld).rgb;\\n  } else if (uSkyMode == 2) {\\n    float len = length(reflectDirWorld);\\n    vec3 dir = len > 0.0001 ? reflectDirWorld / len : vec3(0.0, 1.0, 0.0);\\n    float y = dir.y;\\n    vec3 skyColor;\\n    if (y > 0.0) {\\n      skyColor = mix(uHorizonColor, uZenithColor, pow(max(y, 0.0), 0.6));\\n    } else {\\n      skyColor = mix(uHorizonColor, uGroundColor, pow(max(-y, 0.0), 0.6));\\n    }\\n    float sunLen = length(uSunDirection);\\n    vec3 sunDir = sunLen > 0.0001 ? uSunDirection / sunLen : vec3(0.0, 1.0, 0.0);\\n    float sunDot = max(dot(dir, sunDir), 0.0);\\n    float sunGlow = sunDot > 0.0 ? pow(sunDot, max(uSunExponent, 1.0)) : 0.0;\\n    return skyColor + uSunColor * sunGlow;\\n  }\\n  return vec3(0.0);\\n}\\nvoid calculateLighting(out vec3 ambient, out vec3 diffuse, out vec3 specular, vec3 baseColor) {\\n  vec3 normal = normalize(vNormal);\\n  vec3 viewDir = normalize(-vViewPosition);\\n  ambient = vec3(0.0);\\n  diffuse = vec3(0.0);\\n  specular = vec3(0.0);\\n  float specPower = mix(uShininess, 2.0, uRoughness);\\n  vec3 specColor = mix(uSpecular.rgb, baseColor, uMetallic);\\n  for (int i = 0; i < MAX_LIGHTS; i++) {\\n    if (i >= uLightCount) {\\n      break;\\n    }\\n    if (uLightType[i] == 0) {\\n      ambient += uLightColor[i] * uLightIntensity[i];\\n    } else {\\n      vec3 toLight;\\n      float attenuation = 1.0;\\n      if (uLightType[i] == 1) {\\n        toLight = normalize(uLightVector[i]);\\n      } else {\\n        vec3 delta = uLightVector[i] - vViewPosition;\\n        float distanceToLight = length(delta);\\n        toLight = normalize(delta);\\n        float ratio = distanceToLight / max(uLightRange[i], 0.0001);\\n        attenuation = 1.0 / (1.0 + ratio * ratio);\\n      }\\n      float diff = max(dot(normal, toLight), 0.0);\\n      diffuse += uLightColor[i] * uLightIntensity[i] * diff * attenuation;\\n      vec3 halfVector = normalize(toLight + viewDir);\\n      float specAngle = max(dot(normal, halfVector), 0.0);\\n      float spec = specAngle > 0.0 ? pow(specAngle, specPower) * (1.0 - uRoughness) : 0.0;\\n      specular += uLightColor[i] * specColor * spec * uLightIntensity[i] * attenuation;\\n    }\\n  }\\n}\\nvoid main() {\\n  vec4 color = vColor;\\n  if (color.a == 0.0 && color.rgb == vec3(0.0)) {\\n    color = vec4(1.0);\\n  }\\n  if (uUseTexture) {\\n    color *= texture(uTexture, vUV);\\n  }\\n  vec3 envReflection = vec3(0.0);\\n  if (uSkyMode > 0) {\\n    vec3 viewDir = normalize(-vViewPosition);\\n    vec3 normal = normalize(vNormal);\\n    vec3 reflectDirView = reflect(-viewDir, normal);\\n    vec3 reflectDirWorld = (uInverseViewMatrix * vec4(reflectDirView, 0.0)).xyz;\\n    envReflection = sampleEnvironment(reflectDirWorld);\\n  }\\n  vec3 ambientLight, diffuseLight, specularLight;\\n  calculateLighting(ambientLight, diffuseLight, specularLight, color.rgb);\\n  float ambIntensity = max(ambientLight.r, max(ambientLight.g, ambientLight.b));\\n  float ambFactor = clamp(sqrt(ambIntensity), 0.0, 1.0);\\n  vec3 ambientBase = mix(uClearColor, color.rgb * ambientLight, ambFactor);\\n  vec3 metalSpecColor = mix(uSpecular.rgb, color.rgb, uMetallic);\\n  vec3 reflectionComponent = envReflection * metalSpecColor * (1.0 - uRoughness * 0.8);\\n  vec3 diffuseComponent = color.rgb * diffuseLight * (1.0 - uMetallic);\\n  vec3 litRGB = ambientBase + diffuseComponent + specularLight + mix(vec3(0.0), reflectionComponent, uMetallic) + uEmissive.rgb;\\n  if (uFogEnabled == 1 && uFogMode == 0) {\\n    float fogDepth = length(vViewPosition);\\n    float fogFactor = smoothstep(uFogStart, uFogEnd, fogDepth);\\n    litRGB = mix(litRGB, uFogColor, fogFactor);\\n  }\\n  outColor = vec4(litRGB, color.a);\\n}\\n";\n\n  // src/3D/Material.js\n  var _materialUniformCache = /* @__PURE__ */ new WeakMap();\n  function _getCachedUniformLoc(gl, program, name) {\n    let map = _materialUniformCache.get(program);\n    if (!map) {\n      map = /* @__PURE__ */ new Map();\n      _materialUniformCache.set(program, map);\n    }\n    if (!map.has(name)) {\n      map.set(name, gl.getUniformLocation(program, name));\n    }\n    return map.get(name);\n  }\n  var Material = class _Material {\n    constructor(gameLib, shader = null) {\n      if (!gameLib) {\n        throw new GameLibCore.Error("Constructing a Material requires a GameLib instance.");\n      }\n      this.gameLib = gameLib;\n      this.program = shader;\n      this.hasColor = false;\n      this.color = null;\n      this.gradient = null;\n      this.texture = null;\n      this.textureUnit = 0;\n      this.uniforms = {};\n      this._roughness = 0.5;\n      this._metallic = 0;\n      this._emissive = [0, 0, 0, 0];\n      this._specular = [1, 1, 1, 1];\n      this._shininess = 32;\n    }\n    setRoughness(roughness) {\n      this._roughness = _Material.normalizeNumber(roughness, 0);\n      return this;\n    }\n    setMetallic(metallic) {\n      this._metallic = _Material.normalizeNumber(metallic, 0);\n      return this;\n    }\n    setEmissive(color) {\n      this._emissive = _Material.normalizeColor(color);\n      return this;\n    }\n    setSpecular(color, shininess = this._shininess) {\n      this._specular = _Material.normalizeColor(color);\n      this._shininess = _Material.normalizeNumber(shininess, 32, 32);\n      return this;\n    }\n    bindUniforms(gl, program, camera = null) {\n      var uTextureLoc = _getCachedUniformLoc(gl, program, "uTexture");\n      if (uTextureLoc !== null) gl.uniform1i(uTextureLoc, 0);\n      var uEnvMapLoc = _getCachedUniformLoc(gl, program, "uEnvironmentMap");\n      if (uEnvMapLoc !== null) gl.uniform1i(uEnvMapLoc, 1);\n      if (this.texture) {\n        gl.activeTexture(gl.TEXTURE0);\n        gl.bindTexture(gl.TEXTURE_2D, this.texture.texture);\n      }\n      var uRoughness = _getCachedUniformLoc(gl, program, "uRoughness");\n      var uMetallic = _getCachedUniformLoc(gl, program, "uMetallic");\n      var uEmissive = _getCachedUniformLoc(gl, program, "uEmissive");\n      var uSpecular = _getCachedUniformLoc(gl, program, "uSpecular");\n      var uShininess = _getCachedUniformLoc(gl, program, "uShininess");\n      if (uRoughness !== null) gl.uniform1f(uRoughness, this._roughness);\n      if (uMetallic !== null) gl.uniform1f(uMetallic, this._metallic);\n      if (uEmissive !== null) gl.uniform4fv(uEmissive, this._emissive);\n      if (uSpecular !== null) gl.uniform4fv(uSpecular, this._specular);\n      if (uShininess !== null) gl.uniform1f(uShininess, this._shininess);\n      var activeSkybox = this.gameLib ? this.gameLib.getSkybox() : null;\n      var uSkyModeLoc = _getCachedUniformLoc(gl, program, "uSkyMode");\n      var skyMode = 0;\n      if (activeSkybox) {\n        if (activeSkybox.texture) {\n          skyMode = 1;\n          gl.activeTexture(gl.TEXTURE1);\n          gl.bindTexture(gl.TEXTURE_CUBE_MAP, activeSkybox.texture);\n        } else if (activeSkybox.zenithColor || activeSkybox.gradientParams) {\n          skyMode = 2;\n          var p = activeSkybox.gradientParams || activeSkybox;\n          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uZenithColor"), p.zenithColor || [0.1, 0.35, 0.8]);\n          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uHorizonColor"), p.horizonColor || [0.7, 0.85, 0.95]);\n          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uGroundColor"), p.groundColor || [0.2, 0.2, 0.2]);\n          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uSunDirection"), p.sunDirection || [0.5, 0.5, -0.5]);\n          gl.uniform3fv(_getCachedUniformLoc(gl, program, "uSunColor"), p.sunColor || [1, 0.9, 0.7]);\n          gl.uniform1f(_getCachedUniformLoc(gl, program, "uSunExponent"), p.sunExponent ?? 256);\n        }\n      }\n      if (uSkyModeLoc !== null) gl.uniform1i(uSkyModeLoc, skyMode);\n      var uInvViewMatrixLoc = _getCachedUniformLoc(gl, program, "uInverseViewMatrix");\n      if (uInvViewMatrixLoc !== null) {\n        var identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];\n        var invView = camera && camera.inverseViewMatrix ? camera.inverseViewMatrix : identity;\n        gl.uniformMatrix4fv(uInvViewMatrixLoc, false, invView);\n      }\n    }\n    static webGL1VertexShader = GL1_default;\n    static webGL1FragmentShader = GL1_default2;\n    static webGL2VertexShader = GL2_default;\n    static webGL2FragmentShader = GL2_default2;\n    static get standardVertexShader() {\n      return _Material.webGL1VertexShader;\n    }\n    static get standardFragmentShader() {\n      return _Material.webGL1FragmentShader;\n    }\n    static normalizeNumber(num, backup, max = 1) {\n      return Math.max(0, Math.min(max, Number(num) || backup));\n    }\n    static normalizeColor(color) {\n      if (!Array.isArray(color)) {\n        return [1, 1, 1, 1];\n      }\n      if (color.length === 3) {\n        return [color[0], color[1], color[2], 1];\n      }\n      if (color.length >= 4) {\n        return [color[0], color[1], color[2], color[3]];\n      }\n      return [1, 1, 1, 1];\n    }\n    static interpolate(a, b, t) {\n      return a + (b - a) * t;\n    }\n    static createStandardProgram(gameLib) {\n      if (!gameLib || !gameLib.webgl) {\n        throw new GameLibCore.Error("Material.createStandardProgram(gameLib) requires a GameLib instance with a WebGL context.");\n      }\n      var webgl = gameLib.webgl;\n      var isWebGL2 = !gameLib.options || gameLib.options.webGL2 !== false;\n      var vertexSource = isWebGL2 ? _Material.webGL2VertexShader : _Material.webGL1VertexShader;\n      var fragmentSource = isWebGL2 ? _Material.webGL2FragmentShader : _Material.webGL1FragmentShader;\n      var vertexShader = gameLib.compileShader(webgl.VERTEX_SHADER, vertexSource);\n      var fragmentShader = gameLib.compileShader(webgl.FRAGMENT_SHADER, fragmentSource);\n      if (!vertexShader || !fragmentShader) {\n        console.warn("[GameLib] Standard material shader compilation failed.");\n        return null;\n      }\n      var program = gameLib.createProgram(vertexShader, fragmentShader);\n      if (!program) {\n        console.warn("[GameLib] Standard material shader linking failed.");\n        return null;\n      }\n      return program;\n    }\n    static getDefaultProgram(gameLib) {\n      return _Material.createStandardProgram(gameLib);\n    }\n    ensureProgram(gameLib = this.gameLib) {\n      if (!this.program && gameLib) {\n        this.program = _Material.createStandardProgram(gameLib);\n      }\n      return this.program;\n    }\n    setColor(color) {\n      this.color = _Material.normalizeColor(color);\n      this.hasColor = true;\n      this.gradient = null;\n      return this;\n    }\n    setTexture(texture) {\n      this.texture = texture;\n      return this;\n    }\n    setGradient(stops, options = {}) {\n      if (!Array.isArray(stops) || stops.length === 0) {\n        this.gradient = null;\n        return this;\n      }\n      this.gradient = {\n        source: options.source || "uv",\n        axis: options.axis || "y",\n        stops: stops.map((stop) => {\n          if (!Array.isArray(stop) || stop.length < 2) {\n            return null;\n          }\n          return [Number(stop[0]), _Material.normalizeColor(stop[1])];\n        }).filter(Boolean).sort((a, b) => a[0] - b[0])\n      };\n      if (this.gradient.stops.length === 0) {\n        this.gradient = null;\n        return this;\n      }\n      this.hasColor = true;\n      this.color = null;\n      return this;\n    }\n    interpolateGradient(value) {\n      if (!this.gradient || this.gradient.stops.length === 0) {\n        return [1, 1, 1, 1];\n      }\n      var stops = this.gradient.stops;\n      if (value <= stops[0][0]) {\n        return stops[0][1];\n      }\n      for (var i = 0; i < stops.length - 1; i++) {\n        var current = stops[i];\n        var next = stops[i + 1];\n        if (value >= current[0] && value <= next[0]) {\n          var t = (value - current[0]) / (next[0] - current[0] || 1);\n          return [\n            _Material.interpolate(current[1][0], next[1][0], t),\n            _Material.interpolate(current[1][1], next[1][1], t),\n            _Material.interpolate(current[1][2], next[1][2], t),\n            _Material.interpolate(current[1][3], next[1][3], t)\n          ];\n        }\n      }\n      return stops[stops.length - 1][1];\n    }\n    getVertexColors(geometry) {\n      var vertexCount = Math.max(1, Math.floor((geometry.positions?.length || 0) / 3));\n      var colors = [];\n      if (!this.hasColor && !this.gradient) {\n        for (var i = 0; i < vertexCount; i++) {\n          colors.push(1, 1, 1, 1);\n        }\n        return new Float32Array(colors);\n      }\n      if (this.gradient) {\n        var axis = (this.gradient.axis || "y").toLowerCase();\n        var source = (this.gradient.source || "uv").toLowerCase();\n        var axisIndex = axis === "x" ? 0 : axis === "z" ? 2 : 1;\n        var coordinates = [];\n        if (source === "position" && Array.isArray(geometry.positions)) {\n          for (var i = 0; i < vertexCount; i++) {\n            coordinates.push(geometry.positions[i * 3 + axisIndex]);\n          }\n        } else if (Array.isArray(geometry.uv)) {\n          var uvIndex = axis === "x" ? 0 : 1;\n          for (var i = 0; i < vertexCount; i++) {\n            coordinates.push(geometry.uv[i * 2 + uvIndex] ?? 0.5);\n          }\n        } else if (Array.isArray(geometry.positions)) {\n          for (var i = 0; i < vertexCount; i++) {\n            coordinates.push(geometry.positions[i * 3 + axisIndex]);\n          }\n        } else {\n          for (var i = 0; i < vertexCount; i++) {\n            coordinates.push(0.5);\n          }\n        }\n        for (var i = 0; i < vertexCount; i++) {\n          var color = this.interpolateGradient(coordinates[i]);\n          colors.push(color[0], color[1], color[2], color[3]);\n        }\n        return new Float32Array(colors);\n      }\n      var baseColor = _Material.normalizeColor(this.color || [1, 1, 1, 1]);\n      for (var i = 0; i < vertexCount; i++) {\n        colors.push(baseColor[0], baseColor[1], baseColor[2], baseColor[3]);\n      }\n      return new Float32Array(colors);\n    }\n  };\n\n  // src/3D/Terrain/ProceduralTerrain.js\n  var DEFAULT_PALETTE = {\n    water: [0.08, 0.26, 0.42, 1],\n    sand: [0.72, 0.62, 0.4, 1],\n    grass: [0.24, 0.48, 0.2, 1],\n    rock: [0.38, 0.36, 0.34, 1],\n    snow: [0.88, 0.91, 0.94, 1]\n  };\n  var HEIGHT_SHAPES = {\n    terrain: (broad) => broad * 2 - 1,\n    mountains: (broad) => {\n      var value = broad * 2 - 1;\n      return value * value * (value < 0 ? -1 : 1) * 1.5;\n    },\n    plains: (broad) => (broad * 2 - 1) * 0.35,\n    desert: (broad) => broad * 0.6 - 0.15,\n    hills: (broad) => (broad * 2 - 1) * 0.75\n  };\n  var ProceduralTerrain = class {\n    constructor(options = {}) {\n      this.seed = options.seed ?? 0;\n      this.scale = options.scale ?? 0.05;\n      this.terrainScale = options.terrainScale ?? options.worldScale ?? options.scaleMultiplier ?? 1;\n      this.terrainScale = Math.max(0.01, Number(this.terrainScale) || 1);\n      this.heightScale = options.heightScale ?? 8;\n      this.octaves = options.octaves ?? 5;\n      this.chunkSize = options.chunkSize ?? 32;\n      this.segmentSize = options.segmentSize ?? options.segments ?? 32;\n      this.lodSegments = options.lodLevels || options.lodSegments || [\n        this.segmentSize,\n        Math.max(1, Math.floor(this.segmentSize / 2)),\n        Math.max(1, Math.floor(this.segmentSize / 4)),\n        Math.max(1, Math.floor(this.segmentSize / 8))\n      ];\n      this._hasSizeConstraints = null;\n      this.lodLevels = this.lodSegments;\n      this.lodDistances = options.lodDistances || (options.lodLevels ? this._defaultLODDistances(this.lodLevels.length) : [this.chunkSize * 1.5, this.chunkSize * 3, this.chunkSize * 6]);\n      this.landscape = options.landscape || options.biome || "terrain";\n      this.noise = options.noise || new ProceduralNoise(this.seed);\n      this.featureGenerator = options.featureGenerator || options.features || null;\n      this.materials = options.materials || options.biomeMaterials || {};\n      this.palette = options.palette || options.biomePalette || {};\n      this.elevationThresholds = options.elevationThresholds || options.biomeThresholds || {};\n      this.waterLevel = options.waterLevel ?? options.water?.level ?? -1.5;\n      this.water = { enabled: false, level: this.waterLevel, color: DEFAULT_PALETTE.water, ...options.water || {} };\n      this.noiseMode = options.noiseMode || options.terrainMode || "fbm";\n      this.domainWarp = options.domainWarp || false;\n      this.terrace = options.terrace || options.terracing || false;\n      this.smoothing = options.smoothing ?? options.smoothTerrain ?? true;\n      this.flatAreaRemoval = options.flatAreaRemoval ?? options.removeFlatAreas ?? true;\n      this.macroBasin = options.macroBasin || options.basinMasking || false;\n      this.spawnRules = options.spawnRules ?? options.spawns ?? null;\n      this.spawnDensity = { ...options.spawnDensity || {} };\n      this.spawnScale = options.spawnScale ?? options.featureScale ?? 1;\n      this.spawnLocations = options.spawnLocations || options.spawnWhere || null;\n      this.chunks = /* @__PURE__ */ new Map();\n      this.waterMaterials = /* @__PURE__ */ new Map();\n      this.waterMeshes = /* @__PURE__ */ new Map();\n      this.biomeSizeScale = Math.max(0.01, Number(options.biomeSizeScale ?? 1) || 1);\n      this._biomeCellCache = /* @__PURE__ */ new Map();\n      this.defaultMaterials = /* @__PURE__ */ new Map();\n      this.streamedChunks = /* @__PURE__ */ new Map();\n      this.biomeRegistry = /* @__PURE__ */ new Map([\n        ["terrain", { heightShape: "terrain" }],\n        ["mountains", { heightShape: "mountains" }],\n        ["plains", { heightShape: "plains" }],\n        ["desert", { heightShape: "desert" }],\n        ["hills", { heightShape: "hills" }],\n        ["archipelago", { heightShape: "terrain", macroBasin: true }]\n      ]);\n      for (var [name, config] of Object.entries(options.biomes || {})) {\n        this.biomeRegistry.set(name, { ...this.biomeRegistry.get(name) || { preset: "terrain" }, ...config });\n      }\n      this._paletteCache = null;\n      this.ridgeMix = Math.max(0, Math.min(1, Number(options.ridgeMix ?? 0) || 0));\n      this.offsetY = Number(options.offsetY ?? 0) || 0;\n      this.islandRadius = Math.max(0, Number(options.islandRadius ?? 0) || 0);\n      this.minHeight = options.minHeight ?? -Infinity;\n      this.maxHeight = options.maxHeight ?? Infinity;\n      this.multiBiome = Boolean(options.multiBiome);\n      this.biomeScale = options.biomeScale ?? 22e-4 / this.terrainScale;\n      this.biomeBlend = options.biomeBlend ?? 0.14;\n      this.activeBiomes = options.activeBiomes || null;\n      this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);\n      this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource ?? options.spawnLocations);\n      this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource ?? options.spawnRules);\n      const fgAst = this._normalizeScript(options.featureGeneratorSource ?? options.featureGenerator);\n      if (fgAst) {\n        this.featureGeneratorSource = fgAst;\n        this.featureGenerator = this.runTerrainScript.bind(this, this.featureGeneratorSource);\n      }\n      for (const [name2, config2] of this.biomeRegistry.entries()) {\n        const hAst = this._normalizeScript(config2.heightFnSource ?? config2.heightFn);\n        if (hAst) {\n          config2.heightFnSource = hAst;\n          config2.heightFn = null;\n        }\n        if (config2.conditions) {\n          const wAst = this._normalizeScript(config2.conditions.whereSource ?? config2.conditions.where);\n          if (wAst) {\n            config2.conditions.whereSource = wAst;\n            config2.conditions.where = null;\n          }\n        }\n      }\n    }\n    _normalizeScript(source) {\n      if (!source) return null;\n      if (typeof source === "string") {\n        try {\n          source = JSON.parse(source);\n        } catch (e) {\n          throw new GameLibError(`Invalid terrain script JSON: ${e.message}`);\n        }\n      }\n      if (typeof source === "object" && Array.isArray(source.params) && Array.isArray(source.body)) {\n        return source;\n      }\n      return null;\n    }\n    runTerrainScript(source, ...args) {\n      const script = this._normalizeScript(source);\n      if (!script) {\n        throw new GameLibError("Invalid terrain script AST: expected { params, body }.");\n      }\n      return TerrainFunctions.execute(this, script, args);\n    }\n    get type() {\n      return "3d";\n    }\n    configure(options = {}) {\n      this._hasSizeConstraints = null;\n      var previousLandscape = this.landscape;\n      if (options.seed != null) {\n        this.seed = options.seed;\n        this.noise = options.noise || new ProceduralNoise(this.seed);\n      }\n      if (options.noise != null) this.noise = options.noise;\n      if (options.scale != null) this.scale = options.scale;\n      if (options.terrainScale != null) this.terrainScale = Math.max(0.01, Number(options.terrainScale) || 1);\n      if (options.worldScale != null) this.terrainScale = Math.max(0.01, Number(options.worldScale) || 1);\n      if (options.scaleMultiplier != null) this.terrainScale = Math.max(0.01, Number(options.scaleMultiplier) || 1);\n      if (options.heightScale != null) this.heightScale = options.heightScale;\n      if (options.octaves != null) this.octaves = options.octaves;\n      if (options.chunkSize != null) this.chunkSize = options.chunkSize;\n      if (options.segmentSize != null) this.segmentSize = options.segmentSize;\n      if (options.segments != null) this.segmentSize = options.segments;\n      if (options.lodDistances != null) this.lodDistances = options.lodDistances;\n      if (options.lodSegments != null || options.lodLevels != null) {\n        this.lodSegments = options.lodLevels ?? options.lodSegments;\n        this.lodLevels = this.lodSegments;\n        if (options.lodLevels != null && options.lodDistances == null) this.lodDistances = this._defaultLODDistances(this.lodLevels.length);\n      }\n      if (options.landscape != null) this.landscape = options.landscape;\n      if (options.biome != null) this.landscape = options.biome;\n      if (options.featureGenerator != null) this.featureGenerator = options.featureGenerator;\n      if (options.features != null) this.featureGenerator = options.features;\n      if (options.materials != null) this.materials = options.materials;\n      if (options.biomeMaterials != null) this.materials = options.biomeMaterials;\n      if (options.palette != null) {\n        this.palette = options.palette;\n        this._paletteCache = null;\n      }\n      if (options.biomePalette != null) {\n        this.palette = options.biomePalette;\n        this._paletteCache = null;\n      }\n      if (options.elevationThresholds != null) this.elevationThresholds = options.elevationThresholds;\n      if (options.biomeThresholds != null) this.elevationThresholds = options.biomeThresholds;\n      if (options.waterLevel != null) {\n        this.waterLevel = options.waterLevel;\n        if (options.water?.level == null) this.water.level = options.waterLevel;\n      }\n      if (options.water != null) {\n        this.water = { ...this.water, ...options.water };\n        if (options.water.level != null) this.waterLevel = options.water.level;\n      }\n      if (options.noiseMode != null) this.noiseMode = options.noiseMode;\n      if (options.terrainMode != null) this.noiseMode = options.terrainMode;\n      if (options.domainWarp != null) this.domainWarp = options.domainWarp;\n      if (options.terrace != null) this.terrace = options.terrace;\n      if (options.terracing != null) this.terrace = options.terracing;\n      if (options.smoothing != null) this.smoothing = Boolean(options.smoothing);\n      if (options.smoothTerrain != null) this.smoothing = Boolean(options.smoothTerrain);\n      if (options.flatAreaRemoval != null) this.flatAreaRemoval = Boolean(options.flatAreaRemoval);\n      if (options.removeFlatAreas != null) this.flatAreaRemoval = Boolean(options.removeFlatAreas);\n      if (options.macroBasin != null) this.macroBasin = options.macroBasin;\n      if (options.basinMasking != null) this.macroBasin = options.basinMasking;\n      if (options.spawnRules != null) this.spawnRules = options.spawnRules;\n      if (options.spawns != null) this.spawnRules = options.spawns;\n      if (options.spawnDensity != null) this.spawnDensity = { ...options.spawnDensity };\n      if (options.spawnScale != null) this.spawnScale = options.spawnScale;\n      if (options.featureScale != null) this.spawnScale = options.featureScale;\n      if (options.spawnLocations != null) this.spawnLocations = options.spawnLocations;\n      if (options.spawnWhere != null) this.spawnLocations = options.spawnWhere;\n      if (options.multiBiome != null) this.multiBiome = Boolean(options.multiBiome);\n      if (options.biomeScale != null) this.biomeScale = Number(options.biomeScale);\n      if (options.biomeBlend != null) this.biomeBlend = Number(options.biomeBlend);\n      if (options.activeBiomes != null) this.activeBiomes = options.activeBiomes;\n      if (options.heightFnSource != null || options.heightFn != null) {\n        this.heightFnSource = this._normalizeScript(options.heightFnSource ?? options.heightFn);\n      }\n      if (options.spawnLocationsSource != null) {\n        this.spawnLocationsSource = this._normalizeScript(options.spawnLocationsSource);\n      }\n      if (options.spawnRulesSource != null) {\n        this.spawnRulesSource = this._normalizeScript(options.spawnRulesSource);\n      }\n      if (options.featureGeneratorSource != null) {\n        this.featureGeneratorSource = this._normalizeScript(options.featureGeneratorSource);\n        this.featureGenerator = this.featureGeneratorSource ? this.runTerrainScript.bind(this, this.featureGeneratorSource) : null;\n      } else if (options.featureGenerator != null) {\n        const fgAst = this._normalizeScript(options.featureGenerator);\n        this.featureGeneratorSource = fgAst;\n        this.featureGenerator = fgAst ? this.runTerrainScript.bind(this, fgAst) : options.featureGenerator;\n      }\n      if (options.biomeSizeScale != null) this.biomeSizeScale = Math.max(0.01, Number(options.biomeSizeScale) || 1);\n      this.clearChunks();\n      if (this.landscape !== previousLandscape || options.water != null || options.waterLevel != null) this._disposeWaterMeshes();\n      if (this.landscape !== previousLandscape) this._paletteCache = null;\n      return this;\n    }\n    setFeatureGenerator(generator) {\n      const fgAst = this._normalizeScript(generator);\n      if (fgAst) {\n        this.featureGeneratorSource = fgAst;\n        this.featureGenerator = this.runTerrainScript.bind(this, fgAst);\n      } else {\n        this.featureGeneratorSource = null;\n        this.featureGenerator = generator || null;\n      }\n      this.clearChunks();\n      return this;\n    }\n    _removeEngineObject(gameLib, mesh) {\n      if (!mesh) return;\n      const targetLib = gameLib || mesh._gameLib || this.gameLib;\n      if (targetLib && typeof targetLib.removeObject === "function") {\n        if (mesh.id != null) targetLib.removeObject(mesh.id);\n        targetLib.removeObject(mesh);\n      }\n      if (mesh.scene && typeof mesh.scene.removeObject === "function") {\n        if (mesh.id != null) mesh.scene.removeObject(mesh.id);\n        mesh.scene.removeObject(mesh);\n      }\n    }\n    _disposeChunkFeatures(chunk, gameLib = this.gameLib) {\n      if (!chunk || !Array.isArray(chunk.featureMeshes)) return;\n      for (const fMesh of chunk.featureMeshes) {\n        this._removeEngineObject(gameLib, fMesh);\n        if (fMesh && typeof fMesh.dispose === "function") fMesh.dispose();\n      }\n      chunk.featureMeshes = null;\n    }\n    _hasBiomeSizeConstraints() {\n      if (this._hasSizeConstraints !== null) return this._hasSizeConstraints;\n      for (const [name, config] of this.biomeRegistry.entries()) {\n        if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;\n        if (!config || config.enabled === false) continue;\n        if ((config.minSize ?? 0) > 0 || Number.isFinite(config.maxSize)) {\n          this._hasSizeConstraints = true;\n          return true;\n        }\n      }\n      this._hasSizeConstraints = false;\n      return false;\n    }\n    registerBiome(name, config = {}) {\n      this._hasSizeConstraints = null;\n      const existing = this.biomeRegistry.get(name) || {};\n      const rawMin = config.minSize ?? (Array.isArray(config.size) ? config.size[0] : config.size?.min) ?? existing.minSize ?? 0;\n      const rawMax = config.maxSize ?? (Array.isArray(config.size) ? config.size[1] : config.size?.max) ?? existing.maxSize ?? Infinity;\n      const rawHeight = config.heightFnSource ?? config.heightFn ?? existing.heightFnSource ?? existing.heightFn ?? null;\n      const heightAst = this._normalizeScript(rawHeight);\n      const conditions = config.conditions || existing.conditions || null;\n      if (conditions) {\n        const whereAst = this._normalizeScript(conditions.whereSource ?? conditions.where);\n        if (whereAst) {\n          conditions.whereSource = whereAst;\n          conditions.where = null;\n        }\n      }\n      const entry = {\n        ...existing,\n        ...config,\n        name,\n        conditions,\n        heightFn: heightAst ? null : typeof rawHeight === "function" ? rawHeight : null,\n        heightFnSource: heightAst,\n        heightScale: Number.isFinite(config.heightScale) ? config.heightScale : existing.heightScale ?? this.heightScale,\n        octaves: Number.isFinite(config.octaves) ? config.octaves : existing.octaves ?? this.octaves,\n        scale: Number.isFinite(config.scale) ? config.scale : existing.scale ?? this.scale,\n        waterLevel: Number.isFinite(config.waterLevel) ? config.waterLevel : existing.waterLevel ?? this.waterLevel,\n        palette: config.palette || existing.palette || this.palette,\n        elevationThresholds: config.elevationThresholds || existing.elevationThresholds || this.elevationThresholds,\n        propDensity: Number.isFinite(config.propDensity) ? config.propDensity : existing.propDensity ?? 0,\n        propStyle: config.propStyle || existing.propStyle || "tree",\n        minSize: Math.max(0, Number(rawMin) || 0),\n        maxSize: rawMax === Infinity || rawMax == null ? Infinity : Math.max(0, Number(rawMax) || 0)\n      };\n      this._biomeCellCache?.clear();\n      this.biomeRegistry.set(name, entry);\n      this._paletteCache = null;\n      return this;\n    }\n    _scoreBiomesAtPoint(x, z) {\n      const climate = this.sampleClimate(x, z);\n      const margin = Math.max(0.08, this.biomeBlend);\n      const candidates = [];\n      for (const [name, config] of this.biomeRegistry.entries()) {\n        if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;\n        if (!config || config.enabled === false) continue;\n        const cond = config.conditions;\n        if (!cond && !this.activeBiomes) continue;\n        let score = config.weight ?? 1;\n        if (cond) {\n          if (cond.temperature) score *= this._conditionScore(climate.temperature, cond.temperature, cond.blendMargin ?? margin);\n          if (cond.moisture) score *= this._conditionScore(climate.moisture, cond.moisture, cond.blendMargin ?? margin);\n          if (cond.continentalness) score *= this._conditionScore(climate.continentalness, cond.continentalness, cond.blendMargin ?? margin);\n          const whereAst = this._normalizeScript(cond.whereSource ?? cond.where);\n          if (whereAst) {\n            const custom = this.runTerrainScript(whereAst, x, z, climate, this.noise);\n            if (custom === false || custom <= 0) score = 0;\n            else if (typeof custom === "number") score *= custom;\n          } else if (typeof cond.where === "function") {\n            const custom = cond.where(x, z, climate, this.noise);\n            if (custom === false || custom <= 0) score = 0;\n            else if (typeof custom === "number") score *= custom;\n          }\n        }\n        if (score > 1e-4) {\n          candidates.push({ name, config, score });\n        }\n      }\n      candidates.sort((a, b) => b.score - a.score);\n      return candidates;\n    }\n    _canBiomeExpandToMin(name, config, seedX, seedZ, minRadius) {\n      if (minRadius <= 0) return true;\n      const cond = config.conditions;\n      if (!cond) return true;\n      const margin = Math.max(0.08, cond.blendMargin ?? this.biomeBlend);\n      const samples = 8;\n      let validCount = 0;\n      for (let i = 0; i < samples; i++) {\n        const angle = i / samples * Math.PI * 2;\n        const px = seedX + Math.cos(angle) * minRadius;\n        const pz = seedZ + Math.sin(angle) * minRadius;\n        const climate = this.sampleClimate(px, pz);\n        let ok = true;\n        if (cond.temperature && this._conditionScore(climate.temperature, cond.temperature, margin) <= 0.15) ok = false;\n        if (ok && cond.moisture && this._conditionScore(climate.moisture, cond.moisture, margin) <= 0.15) ok = false;\n        if (ok && cond.continentalness && this._conditionScore(climate.continentalness, cond.continentalness, margin) <= 0.15) ok = false;\n        const whereAst = this._normalizeScript(cond.whereSource ?? cond.where);\n        if (ok && whereAst && this.runTerrainScript(whereAst, px, pz, climate, this.noise) === false) ok = false;\n        else if (ok && typeof cond.where === "function" && cond.where(px, pz, climate, this.noise) === false) ok = false;\n        if (ok) validCount++;\n      }\n      return validCount >= 6;\n    }\n    _getCellSeed(cellX, cellZ, baseCellSize) {\n      const jx = this.noise.hash(cellX * 73 + 11, cellZ * 137 + 29);\n      const jz = this.noise.hash(cellX * 193 + 53, cellZ * 97 + 71);\n      return {\n        seedX: (cellX + 0.2 + jx * 0.6) * baseCellSize,\n        seedZ: (cellZ + 0.2 + jz * 0.6) * baseCellSize,\n        sizeRoll: this.noise.hash(cellX * 311 + 7, cellZ * 257 + 19)\n      };\n    }\n    _resolveBiomeCell(cellX, cellZ, baseCellSize) {\n      const key = (cellX + 1048576) * 2097152 + (cellZ + 1048576);\n      const cached = this._biomeCellCache.get(key);\n      if (cached) return cached;\n      const globalScale = this.getEffectiveBiomeScale();\n      const { seedX, seedZ, sizeRoll } = this._getCellSeed(cellX, cellZ, baseCellSize);\n      const candidates = this._scoreBiomesAtPoint(seedX, seedZ);\n      let chosen = null;\n      for (const cand of candidates) {\n        const effMin = (cand.config.minSize ?? 0) * globalScale;\n        const effMax = Number.isFinite(cand.config.maxSize) ? cand.config.maxSize * globalScale : Infinity;\n        if (effMin > effMax) continue;\n        const minRadius = effMin * 0.5;\n        const maxRadius = Number.isFinite(effMax) ? effMax * 0.5 : Infinity;\n        if (!this._canBiomeExpandToMin(cand.name, cand.config, seedX, seedZ, minRadius)) {\n          continue;\n        }\n        let availableRadius = maxRadius;\n        let squeezedOut = false;\n        if (minRadius > 0) {\n          for (let dz = -1; dz <= 1 && !squeezedOut; dz++) {\n            for (let dx = -1; dx <= 1; dx++) {\n              if (dx === 0 && dz === 0) continue;\n              const nSeed = this._getCellSeed(cellX + dx, cellZ + dz, baseCellSize);\n              const nTop = this._scoreBiomesAtPoint(nSeed.seedX, nSeed.seedZ)[0];\n              if (!nTop || nTop.name === cand.name) continue;\n              if (nTop.score > cand.score * 1.15) {\n                const nMinRadius = (nTop.config.minSize ?? 0) * globalScale * 0.5;\n                const dist = Math.hypot(seedX - nSeed.seedX, seedZ - nSeed.seedZ);\n                const maxAllowed = dist - nMinRadius;\n                if (maxAllowed < minRadius) {\n                  squeezedOut = true;\n                  break;\n                }\n                availableRadius = Math.min(availableRadius, maxAllowed);\n              }\n            }\n          }\n        }\n        if (squeezedOut) continue;\n        const rawDiameter = baseCellSize * (0.9 + sizeRoll * 0.5);\n        const adjustedDiameter = Math.max(effMin, Math.min(rawDiameter, effMax, availableRadius * 2));\n        if (adjustedDiameter + 1e-4 < effMin) continue;\n        chosen = {\n          seedX,\n          seedZ,\n          radius: adjustedDiameter * 0.5,\n          name: cand.name,\n          config: cand.config\n        };\n        break;\n      }\n      if (!chosen) {\n        let fallbackName = this.landscape;\n        let fallbackConfig = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };\n        if ((fallbackConfig.minSize ?? 0) > 0) {\n          for (const [name, config] of this.biomeRegistry.entries()) {\n            if (this.activeBiomes && !this.activeBiomes.includes(name)) continue;\n            if ((config.minSize ?? 0) === 0) {\n              fallbackName = name;\n              fallbackConfig = config;\n              break;\n            }\n          }\n        }\n        chosen = {\n          seedX,\n          seedZ,\n          radius: baseCellSize * 0.75,\n          name: fallbackName,\n          config: fallbackConfig\n        };\n      }\n      if (this._biomeCellCache.size > 2048) this._biomeCellCache.clear();\n      this._biomeCellCache.set(key, chosen);\n      this._biomeCellCache.set(key, chosen);\n      return chosen;\n    }\n    _sampleHeightAt(x, z) {\n      return this.getHeight(x, z);\n    }\n    _serializeWorkerConfig() {\n      const builtInPresets = /* @__PURE__ */ new Set(["terrain", "mountains", "plains", "desert", "hills", "archipelago"]);\n      const serializedBiomes = {};\n      const customBiomeKeys = [];\n      if (this.biomeRegistry instanceof Map) {\n        for (const [key, b] of this.biomeRegistry.entries()) {\n          if (!builtInPresets.has(key) || b.conditions || b.palette || b.heightFn || b.heightFnSource) {\n            customBiomeKeys.push(key);\n          }\n          serializedBiomes[key] = {\n            ...b,\n            name: key,\n            heightFnSource: b.heightFnSource,\n            conditions: b.conditions ? {\n              ...b.conditions,\n              whereSource: b.conditions.whereSource\n            } : null,\n            heightScale: b.heightScale ?? this.heightScale,\n            octaves: b.octaves ?? this.octaves,\n            scale: b.scale ?? this.scale,\n            waterLevel: b.waterLevel ?? this.waterLevel,\n            palette: b.palette,\n            elevationThresholds: b.elevationThresholds\n          };\n        }\n      }\n      return {\n        seed: this.seed,\n        scale: this.scale,\n        terrainScale: this.terrainScale,\n        heightScale: this.heightScale,\n        octaves: this.octaves,\n        chunkSize: this.chunkSize,\n        segmentSize: this.segmentSize,\n        landscape: this.landscape,\n        multiBiome: Boolean(this.multiBiome),\n        biomeScale: this.biomeScale ?? 22e-4,\n        biomeBlend: this.biomeBlend ?? 0.14,\n        activeBiomes: this.activeBiomes || (customBiomeKeys.length > 0 ? customBiomeKeys : null),\n        waterLevel: this.waterLevel,\n        water: { enabled: this.water.enabled, level: this.water.level, color: this.water.color, depthColor: this.water.depthColor, depthRange: this.water.depthRange },\n        noiseMode: this.noiseMode,\n        domainWarp: this.domainWarp,\n        terrace: this.terrace,\n        smoothing: this.smoothing,\n        flatAreaRemoval: this.flatAreaRemoval,\n        macroBasin: this.macroBasin,\n        palette: this.palette,\n        elevationThresholds: this.elevationThresholds,\n        spawnRules: typeof this.spawnRules === "function" ? null : this.spawnRules,\n        spawnDensity: this.spawnDensity,\n        spawnScale: this.spawnScale,\n        spawnLocations: typeof this.spawnLocations === "function" ? null : this.spawnLocations,\n        featureGeneratorSource: this.featureGeneratorSource || null,\n        heightFnSource: this.heightFnSource || null,\n        biomes: serializedBiomes\n      };\n    }\n    setScale(scale) {\n      this.scale = Number(scale);\n      this.clearChunks();\n      return this;\n    }\n    setTerrainScale(scale) {\n      this.terrainScale = Math.max(0.01, Number(scale) || 1);\n      this.clearChunks();\n      return this;\n    }\n    setWorldScale(scale) {\n      return this.setTerrainScale(scale);\n    }\n    setSmoothing(enabled) {\n      this.smoothing = Boolean(enabled);\n      this.clearChunks();\n      return this;\n    }\n    setSmoothTerrain(enabled) {\n      return this.setSmoothing(enabled);\n    }\n    setTerracing(options = true) {\n      this.terrace = options;\n      this.clearChunks();\n      return this;\n    }\n    setTerrace(options = true) {\n      return this.setTerracing(options);\n    }\n    setBiomeScale(scale) {\n      this.biomeScale = Math.max(1e-5, Number(scale) || 22e-4);\n      this.clearChunks();\n      return this;\n    }\n    setHeightScale(heightScale) {\n      this.heightScale = Number(heightScale);\n      this.clearChunks();\n      return this;\n    }\n    setLandscape(landscape) {\n      this.landscape = landscape;\n      this.clearChunks();\n      this._disposeWaterMeshes();\n      this._paletteCache = null;\n      return this;\n    }\n    setBiome(landscape) {\n      return this.setLandscape(landscape);\n    }\n    setMaterials(materials) {\n      this.materials = materials || {};\n      this.clearChunks();\n      return this;\n    }\n    setBiomeMaterials(materials) {\n      return this.setMaterials(materials);\n    }\n    setPalette(palette) {\n      this.palette = palette || {};\n      this._paletteCache = null;\n      this.clearChunks();\n      return this;\n    }\n    setElevationThresholds(thresholds) {\n      this.elevationThresholds = thresholds || {};\n      this.clearChunks();\n      return this;\n    }\n    setWater(options = {}) {\n      const prevEnabled = this.water.enabled;\n      const prevLevel = this.getWaterLevel();\n      this.water = { ...this.water, ...options };\n      if (options.level != null) this.waterLevel = options.level;\n      if (!this.water.enabled) {\n        this._disposeWaterMeshes();\n      } else {\n        for (const mesh of this.waterMeshes.values()) {\n          this._syncWaterMeshState(mesh);\n        }\n      }\n      if (prevEnabled !== this.water.enabled || prevLevel !== this.getWaterLevel()) {\n        this.clearChunks();\n      }\n      return this;\n    }\n    setSpawnRules(rules) {\n      this.spawnRules = rules || null;\n      this.clearChunks();\n      return this;\n    }\n    setSpawns(rules) {\n      return this.setSpawnRules(rules);\n    }\n    setSpawnDensity(type, density) {\n      this.spawnDensity[type] = Math.max(0, Math.min(1, Number(density) || 0));\n      this.clearChunks();\n      return this;\n    }\n    setSpawnScale(scale) {\n      this.spawnScale = Math.max(0.01, Number(scale) || 1);\n      this.clearChunks();\n      return this;\n    }\n    setFeatureScale(scale) {\n      return this.setSpawnScale(scale);\n    }\n    setSpawnLocations(locations) {\n      this.spawnLocations = locations || null;\n      this.clearChunks();\n      return this;\n    }\n    setSpawnWhere(locations) {\n      return this.setSpawnLocations(locations);\n    }\n    setFeatureGenerator(generator) {\n      this.featureGenerator = generator || null;\n      this.clearChunks();\n      return this;\n    }\n    setLODOptions(options = {}) {\n      this.lodDistances = options.distances ?? this.lodDistances;\n      this.lodSegments = options.levels ?? options.segments ?? this.lodSegments;\n      this.lodLevels = this.lodSegments;\n      if ((options.levels != null || options.segments != null) && options.distances == null) {\n        this.lodDistances = this._defaultLODDistances(this.lodLevels.length);\n      }\n      this.clearChunks();\n      return this;\n    }\n    getEffectiveBiomeScale() {\n      return this.terrainScale * this.biomeSizeScale;\n    }\n    setBiomeSizeScale(scale) {\n      this.biomeSizeScale = Math.max(0.01, Number(scale) || 1);\n      this.clearChunks();\n      return this;\n    }\n    clearChunks() {\n      if (this._biomeCellCache) this._biomeCellCache.clear();\n      for (var chunk of this.chunks.values()) {\n        this._disposeChunkFeatures(chunk);\n        if (chunk.mesh) {\n          this._removeEngineObject(this.gameLib, chunk.mesh);\n          chunk.mesh.dispose();\n        }\n      }\n      this.chunks.clear();\n      this.streamedChunks.clear();\n      return this;\n    }\n    _disposeWaterMeshes() {\n      for (var [gameLib, mesh] of this.waterMeshes.entries()) {\n        if (gameLib && typeof gameLib.removeObject === "function") {\n          gameLib.removeObject(mesh);\n        }\n        if (mesh && typeof mesh.dispose === "function") {\n          mesh.dispose();\n        }\n      }\n      this.waterMeshes.clear();\n    }\n    _syncWaterMeshState(mesh) {\n      if (!mesh || mesh._disposed) return;\n      const mat = mesh.material;\n      const color = this._getWaterColor();\n      const alpha = color[3] ?? 0.85;\n      const rgba = [color[0] ?? 0.08, color[1] ?? 0.26, color[2] ?? 0.42, alpha];\n      if (mat) {\n        mat.setColor(rgba);\n        if (this.water.roughness != null) mat.setRoughness(this.water.roughness);\n        if (this.water.metallic != null) mat.setMetallic(this.water.metallic);\n        if (this.water.emissive != null) mat.setEmissive(this.water.emissive);\n        if (this.water.specular != null) mat.setSpecular(this.water.specular, this.water.shininess ?? 48);\n      }\n      mesh.transform.position.y = this.getWaterLevel() + 0.03;\n      const webgl = mesh._gl;\n      if (webgl && mesh.buffers?.color && mesh.geometry?.positions && mat?.getVertexColors) {\n        const vertexColors = mat.getVertexColors(mesh.geometry);\n        webgl.bindBuffer(webgl.ARRAY_BUFFER, mesh.buffers.color);\n        webgl.bufferData(webgl.ARRAY_BUFFER, vertexColors, webgl.STATIC_DRAW);\n      }\n    }\n    getLODLevel(distance) {\n      for (var level = 0; level < this.lodDistances.length; level++) {\n        if (distance <= this.lodDistances[level]) return level;\n      }\n      return this.lodDistances.length;\n    }\n    _defaultLODDistances(levelCount) {\n      return Array.from({ length: Math.max(0, levelCount - 1) }, (_, index) => this.chunkSize * 1.5 * (index + 1));\n    }\n    getLODForPosition(x, z) {\n      var centerChunkX = Math.floor(x / this.chunkSize), centerChunkZ = Math.floor(z / this.chunkSize);\n      var dx = x - (centerChunkX + 0.5) * this.chunkSize;\n      var dz = z - (centerChunkZ + 0.5) * this.chunkSize;\n      return this.getLODLevel(Math.sqrt(dx * dx + dz * dz));\n    }\n    getWaterLevel() {\n      return this.water.level ?? this.waterLevel ?? this.biomeRegistry.get(this.landscape)?.waterLevel ?? -1.5;\n    }\n    _getWaterMaterial(gameLib) {\n      let mat = this.waterMaterials.get(gameLib);\n      if (!mat) {\n        mat = new Material(gameLib);\n        this.waterMaterials.set(gameLib, mat);\n      }\n      return mat;\n    }\n    _getBiomePalette() {\n      if (this._paletteCache?.landscape === this.landscape && this._paletteCache.base === this.palette) return this._paletteCache.value;\n      var biomePalette = this.biomeRegistry.get(this.landscape)?.palette || {};\n      var palette = { ...this.palette, ...biomePalette };\n      var waterColor = this.biomeRegistry.get(this.landscape)?.waterColor;\n      if (waterColor && biomePalette.water == null) palette.water = waterColor;\n      this._paletteCache = { landscape: this.landscape, base: this.palette, value: palette };\n      return palette;\n    }\n    _getWaterColor() {\n      var biome = this.biomeRegistry.get(this.landscape);\n      return biome?.waterColor || biome?.palette?.water || this.water.color || DEFAULT_PALETTE.water;\n    }\n    _slopeToDegrees(value) {\n      var slope = Number(value);\n      return Math.abs(slope) <= Math.PI / 2 ? slope * 180 / Math.PI : slope;\n    }\n    _sampleFbm(x, z, octaves = this.octaves) {\n      if (typeof this.noise.fbm2D === "function") return this.noise.fbm2D(x, z, octaves);\n      return this.noise.fbm(x, z, octaves);\n    }\n    _smoothstep(a, b, value) {\n      var t = Math.max(0, Math.min(1, (value - a) / (b - a || 1)));\n      return t * t * (3 - 2 * t);\n    }\n    _evaluateBiomeHeight(biomeName, biomeConfig, x, z) {\n      const minH = (biomeConfig?.minHeight ?? this.minHeight) * this.terrainScale;\n      const maxH = (biomeConfig?.maxHeight ?? this.maxHeight) * this.terrainScale;\n      const clampHeight = (v) => Math.max(minH, Math.min(maxH, v));\n      const heightAst = this._normalizeScript(biomeConfig?.heightFnSource ?? biomeConfig?.heightFn ?? this.heightFnSource);\n      if (heightAst || typeof biomeConfig?.heightFn === "function") {\n        const args = [\n          x / this.terrainScale,\n          z / this.terrainScale,\n          this.noise,\n          biomeConfig?.heightScale ?? this.heightScale,\n          biomeConfig?.octaves ?? this.octaves\n        ];\n        const customHeight = heightAst ? this.runTerrainScript(heightAst, ...args) : biomeConfig.heightFn(...args);\n        if (!Number.isFinite(customHeight)) {\n          throw new GameLibError(`Biome "${biomeName}" heightFn must return a finite number.`);\n        }\n        let height2 = customHeight * this.terrainScale;\n        const terrace2 = biomeConfig?.terrace ?? (this.terrace || this.noiseMode === "terraced" || this.noiseMode === "terrace");\n        if (terrace2) {\n          const terraceOptions = typeof terrace2 === "object" ? terrace2 : {};\n          const step = Math.max(1e-3, terraceOptions.step ?? (biomeConfig?.heightScale ?? this.heightScale) * this.terrainScale / 8);\n          const amount = Math.max(0, Math.min(1, terraceOptions.strength ?? 1));\n          height2 += (Math.round(height2 / step) * step - height2) * amount;\n        }\n        if (this.flatAreaRemoval) {\n          const detailScale = Math.max(Math.abs(biomeConfig?.heightScale ?? this.heightScale) * this.terrainScale * 0.012, 0.01);\n          height2 += (this._sampleFbm(x / this.terrainScale * this.scale * 5.5 + 181.1, z / this.terrainScale * this.scale * 5.5 + 337.7, 3) - 0.5) * detailScale * 2;\n        }\n        return clampHeight(height2);\n      }\n      const scale = (biomeConfig?.scale ?? this.scale) / this.terrainScale;\n      const baseHeightScale = biomeConfig?.heightScale ?? this.heightScale;\n      const heightScale = baseHeightScale * this.terrainScale;\n      let sampleX = x * scale, sampleZ = z * scale;\n      const warp = biomeConfig?.domainWarp ?? this.domainWarp;\n      if (warp && warp.enabled !== false) {\n        const warpOptions = typeof warp === "number" ? { amplitude: warp } : warp;\n        const amplitude = warpOptions.amplitude ?? warpOptions.strength ?? 1;\n        const frequency = warpOptions.frequency ?? 0.5;\n        sampleX += (this._sampleFbm(x * frequency + 31.7, z * frequency + 17.3) - 0.5) * amplitude;\n        sampleZ += (this._sampleFbm(x * frequency + 73.1, z * frequency + 43.9) - 0.5) * amplitude;\n      }\n      const mode = biomeConfig?.noiseMode ?? this.noiseMode;\n      let broad = mode === "ridged" && typeof this.noise.ridged2D === "function" ? this.noise.ridged2D(sampleX, sampleZ, this.octaves) : this._sampleFbm(sampleX, sampleZ);\n      if (this.smoothing) {\n        const neighborOffset = 0.18;\n        const xNeighbor = this._sampleFbm(sampleX - neighborOffset, sampleZ, this.octaves);\n        const zNeighbor = this._sampleFbm(sampleX, sampleZ - neighborOffset, this.octaves);\n        broad = broad * 0.5 + xNeighbor * 0.25 + zNeighbor * 0.25;\n      }\n      const ridgeMix = Math.max(0, Math.min(1, Number(biomeConfig?.ridgeMix ?? this.ridgeMix ?? 0)));\n      const heightShape = HEIGHT_SHAPES[biomeConfig?.heightShape] || HEIGHT_SHAPES.terrain;\n      let height;\n      if (ridgeMix > 0) {\n        const ridgeRaw = 1 - Math.abs(this._sampleFbm(sampleX * 1.4 + 19.1, sampleZ * 1.4 + 47.3, Math.max(1, this.octaves - 1)) * 2 - 1);\n        const mixed = heightShape(broad) * (1 - ridgeMix) + (Math.pow(Math.max(0, ridgeRaw), 1.8) * 2 - 0.7) * ridgeMix;\n        height = mixed * heightScale;\n      } else {\n        height = heightShape(broad) * heightScale;\n      }\n      height += (biomeConfig?.offsetY ?? this.offsetY) * this.terrainScale;\n      const basin = biomeConfig?.macroBasin ?? (this.macroBasin || mode === "archipelago");\n      if (basin) {\n        const basinOptions = typeof basin === "object" ? basin : {};\n        const frequency = basinOptions.frequency ?? scale * 0.2;\n        const threshold = basinOptions.threshold ?? 0.38;\n        const falloff = basinOptions.falloff ?? 0.2;\n        const mask = this._smoothstep(threshold - falloff, threshold + falloff, this._sampleFbm(x * frequency + 97.3, z * frequency + 59.1, 3));\n        const seaLevel = basinOptions.seaLevel ?? this.getWaterLevel() - Math.max(1, Math.abs(heightScale) * 0.2);\n        height = seaLevel + (height - seaLevel) * mask;\n      }\n      const terrace = biomeConfig?.terrace ?? (this.terrace || mode === "terraced" || mode === "terrace");\n      if (terrace) {\n        const terraceOptions = typeof terrace === "object" ? terrace : {};\n        const step = Math.max(1e-3, terraceOptions.step ?? heightScale / 8);\n        const amount = Math.max(0, Math.min(1, terraceOptions.strength ?? 1));\n        const quantized = Math.round(height / step) * step;\n        height += (quantized - height) * amount;\n      }\n      if (this.flatAreaRemoval) {\n        const detailScale = Math.max(heightScale * 0.012, 0.01);\n        const detail = (this._sampleFbm(x * scale * 5.5 + 181.1, z * scale * 5.5 + 337.7, 3) - 0.5) * detailScale * 2;\n        height += detail;\n      }\n      const islandRadius = (biomeConfig?.islandRadius ?? this.islandRadius) * this.terrainScale;\n      if (islandRadius > 0) {\n        const dist = Math.hypot(x, z);\n        const mask = Math.max(0, Math.min(1, 1 - dist / islandRadius));\n        const smooth = mask * mask * (3 - 2 * mask);\n        const seaFloor = this.getWaterLevel() - 4 * this.terrainScale;\n        height = seaFloor + (height - seaFloor) * smooth;\n      }\n      return clampHeight(height);\n    }\n    getHeight(x, z) {\n      if (!this.multiBiome) {\n        return this._evaluateBiomeHeight(this.landscape, this.biomeRegistry.get(this.landscape), x, z);\n      }\n      const weights = this.getBiomeWeights(x, z);\n      let blendedHeight = 0;\n      for (const entry of weights) {\n        blendedHeight += this._evaluateBiomeHeight(entry.name, entry.config, x, z) * entry.weight;\n      }\n      return blendedHeight;\n    }\n    getBiomeThresholds() {\n      return {\n        water: this.elevationThresholds.water ?? this.getWaterLevel(),\n        sand: this.elevationThresholds.sand ?? 0,\n        rock: this.elevationThresholds.rock ?? this.heightScale * 0.42,\n        snow: this.elevationThresholds.snow ?? this.heightScale * 0.65\n      };\n    }\n    getBiome(x, z) {\n      var height = this.getHeight(x, z);\n      var thresholds = this.getBiomeThresholds();\n      if (height < thresholds.water) return "water";\n      if (height < thresholds.sand) return "sand";\n      if (height > thresholds.snow) return "snow";\n      if (height > thresholds.rock) return "rock";\n      return "grass";\n    }\n    getMaterial(biome) {\n      return this.materials && this.materials[biome] != null ? this.materials[biome] : null;\n    }\n    getBiomeMaterial(biome) {\n      return this.getMaterial(biome);\n    }\n    getSurfaceNormal(x, z, spacing = this.chunkSize / this.segmentSize) {\n      var left = this.getHeight(x - spacing, z), right = this.getHeight(x + spacing, z);\n      var back = this.getHeight(x, z - spacing), front = this.getHeight(x, z + spacing);\n      var nx = left - right, ny = 2 * spacing, nz = back - front;\n      var length = Math.hypot(nx, ny, nz) || 1;\n      return [nx / length, ny / length, nz / length];\n    }\n    getSlopeAngle(x, z) {\n      return Math.acos(Math.max(-1, Math.min(1, this.getSurfaceNormal(x, z)[1]))) * 180 / Math.PI;\n    }\n    _locationAllows(x, z) {\n      if (!this.spawnLocations) return true;\n      if (typeof this.spawnLocations === "function") return this.spawnLocations(x, z) !== false;\n      if (Array.isArray(this.spawnLocations)) return this.spawnLocations.some((location2) => {\n        if (typeof location2 === "function") return location2(x, z);\n        var dx = x - (location2.x ?? 0), dz = z - (location2.z ?? location2.y ?? 0);\n        var radius = location2.radius ?? 0;\n        return dx * dx + dz * dz <= radius * radius;\n      });\n      var location = this.spawnLocations;\n      if (location.xMin != null && x < location.xMin) return false;\n      if (location.xMax != null && x > location.xMax) return false;\n      if (location.zMin != null && z < location.zMin) return false;\n      if (location.yMin != null && z < location.yMin) return false;\n      if (location.zMax != null && z > location.zMax) return false;\n      if (location.yMax != null && z > location.yMax) return false;\n      return true;\n    }\n    _spawnAllows(biome, x, z, slope = 0) {\n      if (!this._locationAllows(x, z)) return false;\n      if (!this.spawnRules || Array.isArray(this.spawnRules)) return true;\n      if (typeof this.spawnRules === "function") return this.spawnRules(biome, x, z, slope) !== false;\n      var rule = this.spawnRules[biome] ?? this.spawnRules.types?.[biome] ?? this.spawnRules;\n      if (rule === false) return false;\n      if (rule == null) return true;\n      if (typeof rule === "number") return this.noise.hash(Math.floor(x), Math.floor(z)) < rule;\n      if (typeof rule === "object") {\n        if (rule.enabled === false) return false;\n        if (rule.probability != null && this.noise.hash(Math.floor(x), Math.floor(z)) >= rule.probability) return false;\n        if (rule.minSlope != null && slope < rule.minSlope) return false;\n        if (rule.maxSlope != null && slope > rule.maxSlope) return false;\n        if (typeof rule.where === "function" && rule.where(x, z, slope) === false) return false;\n      }\n      return true;\n    }\n    _customSpawnRules() {\n      var biomeRules = this.biomeRegistry.get(this.landscape)?.spawns;\n      var globalRules = Array.isArray(this.spawnRules) ? this.spawnRules : this.spawnRules?.rules;\n      if (Array.isArray(biomeRules) && Array.isArray(globalRules)) return [...biomeRules, ...globalRules];\n      if (Array.isArray(biomeRules)) return biomeRules;\n      if (Array.isArray(globalRules)) return globalRules;\n      return null;\n    }\n    _colorForSingleBiome(biomeConfig, elevationBand, height, normal, x, z) {\n      const palette = { ...DEFAULT_PALETTE, ...this.palette, ...biomeConfig?.palette || {} };\n      const color = palette[elevationBand] || DEFAULT_PALETTE[elevationBand] || DEFAULT_PALETTE.grass;\n      const result = [color[0] ?? 1, color[1] ?? 1, color[2] ?? 1, color[3] ?? 1];\n      const slope = Math.acos(Math.max(-1, Math.min(1, normal[1]))) * 180 / Math.PI;\n      const rockStart = biomeConfig?.slopeRockThreshold != null ? this._slopeToDegrees(biomeConfig.slopeRockThreshold) : this._slopeToDegrees(palette.slopeRockStart ?? 35);\n      const rockEnd = this._slopeToDegrees(palette.slopeRockEnd ?? (biomeConfig?.slopeRockThreshold != null ? biomeConfig.slopeRockThreshold + 0.35 : 55));\n      if (slope > rockStart) {\n        const rock = palette.rock || DEFAULT_PALETTE.rock;\n        const blend = this._smoothstep(rockStart, rockEnd, slope);\n        for (let c = 0; c < 3; c++) result[c] += (rock[c] - result[c]) * blend;\n      }\n      return result;\n    }\n    _featureColor(elevationBand, height, normal, x, z) {\n      let result = [0, 0, 0, 1];\n      if (!this.multiBiome) {\n        result = this._colorForSingleBiome(this.biomeRegistry.get(this.landscape), elevationBand, height, normal, x, z);\n      } else {\n        const weights = this.getBiomeWeights(x, z);\n        for (const entry of weights) {\n          const thresholds = entry.config?.elevationThresholds || this.elevationThresholds || {};\n          const wl = entry.config?.waterLevel ?? this.getWaterLevel();\n          const sandT = thresholds.sand ?? 0;\n          const rockT = thresholds.rock ?? this.heightScale * 0.42;\n          const snowT = thresholds.snow ?? this.heightScale * 0.65;\n          let band = "grass";\n          if (height < wl) band = "water";\n          else if (height < sandT) band = "sand";\n          else if (height > snowT) band = "snow";\n          else if (height > rockT) band = "rock";\n          const col = this._colorForSingleBiome(entry.config, band, height, normal, x, z);\n          result[0] += col[0] * entry.weight;\n          result[1] += col[1] * entry.weight;\n          result[2] += col[2] * entry.weight;\n        }\n      }\n      if (this.water.enabled && height < this.getWaterLevel()) {\n        const depthColor = this.water.depthColor || [0.025, 0.12, 0.2, 1];\n        const depthRange = Math.max(1e-3, this.water.depthRange ?? Math.abs(this.heightScale) * 0.25);\n        const blend = this._smoothstep(this.waterLevel, this.waterLevel - depthRange, height);\n        for (let c = 0; c < 3; c++) result[c] += (depthColor[c] - result[c]) * blend;\n      }\n      const variation = 0.96 + this.noise.hash(Math.floor(x * 13.7), Math.floor(z * 13.7)) * 0.08;\n      for (let c = 0; c < 3; c++) result[c] *= variation;\n      return result;\n    }\n    _getSegments(level) {\n      return Math.max(1, Math.floor(this.lodSegments[level] ?? this.segmentSize / Math.pow(2, level)));\n    }\n    _stitchEdgesFromNeighbors(chunkX, chunkZ, level) {\n      var edges = {}, edgeSegments = {};\n      for (var [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {\n        var neighbor = this.chunks.get(chunkX + dx + ":" + (chunkZ + dz));\n        if (neighbor && neighbor.lodLevel > level) {\n          edges[name] = true;\n          edgeSegments[name] = neighbor.segments;\n        }\n      }\n      return { edges, edgeSegments };\n    }\n    generateChunk(chunkX = 0, chunkZ = 0, lodLevel = 0, stitching = null) {\n      var key = chunkX + ":" + chunkZ;\n      var level = Math.max(0, Math.floor(lodLevel));\n      var segments = this._getSegments(level);\n      var neighborStitch = stitching || this._stitchEdgesFromNeighbors(chunkX, chunkZ, level);\n      var stitchEdges = neighborStitch.stitchEdges || neighborStitch.edges || {};\n      var edgeSegments = neighborStitch.edgeSegments || {};\n      var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);\n      var cached = this.chunks.get(key);\n      if (cached?.mesh) cached.mesh.dispose();\n      var positions = [], normals = [], uv = [], indices = [], colors = [];\n      var originX = chunkX * this.chunkSize, originZ = chunkZ * this.chunkSize;\n      var spacing = this.chunkSize / segments;\n      for (var z = 0; z <= segments; z++) {\n        for (var x = 0; x <= segments; x++) {\n          var worldX = originX + x / segments * this.chunkSize;\n          var worldZ = originZ + z / segments * this.chunkSize;\n          if (z === 0 && stitchEdges.north) {\n            var edgeSpacingX = this.chunkSize / Math.max(1, edgeSegments.north || segments);\n            worldX = Math.round(worldX / edgeSpacingX) * edgeSpacingX;\n          } else if (z === segments && stitchEdges.south) {\n            var edgeSpacingX = this.chunkSize / Math.max(1, edgeSegments.south || segments);\n            worldX = Math.round(worldX / edgeSpacingX) * edgeSpacingX;\n          }\n          if (x === 0 && stitchEdges.west) {\n            var edgeSpacingZ = this.chunkSize / Math.max(1, edgeSegments.west || segments);\n            worldZ = Math.round(worldZ / edgeSpacingZ) * edgeSpacingZ;\n          } else if (x === segments && stitchEdges.east) {\n            var edgeSpacingZ = this.chunkSize / Math.max(1, edgeSegments.east || segments);\n            worldZ = Math.round(worldZ / edgeSpacingZ) * edgeSpacingZ;\n          }\n          var y = this.getHeight(worldX, worldZ);\n          positions.push(worldX, y, worldZ);\n          uv.push(x / segments, z / segments);\n          var normal = this.getSurfaceNormal(worldX, worldZ, spacing);\n          normals.push(normal[0], normal[1], normal[2]);\n          var color = this._featureColor(this.getBiome(worldX, worldZ), y, normal, worldX, worldZ);\n          colors.push(color[0], color[1], color[2], color[3]);\n        }\n      }\n      var row = segments + 1;\n      for (var z = 0; z < segments; z++) for (var x = 0; x < segments; x++) {\n        var i = z * row + x;\n        indices.push(i, i + row, i + 1, i + 1, i + row, i + row + 1);\n      }\n      var features = [];\n      var customRules = this._customSpawnRules();\n      var step = Math.max(1, Math.round(4 / this.spawnScale));\n      for (var fz = 0; fz < segments; fz += step) for (var fx = 0; fx < segments; fx += step) {\n        var worldX = originX + fx / segments * this.chunkSize;\n        var worldZ = originZ + fz / segments * this.chunkSize;\n        var ix = Math.floor(worldX), iz = Math.floor(worldZ);\n        var dominant = this.getDominantBiome(worldX, worldZ);\n        var regionalBiome = dominant.name;\n        var elevationBand = this.getBiome(worldX, worldZ);\n        var biomeSpawns = Array.isArray(dominant.config?.spawns) ? dominant.config.spawns : null;\n        var activeRules = biomeSpawns || customRules;\n        var y = this.getHeight(worldX, worldZ);\n        var biome = elevationBand;\n        var slope = this.getSlopeAngle(worldX, worldZ);\n        var feature = this.featureGenerator ? this.featureGenerator(this, worldX, y, worldZ, regionalBiome) : null;\n        if (feature && this._spawnAllows(feature.biome || regionalBiome, worldX, worldZ, slope)) {\n          features.push({ ...feature, x: feature.x ?? worldX, y: feature.y ?? y, z: feature.z ?? worldZ, biome: regionalBiome, band: elevationBand, slope });\n        } else if (activeRules && activeRules.length > 0) {\n          for (var rule of activeRules) {\n            if (!rule || rule.enabled === false) continue;\n            var ruleBiomes = rule.biomes || (rule.biome != null ? [rule.biome] : null);\n            if (ruleBiomes && !ruleBiomes.includes(elevationBand) && !ruleBiomes.includes(regionalBiome)) continue;\n            if (rule.minHeight != null && y < rule.minHeight) continue;\n            if (rule.maxHeight != null && y > rule.maxHeight) continue;\n            if (rule.minSlope != null && slope < this._slopeToDegrees(rule.minSlope)) continue;\n            if (rule.maxSlope != null && slope > this._slopeToDegrees(rule.maxSlope)) continue;\n            if (typeof rule.where === "function" && rule.where(worldX, y, worldZ, regionalBiome, slope) === false) continue;\n            var type = rule.type || "prop";\n            var probability = Math.max(0, Math.min(1, (rule.probability ?? rule.density ?? 1) * (this.spawnDensity[type] ?? 1)));\n            if (this.noise.hash(ix + type.length * 17, iz + type.length * 31) < probability) {\n              features.push({ type, x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });\n            }\n          }\n        } else if (!feature && dominant.config?.propDensity > 0 && this._spawnAllows(regionalBiome, worldX, worldZ, slope)) {\n          var propType = dominant.config.propStyle || "tree";\n          var density = Math.max(0, Math.min(1, dominant.config.propDensity * (this.spawnDensity[propType] ?? 1)));\n          if (y > this.getWaterLevel() && slope < 55 && this.noise.hash(ix + 19, iz + 47) < density * 0.25) {\n            features.push({ type: propType, x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });\n          }\n        } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "grass" && this.noise.hash(ix, iz) > 0.985) {\n          features.push({ type: "tree", x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });\n        } else if (!feature && this._spawnAllows(biome, worldX, worldZ, slope) && biome === "water" && this.noise.hash(ix + 17, iz + 31) > 0.994) {\n          features.push({ type: "river", x: worldX, y, z: worldZ, biome: regionalBiome, band: elevationBand, slope });\n        }\n      }\n      var featureBatches = {};\n      for (var feature of features) (featureBatches[feature.type] ||= []).push(feature);\n      var chunk = {\n        key,\n        chunkX,\n        chunkZ,\n        originX,\n        originZ,\n        lodLevel: level,\n        segments,\n        stitchEdges,\n        edgeSegments,\n        stitchSignature,\n        positions,\n        normals,\n        uv,\n        colors,\n        indices,\n        features,\n        featureBatches,\n        geometry: { positions, normals, uv, colors, indices }\n      };\n      this.chunks.set(key, chunk);\n      return chunk;\n    }\n    generate(chunkX = 0, chunkZ = 0, lodLevel = 0) {\n      return this.generateChunk(chunkX, chunkZ, lodLevel).geometry;\n    }\n    generateGrid(chunkX = 0, chunkZ = 0, lodLevel = 0) {\n      return this.generateChunk(chunkX, chunkZ, lodLevel).geometry;\n    }\n    generateChunkMesh(gameLib, scene, chunkX = 0, chunkZ = 0, options = {}) {\n      options ||= {};\n      if (options && typeof options.ensureProgram === "function") options = { material: options };\n      if (!gameLib || typeof gameLib.addObject !== "function") {\n        throw new GameLibError("ProceduralTerrain.generateChunkMesh requires a GameLib instance.");\n      }\n      this.gameLib = gameLib;\n      var material = options.material || this.getMaterial(this.getBiome((chunkX + 0.5) * this.chunkSize, (chunkZ + 0.5) * this.chunkSize));\n      if (material && typeof material.ensureProgram !== "function") {\n        if (options.material) throw new GameLibError("ProceduralTerrain.generateChunkMesh options.material must be a Material.");\n        material = null;\n      }\n      if (!material) material = this._getDefaultMaterial(gameLib);\n      var lodLevel = options.lodLevel ?? 0;\n      var key2 = chunkX + ":" + chunkZ;\n      var cached = this.chunks.get(key2);\n      var prevMesh = cached && cached.mesh || this.streamedChunks.get(key2)?.mesh || null;\n      var stitching = options.stitchEdges || options.edges ? options : cached && cached.lodLevel === Math.max(0, Math.floor(lodLevel)) ? { stitchEdges: cached.stitchEdges, edgeSegments: cached.edgeSegments } : null;\n      var level = Math.max(0, Math.floor(lodLevel));\n      var chunk = cached && cached.lodLevel === level && !options.forceRebuild ? cached : this.generateChunk(chunkX, chunkZ, level, stitching);\n      if (prevMesh && prevMesh !== chunk.mesh) {\n        this._removeEngineObject(gameLib, prevMesh);\n        if (typeof prevMesh.dispose === "function") prevMesh.dispose();\n      }\n      if (cached && cached !== chunk) {\n        this._disposeChunkFeatures(cached, gameLib);\n      }\n      if (chunk.mesh && chunk.mesh !== prevMesh && !chunk.mesh._disposed) {\n        this._removeEngineObject(gameLib, chunk.mesh);\n        if (typeof chunk.mesh.dispose === "function") chunk.mesh.dispose();\n      }\n      var mesh = new Mesh(gameLib, scene, chunk.geometry, material);\n      mesh.terrainChunk = chunk;\n      mesh.onDispose = () => {\n        if (chunk.mesh === mesh) chunk.mesh = null;\n        var s = this.streamedChunks.get(key2);\n        if (s && s.mesh === mesh) s.mesh = null;\n      };\n      gameLib.addObject(mesh);\n      chunk.mesh = mesh;\n      var streamed = this.streamedChunks.get(key2);\n      if (streamed) streamed.mesh = mesh;\n      if (this.water.enabled) this.createWaterMesh(gameLib, scene, options.waterMaterial);\n      return mesh;\n    }\n    createFeatureMeshes(gameLib, scene, chunk, prototypes) {\n      if (!gameLib || typeof gameLib.addObject !== "function") {\n        throw new GameLibError("ProceduralTerrain.createFeatureMeshes requires a GameLib instance.");\n      }\n      this._disposeChunkFeatures(chunk, gameLib);\n      var meshes = [];\n      for (var [type, features] of Object.entries(chunk.featureBatches || {})) {\n        var prototype = prototypes[type];\n        if (!prototype) continue;\n        var template = prototype.geometry;\n        if (!template || !template.positions || !template.normals || !template.indices || typeof prototype.material?.ensureProgram !== "function") {\n          throw new GameLibError(`Feature prototype "${type}" requires positions, normals, indices, and a material.`);\n        }\n        var positions = [], normals = [], uv = [], colors = [], indices = [];\n        var hasColors = Boolean(template.colors);\n        for (var feature of features) {\n          var vertexOffset = positions.length / 3;\n          var fs = Number.isFinite(feature.scale) ? feature.scale : 1;\n          var featurePosition = [feature.x || 0, feature.y || 0, feature.z || 0];\n          for (var i = 0; i < template.positions.length; i += 3) {\n            positions.push(\n              template.positions[i] * fs + featurePosition[0],\n              template.positions[i + 1] * fs + featurePosition[1],\n              template.positions[i + 2] * fs + featurePosition[2]\n            );\n          }\n          normals.push(...template.normals);\n          if (template.uv) uv.push(...template.uv);\n          else for (var i = 0; i < template.positions.length / 3; i++) uv.push(0, 0);\n          if (template.colors) colors.push(...template.colors);\n          else if (hasColors) for (var i = 0; i < template.positions.length / 3; i++) colors.push(1, 1, 1, 1);\n          for (var index of template.indices) indices.push(index + vertexOffset);\n        }\n        if (positions.length / 3 > 65535) throw new GameLibError(`Feature batch "${type}" exceeds the 16-bit mesh index limit.`);\n        var geometry = { positions, normals, uv, indices };\n        if (hasColors) geometry.colors = colors;\n        var mesh = new Mesh(gameLib, scene, geometry, prototype.material);\n        gameLib.addObject(mesh);\n        meshes.push(mesh);\n      }\n      chunk.featureMeshes = meshes;\n      return meshes;\n    }\n    createChunkMesh(gameLib, scene, chunkX = 0, chunkZ = 0, material, lodLevel = 0) {\n      return this.generateChunkMesh(gameLib, scene, chunkX, chunkZ, { material, lodLevel });\n    }\n    _getDefaultMaterial(gameLib) {\n      var material = this.defaultMaterials.get(gameLib);\n      if (!material) {\n        material = new Material(gameLib);\n        this.defaultMaterials.set(gameLib, material);\n      }\n      return material;\n    }\n    createWaterMesh(gameLib, scene, material = null) {\n      if (!this.water.enabled) return null;\n      if (!gameLib || typeof gameLib.addObject !== "function") {\n        throw new GameLibError("ProceduralTerrain.createWaterMesh requires a GameLib instance.");\n      }\n      const existing = this.waterMeshes.get(gameLib);\n      if (existing && !existing._disposed && existing.scene === scene) {\n        existing.transform.position.y = this.getWaterLevel() + 0.03;\n        this._removeEngineObject(gameLib, existing);\n        gameLib.addObject(existing);\n        return existing;\n      }\n      if (existing && !existing._disposed) {\n        gameLib.removeObject?.(existing);\n        existing.dispose();\n      }\n      const waterMaterial = material || this.water.material || this._getWaterMaterial(gameLib);\n      if (typeof waterMaterial.ensureProgram !== "function") {\n        throw new GameLibError("ProceduralTerrain.createWaterMesh requires a Material.");\n      }\n      const size = Math.max(1, this.water.size ?? this.chunkSize * 20);\n      const segs = 64;\n      const positions = [], normals = [], uv = [], indices = [];\n      for (let gz = 0; gz <= segs; gz++) {\n        for (let gx = 0; gx <= segs; gx++) {\n          const u = gx / segs;\n          const v = gz / segs;\n          positions.push((u - 0.5) * size, 0, (v - 0.5) * size);\n          normals.push(0, 1, 0);\n          uv.push(u, v);\n        }\n      }\n      const row = segs + 1;\n      for (let gz = 0; gz < segs; gz++) {\n        for (let gx = 0; gx < segs; gx++) {\n          const i = gz * row + gx;\n          indices.push(i, i + row, i + 1, i + 1, i + row, i + row + 1);\n        }\n      }\n      const mesh = new Mesh(gameLib, scene, { positions, normals, uv, indices }, waterMaterial);\n      this._syncWaterMeshState(mesh);\n      mesh.update = (camera) => {\n        if (camera?.transform?.position) {\n          const snap = Math.max(8, this.chunkSize / 4);\n          mesh.transform.position.x = Math.round(camera.transform.position.x / snap) * snap;\n          mesh.transform.position.z = Math.round(camera.transform.position.z / snap) * snap;\n        }\n      };\n      mesh.onDispose = () => {\n        if (this.waterMeshes.get(gameLib) === mesh) this.waterMeshes.delete(gameLib);\n      };\n      gameLib.addObject(mesh);\n      this.waterMeshes.set(gameLib, mesh);\n      return mesh;\n    }\n    updateChunks(centerX, centerZ, radius = 1) {\n      var centerChunkX = Math.floor(centerX / this.chunkSize), centerChunkZ = Math.floor(centerZ / this.chunkSize);\n      var desired = /* @__PURE__ */ new Map();\n      for (var z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) {\n        for (var x = centerChunkX - radius; x <= centerChunkX + radius; x++) {\n          var chunkCenterX = (x + 0.5) * this.chunkSize, chunkCenterZ = (z + 0.5) * this.chunkSize;\n          var level = this.getLODLevel(Math.hypot(centerX - chunkCenterX, centerZ - chunkCenterZ));\n          desired.set(x + ":" + z, { x, z, level });\n        }\n      }\n      var changed = true;\n      while (changed) {\n        changed = false;\n        for (var entry of desired.values()) {\n          for (var [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {\n            var neighbor = desired.get(entry.x + dx + ":" + (entry.z + dz));\n            if (!neighbor) continue;\n            if (entry.level > neighbor.level + 1) {\n              entry.level = neighbor.level + 1;\n              changed = true;\n            }\n            if (neighbor.level > entry.level + 1) {\n              neighbor.level = entry.level + 1;\n              changed = true;\n            }\n          }\n        }\n      }\n      var chunks = [];\n      for (var entry of desired.values()) {\n        var key = entry.x + ":" + entry.z;\n        var stitchEdges = {}, edgeSegments = {};\n        for (var [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {\n          var neighbor = desired.get(entry.x + dx + ":" + (entry.z + dz));\n          if (neighbor && neighbor.level > entry.level) {\n            stitchEdges[name] = true;\n            edgeSegments[name] = this._getSegments(neighbor.level);\n          }\n        }\n        var level = Math.max(0, Math.floor(entry.level));\n        var stitchSignature = JSON.stringify([stitchEdges, edgeSegments]);\n        var cached = this.chunks.get(key);\n        if (cached && cached.lodLevel === level && cached.stitchSignature === stitchSignature) {\n          chunks.push(cached);\n        } else {\n          chunks.push(this.generateChunk(entry.x, entry.z, level, { stitchEdges, edgeSegments }));\n        }\n      }\n      return chunks;\n    }\n    stream(gameLib, scene, position, radius = 1) {\n      var cameraPosition = position?.transform?.position || position?.position || position;\n      var x = cameraPosition && Number(cameraPosition.x), z = cameraPosition && Number(cameraPosition.z);\n      if (!gameLib || typeof gameLib.addObject !== "function") throw new GameLibError("ProceduralTerrain.stream requires a GameLib instance.");\n      if (!Number.isFinite(x) || !Number.isFinite(z)) throw new GameLibError("ProceduralTerrain.stream position must contain finite x and z values.");\n      if (!Number.isInteger(radius) || radius < 0) throw new GameLibError("ProceduralTerrain.stream radius must be a non-negative integer.");\n      var chunks = this.updateChunks(x, z, radius);\n      var activeKeys = new Set(chunks.map((chunk2) => chunk2.key));\n      for (var chunk of chunks) {\n        if (chunk.mesh && (chunk.mesh._disposed || chunk.mesh.scene !== scene)) chunk.mesh.dispose();\n        if (!chunk.mesh) this.generateChunkMesh(gameLib, scene, chunk.chunkX, chunk.chunkZ, { lodLevel: chunk.lodLevel });\n        this.streamedChunks.set(chunk.key, chunk);\n      }\n      for (var key of this.streamedChunks.keys()) {\n        if (!activeKeys.has(key)) this.unloadChunk(...key.split(":").map(Number));\n      }\n      return chunks.map((chunk2) => chunk2.mesh);\n    }\n    streamAroundCamera(gameLib, scene, camera, radius = 1) {\n      return this.stream(gameLib, scene, camera, radius);\n    }\n    unloadChunk(chunkX, chunkZ) {\n      var key = chunkX + ":" + chunkZ;\n      var chunk = this.chunks.get(key);\n      var streamed = this.streamedChunks.get(key);\n      this._disposeChunkFeatures(chunk);\n      if (streamed && streamed !== chunk) this._disposeChunkFeatures(streamed);\n      var mesh = chunk && chunk.mesh || streamed && streamed.mesh || null;\n      if (mesh) {\n        this._removeEngineObject(this.gameLib, mesh);\n        if (typeof mesh.dispose === "function") mesh.dispose();\n      }\n      if (chunk) chunk.mesh = null;\n      if (streamed) streamed.mesh = null;\n      this.chunks.delete(key);\n      this.streamedChunks.delete(key);\n      return chunk || streamed || null;\n    }\n    sampleClimate(x, z) {\n      const stretch = (v) => {\n        const t = Math.max(0, Math.min(1, (v - 0.5) * 1.65 + 0.5));\n        return t * t * (3 - 2 * t);\n      };\n      const s = this.biomeScale;\n      const temperature = stretch(this._sampleFbm(x * s + 11.3, z * s + 29.7, 3));\n      const moisture = stretch(this._sampleFbm(x * s * 1.15 + 71.9, z * s * 1.15 + 43.1, 3));\n      const continentalness = stretch(this._sampleFbm(x * s * 0.75 + 131.5, z * s * 0.75 + 89.3, 3));\n      return { temperature, moisture, continentalness };\n    }\n    _conditionScore(value, range, margin) {\n      if (!Array.isArray(range) || range.length < 2) return 1;\n      const [min, max] = range;\n      if (value >= min && value <= max) return 1;\n      const dist = value < min ? min - value : value - max;\n      if (dist >= margin) return 0;\n      return 1 - this._smoothstep(0, margin, dist);\n    }\n    getBiomeWeights(x, z) {\n      if (!this.multiBiome) {\n        return [{ name: this.landscape, config: this.biomeRegistry.get(this.landscape) || {}, weight: 1 }];\n      }\n      if (this._hasBiomeSizeConstraints()) {\n        const globalScale = this.getEffectiveBiomeScale();\n        const baseCellSize = Math.max(48, 0.45 / Math.max(1e-4, this.biomeScale) * globalScale);\n        const cx = Math.floor(x / baseCellSize);\n        const cz = Math.floor(z / baseCellSize);\n        const accum = /* @__PURE__ */ new Map();\n        let rawCellSum = 0;\n        let peakCellWeight = 0;\n        for (let dz = -1; dz <= 1; dz++) {\n          for (let dx = -1; dx <= 1; dx++) {\n            const cell = this._resolveBiomeCell(cx + dx, cz + dz, baseCellSize);\n            const blendSpan = Math.min(baseCellSize * 0.45, Math.max(32, cell.radius * Math.max(0.35, this.biomeBlend * 2.5)));\n            const outerLimit = cell.radius + blendSpan;\n            const ddx = x - cell.seedX;\n            const ddz = z - cell.seedZ;\n            const distSq = ddx * ddx + ddz * ddz;\n            if (distSq >= outerLimit * outerLimit) continue;\n            const dist = Math.sqrt(distSq);\n            const w = dist <= cell.radius ? 1 : 1 - this._smoothstep(cell.radius, outerLimit, dist);\n            if (w > 1e-4) {\n              const prev = accum.get(cell.name);\n              if (prev) prev.weight += w;\n              else accum.set(cell.name, { name: cell.name, config: cell.config, weight: w });\n              rawCellSum += w;\n              if (w > peakCellWeight) peakCellWeight = w;\n            }\n          }\n        }\n        if (rawCellSum > 0) {\n          const cellCoverage = Math.min(1, Math.max(peakCellWeight, rawCellSum));\n          const bgCoverage = 1 - cellCoverage;\n          if (bgCoverage <= 1e-4) {\n            const results2 = Array.from(accum.values());\n            for (const entry of results2) entry.weight /= rawCellSum;\n            results2.sort((a, b) => b.weight - a.weight);\n            return results2;\n          }\n          const candidates2 = this._scoreBiomesAtPoint(x, z);\n          const fallbackConfig = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };\n          let climateTotal = 0;\n          for (const c of candidates2) climateTotal += c.score;\n          const climateWeights = candidates2.length > 0 ? candidates2.map((c) => ({ name: c.name, config: c.config, weight: c.score / climateTotal })) : [{ name: this.landscape, config: fallbackConfig, weight: 1 }];\n          const merged = /* @__PURE__ */ new Map();\n          for (const entry of accum.values()) {\n            merged.set(entry.name, {\n              name: entry.name,\n              config: entry.config,\n              weight: entry.weight / rawCellSum * cellCoverage\n            });\n          }\n          for (const bg of climateWeights) {\n            const existing = merged.get(bg.name);\n            if (existing) existing.weight += bg.weight * bgCoverage;\n            else merged.set(bg.name, { name: bg.name, config: bg.config, weight: bg.weight * bgCoverage });\n          }\n          const results = Array.from(merged.values());\n          results.sort((a, b) => b.weight - a.weight);\n          return results;\n        }\n      }\n      const candidates = this._scoreBiomesAtPoint(x, z);\n      if (candidates.length === 0) {\n        const fallback = this.biomeRegistry.get(this.landscape) || { heightShape: "terrain" };\n        return [{ name: this.landscape, config: fallback, weight: 1 }];\n      }\n      let total = 0;\n      for (const c of candidates) total += c.score;\n      return candidates.map((c) => ({ name: c.name, config: c.config, weight: c.score / total }));\n    }\n    getDominantBiome(x, z) {\n      return this.getBiomeWeights(x, z)[0];\n    }\n    findBiome(biomeName, startX = 0, startZ = 0, maxRadius = 8e3, step = 48) {\n      let best = null;\n      const angleOffset = Math.random() * Math.PI * 2;\n      for (let r = step; r <= maxRadius; r += step) {\n        const samples = Math.max(12, Math.round(2 * Math.PI * r / step));\n        for (let i = 0; i < samples; i++) {\n          const angle = angleOffset + i / samples * Math.PI * 2;\n          const x = startX + Math.cos(angle) * r;\n          const z = startZ + Math.sin(angle) * r;\n          const weights = this.getBiomeWeights(x, z);\n          const match = weights.find((w) => w.name === biomeName);\n          if (match && match.weight > 0.25 && (!best || match.weight > best.weight)) {\n            best = { x, z, y: this.getHeight(x, z), weight: match.weight, biome: biomeName };\n            if (best.weight >= 0.8) return best;\n          }\n        }\n      }\n      return best;\n    }\n  };\n\n  // src/3D/Terrain/ProceduralTerrain.worker.js\n  self.onmessage = (event) => {\n    try {\n      const { options, chunks: requests } = event.data;\n      const terrain = new ProceduralTerrain(options);\n      const transferables = [];\n      const chunks = requests.map(({ chunkX = 0, chunkZ = 0, lodLevel = 0, stitching = null }) => {\n        const chunk = terrain.generateChunk(chunkX, chunkZ, lodLevel, stitching);\n        const positions = chunk.positions instanceof Float32Array ? chunk.positions : new Float32Array(chunk.positions);\n        const normals = chunk.normals instanceof Float32Array ? chunk.normals : new Float32Array(chunk.normals);\n        const uv = chunk.uv instanceof Float32Array ? chunk.uv : new Float32Array(chunk.uv);\n        const colors = chunk.colors instanceof Float32Array ? chunk.colors : new Float32Array(chunk.colors);\n        const indices = chunk.indices instanceof Uint32Array || chunk.indices instanceof Uint16Array ? chunk.indices : positions.length / 3 > 65535 ? new Uint32Array(chunk.indices) : new Uint16Array(chunk.indices);\n        const propPoints = chunk.propPoints instanceof Float32Array ? chunk.propPoints : new Float32Array(chunk.propPoints || 0);\n        chunk.positions = positions;\n        chunk.normals = normals;\n        chunk.uv = uv;\n        chunk.colors = colors;\n        chunk.indices = indices;\n        chunk.propPoints = propPoints;\n        chunk.geometry = { positions, normals, uv, colors, indices };\n        transferables.push(\n          positions.buffer,\n          normals.buffer,\n          uv.buffer,\n          colors.buffer,\n          indices.buffer,\n          propPoints.buffer\n        );\n        return chunk;\n      });\n      self.postMessage({ chunks }, transferables);\n    } catch (error) {\n      self.postMessage({ error: error && error.message ? error.message : String(error) });\n    }\n  };\n})();\n';

  // src/3D/Terrain/ProceduralTerrainWorker.js
  function workerOptions2(terrain) {
    if (typeof terrain._serializeWorkerConfig === "function") {
      const cfg = terrain._serializeWorkerConfig();
      if (terrain.water) cfg.water = { ...cfg.water, size: terrain.water.size };
      return cfg;
    }
    const biomes = {};
    for (const [name, config] of terrain.biomeRegistry) {
      const { heightFn, conditions, ...rest } = config;
      const workerConfig = { ...rest };
      if (typeof heightFn === "function") {
        workerConfig.heightFnSource = heightFn.toString();
      } else if (typeof config.heightFnSource === "string") {
        workerConfig.heightFnSource = config.heightFnSource;
      }
      if (conditions && typeof conditions === "object") {
        const { where, ...cloneableConditions } = conditions;
        if (typeof where === "function") {
          cloneableConditions.whereSource = where.toString();
        }
        workerConfig.conditions = cloneableConditions;
      }
      biomes[name] = workerConfig;
    }
    const safeWater = terrain.water ? { enabled: terrain.water.enabled, level: terrain.water.level, color: terrain.water.color, size: terrain.water.size } : void 0;
    return {
      seed: terrain.seed,
      scale: terrain.scale,
      terrainScale: terrain.terrainScale,
      heightScale: terrain.heightScale,
      octaves: terrain.octaves,
      chunkSize: terrain.chunkSize,
      segmentSize: terrain.segmentSize,
      lodDistances: terrain.lodDistances,
      lodSegments: terrain.lodSegments,
      landscape: terrain.landscape,
      multiBiome: Boolean(terrain.multiBiome),
      biomeScale: terrain.biomeScale,
      biomeBlend: terrain.biomeBlend,
      activeBiomes: terrain.activeBiomes,
      biomes,
      lodLevels: terrain.lodLevels,
      palette: terrain.palette,
      elevationThresholds: terrain.elevationThresholds,
      waterLevel: terrain.waterLevel,
      water: safeWater,
      noiseMode: terrain.noiseMode,
      domainWarp: terrain.domainWarp,
      terrace: terrain.terrace,
      smoothing: terrain.smoothing,
      flatAreaRemoval: terrain.flatAreaRemoval,
      macroBasin: terrain.macroBasin,
      spawnRules: Array.isArray(terrain.spawnRules) ? terrain.spawnRules : null,
      spawnDensity: terrain.spawnDensity,
      spawnScale: terrain.spawnScale,
      spawnLocations: typeof terrain.spawnLocations === "function" ? null : terrain.spawnLocations,
      featureGeneratorSource: terrain.featureGeneratorSource || null
    };
  }
  function runWorker2(options, chunks) {
    if (typeof Worker !== "function" || typeof Blob !== "function" || !globalThis.URL?.createObjectURL) {
      return Promise.reject(new Error("Terrain worker generation requires browser Worker and Blob support."));
    }
    return new Promise((resolve, reject) => {
      const blobUrl = URL.createObjectURL(new Blob([ProceduralTerrain_worker_default], { type: "text/javascript" }));
      let worker;
      try {
        worker = new Worker(blobUrl);
      } catch (error) {
        URL.revokeObjectURL(blobUrl);
        reject(error);
        return;
      }
      let settled = false;
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        worker.terminate();
        URL.revokeObjectURL(blobUrl);
        callback(value);
      };
      worker.onmessage = (event) => {
        if (event.data && event.data.error) finish(reject, new Error(event.data.error));
        else finish(resolve, event.data.chunks);
      };
      worker.onerror = (event) => {
        event.preventDefault?.();
        finish(reject, new Error(event.message || "Terrain worker failed."));
      };
      worker.onmessageerror = () => finish(reject, new Error("Could not read the terrain worker response."));
      try {
        worker.postMessage({ options, chunks });
      } catch (error) {
        finish(reject, error);
      }
    });
  }
  function updateChunksInWorker(terrain, centerX, centerZ, radius = 1) {
    const centerChunkX = Math.floor(centerX / terrain.chunkSize);
    const centerChunkZ = Math.floor(centerZ / terrain.chunkSize);
    const desired = /* @__PURE__ */ new Map();
    for (let z = centerChunkZ - radius; z <= centerChunkZ + radius; z++) {
      for (let x = centerChunkX - radius; x <= centerChunkX + radius; x++) {
        const chunkCenterX = (x + 0.5) * terrain.chunkSize;
        const chunkCenterZ = (z + 0.5) * terrain.chunkSize;
        const distance = Math.hypot(centerX - chunkCenterX, centerZ - chunkCenterZ);
        desired.set(x + ":" + z, { x, z, lodLevel: terrain.getLODLevel(distance) });
      }
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (const entry of desired.values()) {
        for (const [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
          const neighbor = desired.get(entry.x + dx + ":" + (entry.z + dz));
          if (!neighbor) continue;
          if (entry.lodLevel > neighbor.lodLevel + 1) {
            entry.lodLevel = neighbor.lodLevel + 1;
            changed = true;
          }
          if (neighbor.lodLevel > entry.lodLevel + 1) {
            neighbor.lodLevel = entry.lodLevel + 1;
            changed = true;
          }
        }
      }
    }
    const chunks = [];
    for (const entry of desired.values()) {
      const stitchEdges = {}, edgeSegments = {};
      for (const [name, dx, dz] of [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]]) {
        const neighbor = desired.get(entry.x + dx + ":" + (entry.z + dz));
        if (neighbor && neighbor.lodLevel > entry.lodLevel) {
          stitchEdges[name] = true;
          edgeSegments[name] = terrain._getSegments(neighbor.lodLevel);
        }
      }
      chunks.push({ chunkX: entry.x, chunkZ: entry.z, lodLevel: entry.lodLevel, stitching: { stitchEdges, edgeSegments } });
    }
    let options;
    try {
      options = workerOptions2(terrain);
    } catch (error) {
      return Promise.reject(error);
    }
    return runWorker2(options, chunks).then((generated) => {
      for (const chunk of generated) {
        const prev = terrain.chunks.get(chunk.key);
        chunk.mesh = prev?.mesh || null;
        chunk._needsMeshSwap = true;
        terrain.chunks.set(chunk.key, chunk);
        terrain.streamedChunks.set(chunk.key, chunk);
      }
      return generated;
    });
  }

  // src/3D/Terrain/ProceduralTerrainStreamWorker.js
  var yieldToFrame = () => new Promise((resolve) => {
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => resolve());
    else setTimeout(resolve, 0);
  });
  async function terrainWorker(terrain, gameLib, scene, position, radius = 1, options = {}) {
    const x = position && Number(position.x);
    const z = position && Number(position.z);
    if (!terrain || typeof terrain.generateChunkMesh !== "function") {
      throw new TypeError("terrainWorker requires a ProceduralTerrain instance.");
    }
    if (!gameLib || typeof gameLib.addObject !== "function") {
      throw new TypeError("terrainWorker requires a GameLib instance.");
    }
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      throw new TypeError("terrainWorker position must contain finite x and z values.");
    }
    if (!Number.isInteger(radius) || radius < 0) {
      throw new TypeError("terrainWorker radius must be a non-negative integer.");
    }
    terrain.gameLib = gameLib;
    const maxMeshesPerFrame = Math.max(1, Math.floor(options.maxMeshesPerFrame ?? 4));
    const chunks = await updateChunksInWorker(terrain, x, z, radius);
    const activeKeys = new Set(chunks.map((chunk) => chunk.key));
    let builtThisFrame = 0;
    for (const chunk of chunks) {
      if (chunk.mesh && (chunk.mesh._disposed || chunk.mesh.scene !== scene)) {
        gameLib.removeObject(chunk.mesh);
        chunk.mesh.dispose();
        chunk.mesh = null;
      }
      if (!chunk.mesh) {
        chunk.mesh = terrain.generateChunkMesh(gameLib, scene, chunk.chunkX, chunk.chunkZ, { lodLevel: chunk.lodLevel });
        builtThisFrame++;
        if (builtThisFrame >= maxMeshesPerFrame) {
          builtThisFrame = 0;
          await yieldToFrame();
        }
      }
      terrain.streamedChunks.set(chunk.key, chunk);
    }
    for (const key2 of Array.from(terrain.streamedChunks.keys())) {
      if (!activeKeys.has(key2)) {
        terrain.unloadChunk(...key2.split(":").map(Number));
      }
    }
    return chunks.map((chunk) => chunk.mesh);
  }

  // src/3D/Terrain/TerrainOptimizations.js
  var MAX_BATCH_VERTICES = 65535;
  function installTerrainOptimizations(ProceduralTerrain3) {
    if (!ProceduralTerrain3?.prototype || ProceduralTerrain3.prototype._terrainOptimizationsInstalled) return;
    const prototype = ProceduralTerrain3.prototype;
    const generateChunk = prototype.generateChunk;
    const createFeatureMeshes = prototype.createFeatureMeshes;
    prototype.generateChunk = function(...args) {
      if (this.heightSampleCache === false) return generateChunk.apply(this, args);
      const originalGetHeight = this.getHeight;
      const samples = /* @__PURE__ */ new Map();
      this.getHeight = function(x, z) {
        const key2 = `${x},${z}`;
        if (samples.has(key2)) return samples.get(key2);
        const height = originalGetHeight.call(this, x, z);
        samples.set(key2, height);
        return height;
      };
      try {
        return generateChunk.apply(this, args);
      } finally {
        this.getHeight = originalGetHeight;
      }
    };
    prototype.setHeightSampleCacheEnabled = function(enabled = true) {
      this.heightSampleCache = Boolean(enabled);
      return this;
    };
    prototype.createFeatureMeshes = function(gameLib, scene, chunk, prototypes = {}) {
      if (!gameLib || typeof gameLib.addObject !== "function") {
        throw new Error("ProceduralTerrain.createFeatureMeshes requires a GameLib instance.");
      }
      const meshes = [];
      for (const [type, features] of Object.entries(chunk.featureBatches || {})) {
        const prototypeMesh = prototypes[type];
        if (!prototypeMesh) continue;
        const template = prototypeMesh.geometry;
        if (!template?.positions || !template.normals || !template.indices || typeof prototypeMesh.material?.ensureProgram !== "function") {
          throw new Error(`Feature prototype "${type}" requires positions, normals, indices, and a material.`);
        }
        const vertexCount = template.positions.length / 3;
        if (!Number.isInteger(vertexCount) || template.normals.length !== template.positions.length) {
          throw new Error(`Feature prototype "${type}" has invalid vertex data.`);
        }
        if (vertexCount === 0 || template.indices.length === 0) continue;
        const instancesPerMesh = Math.max(1, Math.floor(MAX_BATCH_VERTICES / vertexCount));
        for (let start = 0; start < features.length; start += instancesPerMesh) {
          const batch = features.slice(start, start + instancesPerMesh);
          const totalVertices = batch.length * vertexCount;
          const positions = new Array(totalVertices * 3);
          const normals = new Array(totalVertices * 3);
          const uv = template.uv ? new Array(totalVertices * 2) : new Array(totalVertices * 2).fill(0);
          const colors = template.colors ? new Array(totalVertices * 4) : null;
          const indices = new Array(batch.length * template.indices.length);
          let positionOffset = 0, uvOffset = 0, colorOffset = 0, indexOffset = 0;
          for (let instance = 0; instance < batch.length; instance++) {
            const feature = batch[instance];
            const x = feature.x ?? 0, y = feature.y ?? 0, z = feature.z ?? 0;
            const vertexOffset = instance * vertexCount;
            for (let i2 = 0; i2 < template.positions.length; i2 += 3) {
              positions[positionOffset++] = template.positions[i2] + x;
              positions[positionOffset++] = template.positions[i2 + 1] + y;
              positions[positionOffset++] = template.positions[i2 + 2] + z;
            }
            for (let i2 = 0; i2 < template.normals.length; i2++) normals[vertexOffset * 3 + i2] = template.normals[i2];
            if (template.uv) {
              for (let i2 = 0; i2 < template.uv.length; i2++) uv[uvOffset++] = template.uv[i2];
            } else {
              uvOffset += vertexCount * 2;
            }
            if (template.colors) {
              for (let i2 = 0; i2 < template.colors.length; i2++) colors[colorOffset++] = template.colors[i2];
            }
            for (let i2 = 0; i2 < template.indices.length; i2++) indices[indexOffset++] = template.indices[i2] + vertexOffset;
          }
          const geometry = { positions, normals, uv, indices };
          if (colors) geometry.colors = colors;
          const mesh = new Mesh(gameLib, scene, geometry, prototypeMesh.material);
          gameLib.addObject(mesh);
          meshes.push(mesh);
        }
      }
      return meshes;
    };
    Object.defineProperty(prototype, "_terrainOptimizationsInstalled", { value: true });
  }

  // src/3D/Terrain/index.js
  installTerrainOptimizations(ProceduralTerrain2);
  var Terrain2 = class {
    static ProceduralTerrain = ProceduralTerrain2;
    static LandscapeGenerator = LandscapeGenerator2;
    static stream = terrainWorker;
  };

  // src/3D/index.js
  var GameLib3D = class {
    constructor() {
      throw new GameLibCore2.Error("Wrapper class GameLib3D may not be constructed!");
    }
    static Utils = Utils2;
    static Object = Object2;
    static ShaderFactory = ShaderFactory;
    static GameLib = GameLib2;
    static Transform = Transform;
    static Position = Position;
    static Rotation = Rotation2;
    static Scale = Scale;
    static Geometry = Geometry;
    static Camera = Camera;
    static Mesh = Mesh;
    static Material = Material;
    static Texture = Texture;
    static TextureFactory = TextureFactory;
    static UI = UI2;
    static Lighting = Lighting;
    static Group = Group;
    static Sky = Sky;
    static Physics = Physics2;
    static World = World2;
    static RigidBody = RigidBody2;
    static Collider = Collider2;
    static BoxCollider = BoxCollider2;
    static SphereCollider = SphereCollider;
    static PhysicsMaterial = PhysicsMaterial2;
    static Particles = Particles2;
    static Fog = Fog;
    static FirstPersonCameraControl = FirstPersonCameraControl;
    static ThirdPersonCameraControl = ThirdPersonCameraControl;
    static ProceduralTerrain = ProceduralTerrain2;
    static LandscapeGenerator = LandscapeGenerator2;
    static Terrain = Terrain2;
  };

  // src/index.js
  var libraryExports = {
    GameLibCore: GameLibCore2,
    GameLib2D: GameLib2D2,
    GameLib3D
  };
  for (i = 0; i < Object.keys(libraryExports).length; i++) {
    key = Object.keys(libraryExports)[i];
    self[key] = libraryExports[key];
  }
  var key;
  var i;
})();
/*!
  GameLib
  Copyright (c) 2025 Charles Jager
*/
