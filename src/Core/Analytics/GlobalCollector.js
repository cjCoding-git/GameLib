const SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";
class GlobalCollector {
  constructor(sessionId) {
    this._sessionId = sessionId;
    this._config = null;
    this._socketURL = SOCKET_URL;
    this._socket = new WebSocket(this._socketURL);
    this._eventQueue = [];
    setInterval(this._processQueue.bind(this), 1000);
  }
  _setConfig(config) {
    this._config = config;
  }
  get sessionId() {
    return this._sessionId;
  }
  _processQueue() {
    if(this._socket.readyState === 1) {
      var item = this._eventQueue.shift();
      if(typeof item !== "undefined") {
        this._socket.send(item);
      }
    }
  }
  send(event) {
    console.log("[GameLib] Sending event:", event);
    var eventString = JSON.stringify({ type: "EVENT", data: event });
    this._eventQueue.push(eventString);
  }
}
export {
  GlobalCollector
}
