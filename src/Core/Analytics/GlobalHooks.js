import { EventTypes } from "./EventTypes/index.js"
class GlobalHooks {
  constructor(collector) {
    this._collector = collector;
    this.reportEngineCreated();
    this.report(new EventTypes.CreateEngine());
  }
  report(event) {
    event.sessionId = this._collector.sessionId;
    this._collector.send(event);
  }
  reportLoadFinished() {
    this.report(new EventTypes.LoadFinished());
  }
}
export {
  GlobalHooks
}
