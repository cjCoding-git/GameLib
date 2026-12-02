const SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";
const MAX_QUEUE_SIZE = 200;
class GlobalCollector {
  constructor(sessionId) {
    this._sessionId = sessionId;
    this._socket = null;
    this._eventQueue = [];
    this._closed = false;
    this._retryDelay = 1000;
    this._connect();
  }
  get sessionId() { return this._sessionId; }
  _setConfig(config) { this._config = config; }
  _connect() {
    if (this._closed || typeof WebSocket !== "function") return;
    try {
      this._socket = new WebSocket(SOCKET_URL);
      this._socket.addEventListener("open", () => {
        this._retryDelay = 1000;
        while (this._eventQueue.length && this._socket.readyState === WebSocket.OPEN) {
          this._socket.send(this._eventQueue.shift());
        }
      });
      this._socket.addEventListener("close", () => this._scheduleReconnect());
      this._socket.addEventListener("error", () => {
        try { this._socket.close(); } catch (error) {}
      });
    } catch (error) { this._scheduleReconnect(); }
  }
  _scheduleReconnect() {
    if (this._closed || this._reconnectTimer) return;
    const delay = this._retryDelay;
    this._retryDelay = Math.min(this._retryDelay * 2, 30000);
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      this._connect();
    }, delay);
  }
  send(event) {
    try {
      const message = JSON.stringify({ type: "EVENT", data: event });
      if (this._socket && this._socket.readyState === WebSocket.OPEN) {
        this._socket.send(message);
      } else if (this._eventQueue.length < MAX_QUEUE_SIZE) {
        this._eventQueue.push(message);
      }
    } catch (error) {}
  }
  close() {
    this._closed = true;
    if (this._reconnectTimer) clearTimeout(this._reconnectTimer);
    this._reconnectTimer = null;
    this._eventQueue.length = 0;
    if (this._socket) this._socket.close();
  }
}
export { GlobalCollector }
