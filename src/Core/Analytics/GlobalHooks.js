import { EventTypes } from "./EventTypes/index.js"
class GlobalHooks {
  constructor(collector) {
    this._collector = collector;
    this._report(new EventTypes.CreateEngine());
  }
  _report(event) {
    event.sessionId = this._collector.sessionId;
    this._collector.send(event);
  }
  report(eventId) {
    if(eventId === "loadFinished") {
      this._report(new EventTypes.LoadFinished());
    } else if(eventId === "loadStarted") {
      this._report(new EventTypes.LoadStarted());
    }
  }
}
export {
  GlobalHooks
}
