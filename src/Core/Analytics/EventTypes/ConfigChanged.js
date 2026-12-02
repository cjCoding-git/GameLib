import { Event } from "../Event.js"
class ConfigChanged extends Event {
  constructor(config) {
    super("ConfigChanged");
    this.config = config;
  }
}
export {
  ConfigChanged
}
