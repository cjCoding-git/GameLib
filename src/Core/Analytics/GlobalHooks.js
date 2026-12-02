class GlobalHooks {
  constructor(collector) {
    this._collector = collector;
  }
  report(event) {
    event.sessionId = this._collector.sessionId;
  }
}
export {
  GlobalHooks
}
