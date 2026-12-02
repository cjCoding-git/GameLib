class CustomCollector {
  constructor(config, sessionId) {
    this._config = config;
    this._sessionId = sessionId;
    this._queue = [];
    this._socket = null;
    this._connect();
  }
  _connect() {
    if (typeof WebSocket !== "function") return;
    try {
      this._socket = new WebSocket(this._config.customServer);
      this._socket.addEventListener("open", () => {
        this._socket.send(JSON.stringify({ type: "CONNECT", protocol: "gamelib-analytics-v1", gameName: this._config.gameName, sessionId: this._sessionId }));
        while (this._queue.length && this._socket.readyState === WebSocket.OPEN) this._socket.send(this._queue.shift());
      });
    } catch (error) {
      this._socket = null;
    }
  }
  send(event) {
    const message = JSON.stringify({ type: "EVENT", protocol: "gamelib-analytics-v1", gameName: this._config.gameName, sessionId: this._sessionId, data: event });
    if (this._socket && this._socket.readyState === WebSocket.OPEN) {
      try { this._socket.send(message); return true; } catch (error) {}
    }
    if (this._queue.length < 100) this._queue.push(message);
    return false;
  }
  close() {
    this._queue.length = 0;
    if (this._socket) this._socket.close();
    this._socket = null;
  }
}
export { CustomCollector }
