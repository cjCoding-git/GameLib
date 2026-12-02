const SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";
class GlobalCollector {
  constructor(sessionId) {
    this._sessionId = sessionId;
    this._config = null;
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
    var eventString = JSON.stringify({ type: "EVENT", data: event });
    this._socket.send(eventString);
  }
}
export {
  GlobalCollector
}
