import { Event } from "../Event.js"
class EngineError extends Event {
  constructor(error, component = "engine") {
    super("EngineError");
    this.component = component;
    this.message = error && error.message ? String(error.message).slice(0, 1000) : String(error).slice(0, 1000);
  }
}
export { EngineError }
