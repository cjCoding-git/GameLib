const SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";
class GlobalCollector {
  constructor(sessionId) {
    this._sessionId = sessionId;
    this._config = config;
    this._socketURL = SOCKET_URL;
    this._socket = new WebSocket(this._socketURL);
  }
  _setConfig(config) {
    this._config = config;
  }
  get sessionId() {
    return this._sessionId;
  }
  send(event) {
    console.log("[GameLib] Sending event:", event);
  }
}
export {
  GlobalCollector
}
