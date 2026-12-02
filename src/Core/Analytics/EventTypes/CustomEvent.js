import { Event } from "../Event.js"
class CustomEvent extends Event {
  constructor(name, properties = {}) {
    super("CustomEvent");
    this.eventName = name;
    this.properties = properties;
  }
}
export { CustomEvent }
