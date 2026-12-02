import { Utils } from "../Utils.js"
class Event {
  constructor(name) {
    this.sessionId = null;
    this.id = Utils.UUID();
    this.name = name;
    this.timestamp = Date.now();
    this.browser = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      graphicsSupport: Utils.getGraphicsSupport()
    };
  }
}
export {
  Event
}
