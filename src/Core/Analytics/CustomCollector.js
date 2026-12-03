class CustomCollector {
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
      if (readyState === undefined || readyState === null || readyState !== 3) return;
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
        try { socket.close(); } catch (error) {}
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
    this._closed = true;
    this._queue.length = 0;
    const socket = this._socket;
    this._socket = null;
    if (socket) socket.close();
  }
}
export { CustomCollector }
