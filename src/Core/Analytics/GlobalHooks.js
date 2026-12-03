import { EventTypes } from "./EventTypes/index.js"
class GlobalHooks {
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
    } else if (eventId instanceof EventTypes.ConfigChanged ||
               eventId instanceof EventTypes.EngineError ||
               eventId instanceof EventTypes.FeatureUsed ||
               eventId instanceof EventTypes.PerformanceSummary) {
      this._report(eventId);
    }
  }
}
export { GlobalHooks }
