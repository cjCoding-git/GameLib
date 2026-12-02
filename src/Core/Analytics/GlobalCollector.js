const SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";
class GlobalCollector {
  constructor() {
    this._config = config;
    this._socketURL = SOCKET_URL;
    this._socket = new WebSocket(this._socketURL);
  }
}
export {
  GlobalCollector
}
