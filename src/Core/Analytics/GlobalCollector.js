const SOCKET_URL = "wss://gamelib.jagercha000.workers.dev/analytics";
const MAX_QUEUE_SIZE = 200;
class GlobalCollector {
  constructor(sessionId) {
    this._sessionId = sessionId;
    this._socket = null;
    this._eventQueue = [];
    this._closed = false;
    this._retryDelay = 1000;
  }
  get sessionId() { return this._sessionId; }
  _setConfig(config) { this._config = config; }
  _connect() {
    if (this._closed || this._eventQueue.length === 0 || typeof WebSocket !== "function") return;
    if (this._socket && [WebSocket.CONNECTING, WebSocket.OPEN].includes(this._socket.readyState)) return;
    try {
      const socket = new WebSocket(SOCKET_URL);
      this._socket = socket;
      socket.addEventListener("open", () => {
        this._retryDelay = 1000;
        while (this._eventQueue.length && socket.readyState === WebSocket.OPEN) {
          try {
            socket.send(this._eventQueue[0]);
            this._eventQueue.shift();
          } catch (error) {
            try { socket.close(); } catch (closeError) {}
            break;
          }
        }
      });
      socket.addEventListener("close", () => {
        if (this._socket === socket) this._socket = null;
        this._scheduleReconnect();
      });
      socket.addEventListener("error", () => {
        try { socket.close(); } catch (error) {}
      });
    } catch (error) { this._scheduleReconnect(); }
  }
  _scheduleReconnect() {
    if (this._closed || this._eventQueue.length === 0 || this._reconnectTimer) return;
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
        try {
          this._socket.send(message);
          return;
        } catch (error) {}
      }
      if (this._eventQueue.length < MAX_QUEUE_SIZE) {
        this._eventQueue.push(message);
        this._connect();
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
